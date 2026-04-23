/*******************************************************************************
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
 ******************************************************************************/

;(function ($, ns, channel) {
    "use strict";

    var bbLabel = Granite.I18n.get("Building Block");
    var cancelLabel = Granite.I18n.get("Cancel");
    var convertLabel = Granite.I18n.get("Convert");
    var buttonLabel = Granite.I18n.get("Convert to building block");
    var relevantText = [];

    /**
     * Calculate relevant text for each editable.
     * @returns {Promise}
     */
    var calculateRelevantText = function (selections) {
        relevantText = [];
        var promises = selections.map(function (editable, index) {
            var text = editable.dom.text().trim();
            text = text.split(" ")[0];
            text = text != "" && text;
            if (text) {
                relevantText[index] = text;
            } else if (!relevantText.length) {
                return $.get(editable.path + ".json").always(function (data) {
                    var fileReference = data['fileReference'];
                    if (fileReference) {
                        var split = fileReference.split("/");
                        relevantText[index] = split[split.length - 1].split(".")[0];

                    }
                });
            }
        });
        return $.when.apply($, promises);
    };

    /**
     * Set focus in conversion dialog.
     */
    var setFocus = function () {
        window.setTimeout(function () {
            var firstInput = $("#blockTitle input[type='text']:first");
            firstInput.focus(function () {
                // Set cursor at the end of the input
                var self = this;
                window.setTimeout(function () {
                    self.selectionStart = self.selectionEnd = 10000;
                });
            });
            firstInput.focus();
        }, 200);
    };

    /**
     * Gets the array of selected paths in the order the components appear in the page.
     * @returns {Array.<Editable>}
     */
    var getSelection = function () {
        // Sort in the order of appearance in the page.
        var differentLevelSorted = ns.editables.filter(function (editable) {
            return !!ns.selection.selected.find(function (selectedEditable) {
                return selectedEditable.path == editable.path;
            });
        })
        // Sort siblings in order of appearance.
        var sameLevelSorted = differentLevelSorted.sort(function (editable1, editable2) {
            if (editable1.depth == editable2.depth) {
                return (editable1.dom.prevAll().filter(editable2.dom).length !== 0) ? 1 : -1;
            }
            return 0;
        });
        return sameLevelSorted;
    };

    /**
     * Opens dialog to enter building block name.
     * @param ui
     * @param autocompletedText
     */
    var openDialog = function (ui, autocompletedText, selections) {
        var promptHTML =
            '<div id="blockTitle" class="coral-Form coral-Form--vertical foundation-layout-util-maximized-container">' +
            '<div class="coral-Form-fieldwrapper">' +
            '<label class="coral-Form-fieldlabel">' + Granite.I18n.get("Title") + '</label>' +
            '<input is="coral-textfield" name="blockTitle" value="' + autocompletedText + '" class="coral-Form-field">' +
            '</div>' +
            '</div>';
        ui.prompt(bbLabel, promptHTML, "",
            [{
                text: cancelLabel,
                id: "no"
            }, {
                text: convertLabel,
                id: "blockTitleAccept",
                primary: true
            }],
            function (btnId) {
                if (btnId == "blockTitleAccept") {
                    var title = $('#blockTitle [name="blockTitle"]').val();
                    ui.wait();
                    $.post({
                        url: '/libs/cq/experience-fragments/content/buildingblock.build',
                        data: {
                            title: title != "" ? title : bbLabel,
                            selections: selections.map(function (editable) {
                                return editable.path;
                            })
                        }
                    }).success(function () {
                            ns.editables.getRoot().refresh();
                            channel.trigger("cq-xf-buildingblock-changed");
                        }
                    ).always(ui.clearWait)
                }
            });
    };

    var getAutocompleText = function (array) {
        for (var i = 0, len = array.length; i < len; i++) {
            if (array[i]) {
                var text = array[i];
                return text ? text : bbLabel;
            }
        }
        return bbLabel;
    }

    var convertToBb = function () {
        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        var selections = getSelection();
        var allAsyncCalls = calculateRelevantText(selections);
        allAsyncCalls.always(function () {
            openDialog(ui, getAutocompleText(relevantText), selections);
            ui.clearWait();
            setFocus();
        });
    };

    var DO_NOT_CONVERT = ["screens/core",
        "cq/experience-fragments/editor/components/experiencefragment",
        "cq/experience-fragments/editor/components/buildingblock",
        "wcm/foundation/components/responsivegrid",
        "wcm/foundation/components/responsivegrid/new",
        "dam/cfm/components/grid"];

    var convertAction = new ns.ui.ToolbarAction({
        name: "BBCONVERT",
        icon: "boxImport",
        text: buttonLabel,
        isNonMulti: false,
        execute: convertToBb,
        condition: function () {
            var hasOneRestrictedSelection = false;
            ns.selection.selected.forEach(function (editable) {
                var isInBuildingBlock = false, currentEditable = editable;
                var BB_TYPE = "cq/experience-fragments/editor/components/buildingblock";
                while (currentEditable.getParent()) {
                    if (currentEditable.getParent().type == BB_TYPE) {
                        isInBuildingBlock = true;
                        break;
                    }
                    currentEditable = currentEditable.getParent();
                }

                var hasBuildingBlocks = false;
                var setHasBuildingBlockChildren = function (editable) {
                    editable.getChildren().forEach(function (child) {
                        if (child.type == BB_TYPE) {
                            hasBuildingBlocks = true;
                        } else {
                            setHasBuildingBlockChildren(child);
                        }
                    });
                };
                setHasBuildingBlockChildren(editable);

                var isRestricted = DO_NOT_CONVERT.filter(function (type) {
                    return editable.type.indexOf(type) != -1;
                });
                if (isRestricted.length != 0 || isInBuildingBlock || hasBuildingBlocks) hasOneRestrictedSelection = true;
            })
            return hasOneRestrictedSelection == false;
        }
    });

    if (!ns.EditorFrame.editableToolbar) {
        channel.on("cq-layer-activated", function (event) {
            if (event.layer === "Edit") {
                ns.EditorFrame.editableToolbar.registerAction("BBCONVERT", convertAction);
            }
        });
    } else {
        ns.EditorFrame.editableToolbar.registerAction("BBCONVERT", convertAction);
    }

})(jQuery, Granite.author, jQuery(document));
/*******************************************************************************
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
 ******************************************************************************/

;(function ($, ns, channel) {
    "use strict";

    var ui = $(window).adaptTo("foundation-ui");
    var editAction = new ns.ui.ToolbarAction({
        name: "EDITMASTER",
        icon: "box",
        text: Granite.I18n.get("Go to main"),
        isNonMulti: true,
        execute: function (editable) {
            ui.wait();
            $.get(editable.path + ".json").success(function (data) {
                var masterPath = data["cq:masterBuildingBlockPath"];
                if (masterPath) {
                    var url = "/editor.html" + masterPath.split("/jcr:content")[0] + ".html";
                    var contextPath = Granite.HTTP.getContextPath();
                    window.open(contextPath ? contextPath + url : url);
                }
            }).always(ui.clearWait)
        },
        condition: function (editable) {
            return  editable.type == "cq/experience-fragments/editor/components/buildingblock" && editable.dom &&
                !editable.dom.find(".xf-master-building-block").length;
        }
    });

    if (!ns.EditorFrame.editableToolbar) {
        channel.on("cq-layer-activated", function (event) {
            if (event.layer === "Edit") {
                ns.EditorFrame.editableToolbar.registerAction("EDITMASTER", editAction);
            }
        });
    } else {
        ns.EditorFrame.editableToolbar.registerAction("EDITMASTER", editAction);
    }

})(jQuery, Granite.author, jQuery(document));
/*******************************************************************************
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
 ******************************************************************************/

;
(function ($, ns, channel) {

    var TITLE = Granite.I18n.get("Building blocks");
    var MSG = Granite.I18n.get("Are you sure you want to cancel the inheritance for this building block?");

    var RT_BUILDING_BLOCK = "cq/experience-fragments/editor/components/buildingblock";
    var RT_RESPONSIVE_GRID = "wcm/foundation/components/responsivegrid";

    ns.buildingBlocks = ns.buildingBlocks || {};
    ns.buildingBlocks.actions = ns.buildingBlocks.actions || {};

    var refreshReferences = function (masterPath) {
        ns.editables.filter(function (editable) {
            var attrName = "data-master-building-block-path";
            return editable.dom && editable.dom.find("[" + attrName + "]").attr(attrName) == masterPath;
        }).forEach(function (editable) {
            editable.refresh();
        });
    };

    var isMasterBuildingBlock = function (editable) {
        return editable.type == RT_BUILDING_BLOCK && editable.dom && !!editable.dom.find(".xf-master-building-block").length;
    };

    ns.buildingBlocks.actions.cancelInheritance = function (editable) {
        var ui = $(window).adaptTo("foundation-ui");
        ui.prompt(TITLE, MSG, "",
            [
                {
                    text: Granite.I18n.get("Cancel"),
                    id: "cancel"
                },
                {
                    text: Granite.I18n.get("Continue"),
                    id: "yes",
                    primary: true
                }
            ],
            function (btnId) {
                if (btnId === "yes") {
                    ui.wait();
                    $.post(editable.path, {
                        "sling:resourceType": RT_RESPONSIVE_GRID
                    }).success(function () {
                        editable.refresh();
                        if (isMasterBuildingBlock(editable)) {
                            refreshReferences(editable.path);
                            channel.trigger("cq-xf-buildingblock-changed");
                        }
                    }).error(function () {
                        ui.notify("", Granite.I18n.get("The building block content copy failed."), "warning");
                    }).always(ui.clearWait);
                }
            });
    }

    ns.buildingBlocks.actions.deleteBlock = function () {
        var editable = this;
        var path = editable.path;
        if (isMasterBuildingBlock(editable)) {
            refreshReferences(path);
            channel.trigger("cq-xf-buildingblock-changed");
        }
    };

})(jQuery, Granite.author, jQuery(document));
