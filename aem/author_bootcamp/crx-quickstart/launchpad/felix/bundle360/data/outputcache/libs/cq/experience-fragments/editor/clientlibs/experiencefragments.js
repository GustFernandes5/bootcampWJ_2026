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
(function (ns) {
    ns.experienceFragments = ns.experienceFragments || {};
})(Granite.author);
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

(function(ns) {

    ns.actions = ns.actions || {};

})(Granite.author.experienceFragments);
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
(function($, ns){

    var MSG_NO_FRAGMENT_PATH = Granite.I18n.get("The experience fragment doesn't have an associated variation");

    ns.experienceFragments.actions.editInNewTab = function() {
        var ui = $(window).adaptTo("foundation-ui");
        $.get(this.path + ".json")
            .then(function(response) {
                if (typeof response["fragmentPath"] !== "undefined") {
                    window.open(Granite.HTTP.externalize("/editor.html" + response["fragmentPath"] + ".html"));
                } else {
                    ui.notify("", MSG_NO_FRAGMENT_PATH , "notice");
                }
            });
    }

})(jQuery, Granite.author);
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


CQ = window.CQ || {};

(function(ns){

    /*
     The namespace for the Experience Fragments client libraries
     */
    ns.XF = {};

})(CQ);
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
    var DO_NOT_CONVERT = ["screens/core",
        "cq/experience-fragments/editor/components/experiencefragment",
        "cq/experience-fragments/editor/components/buildingblock",
        "wcm/foundation/components/responsivegrid/new"];

    // This action is copied to [0] with modifications, due to current design of personalization repo
    // [0] - https://git.corp.adobe.com/CQ/personalization/blob/master/content/jcr_root/libs/cq/personalization/touch-ui/clientlibs/targeteditor/js/layer/targetingActions.js
    var convertAction = new ns.ui.ToolbarAction({
        name: "XFCONVERT",
        icon: "filingCabinet",
        text: Granite.I18n.get("Convert to experience fragment variation"),
        isNonMulti: true,
        execute: function () {
            CQ.XF.convertToXf();
        },
        condition: function (editable) {
            var hasBuildingBlocks = false, isInBuildingBlock = false, fromTemplate = editable.isStructure();
            var currentEditable = editable;
            while (currentEditable.getParent()) {
                if (currentEditable.getParent().type == DO_NOT_CONVERT[2]) {
                    isInBuildingBlock = true;
                    break;
                }
                currentEditable = currentEditable.getParent();
            }

            var setHasBuildingBlockChildren = function (editable) {
                editable.getChildren().forEach(function (child) {
                    if (child.type == "cq/experience-fragments/editor/components/buildingblock") {
                        hasBuildingBlocks = true;
                    } else {
                        setHasBuildingBlockChildren(child);
                    }
                });
            };
            setHasBuildingBlockChildren(editable);

            var isRestricted = DO_NOT_CONVERT.filter(function(type){
                return editable.type.indexOf(type) != -1;
            });
            return isRestricted.length == 0 && !hasBuildingBlocks && !isInBuildingBlock && !fromTemplate;
        }
    });

    if (!ns.EditorFrame.editableToolbar) {
        channel.on("cq-layer-activated", function (event) {
            if (event.layer === "Edit") {
                ns.EditorFrame.editableToolbar.registerAction("XFCONVERT", convertAction);
            }
        });
    } else {
        ns.EditorFrame.editableToolbar.registerAction("XFCONVERT", convertAction);
    };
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


;(function ($, ns) {

    "use strict";

    var _author = Granite.author;

    ns.convertToXf = function () {
        var dialogUrl = Granite.HTTP.externalize("/libs/cq/experience-fragments/content/v2/conversion.html/libs/cq/experience-fragments/content/v2/conversion/converter"),
            dlg = new _author.ui.Dialog({
                getConfig: function () {
                    return {
                        src: dialogUrl,
                        loadingMode: "auto",
                        layout: "auto"
                    }
                },
                getRequestData: function() {
                    return {
                        currentPage: _author.ContentFrame.contentURL,
                        componentPaths:_author.selection.selected.map(function(e) { return e.path}).join("#"),
                        referrer:_author.ContentFrame.getContentPath()
                    }
                },
                onSuccess: function() {
                    _author.ContentFrame.reload();
                },
                onReady: function(){
                    var $dialog = _author.DialogFrame.currentFloatingDialog;
                    var componentPaths = _author.selection.selected.map(function(e) { return e.path});
                    var isStructure = _author.selection.selected[0].isStructure();
                    var $form = $dialog.find("form");

                    $.each(componentPaths, function(idx, value) {
                       $form.append("<input type='hidden' value='"+value+"' name='componentPath'/>");
                    });

                    $form.append("<input type='hidden' value='" + isStructure + "' name='isStructure'/>")
                    CQ.XF.adjustRequiredFields($form);
                }
            });

        _author.DialogFrame.openDialog(dlg);
    };

})(jQuery, CQ.XF);
