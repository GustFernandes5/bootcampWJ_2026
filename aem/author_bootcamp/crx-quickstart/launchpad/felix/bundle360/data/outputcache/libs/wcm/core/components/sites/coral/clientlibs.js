(function (Granite) {
    'use strict';

    var FORM_SELECTOR = 'cq-common-createfolderform';
    var TITLE_FIELD_NAME = './jcr:title';
    var NAME_FIELD_NAME = ':name';
    var NAME_FIELD_SELECTOR = '#' + FORM_SELECTOR + ' input[name=\':name\']';
    var NON_VALID_CHARS = '%/\\:*?\"[]|\n\t\r. #{}^;+';
    var replacementChar = '-';
    var _ALLOWED_FILENAME_CHARS = /^[a-zA-Z0-9_\-,]+$/
    var alert;

    /**
     * Checks if the given name is valid or not.
     * The name is checked for not having any characters preset in the set of NON_VALID_CHARS.
     * If the name contains any character from the list of non valid characters,
     * then it is reported as an invalid name, otherwise as a valid name.
     * @param name the name to be checked for validity
     * @returns {boolean} true if the name is  valid, false otherwise
     */
    function isValid(name) {
        for (var i = 0; i < name.length; i++) {
            if (NON_VALID_CHARS.indexOf(name[i]) >= 0
                || name.charCodeAt(i) > 127) {
                return false;
            }
        }
        return true;
    }

    /**
     * Returns a valid name formed from the given text string.
     * The given text string is checked for validity using the isValid() function.
     * If it is found to be valid, then it as returned as is, otherwise
     * all invalid characters present in the text string are replaced by the
     * replacement character and the new string is returned.
     * @param text the string to be used for generating the name
     * @returns {string} a valid name string
     */
    function getValidName(text) {
        if (isValid(text)) {
            return text;
        }
        var name = '';
        for (var i = 0; i < text.length; i++) {
            if (isValid(text[i])) {
                name += text[i];
            } else {
                name += replacementChar;
            }
        }
        return name;
    }

    /**
     * Fills the name field of the form ( create dialog form) with a valid name
     * formed from the given value
     * @param value the value to be used for forming the name.
     */
    function fillNameField(value) {
        var nameField = document.querySelector(NAME_FIELD_SELECTOR);
        nameField.value = getValidName(value);
    }

    /**
     * Conditionally displays an alert warning to the user.
     * If the given value is valid name as determined by the isValid() function,
     * then nothing is done ( if the alert was already displayed it is not removed).
     * Else if the given value is an invalid name as determined by the isValid() function,
     * and currently no alert has been given to the user, then the alert is shown.
     * @param value the value to be checked for being a valid name or not.
     */
    function checkAndShowAlert(value) {
        if (!isValid(value) && !document.body.contains(alert)) {
            if (!alert) {
                alert = new Coral.Alert();
                alert.variant = 'warning';
                alert.content = new Coral.Alert.Content();
                alert.content.textContent = Granite.I18n.get("The name must use characters matching the following regular expression {0}. Invalid characters were replaced by {1}",
                    [ _ALLOWED_FILENAME_CHARS, "-" ]);
                alert.header = new Coral.Alert.Header();
            }

            var nameElementParent = document.querySelector(NAME_FIELD_SELECTOR).parentNode;
            alert.style.width = nameElementParent.getBoundingClientRect().width + "px";
            nameElementParent.appendChild(alert);
        }
    }

    document.addEventListener('input', function (event) {
        var form = document.getElementById(FORM_SELECTOR);
        if (form != null && form.contains(event.target)) {
            var name = event.target.getAttribute('name');
            if (name === TITLE_FIELD_NAME || name === NAME_FIELD_NAME) {
                var value = event.target.value;
                fillNameField(value);
                checkAndShowAlert(value);
            }
        }
    });

})(Granite);
/**
 * Lazy loading of thumbnails in the Sites Admin Console Column View.
 *
 * The thumbnails are first displayed with an img tag that contains
 * as it's source the SVG interpretation of the
 * Spectrum-Icon-18-WebPage icon, together with a 'data-thumbnail-url'
 * attribute with the correct thumbnail URL.
 *
 * The "granite-columnview:initial-load-complete" event is triggered
 * when the lazy loading of columns has been successfully completed.
 * After this event, we lazy load the associated thumbnails of the
 * column view items by changing the value in 'data-thumbnail-url'
 * to the src value.
 *
 * We account for 'foundation-collection-navigate' and
 * 'foundation-contentloaded' events to assure consistency when
 * lazy loading the thumbnails.
 *
 * We account for changes in the column view by adding or removing
 * items due to create, copy or move actions. This can be expressed
 * by event `coral-collection:change`, triggers whenever a collection
 * is changed either appended or deleted.
 */
(function (jquery) {
    'use strict';

    /** @type {JQueryStatic} */
    var $ = jquery;

    /**
     * Load the lazy images. Only load the images residing inside the target element, instead of searching for whole document.
     * @param {HTMLElement} targetEl target container element inside which lazy images needs to be loaded.
     */
     function loadLazyImages(targetEl) {
        if (targetEl) {
            var lazyImages = Array.from(targetEl.querySelectorAll('img.is-thumbnail-lazy-loaded'));
            lazyImages.forEach(function(lazyImage) {
                var src = lazyImage.dataset.thumbnailUrl;
                lazyImage.setAttribute("src", src);
                delete lazyImage.dataset.thumbnailUrl;
                lazyImage.classList.remove("is-thumbnail-lazy-loaded");
            });
        }
    }

    $(document).on("granite-columnview:initial-load-completed", ".foundation-collection", function (event) {
        var collectionEl = event.target;
        var collection = $(collectionEl);

        // add listeners after initial load.
        collection.on("foundation-contentloaded", function(e) {
            loadLazyImages(e.target);
        });

        collection.on("foundation-collection-navigate", function(e) {
            loadLazyImages(e.target);
        });

        collection.on("coral-collection:change", function(e) {
            loadLazyImages(e.target);
        });
        loadLazyImages(collectionEl);
    });
})(Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2024 Adobe Systems Incorporated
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
(function (document, $) {
    "use strict";

    var FT_FOR_CREATE_LIVE_COPY_ASYNC_BIN_ASYNCCOMMAND_CALL = "FT_SITES-381";
    var CT_ASSETS_CONSOLE_REDIRECT = "CT_ASSETS-45399";
    var FT_SITES_27979 = "FT_SITES-27979";

    // If the feature toggle is not enabled for create live copy async, just return so the script does not execute at all
    if (!Granite.Toggles.isEnabled(FT_FOR_CREATE_LIVE_COPY_ASYNC_BIN_ASYNCCOMMAND_CALL)) {
        return;
    }

    MSM.CreateLiveCopy = MSM.CreateLiveCopy || (function () {
        var self = {};
        var ui = $(window).adaptTo("foundation-ui");

        /**
         * Executes the create live copy command
         */
        self.doCreateLiveCopy = function (createLiveCopyParams) {
            var completionPath = "/sites.html/content";

            if(createLiveCopyParams.srcPath) {
                var parentFolder = createLiveCopyParams.srcPath.substr(0, createLiveCopyParams.srcPath.lastIndexOf('/'));

                if (Granite.Toggles.isEnabled(CT_ASSETS_CONSOLE_REDIRECT)
                    && createLiveCopyParams.srcPath.startsWith("/content/dam")) {
                    completionPath = "/assets.html" + parentFolder;
                }

                if (Granite.Toggles.isEnabled(FT_SITES_27979)) {
                    if (createLiveCopyParams.srcPath.startsWith("/content/experience-fragments")) {
                        completionPath = "/aem/experience-fragments.html" + parentFolder;
                    } else if (!createLiveCopyParams.srcPath.startsWith("/content/dam")) {
                        completionPath = "/sites.html" + parentFolder;
                    }
                }
            }

            _sendCreateLiveCopyXHR(createLiveCopyParams, function (data, textStatus, jqXHR) {
                _showCreateLiveCopyResultNotification(1, 0, 1, completionPath);
            }, function (jqXHR, textStatus, errorThrown) {
                _showCreateLiveCopyResultNotification(1, 1, 0, completionPath, _getErrorMessage(jqXHR));
            });
        };

        var _sendCreateLiveCopyXHR = function (createLiveCopyParams, successHandler, errorHandler) {
            if (!createLiveCopyParams.action) {
                return;
            }

            var params = {};

            params[MSM.MSMCommons.Constants.PARAM_OPERATION] = createLiveCopyParams.operation;
            params["srcPath"] = createLiveCopyParams.srcPath;
            params["destPath"] = createLiveCopyParams.destPath;
            params["title"] = createLiveCopyParams.title;
            params["label"] = createLiveCopyParams.label;
            params["cq:rolloutConfigs"] = createLiveCopyParams.rolloutConfigs;
            if (createLiveCopyParams.isShallow) {
                params["shallow"] = true;
            }
            params["jobType"] = createLiveCopyParams.jobType;
            params["cmd"] = createLiveCopyParams.cmd;
            params["_charset_"] = "utf-8";
            params["reportSchedule"] = createLiveCopyParams.status;
            if (createLiveCopyParams.time != null) {
                params["scheduleDate"] = createLiveCopyParams.time;
            }


            $.ajax({
                type: "POST",
                url: createLiveCopyParams.action,
                traditional: true,
                data: params
            }).done(successHandler).fail(errorHandler);
        };

        var _showCreateLiveCopyResultNotification = function (total, error, success, completionPath, responseText) {
            if (error + success >= total) {
                ui.clearWait();
                var successMessage = Granite.I18n.get("The Async Job has been posted successfully");

                MSM.MSMCommons.updateSelection([]);

                if (error === 0) {
                    ui.notify("", successMessage, "success");
                    setTimeout(function () {
                        window.location.href = completionPath;
                    }, 1000);
                } else {
                    ui.notify("", Granite.I18n.get("Create Live Copy operation failed because of {0}", [responseText]), "error");
                }
            }
        };

        var _getErrorMessage = function (jqXHR) {
            var parser = new DOMParser();
            var doc = parser.parseFromString(jqXHR.responseText, 'text/html');
            var messageDiv = doc.getElementById('Message');
            var messageText = messageDiv ? messageDiv.textContent : null;
            return messageText;
        }
        /**
         * Initializes the dialog
         */
        self.initDialog = function () {

            $("#aem-sites-create-live-copy-schedule-dialog").off("click").on("click", function (event) {
                var dialog = $("#aem-sites-schedule-dialog");
                if (dialog.length) {
                    dialog[0].show();
                }
                event.preventDefault();
            });

            $(".schedule-done").off("click").on("click", function (event) {
                ui.wait();
                var $form = $("#aem-sites-create-live-copy-schedule-dialog").parents("form");
                var title = $form.find("input[name=title]").val();
                var label = $form.find("input[name=label]").val();
                var srcPath = $form.find("input[name=srcPath]").val();
                var destPath = $form.find("input[name=destPath]").val();
                var isShallow = $("coral-checkbox.cq-siteadmin-admin-createlivecopy-excudesubpages[checked]").length > 0;

                var rolloutConfigs = [];
                $("coral-tag").each(function (index, item) {
                    if ($(item).val()) {
                        rolloutConfigs.push($(item).val());
                    }
                });

                event.preventDefault();

                var status;
                var time = null;

                var scheduleOptionNow = $(".schedule-options-now", ".schedule-options");
                var scheduleOptionLater = $(".schedule-options-later", ".schedule-options");
                var scheduleOptionDatePicker = $(".schedule-datepicker", "#aem-sites-schedule-dialog");
                if (scheduleOptionNow.length && scheduleOptionNow[0].checked) {
                    status = scheduleOptionNow[0].value;
                } else if (scheduleOptionLater.length && scheduleOptionLater[0].checked) {
                    status = scheduleOptionLater[0].value;
                    time = scheduleOptionDatePicker[0].value;
                }

                var jobType;
                if (srcPath.startsWith("/content/dam")) {
                    jobType = "Create Live Copy for Assets";
                } else if (srcPath.startsWith("/content/experience-fragments")) {
                    jobType = "Create Live Copy for Experience Fragments";
                } else {
                    jobType =  "Create Live Copy for Pages";
                }

                var createLiveCopyParams = {
                    action: "/bin/asynccommand",
                    operation: "asyncCreateLiveCopy",
                    cmd: "asyncCreateLiveCopy",
                    jobType: jobType,
                    srcPath: srcPath,
                    destPath: destPath,
                    title: title,
                    label: label,
                    isShallow: isShallow,
                    rolloutConfigs: rolloutConfigs,
                    status: status,
                    time: time
                }
                MSM.CreateLiveCopy.doCreateLiveCopy(createLiveCopyParams);
            });
        };
        return self;
    }());

    $(document).on("foundation-contentloaded", function (e) {
        MSM.CreateLiveCopy.initDialog();
    });
})(document, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2024 Adobe Systems Incorporated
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

    var FT_FOR_CREATE_LIVE_COPY_ASYNC_BIN_ASYNCCOMMAND_CALL = "FT_SITES-381";
    var CT_SCHEDULE_DONE_ENABLED = "CT_SITES-30899";

    // If the feature toggle is not enabled for create live copy async, just return so the script does not execute at all
    if (!Granite.Toggles.isEnabled(FT_FOR_CREATE_LIVE_COPY_ASYNC_BIN_ASYNCCOMMAND_CALL)) {
        return;
    }

    $(document).on("foundation-contentloaded", function (e) {
        if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
            var datePicker = $(".schedule-datepicker", "#aem-sites-schedule-dialog");
            var rolloutButton = $(".schedule-done", "#aem-sites-schedule-dialog");
            datePicker.prop("disabled", true);
            $("#aem-sites-schedule-dialog").on("change", ".schedule-datepicker", function() {
                var scheduleOptionLater = $(".schedule-options-later", ".schedule-options");
                if (scheduleOptionLater.length && scheduleOptionLater[0].checked) {
                    rolloutButton.prop("disabled", false);
                }
            });
        }

        $("#aem-sites-schedule-dialog").on("click", ".schedule-options-now", function(e) {
            if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
                rolloutButton.prop("disabled",false);
                datePicker.prop("disabled", true);
            } else {
                $(".schedule-done").prop("disabled", false);
            }
        });

        $("#aem-sites-schedule-dialog").on("click", ".schedule-options-later", function(e) {
            if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
                var scheduleOptionDatePicker = $(".schedule-datepicker", "#aem-sites-schedule-dialog");
                scheduleOptionDatePicker.prop("disabled", false);
                var isRolloutButtonDisabled = !scheduleOptionDatePicker[0].value;
                rolloutButton.prop("disabled", isRolloutButtonDisabled);
            } else {
                $(".schedule-done").prop("disabled",false);
            }
        });
    });

    $(document).on("coral-overlay:close", function(e) {
        if (e.target.id === "aem-sites-schedule-dialog") {
            $(".schedule-done").prop("disabled",true);
            $("[name='scheduleDate']").val("");
            $(".schedule-options-now").prop('checked',false);
            $(".schedule-options-later").prop('checked',false);
            if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
                $(".schedule-datepicker").prop("disabled",true);
            }
        }
    });

})(document, Granite.$);

