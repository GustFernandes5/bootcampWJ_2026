/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

;(function ($, ns, channel) {
    'use strict';

    var masterProperty = 'data-xf-master-variation-path';
    var masterPropertySelector = "[" + masterProperty + "]";

    $(function () {
        // Attach click handler to console edit button
        channel.on("click", ".xf-edit-master-variation", function() {
            var url = ""
            var selectedItem = $('.xf-console-view,#granite-omnisearch-result').find(".foundation-selections-item.is-selected");
            var selectedItemPropertyValue = selectedItem.attr(masterProperty);

            if (selectedItemPropertyValue) {
                url = selectedItemPropertyValue;
            } else {
                url = selectedItem.find(masterPropertySelector).attr(masterProperty);
            }
            if (new URL(url, document.baseURI).origin !== "null") {
                window.open(url);
            }
        });
    });

})(jQuery, Granite.author, $(document));
/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

(function ($, ns, channel) {

    var ui = $(window).adaptTo("foundation-ui");
    var smExportedProperty = "postId";
    var targetExportedProperty = "cq:targetOfferId";

    var target = Granite.I18n.get("Target");
    var targetMessage = Granite.I18n.get("The <b>Adobe Target</b> offer(s) could not be deleted. Deleting the experience fragment variation(s) will make the offer(s) not look as expected in <b>Adobe Target</b>.<br>Are you sure you want to delete the experience fragment variation(s)?");


    function createEl(name) {
        return $(document.createElement(name));
    }

    var deleteText, forceDeleteText, cancelText;

    function getDeleteText() {
        if (!deleteText) {
            deleteText = Granite.I18n.get("Delete");
        }
        return deleteText;
    }

    function getForceDeleteText() {
        if (!forceDeleteText) {
            forceDeleteText = Granite.I18n.get("Force Delete");
        }
        return forceDeleteText;
    }

    function getCancelText() {
        if (!cancelText) {
            cancelText = Granite.I18n.get("Cancel");
        }
        return cancelText;
    }

    function getHasPropertyUrl(path, property) {
        var url = "/bin/querybuilder.json?path=" + path +
            "&property=" + property + "&property.operation=exists"
        return url;
    }

    function getReferencesStatusUrl(path) {
        return "/bin/wcm/references.json?predicate=wcmcontent&path=" + path;
    };

    function getHasChildrenUrl(path) {
        return "/bin/querybuilder.json?type=cq:Page&path=" + path;
    }

    function deletePages(collection, paths) {
        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        $.ajax({
            url: Granite.HTTP.externalize("/bin/wcmcommand"),
            type: "POST",
            data: {
                _charset_: "UTF-8",
                cmd: "deletePage",
                path: paths,
                force: true,
                checkChildren: true
            },
            success: function () {
                ui.clearWait();
                var api = collection.adaptTo("foundation-collection");
                var layoutConfig = collection.data("foundationLayout");
                // In column layout the collection id may represent a preview column belonging to a deleted item.
                if (layoutConfig && layoutConfig.layoutId === "column") {
                    var previewShown = $("coral-columnview-preview").length > 0;

                    if (previewShown) {
                        if (api && "load" in api) {
                            var id = paths[0];
                            if (id) {
                                var parentId = id.substring(0, id.lastIndexOf('/')) || '';
                                if (parentId != '') {
                                    api.load(parentId);
                                }
                            }
                        }
                    }
                    Coral.commons.nextFrame(function () {
                        if (api && "reload" in api) {
                            api.reload();
                        }
                    });
                    return;
                }
                if (api && "reload" in api) {
                    api.reload();
                    return;
                }
                var contentApi = $(".foundation-content").adaptTo("foundation-content");
                if (contentApi) {
                    contentApi.refresh();
                }
            }
        });
    };


    function deleteExperienceFragments($collection, paths) {
        var noOfTargetExported = 0, noOfSocialMediaExported = 0, noOfReferences = 0, noOfChildren = 0;
        var targetExportedList = [];
        var promiseList = [];
        ui.wait();
        paths.forEach(function (path) {
            var targetPromise = $.get(getHasPropertyUrl(path, targetExportedProperty));
            promiseList.push(targetPromise);
            targetPromise.success(function (data) {
                if (data && data.results > 0) {
                    noOfTargetExported += data.results;
                    targetExportedList = targetExportedList.concat(data.hits);
                }
            });
            var smPromise = $.get(getHasPropertyUrl(path, smExportedProperty));
            promiseList.push(smPromise);
            smPromise.success(function (data) {
                if (data && data.results > 0) {
                    noOfSocialMediaExported += data.results;
                }
            });
            var hasReferencesPromise = $.get(getReferencesStatusUrl(path));
            promiseList.push(hasReferencesPromise);
            hasReferencesPromise.success(function (data) {
                if (data && data.pages && data.pages.length > 0) {
                    noOfReferences += data.pages.length;
                }
            });
            var hasChildrenPromise = $.get(getHasChildrenUrl(path));
            promiseList.push(hasChildrenPromise);
            hasChildrenPromise.success(function (data) {
                if (data && data.results > 0) {
                    noOfChildren += data.results;
                }
            });

        });
        $.when.apply($, promiseList).always(function () {
            ui.clearWait();
            if (!noOfTargetExported && !noOfSocialMediaExported && !noOfReferences && !noOfChildren) {
                deletePages($collection, paths);
            } else {
                var message = "";
                if (noOfReferences !== 0) {
                    message += Granite.I18n.get("Selected items are referenced by {0} item(s). ", noOfReferences);
                }
                if (noOfChildren !== 0) {
                    message += Granite.I18n.get("Upon deletion, {0} child pages will also be deleted.", noOfChildren > 20 ? "20+" : noOfChildren);
                }
                if (noOfSocialMediaExported) {
                    message += " <br> " + Granite.I18n.get("Selected items include {0} exported experience fragment variation(s) to <b>social media networks</b>.", noOfSocialMediaExported);
                }
                if (noOfTargetExported) {
                    message += " <br> " + Granite.I18n.get("Selected items include {0} exported experience fragment variation(s) to <b>Adobe Target</b>.", noOfTargetExported);
                }

                ui.prompt(getDeleteText(), message, "notice", [{
                    text: getCancelText()
                }, {
                    text: getForceDeleteText(),
                    warning: true,
                    handler: function () {
                        if (noOfTargetExported) {
                            ui.wait();
                            var failedDeleteInTargetPaths = [], deleteInTargetPromises = [];
                            targetExportedList.forEach(function (value) {
                                var exportedPromise = CQ.ExperienceFragments
                                    .TargetExporter
                                    .deleteOffer(value.path.replace("/jcr:content", "", true)
                                        .replace("/cq:targetMetadata", "", true)
                                        .replace("/cq:targetMetadataJson", "", true))
                                    .fail(function () {
                                        failedDeleteInTargetPaths.push(value);
                                    });
                                deleteInTargetPromises.push(exportedPromise);
                            });
                            $.when.apply($, deleteInTargetPromises).always(function () {
                                ui.clearWait();
                                if (failedDeleteInTargetPaths.length > 0) {
                                    ui.prompt(target, targetMessage, "notice", [{
                                        text: getCancelText()
                                    }, {
                                        text: getForceDeleteText(),
                                        warning: true,
                                        handler: function () {
                                            deletePages($collection, paths);
                                        }
                                    }]);
                                } else {
                                    deletePages($collection, paths);
                                }

                            });
                        } else {
                            deletePages($collection, paths);
                        }
                    }
                }]);
                noOfReferences = noOfExported = noOfChildren = 0;
            }
        })
    }

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "cq.wcm.experience-fragments.delete",
        handler: function (name, el, config, collection, selections) {
            var message = createEl("div");

            var intro = createEl("p").appendTo(message);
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
            ui.prompt(getDeleteText(), message.html(), "notice", [{
                text: getCancelText()
            }, {
                text: getDeleteText(),
                warning: true,
                handler: function () {
                    var paths = selections.map(function (v) {
                        return $(v).data("foundationCollectionItemId");
                    });
                    deleteExperienceFragments($(collection), paths);
                }
            }]);
        }
    });

})(jQuery, Granite.author, $(document));
/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2018 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

(function ($, ns, channel) {

    $(function () {

        var CONDITION = "foundation.collection.action.activecondition";
        var NAME = "cq.xf.targetexport.condition";

        var targetUpdateAction = "cq-xf-admin-actions-targetupdate";
        var targetExportAction = "cq-xf-admin-actions-targetexport";

        var isInActionList = function (actionList, name) {
            return actionList.indexOf(name) > -1;
        };

        var getActions = function (element) {
            var actionsElSelector = "meta.foundation-collection-quickactions";
            var actionsAttribute = "foundation-collection-quickactions-rel"
            return $(element).find(actionsElSelector).data(actionsAttribute);
        };

        var registry = $(window).adaptTo("foundation-registry");

        /* "Export To Target" action is available when selecting both exportable variations
        and already exported variations in a multiple export process. */
        registry.register(CONDITION, {
            name: NAME,
            handler: function (name, el, config, collection, selections) {
                var actionList, canBeExported = true, onlyUpdates = true;
                selections.forEach(function (item) {
                    actionList = getActions(item);
                    if (isInActionList(actionList, targetExportAction)) {
                        onlyUpdates = false;
                    }
                    if (!(isInActionList(actionList, targetExportAction) ||
                            isInActionList(actionList, targetUpdateAction))) {
                        canBeExported = false;
                    }
                });
                return onlyUpdates ? false : canBeExported;
            }
        });

    });

})(jQuery, Granite.author, $(document));
