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

    // @deprecated since 6.3. Please use /libs/cq/gui/components/coral/common/form/tagfield RT instead.

    var rel = ".js-cq-TagsPickerField";
    var rel2 = ".tagspicker";

    var registry = $(window).adaptTo("foundation-registry");

    var requiredString;
    function getRequiredString() {
        if (!requiredString) {
            requiredString = Granite.I18n.get("Please fill out this field.");
        }
        return requiredString;
    }

    var tagsPickerSelector = [
        ".coral-PathBrowser.js-cq-TagsPickerField + .coral-TagList.js-TagsPickerField-tagList",
        ".coral-PathBrowser.js-cq-TagsPickerField .coral-InputGroup-input.js-coral-pathbrowser-input"
    ];

    function defaultShowMessage(field, message) {
        field.nextAll(".coral-Form-fieldinfo").addClass("u-coral-screenReaderOnly");

        var error = field.data("foundation-validation.internal.error");

        if (error) {
            var safeError = $("<div>").text(error).html(); // Sanitizing the error message
            var tooltip = $(safeError).data("foundation-validation.internal.error.tooltip");
            tooltip.content.innerHTML = message;

            if (!error.parentNode) {
                field.after(error, tooltip);
            }
        } else {
            error = new Coral.Icon();
            error.icon = "alert";
            error.classList.add("coral-Form-fielderror");

            tooltip = new Coral.Tooltip();
            tooltip.variant = "error";
            tooltip.placement = field.closest("form").hasClass("coral-Form--vertical") ? "left" : "bottom";
            tooltip.target = error;
            tooltip.content.innerHTML = message;

            $(error).data("foundation-validation.internal.error.tooltip", tooltip);

            field.data("foundation-validation.internal.error", error);
            field.after(error, tooltip);
        }
    }

    function defaultClearMessage(field) {
        var error = field.data("foundation-validation.internal.error");
        if (error) {
            var safeError = $("<div>").text(error).html(); // Sanitizing the error message
            var tooltip = $(safeError).data("foundation-validation.internal.error.tooltip");
            tooltip.hide();
            tooltip.remove();

            error.remove();
        }

        field.nextAll(".coral-Form-fieldinfo").removeClass("u-coral-screenReaderOnly");
    }

    function queryTagListPicker(element) {
        var tagList = element;

        // Verify if the element = input
        if (!tagList.classList.contains("coral-TagList")) {
            tagList = $(element)
                .parents(".coral-PathBrowser.js-cq-TagsPickerField")
                .nextAll(".coral-TagList.js-TagsPickerField-tagList")[0];
        }

        return tagList;
    }

    registry.register("foundation.adapters", {
        type: "foundation-field",
        selector: ".coral-TagList.js-TagsPickerField-tagList",
        adapter: function(el) {
            var field = $(el)
                .prevAll(".coral-PathBrowser.js-cq-TagsPickerField")
                .find(".coral-InputGroup-input.js-coral-pathbrowser-input")[0];

            if (field) {
                return {
                    isRequired: function() {
                        return field.required;
                    },
                    setRequired: function(value) {
                        field.required = value;
                    }
                };
            }
        }
    });

    // Validator for required of TagsPicker
    registry.register("foundation.validation.validator", {
        selector: tagsPickerSelector.join(", "),
        validate: function(element) {
            var tagList = queryTagListPicker(element);

            // Check required attribute
            if (tagList.hasAttribute("aria-required") && tagList.querySelectorAll(".coral-TagList-tag").length === 0) {
                return getRequiredString();
            }
        },
        show: function(element, message) {
            var field = $(queryTagListPicker(element));

            var fieldAPI = field.adaptTo("foundation-field");
            if (fieldAPI && fieldAPI.setRequired) {
                fieldAPI.setRequired(true);
            }

            defaultShowMessage(field, message);
        },
        clear: function(element) {
            var field = $(queryTagListPicker(element));

            var fieldAPI = field.adaptTo("foundation-field");
            if (fieldAPI && fieldAPI.setRequired) {
                fieldAPI.setRequired(false);
            }

            defaultClearMessage(field);
        }
    });

    CUI.PathBrowser.register("optionLoader", {
        name: "cq.tagbrowser.optionloader",
        handler: function(searchFor, callback) {
            $.get(this.$element.data("browserpath") + ".tags.json",
                {
                    suggestByTitle: searchFor,
                    rootPath: this.$element.data("root-path"),
                    start: 0,
                    limit: 50,
                    count: false,
                    _charset_: "UTF-8",
                    replicationStateRequired: false
                },
                function(data) {
                    var tags = data.tags;
                    var result = [];
                    for (var i = 0; i < tags.length; i++) {
                        result.push(tags[i]);
                    }
                    if (callback) {
                        callback(result);
                    }
                }, "json");
            return false;
        }
    });
    CUI.PathBrowser.register("optionValueReader", {
        name: "cq.tagbrowser.optionValueReader",
        handler: function(value) {
            return value.path;
        }
    });
    CUI.PathBrowser.register("optionTitleReader", {
        name: "cq.tagbrowser.optionTitleReader",
        handler: function(value) {
            return value.titlePath;
        }
    });
    CUI.PathBrowser.register("optionRenderer", {
        name: "cq.tagbrowser.optionRenderer",
        handler: function(iterator, index) {
            var value = this.options.options[index];
            var titleMarkup = "";
            if (this.options.showTitles && this.options.optionDisplayStrings[index] && this.options.optionDisplayStrings[index].length > 0) {
                titleMarkup = this.options.optionDisplayStrings[index];
            }

            return $("<li>", {
                "class": "coral-SelectList-item coral-SelectList-item--option",
                "data-value": value
            }).text(titleMarkup);
        }
    });
    CUI.PathBrowser.register("autocompleteCallback", {
        name: "cq.tagbrowser.autocompleteCallback",
        handler: function(searchFor) {
            var self = this;
            var def = $.Deferred();
            if (self.options.optionLoader) {
                var loader = {
                    loadOptions: self.optionLoader
                };
                var loaderDef = $.Deferred();
                loaderDef.promise(loader);
                loader.done(
                    function(object) {
                        if ($.isFunction(object.promise)) {
                            object.done(
                                function(object) {
                                    // do not send searchFor to rebuildOptions to avoid further filtering of tag results CQ:69492
                                    self._rebuildOptions(def, "", object);
                                }
                            );
                        } else {
                            self._rebuildOptions(def, "", object);
                        }
                    }
                );
                var results = loader.loadOptions(searchFor, function(data) {
                    loaderDef.resolve(data);
                });
                if (results) {
                    loaderDef.resolve(results);
                }
            }
            return def.promise();
        }
    });

    /*
     * Add a coral-TagList-tag to the coral-TagList.
     */
    function addTag(tag, $tagList) {
        var fieldName = $tagList.data("fieldname");
        var $existing = $tagList.find("input[name='" + fieldName + "'][value='" + tag.tagID + "']");
        var patchMode = $tagList.hasClass("cq-TagList--patchMode");
        var value = patchMode ? "+" + tag.tagID : tag.tagID;
        if ($existing.length === 0) {
            var $listItem = $('<li role="option" aria-selected="true" class="coral-TagList-tag coral-TagList-tag--multiline"></li>').attr("title", tag.titlePath);
            var $button = $('<button class="coral-MinimalButton coral-TagList-tag-removeButton" type="button"></button>').attr("title", Granite.I18n.get("Remove"));
            var $icon = $('<i class="coral-Icon coral-Icon--sizeXS coral-Icon--close"></i>');
            var $label = $('<span class="coral-TagList-tag-label"></span>').text(tag.titlePath);
            var $input = $('<input type="hidden"/>').attr("name", fieldName).attr("value", value);

            $button.append($icon);
            $listItem.append($button).append($label).append($input);
            $tagList.append($listItem);

            $tagList.trigger("itemadded");
        }
    }

    /*
     * Handle tag deletion.
     */
    $(document).on("click", rel + " ~ .coral-TagList .coral-TagList-tag-removeButton", function(e) {
        var $tag = $(e.target).closest(".coral-TagList-tag");
        var $tagList = $tag.parent(".coral-TagList");
        $tag.remove();

        $tagList.trigger("itemremoved");
    });

    /*
     * Handle tag deletion in patch mode
     */
    $(document).on("itemremoved", ".cq-TagList--patchMode", function(event, item) {
        var $tagList = $(this);
        var name = $tagList.data("fieldname");
        var value = item.value.replace("+", "-");

        var $input = $('<input type="hidden" name="' + name + '" value="' + value + '"/>');

        $tagList.append($input);
    });

    $(document).on("itemadded itemremoved", tagsPickerSelector[0], function() {
        var api = $(this).adaptTo("foundation-validation");
        if (api) {
            api.checkValidity();
            api.updateUI();
        }
    });

    $(document).on("foundation-contentloaded", function(event) {
        var $target = $(event.target);
        var $pathBrowser = $target.find(rel + ".coral-PathBrowser");

        $pathBrowser.each(function() {
            var tagBrowser = $(this).data("pathBrowser");

            /**
             * Handle selections from the PathBrowser picker
             */
            tagBrowser.$picker.off("coral-pathbrowser-picker-confirm" + rel2).on("coral-pathbrowser-picker-confirm" + rel2, function(e) {
                var $input = tagBrowser.inputElement;
                var selections = $(this).find(".coral-ColumnView").data("columnView").getSelectedItems();

                if (selections.length > 0) {
                    $.each(selections, function() {
                        var selectedElem = this.item;
                        var $tagList = tagBrowser.$element.siblings(".coral-TagList.js-TagsPickerField-tagList");
                        var tag = {
                            titlePath: selectedElem.data("titlepath"),
                            tagID: selectedElem.data("id")
                        };
                        addTag(tag, $tagList);
                    });
                    $($input).val("");
                    $(".coral-ColumnView-item.is-active.is-selected", $(this)).toggleClass("is-active is-selected");
                }
            });

            /**
             * Handle type-in from the PathBrowser textfield
             */
            tagBrowser.dropdownList.off("selected" + rel2).on("selected" + rel2, function(e) {
                var $pathBrowser = $(this).closest(rel + ".coral-PathBrowser");
                $.get(e.selectedValue + ".tag.json",
                    {},
                    function(data) {
                        if (data !== undefined) {
                            var $tagList = $pathBrowser.siblings(".coral-TagList.js-TagsPickerField-tagList");
                            addTag(data, $tagList);
                            $pathBrowser.find(".js-coral-pathbrowser-input").val("");
                        } else {
                            $pathBrowser.addClass("is-invalid");
                            $pathBrowser.focus();
                        }
                    },
                    "json");
            });

            /**
             * Handle autocreation of tags from the PathBrowser textfield
             */
            tagBrowser.inputElement.off("keypress" + rel2).on("keypress" + rel2, function(e) {
                var $pathBrowser = $(this).closest(rel + ".coral-PathBrowser");

                if (e.keyCode === 13) {
                    e.preventDefault();
                    var $tagList = $pathBrowser.siblings(".coral-TagList.js-TagsPickerField-tagList");
                    var tag = {
                        titlePath: $(this).val(),
                        tagID: $(this).val()
                    };
                    var allowCreate = $tagList.data("allowcreate");
                    if (allowCreate) {
                        addTag(tag, $tagList);
                    }
                    $(this).val("");
                }
            });
        });
    });
})(window, document, Granite, Granite.$);
