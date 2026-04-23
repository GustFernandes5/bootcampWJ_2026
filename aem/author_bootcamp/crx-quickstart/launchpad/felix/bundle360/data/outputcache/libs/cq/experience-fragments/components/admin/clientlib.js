;(function($, channel) {

    "use strict"

    var ALLOWED_TEMPLATES_FIELD = ".cq-xf-config-allowedtemplates";

    var cache = new Map();
    var ns = "." + Date.now();

    function _populateAllowedTemplates($dialog) {
        var allowedTemplatesField = $dialog.find(ALLOWED_TEMPLATES_FIELD);

        $.get("/content/experience-fragments.json").then(function(response) {
            var allowedTemplates = response['cq:allowedTemplates'];    
            allowedTemplatesField.adaptTo("foundation-field").setValues(allowedTemplates);
        });
    }

    function _resolveToggleable(control, src, target) {
        if (src) {
            var promise;

            if (cache.has(src)) {
                promise = $.Deferred().resolve(cache.get(src)).promise();
            } else {
                promise = $.ajax({
                    url: src,
                    cache: false
                });
            }
            return promise.then(function(html) {
                var el = $(html)
                    .on("foundation-toggleable-hide", function(e) {
                        var target = $(e.target);

                        requestAnimationFrame(function() {
                            target.detach();
                        });
                    })
                    .appendTo(document.body)
                    .trigger("foundation-contentloaded");

                cache.set(src, html);
                return el;
            });
        }

        var el;
        if (target) {
            el = $(target);
        } else {
            el = control.closest(".foundation-toggleable");
        }

        return $.Deferred().resolve(el).promise();
    }

    function _buttonHandler(el) {
        var control = $(el).closest("button");

        var src = "/mnt/overlay/cq/experience-fragments/content/dialogs/configdialog.html";

        _resolveToggleable(control, src).then(function(toggleable) {
            var api = toggleable.adaptTo("foundation-toggleable");

            toggleable.off(ns).one("foundation-form-submitted" + ns, function(e, success, xhr) {
                if (!success) {
                    return;
                }

                api.hide();
                channel.trigger("xf.configuration-dialog-closed");
            });

            // @coral Workaround: Use rAF here to wait for Coral3 component upgrade
            requestAnimationFrame(function() {
                api.show(el);
                channel.trigger("xf.configuration-dialog-open", {$dialog: toggleable});
            });
        });
    }

    channel.on("click",".cq-experiencefragments-configure", function(e) {
        _buttonHandler(e.target);
    });

    channel.on("xf.configuration-dialog-open", function(e, params){
       console.log("Dialog shown ", params.$dialog);
       _populateAllowedTemplates(params.$dialog);
    });


})(jQuery, jQuery(document));
(function ($, channel) {

    channel.on("cq-xf-paste-completed", function (event, params) {

        var destinationPath = params[0] && params[0]["destPath"];

        if (!destinationPath) {
            return;
        }
        var url = "/libs/cq/experience-fragments/content/commons/dataeraser.html";
        $.post(url, {path: destinationPath.trim()});

    });

})(jQuery, jQuery(document));
(function ($) {
    "use strict";
    var PROMPT_TITLE = Granite.I18n.get("Export to Adobe Target");
    var PROMPT_TITLE_DELETE = Granite.I18n.get("Delete in Adobe Target");
    var PROMPT_MESSAGE = Granite.I18n.get("The Adobe Target offer may not be displayed correctly if the page is not published.<br>Do you also want to publish the page?");
    var PROMPT_MESSAGE_MULTIPLE = Granite.I18n.get("The Adobe Target offers may not be displayed correctly if the pages are not published.<br>Do you also want to publish the pages?");

    var win = $(window).adaptTo("foundation-ui");


    var registry = $(window).adaptTo("foundation-registry");

    var updateActions = function () {
        var contentApi = $(".foundation-collection").adaptTo("foundation-collection");
        if (contentApi) {
            contentApi.reload();
        }
    };

    var createUIRow = function (title, path) {
        return "<tr>" +
            "<td class='target-export-row-name' title='" + path + "'>" + title + "</td>" +
            "<td data-id='" + path + "' class='target-export-row-status'><coral-wait variant='dots'></coral-wait></td>" +
            "</tr>";
    };

    var successUIUpdate = function (path) {
        var $marker = $('[data-id="' + path + '"]');
        $marker.html("<coral-icon icon='checkCircle' class='target-export-green'></coral-icon>");
    };

    var errorUIUpdate = function (path, message) {
        var $marker = $('[data-id="' + path + '"]');
        $marker.html('<coral-icon icon="closeCircle" class="target-export-red"></coral-icon>' +
            '<coral-icon icon="info" title="' + message + '"></coral-icon>');
    };

    var extractSelectionData = function (selection) {
        var $sel = $(selection);
        return {
            itemType: $sel.data("type") ? $sel.data("type") : $sel.find("coral-card").data("type"),
            path: $sel.data("foundationCollectionItemId"),
            title: $sel.find(".foundation-collection-item-title").text(),
            isPublished: $sel.data("published") != undefined ? $sel.data("published") : $sel.find("[data-published]").data("published")
        }
    }

    registry.register("foundation.collection.action.action", {
        name: "cq.xf.targetexport",
        handler: function (name, el, config, collection, selections) {
            var invokePageActivation = function (path) {
                return CQ.ExperienceFragments.QuickPublisher.activatePage(path);
            };

            var exportToTarget = function (params) {
                var doExport = function () {
                    CQ.ExperienceFragments.TargetExporter.exportOffer(params.path, params.skipMessage).done(function () {
                        updateActions();
                        win.clearWait();
                        params.done ? params.done(params.path) : null;
                    }).fail(function (data) {
                        win.clearWait();
                        params.fail ? params.fail(params.path, data.responseJSON.message) : null;
                    });
                };
                params.activate ? invokePageActivation(params.path).always(doExport) : doExport();
            };

            var generateThumbnail = function (variationPath, callback) {
                CQ.Siteadmin.PagePreview();
                CQ.Siteadmin.renderImage({path: variationPath, save: true}, callback);
            };

            var startExportProcess = function (params) {
                var activate = params ? params.activate : false;
                if (params.itemType.endsWith("experiencefragment")) {
                    var url = params.path + "/jcr:content.variationslist.json";
                    $.get(url)
                        .done(function (response) {
                            var done = 0;
                            for (var obj in response) {
                                if (response.hasOwnProperty(obj)) {
                                    var variationPath = response[obj]["path"];
                                    var variationType = response[obj]["type"];
                                    if (variationType !== "facebook" && variationType !== "pinterest") {
                                        generateThumbnail(variationPath, function() {
                                            done++;
                                        });
                                    }
                                }
                            }

                            // No callback for multiple calls available
                            function callsCompleted() {
                                if (done == Object.keys(response).length) {
                                    exportToTarget({
                                        activate: activate,
                                        path: params.path,
                                        done: params.done,
                                        fail: params.fail,
                                        skipMessage: params.skipMessage
                                    });
                                } else {
                                    window.setTimeout(callsCompleted);
                                }
                            };
                            callsCompleted();

                        }).fail(function (response) {
                        console.error("Request failed ", response);
                    });
                } else {
                    generateThumbnail(params.path, function () {
                        exportToTarget({
                            activate: params.activate,
                            path: params.path,
                            done: params.done,
                            fail: params.fail,
                            skipMessage: params.skipMessage
                        });
                    });
                }
            };

            var currentSelectionHandler = function (params) {
                params = params ? params : {};
                if (selections.length == 1) {
                    win.wait();
                    selections.forEach(function (selection) {
                        var data = extractSelectionData(selection);
                        if (!data.path) {
                            return;
                        }
                        var published = params.skipActivation ? true : data.isPublished;
                        startExportProcess({activate: !published, path: data.path, itemType: data.itemType});
                    })
                } else {
                    var html = selections.reduce(function (html, item) {
                        var data = extractSelectionData(item);
                        var published = params.skipActivation ? true : data.isPublished;
                        startExportProcess({
                            activate: !published,
                            path: data.path,
                            itemType: data.itemType,
                            skipMessage: true,
                            done: successUIUpdate,
                            fail: errorUIUpdate
                        });
                        return html + createUIRow(data.title, data.path);
                    }, "");
                    win.prompt(PROMPT_TITLE, "<div class='target-export-container'><table>" + html + "</table></div>", "info", [{
                        text: Granite.I18n.get("OK"),
                        primary: true
                    }]);
                }
            }

            var oneSelectionNotPublished = false;
            selections.forEach(function (selection) {
                var $sel = $(selection);
                var isPublished = $sel.data("published") != undefined ? $sel.data("published") : $sel.find("[data-published]").data("published");
                if (!isPublished) {
                    oneSelectionNotPublished = true;
                }
            });

            // If there is at least one selection unpublished the user will be asked if he wants to publish
            if (!oneSelectionNotPublished) {
                currentSelectionHandler();
            } else {
                // Ask the user if he wants to activate as well
                var msg = selections.length > 1 ? PROMPT_MESSAGE_MULTIPLE : PROMPT_MESSAGE;
                win.prompt(PROMPT_TITLE, msg,
                    "info",
                    [
                        {
                            text: Granite.I18n.get("Cancel"),
                            id: "cancel"
                        },
                        {
                            text: Granite.I18n.get("Export without publishing"),
                            id: "notok",
                            handler: function () {
                                currentSelectionHandler({skipActivation: true});
                            }
                        },
                        {
                            text: Granite.I18n.get("Publish"),
                            id: "ok",
                            primary: true,
                            handler: currentSelectionHandler
                        }
                    ]
                );
            }

        }
    });

    registry.register("foundation.collection.action.action", {
        name: "cq.xf.targetdelete",
        handler: function (name, el, config, collection, selections) {
            if (selections.length == 1) {
                var $sel = $(selections[0]);
                var path = $sel.data("foundationCollectionItemId");
                if (!path) {
                    return;
                }
                win.wait();
                CQ.ExperienceFragments.TargetExporter.deleteOffer(path).always(function () {
                    updateActions();
                    win.clearWait();
                });
            } else {
                var html = selections.reduce(function (html, item) {
                    var data = extractSelectionData(item);
                    CQ.ExperienceFragments.TargetExporter.deleteOffer(data.path, true).done(function () {
                        successUIUpdate(data.path);
                    }).fail(function (response) {
                        errorUIUpdate(data.path, response.responseJSON.message)
                    }).always(updateActions);
                    return html + createUIRow(data.title, data.path);
                }, "");
                win.prompt(PROMPT_TITLE_DELETE, "<div class='target-export-container'><table>" + html + "</table></div>", "info", [{
                    text: Granite.I18n.get("OK"),
                    primary: true
                }]);
            }
        }
    });

})(jQuery);
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2014 Adobe Systems Incorporated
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
(function(window, document, Granite, $) {
    "use strict";

    var COMMAND_URL= Granite.HTTP.externalize("/bin/wcmcommand");
    var ids = null;

    function closeBrowserWarning() {
        return Granite.I18n.get("Paste operation is in progress. Refreshing page may cause unexpected results.");
    }

    function updatePasteButton(context) {
        context = context || document;
        var pasteButton = $(".cq-xf-paste-activator", context);

        if (!ids) {
            pasteButton.attr("hidden", "hidden");
            return;
        }

        pasteButton.removeAttr("hidden");
    }

    function getDestPath(activator) {
        var dest = activator.data("cqWcmPasteActivatorDest");

        if (dest) {
            return dest;
        }

        var target = activator.data("cqWcmPasteActivatorTarget");

        if (!target) {
            return;
        }

        // XSS Protection: Sanitize target when feature toggle is enabled
        if (Granite && Granite.Toggles && Granite.Toggles.isEnabled("CT_SITES-30651") && _g && _g.XSS) {
            target = _g.XSS.getXSSValue(target);
        }

        var collection = $(target);

        if (!collection.hasClass("foundation-collection")) {
            return;
        }

        if (collection.hasClass("foundation-layout-columns")) {
            // FIXME There is a bug in foundation-layout-columns such that the [data-foundation-collection-id] is wrong when there is no active item.
            // So let's do a workaround temporarily here.

            var columns = collection.children(".coral-ColumnView-column");

            if (columns.filter(".is-active").length === 0) {
                var first = columns.first().find(".foundation-collection-item").first();
                if (first.length > 0) {
                    var id = first.data("foundationCollectionItemId");
                    var parts = id.split("/");
                    parts.pop();
                    return parts.join("/");
                }
            } else {
                return collection.data("foundationCollectionId");
            }
        } else {
            return collection.data("foundationCollectionId");
        }
    }

    function triggerPasteCompletionEvent (args, params) {

        if ($.isArray(args[0])) {
            // Multiple items pasted
            for (var i=0; i<args.length; i++) {
                var destPath = $(args[i][0]).find("#Message").html();
                if(params[i]) {
                    params[i].destPath = destPath;
                }
            }
        } else {
            // Single item pasted
            var destPath = $(args[0]).find("#Message").html();
            if(params[0]) {
                params[0].destPath = destPath;
            }
        }

        $(document).trigger("cq-xf-paste-completed", [params]);
    }

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "cq.xf.copy",
        handler: function(name, el, config, collection, selections) {
            ids = selections.map(function(item) {
                var $item = $(item);
                var type = $item.data("itemType");
                return {
                    path: $item.data("foundationCollectionItemId"),
                    type: type ? type : $item.find("coral-card").data("itemType")
                }
            });

            if (!ids.length) return;

            updatePasteButton();

            $(collection).adaptTo("foundation-selections").clear();
        }
    });

    $(document).on("click", ".cq-xf-paste-activator", function(e) {
        e.preventDefault();

        var activator = $(this);
        var destParentPath = getDestPath(activator);
        var outputParams = [];
        var XF_PATH = "/content/experience-fragments";

        if (!destParentPath || !destParentPath.startsWith(XF_PATH)) {
            return;
        }

        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        $(window).on("beforeunload", closeBrowserWarning);

        var xfType = "experiencefragment", variationType = "variation", folderType = "folder";

        var promises = ids.map(function(item) {
            var collectionMeta = $(".foundation-collection-meta").last().data()
            var destType = collectionMeta.foundationCollectionMetaFolder ? folderType : xfType ;

            if(item.type == variationType && destType != xfType) {
                ui.notify("", Granite.I18n.get("Variations can only be placed directly under experience fragments."), "info");
                return null;
            }

            if(destType == xfType && item.type != variationType) {
                ui.notify("", Granite.I18n.get("Only variations can be placed directly under experience fragments."), "info");
                return null;
            }

            // check if we are copying a template which is stored in /conf
            var relativeTemplateParent = "settings/wcm/templates";
            if (item.path.indexOf("/conf") == 0
                && item.path.indexOf(relativeTemplateParent) > 0
                && destParentPath.indexOf(relativeTemplateParent) == -1) {
                destParentPath += "/" + relativeTemplateParent;
            }

            var outputData = {
                srcPath: item.path,
                destParentPath: destParentPath,
                before: "",
                shallow: false
            };
            outputParams.push(outputData);

            return $.ajax({
                url: COMMAND_URL,
                type: "POST",
                data: {
                    _charset_: "UTF-8",
                    cmd: "copyPage",
                    srcPath: item.path,
                    destParentPath: destParentPath,
                    before: "",
                    shallow: false
                }
            });
        });

        $.when.apply(null, promises)
            .always(function() {
                $(window).off("beforeunload", closeBrowserWarning);

                ui.clearWait();
            })
            .done(function() {

                triggerPasteCompletionEvent(arguments, outputParams);

                var target = activator.data("cqWcmPasteActivatorTarget");

                if (target) {
                    var api = $(target).adaptTo("foundation-collection");
                    if (api && "reload" in api) {
                        api.reload();
                        return;
                    }
                }

                var contentApi = $(".foundation-content").adaptTo("foundation-content");
                if (contentApi) {
                    contentApi.refresh();
                }
            }).fail(function(xhr) {
            if (xhr.status === 0 || xhr.readyState === 0) {
                // premature reload, do nothing
                return;
            }

            var title = Granite.I18n.get("Error");
            var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
            ui.alert(title, message, "error");
        });
    });

    $(document).on("foundation-contentloaded", function(e) {
        updatePasteButton(e.target);
    });

})(window, document, Granite, Granite.$);
