/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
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
(function(document, Granite, $) {
    "use strict";

    var FT_SITES_16674_ENABLED = Granite.Toggles.isEnabled("FT_SITES-16674");
    var CHECKBOX_SELECTOR = ".cq-siteadmin-admin-properties-livecopy-inheritrolloutconfigs";
    var attachedReadyListener = false;
    var selectedRolloutConfigs = undefined;

    $(document).on("foundation-contentloaded", function() {
        var $checkbox = $(CHECKBOX_SELECTOR);
        if (!attachedReadyListener && $checkbox.length > 0) {
            attachedReadyListener = true;
            Coral.commons.ready($checkbox[0], function(){
                changeRolloutConfigs($checkbox);
                if (FT_SITES_16674_ENABLED) {
                    $("<input type='hidden' name='msm:rolloutConfigsRemoved' value='false'/>").insertAfter($checkbox);
                }
            });
        }
    });

    $(document).on("change", CHECKBOX_SELECTOR, function() {
        changeRolloutConfigs($(this));
    });

    function changeRolloutConfigs($this) {
        var $rolloutConfigs = $("." + $this.data("target")).parent(); // field wrapper of select field
        var $inheritedRolloutConfigs = $("." + $this.data("target") + "-inherited"); // static list
        var rolloutConfigsRemoved;
        if (FT_SITES_16674_ENABLED) {
            rolloutConfigsRemoved = $("input[name='msm:rolloutConfigsRemoved']");
        }
        var selectList = $rolloutConfigs.find('coral-select')[0];
        if ($this.prop("checked") === true) {
            $rolloutConfigs.attr("hidden", true);
            $inheritedRolloutConfigs.removeAttr("hidden");
            if (FT_SITES_16674_ENABLED) {
                // save the selected rollout configs before emptying the selectList
                selectedRolloutConfigs = selectList.get("values");
                rolloutConfigsRemoved.val("true");
            }
            selectList.set("values",[]);
        } else {
            if (FT_SITES_16674_ENABLED) {
                if (selectedRolloutConfigs !== undefined) {
                    // restore the previously selected rollout configs
                    selectList.set("values", selectedRolloutConfigs);
                }
                rolloutConfigsRemoved.val("false");
                // ensure the selected rollout configs of selectList are visible in the taglist
                var tagList = $rolloutConfigs.find('coral-taglist');
                if (tagList.hasClass("u-coral-screenReaderOnly")) {
                    tagList.removeClass("u-coral-screenReaderOnly");
                }
            }
            $rolloutConfigs.removeAttr("hidden");
            $inheritedRolloutConfigs.attr("hidden", true);
        }
    }

})(document, Granite, Granite.$);
