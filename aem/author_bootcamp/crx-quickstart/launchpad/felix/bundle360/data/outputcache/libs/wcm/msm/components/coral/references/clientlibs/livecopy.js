
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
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
;(function ($, ns) {
    "use strict";

    var CT_SCHEDULE_DONE_ENABLED = "CT_SITES-30899"
    
    var liveCopySourcePath = "";
    var $section, $dialog, dialog;
    var $rolloutScope;
    var itemType = null;
    var rolloutOptionsSelector = ".schedule-rollout-options";

    function initRolloutDialog($dialog) {
        var rolloutButton = $dialog.find(".cq-sites-references-rollout-dialog-submit");
        var rolloutTypeSelector = "input:radio[name=rollout-type]:checked";
        var scheduleOptionNow = $dialog.find(".schedule-rollout-options-now");
        var scheduleOptionLater = $dialog.find(".schedule-rollout-options-later");
        var scheduleOptionDatePicker = $dialog.find(".schedule-rollout-datepicker");

        var hasSchedulingOptions = scheduleOptionNow.length > 0 || scheduleOptionLater.length > 0;

        if (hasSchedulingOptions) {
            scheduleOptionDatePicker.prop("disabled", true);
            rolloutButton.prop("disabled", true);

            $(document).off("change.schedule-datepicker").on("change.schedule-datepicker", ".schedule-rollout-datepicker", function () {
                var rolloutType = $dialog.find(rolloutTypeSelector);
                if (scheduleOptionLater.length && scheduleOptionLater[0].checked && rolloutType.length) {
                    rolloutButton.prop("disabled", false);
                }
            });

            $(document).off("click.rollout-now").on("click.rollout-now", ".schedule-rollout-options-now", function () {
                var rolloutType = $dialog.find(rolloutTypeSelector);
                if (rolloutType.length) {
                    rolloutButton.prop("disabled", false);
                }
                scheduleOptionDatePicker.prop("disabled", true);
            });

            $(document).off("click.rollout-later").on("click.rollout-later", ".schedule-rollout-options-later", function () {
                var rolloutType = $dialog.find(rolloutTypeSelector);
                scheduleOptionDatePicker.prop("disabled", false);
                var scheduleOptionExists = (scheduleOptionDatePicker[0] && scheduleOptionDatePicker[0].value);
                if (scheduleOptionExists && rolloutType.length) {
                    rolloutButton.prop("disabled", false);
                } else {
                    rolloutButton.prop("disabled", true);
                }
            });
        }

        $dialog.find("input:radio[name=rollout-type]").off("click.rollout-radio").on("click.rollout-radio", function () {
            updateRolloutButtonState();
        });

        // Setting initial state of button
        updateRolloutButtonState();

        function updateRolloutButtonState() {
            var rolloutType = $dialog.find(rolloutTypeSelector);
            var isRolloutButtonDisabled = true;

            if (rolloutType.length) {
                var isNowOptionChecked = scheduleOptionNow.length && scheduleOptionNow[0].checked;
                var isLaterOptionChecked = scheduleOptionLater.length &&
                                           scheduleOptionLater[0].checked &&
                                           scheduleOptionDatePicker[0] &&
                                           scheduleOptionDatePicker[0].value;

                var isXFRolloutDialog = (scheduleOptionNow.length === 0) && (scheduleOptionLater.length === 0);

                isRolloutButtonDisabled = !isNowOptionChecked && !isLaterOptionChecked && !isXFRolloutDialog;
            }

            rolloutButton.prop("disabled", isRolloutButtonDisabled);
        }
    }

    ns.ready(function () {
        ns.$root.on("click", ".detail .live-copy-rollout", function () {
            $section = $(this).closest("section");

            if ($section.data("path")) {
                liveCopySourcePath = CQ.shared.XSS.getXSSValue($(this).data("path"));

                $dialog = $(".cq-sites-references-rollout-dialog");
                if ($dialog.length === 0) return;
                dialog = $dialog[0];

                var title = $dialog.data("title");
                title = Granite.UI.Foundation.XSS.sanitizeHtml(Granite.I18n.get(title));

                dialog.header.innerHTML = Granite.I18n.get("{0} {1}", [title, liveCopySourcePath], "i18n is used for the ordering only; {0} is 'Rollout' (already translated) and {1} the path of the page to be rolled out");
                dialog.show();

                if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
                    initRolloutDialog($dialog);
                }
            }
        });

        /**
         * Listen to click of submit button in dialog
         */
        $(document).on("click", ".cq-sites-references-rollout-dialog-submit", function () {
            var rollout_status;
            var time = null;

            var scheduleOptionNow = $(".schedule-rollout-options-now", ".schedule-rollout-options");
            var scheduleOptionLater = $(".schedule-rollout-options-later", ".schedule-rollout-options");
            var scheduleOptionDatePicker = $(".schedule-rollout-datepicker");
            if (scheduleOptionNow.length && scheduleOptionNow[0].checked) {
                rollout_status= scheduleOptionNow[0].value;
            } else if (scheduleOptionLater.length && scheduleOptionLater[0].checked) {
                rollout_status = scheduleOptionLater[0].value;
                time = scheduleOptionDatePicker[0].value;
            }
            var data = {
                cmd: "rollout",
                _charset_: "utf-8",
                ":status": "browser",
                path: liveCopySourcePath,
                "msm:targetPath": $section.data("path"),
                type: $dialog.find("input:radio[name=rollout-type]:checked").val(),
                reportSchedule: rollout_status,
                scheduleDate:time!=null?time:null,
                operation: "asyncRollout",
                "msm:async": true
            };
            jQuery.post(Granite.HTTP.externalize("/bin/asynccommand"), data, function (response, status, r) {
                dialog.hide();
                if (status === "success") {
                    $(window).adaptTo("foundation-ui").notify("", Granite.I18n.get("Source was rolled out"), "success");
                    //refresh livecopy section
                    ns.refreshDetailSection("liveCopy");
                } else {
                    //error handling
                    $(window).adaptTo("foundation-ui").notify("", Granite.I18n.get("Failed to rollout Source"), "failure");
                }
            });
        });

        if (Granite.Toggles.isEnabled(CT_SCHEDULE_DONE_ENABLED)) {
            $(document).on("coral-overlay:close", function (e) {
                var rolloutType = $dialog.find("input:radio[name=rollout-type]:checked")
                if (e.target.classList.contains("cq-sites-references-rollout-dialog")) {
                    $(".cq-sites-references-rollout-dialog-submit").prop("disabled", true);
                    $("[name='scheduleDate']").val("");
                    $(rolloutOptionsSelector + "-now").prop('checked', false);
                    $(rolloutOptionsSelector + "-later").prop('checked', false);
                    $(".schedule-rollout-datepicker").prop("disabled", true);
                    if (rolloutType.length){
                        rolloutType.prop("checked", false);
                    }
                }
            });
        }
    });

    }(jQuery, Granite.References));

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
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
;(function ($, ns) {
    "use strict";

    ns.ready(function() {

        /**
         * Listen to tap/click on "Edit live copy" button
         */
        ns.$root.on("click", ".detail .live-copy-edit", function () {
            var $section = $(this).closest("section");

            if ($section.data("path")) {
                var url = Granite.URITemplate.expand("/libs/wcm/core/content/sites/editlivecopywizard.html{+item}", {
                    item: $section.data("path")
                });
                location.href = Granite.HTTP.externalize(url);
            }
        });

    });

}(jQuery, Granite.References));

