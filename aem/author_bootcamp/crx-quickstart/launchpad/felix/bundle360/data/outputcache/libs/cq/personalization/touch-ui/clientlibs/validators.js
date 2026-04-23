/*******************************************************************************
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
 ******************************************************************************/
(function(document, $) {
    "use strict";

    /**
     * Validator for page names
     */
    var pageNamePattern = /^[a-zA-Z0-9_\-,]+$/;
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: '[data-foundation-validation~="cq.personalization.pagename"]',
        validate: function(el) {
            var valid = pageNamePattern.test(el.value) || el.value === "";

            if (!valid) {
                return Granite.I18n.get("This field must only contain letters, numbers, dashes, commas and underscores.");
            }
        }
    });

})(document, Granite.$);