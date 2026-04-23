/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2017 Adobe Systems Incorporated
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

(function ($, channel) {
    "use strict";

    var TEMPLATE_PICKER_SRC = "/mnt/overlay/cq/experience-fragments/content/commons/templatepicker.html";

    window.CQ = window.CQ || {};

    window.CQ.XF = CQ.XF || {};

    window.CQ.XF.adjustRequiredFields = function ($dialog) {
        $.validator.register({
            selector: '.xf-required-toggle',
            validate: function (el) {
                var value = el.val();
                var visible = el.is(":visible");

                if (!value && visible) {
                    return Granite.I18n.get('Please fill out this field.');
                } else {
                    el.setCustomValidity();
                    el.updateErrorUI();
                }
            }
        });
    };

    $(window).adaptTo("foundation-registry").register("foundation.form.response.parser", {
        selector: "*",
        contentType:"application/json",
        name:"foundation.form.json",
        handler: function(form, xhr, data) {
            // quickly check the data, see if it fits our structure
            if (typeof data["message"] === "undefined") {
                return false;
            }
            return {
                statusCode:xhr.status,
                message:data["message"]
            }
        }
    });

    channel.on("dialog-loaded", function (event) {
        var $dialog = event.dialog;

        var componentPathsField = $dialog.find("input[name='componentPaths']");
        var componentPaths = componentPathsField.length > 0 ? componentPathsField.val() : "";
        $.each(componentPaths.split("#"), function (idx, value) {
            if (Granite && Granite.Toggles && Granite.Toggles.isEnabled("CT_SITES-28337") && _g && _g.XSS) {
                value = _g.XSS.getXSSValue(value);
            }
            $dialog.append("<input type='hidden' value='" + value + "' name='componentPath'/>");
        });
        var $parentXfField = $("foundation-autocomplete.xf-parent-xf-path"),
            $parentFolderField = $("foundation-autocomplete.xf-parent-folder-path");

        $parentXfField.parent().hide();

        var $parentPathField = $("input[name='xfParentPath']");

        // Handle the parent path change - need to update the template picker with the new path
        channel.on("foundation-field-change", "foundation-autocomplete.pathfield", function (event) {
            var $field = $(event.target);
            var xfPath = $field.adaptTo("foundation-field").getValue();
            var newPickerSrc = TEMPLATE_PICKER_SRC + "?path=" + xfPath + "&type=web";

            var $templateSelectorField = $("foundation-autocomplete[name='variantTemplate']");
            $templateSelectorField.attr("pickersrc", newPickerSrc);

            var currentAction = $("coral-select[name='action']").val();
            $parentPathField.val(xfPath);
        });


        var selectedAction = $("coral-select[name='action']").val();
        channel.on("change", "coral-select[name='action']", function (event) {
            var newValue = $(event.target).val();
            if (newValue !== selectedAction) {
                selectedAction = newValue;
                [$parentXfField, $parentFolderField].map(function ($el) {
                    $el.parent().toggle();
                    $el.prop('disabled', function(i, value) { return !value; });
                });
                _disableHiddenFields();
            }
        });
        CQ.XF.adjustRequiredFields($dialog);
    });

    // Disable required fields in hidden sections to exclude them from form validation
    function _disableHiddenFields() {
        var showHideTargets = document.querySelectorAll("#xf-switcher-form .list-option-action-showhide-target");
        var requiredInputField, targetContainer;
        for (var i = 0; i < showHideTargets.length; i++) {
            targetContainer = showHideTargets[i];
            requiredInputField = targetContainer.querySelector(".xf-required-toggle");
            if (targetContainer.classList.contains("hide")) {
                requiredInputField.disabled = true;
            } else {
                requiredInputField.disabled = false;
            }
        }
    }

})(jQuery, jQuery(document));
