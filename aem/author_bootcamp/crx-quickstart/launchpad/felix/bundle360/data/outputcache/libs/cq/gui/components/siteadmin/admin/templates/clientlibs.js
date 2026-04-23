/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
(function(window, document, $, Granite) {
    "use strict";

    var ui = $(window).adaptTo("foundation-ui");

    var deleteText = Granite.I18n.get("Delete");
    var cancelText = Granite.I18n.get("Cancel");

    /**
     * Delete the selected templates and folders
     * @param paths
     */
    function deleteTemplates(paths) {
        ui.wait();

        $.ajax({
            url: Granite.HTTP.externalize("/bin/wcmcommand"),
            type: "POST",
            data: {
                _charset_: "UTF-8",
                cmd: "deletePage",
                path: paths,
                force: true,
                checkChildren: false
            },
            success: function() {
                ui.clearWait();

                reload();
            },
            error: function(xhr) {
                ui.clearWait();

                var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
                ui.alert(Granite.I18n.get("Error"), message, "error");
            }
        });
    }

    /**
     * Reload the content
     */
    function reload() {
        var contentApi = $(".foundation-content").adaptTo("foundation-content");
        if (contentApi) {
            // coral2
            contentApi.refresh();
        } else {
            // coral3
            var collectionAPI = $(".foundation-collection").adaptTo("foundation-collection");
            if (collectionAPI) {
                collectionAPI.reload();
            }
        }
    }

    /**
     * Check the selected items if they are used in pages
     * If none of the selected items is used anywhere, delete the items
     * otherwise throw an error
     * @param paths
     */
    function handleDeleteRequest(paths) {
        return $.ajax({
            url: "/libs/wcm/core/content/sites/templates/usage.json",
            type: "GET",
            data: {
                _charset_: "UTF-8",
                path: paths
            },
            success: function(data) {
                ui.clearWait();

                if(typeof data === "string") {
                    data = JSON.parse(data);
                }

                // usages found
                if (data && data.anyTemplateUsed) {
                    // delete not allowed
                    var message = Granite.I18n.get("Delete not allowed as template(s) are used for pages.<br>Please check the usages in References.");
                    ui.alert(Granite.I18n.get("Error"), message, "error");
                } else {
                    // delete
                    deleteTemplates(paths);
                }

                ui.clearWait();
            },
            error: function(xhr) {
                ui.clearWait();

                var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
                ui.alert(Granite.I18n.get("Error"), message, "error");
            }
        });
    }

    function createEl(name) {
        return $(document.createElement(name));
    }

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "cq.wcm.delete.template",
        handler: function(name, el, config, collection, selections) {
            var message = $(document.createElement("div"));

            var intro = $(document.createElement("p")).appendTo(message);
            if (selections.length === 1) {
                intro.text(Granite.I18n.get("You are going to delete the following item:"));
            } else {
                intro.text(Granite.I18n.get("You are going to delete the following {0} items:", selections.length));
            }

            var list = [];
            var maxCount = Math.min(selections.length, 12);
            for (var i = 0, ln = maxCount; i < ln; i++) {
                var title = $(selections[i]).find(".foundation-collection-item-title").text();
                list.push(createEl("b").text(title).prop("outerHTML"));
            }
            if (selections.length > maxCount) {
                list.push("&#8230;"); // &#8230; is ellipsis
            }

            createEl("p").html(list.join("<br>")).appendTo(message);

            var paths = selections.map(function(v) {
                return $(v).data("foundationCollectionItemId");
            });

            ui.prompt(deleteText, message.html(), "notice", [{
                text: cancelText
            }, {
                text: deleteText,
                warning: true,
                handler: function() {
                    var paths = selections.map(function(v) {
                        return $(v).data("foundationCollectionItemId");
                    });
                    handleDeleteRequest(paths);
                }
            }]);
        }
    });
})(window, document, Granite.$, Granite);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
(function(window, document, $, Granite) {
    "use strict";

    var ui = $(window).adaptTo("foundation-ui");

    var enableText = Granite.I18n.get("Enable");
    var cancelText = Granite.I18n.get("Cancel");

    /**
     * Enable the selected templates to be able to be enabled for page creation
     * @param paths
     */
    function handleEnableRequest(path) {
        ui.wait();
        path = path.startsWith("/") ? path : ("/" + path);

        return $.ajax({
            url: Granite.HTTP.externalize(path + "/_jcr_content"),
            type: "POST",
            data: {
                _charset_: "UTF-8",
                "./status": "enabled"
            },
            success: function() {
                ui.clearWait();

                reload();
            },
            error: function(xhr) {
                ui.clearWait();
                var response = $(Granite.UI.Foundation.Utils.sanitizeHtml(xhr.responseText));
                var message = Granite.I18n.getVar($(response).find("#Message").html());
                ui.alert(Granite.I18n.get("Error"), message, "error");
            }
        });
    }

    /**
     * Reload the content
     */
    function reload() {
        var contentApi = $(".foundation-content").adaptTo("foundation-content");
        if (contentApi) {
            // coral2
            contentApi.refresh();
        } else {
            // coral3
            var collectionAPI = $(".foundation-collection").adaptTo("foundation-collection");
            if (collectionAPI) {
                collectionAPI.reload();
            }
        }
    }

    function createEl(name) {
        return $(document.createElement(name));
    }

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "cq.wcm.enable.template",
        handler: function(name, el, config, collection, selections) {

            var message = $(document.createElement("div"));

            var description = $(document.createElement("p")).appendTo(message);
            description.text(Granite.I18n.get("Enabling the template allows the template to be used for page creation."));

            var intro = $(document.createElement("p")).appendTo(message);
            if (selections.length === 1) {
                intro.text(Granite.I18n.get("You are going to enable the following templates:"));
            } else {
                intro.text(Granite.I18n.get("You are going to enable the following {0} templates:", selections.length));
            }

            var list = [];
            var maxCount = Math.min(selections.length, 12);
            for (var i = 0, ln = maxCount; i < ln; i++) {
                var title = $(selections[i]).find(".foundation-collection-item-title").text();
                list.push(createEl("b").text(title).prop("outerHTML"));
            }
            if (selections.length > maxCount) {
                list.push("&#8230;"); // &#8230; is ellipsis
            }

            createEl("p").html(list.join("<br>")).appendTo(message);

            var paths = selections.map(function(v) {
                return $(v).data("foundationCollectionItemId");
            });

            ui.prompt(enableText, message.html(), "notice", [{
                text: cancelText
            }, {
                text: enableText,
                primary: true,
                handler: function() {
                    var paths = selections.map(function(v) {
                        return $(v).data("foundationCollectionItemId");
                    });

                    for (var i = 0; i < paths.length; i++) {
                        handleEnableRequest(paths[i]);
                    }
                }
            }]);
        }
    });
})(window, document, Granite.$, Granite);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
(function(window, document, $, Granite) {
    "use strict";

    var ui = $(window).adaptTo("foundation-ui");

    var disableText = Granite.I18n.get("Disable");
    var cancelText = Granite.I18n.get("Cancel");

    /**
     * Disable the selected templates so they can't be used for page creation anymore or enabled again
     * @param paths
     */
    function handleDisableRequest(path) {
        ui.wait();

        return $.ajax({
            url: Granite.HTTP.externalize(path + "/_jcr_content"),
            type: "POST",
            data: {
                _charset_: "UTF-8",
                "./status": "disabled"
            },
            success: function() {
                ui.clearWait();

                reload();
            },
            error: function(xhr) {
                ui.clearWait();

                var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
                ui.alert(Granite.I18n.get("Error"), message, "error");
            }
        });
    }

    /**
     * Reload the content
     */
    function reload() {
        var contentApi = $(".foundation-content").adaptTo("foundation-content");
        if (contentApi) {
            // coral2
            contentApi.refresh();
        } else {
            // coral3
            var collectionAPI = $(".foundation-collection").adaptTo("foundation-collection");
            if (collectionAPI) {
                collectionAPI.reload();
            }
        }
    }

    function createEl(name) {
        return $(document.createElement(name));
    }

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "cq.wcm.disable.template",
        handler: function(name, el, config, collection, selections) {

            var message = $(document.createElement("div"));

            var description = $(document.createElement("p")).appendTo(message);
            description.text(Granite.I18n.get("If you disable the template it won't be available anymore for page creation."));

            var intro = $(document.createElement("p")).appendTo(message);
            if (selections.length === 1) {
                intro.text(Granite.I18n.get("You are going to disable the following templates:"));
            } else {
                intro.text(Granite.I18n.get("You are going to disable the following {0} templates:", selections.length));
            }

            var list = [];
            var maxCount = Math.min(selections.length, 12);
            for (var i = 0, ln = maxCount; i < ln; i++) {
                var title = $(selections[i]).find(".foundation-collection-item-title").text();
                list.push(createEl("b").text(title).prop("outerHTML"));
            }
            if (selections.length > maxCount) {
                list.push("&#8230;"); // &#8230; is ellipsis
            }

            createEl("p").html(list.join("<br>")).appendTo(message);

            var paths = selections.map(function(v) {
                return $(v).data("foundationCollectionItemId");
            });

            ui.prompt(disableText, message.html(), "notice", [{
                text: cancelText
            }, {
                text: disableText,
                warning: true,
                handler: function() {
                    var paths = selections.map(function(v) {
                        return $(v).data("foundationCollectionItemId");
                    });

                    for (var i = 0; i < paths.length; i++) {
                        if(paths[i].startsWith('/')) {
                            handleDisableRequest(paths[i]);
                        }
                    }
                }
            }]);
        }
    });
})(window, document, Granite.$, Granite);

