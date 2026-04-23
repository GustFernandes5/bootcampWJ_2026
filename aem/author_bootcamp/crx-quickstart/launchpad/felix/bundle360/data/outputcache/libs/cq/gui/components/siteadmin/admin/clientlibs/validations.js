/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2017 Adobe Systems Incorporated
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
(function (window, document, Granite, $) {
    "use strict";

    /**
     * Validator for form name fields.
     */
    var formNamePattern = /^[a-zA-Z0-9_\\.\\/:\\-]+$/;
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: '[data-validation="admin.formfieldname"]',
        validate: function(el) {
            var valid = el.value && formNamePattern.test(el.value);

            if (!valid) {
                return Granite.I18n.get("This field should only contain numbers, letters, dashes and underscores.");
            }
        }
    });

    /**
     * Validator for page names
     */
    var pageNamePattern = /^[a-zA-Z0-9_\-,]+$/;
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: '[data-foundation-validation~="admin.pagename"]',
        validate: function(el) {
            var valid = pageNamePattern.test(el.value) || el.value === "";

            if (!valid) {
                return Granite.I18n.get("This field must only contain letters, numbers, dashes, commas and underscores.");
            }
        }
    });

    /**
     * Validator for titles, letters, numbers, dashes, commas, underscores and spaces are allowed
     */
    var title = /^[a-zA-Z0-9_ *\-,]+$/;
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: '[data-foundation-validation~="admin.title"]',
        validate: function (el) {
            var valid = title.test(el.value) || el.value === "";
            if (!valid) {
                return Granite.I18n.get("This field must only contain letters, numbers, dashes, commas, underscores and spaces.");
            }
        }
    });

})(window, document, Granite, Granite.$);
