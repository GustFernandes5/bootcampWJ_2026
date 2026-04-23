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
(function(document, $) {
    "use strict";

    $(document).ready(function() {
        var $fulltext = $(".coral-Search--cqSearchPanel input[name$=fulltext]");
        var ns = ".fulltext";

        $(document).off("resetSearchFilters" + ns).on("resetSearchFilters" + ns, function(evt) {
            $fulltext.val("");
        });

        /**
         * Submit form when pressing enter in fulltext input field
         */
        $fulltext.keypress(function(e) {
            var keycode = Granite.Util.getKeyCode(e);
            var $tagList = document.querySelector(".granite-omnisearch-typeahead-tags");
            if (keycode === 13) {
                var $target = $(e.target);
                $fulltext.each(function() {
                    var $elem = $(this);
                    var ui = $(window).adaptTo("foundation-ui");
                    var isValid = true;
                    var minLength = $elem.data("minlength");

                    if (minLength && $elem.val().length < minLength) {
                        if ($target.attr("name") === $elem.attr("name")) {
                            e.preventDefault();
                            e.stopPropagation();

                            ui.alert(Granite.I18n.get("Error"), Granite.I18n.get("Please enter at least {0} characters.", minLength), "error");
                            isValid = false;
                            return;
                        } else {
                            $elem.val("");
                        }
                    }
                    var maxLength = $elem.data("maxlength");
                    if (maxLength && $elem.val().length > maxLength && $target === $elem) {
                        if ($target.attr("name") === $elem.attr("name")) {
                            e.preventDefault();
                            e.stopPropagation();

                            ui.alert(Granite.I18n.get("Error"), Granite.I18n.get("Please enter at most {0} characters.", maxLength), "error");
                            isValid = false;
                            return;
                        } else {
                            $elem.val("");
                        }
                    }

                    if (isValid && $tagList !== null) {
                        var tag = new Coral.Tag();
                        tag.label.innerText = $elem.val();
                        tag.name = $target.attr("name");
                        tag.value = $elem.val();
                        $tagList.items.add(tag);
                        $tagList.trigger("change");
                    }
                });
            }
        });

        /**
         * Reset search field
         */
        $fulltext.closest(".coral-Form-fieldwrapper").find("button").click(function() {
            $(this).closest(".coral-Form-fieldwrapper").find("input").val("").focus();
            $(this).closest("form").trigger("submit", [ true ]);
        });
    });
})(document, Granite.$);

// # sourceURL=fulltextPredicate.js
