/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, window, $) {
    "use strict";

    var SETTINGS_CONTAINER_SELECTOR = ".dam-cardsize-settings-container";

    $(document).on("click", SETTINGS_CONTAINER_SELECTOR + "  coral-card", function(e) {
        var $this = $(this);
        var $settings = $this.closest(".dam-cardsize-setting");
        applyCurrentSettings($settings);
    });

    function applyCurrentSettings($settings) {
        var $cardItem = $("coral-masonry-item", $settings);
        if ($settings.hasClass("selected")) {
            // selection not changed
            return;
        }
        removeAllSelections();
        $cardItem.attr("selected", "");
        // mark current card selected
        $settings.addClass("selected");

        // set current settings to input elements
        $(SETTINGS_CONTAINER_SELECTOR + " input[name='dam.viewsettings']").attr("value",
            $settings.data("cardSettings"));
        $(SETTINGS_CONTAINER_SELECTOR + " input[name='dam.viewsettings.columnWidth']").attr("value",
            $settings.data("columnWidth"));
    }

    function removeAllSelections() {
        $(SETTINGS_CONTAINER_SELECTOR + " coral-masonry-item").removeAttr("selected", "");
        $(SETTINGS_CONTAINER_SELECTOR + " .dam-cardsize-setting").removeClass("selected");
    }
    $(document).on("click", SETTINGS_CONTAINER_SELECTOR + " input[type=radio]", function(clickEvent) {
        clickEvent.stopPropagation();
        var $this = $(this);
        var $settings = $this.closest(".dam-cardsize-setting");
        applyCurrentSettings($settings);
    });
    $(document).on("change", SETTINGS_CONTAINER_SELECTOR + " input[type=radio]", function(changeEvent) {
        changeEvent.stopPropagation();
        var $this = $(this);
        if ($this.prop("checked")) {
            var $settings = $this.closest(".dam-cardsize-setting");
            applyCurrentSettings($settings);
        }
    });
    $(document).on("focus", SETTINGS_CONTAINER_SELECTOR + " coral-masonry-item", function(event) {
        $(this).focusout();
        $(SETTINGS_CONTAINER_SELECTOR + " input[type=radio]").each(function() {
            if ($(this).is(":checked")) {
                $(this).focus();
            }
        });
    });
    $(document).on("focus", SETTINGS_CONTAINER_SELECTOR + " input[type=radio]", function(event) {
        $(SETTINGS_CONTAINER_SELECTOR + " coral-masonry-item").each(function() {
            $(this).attr("tabIndex", -1);
        });
    });
})(document, window, Granite.$);
