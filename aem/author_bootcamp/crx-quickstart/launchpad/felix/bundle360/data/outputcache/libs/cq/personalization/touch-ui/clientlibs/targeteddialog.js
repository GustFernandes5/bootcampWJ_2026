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

(function(document, $, Granite) {
    "use strict";

    window.CQ = window.CQ || {};
    
    // make available for TargetedContentManager.js
    CQ.TargetedDialogHelper = {
        generateUUID: function (){
            var d = new Date().getTime();
            var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                var r = (d + Math.random()*16)%16 | 0;
                d = Math.floor(d/16);
                return (c=='x' ? r : (r&0x3|0x8)).toString(16);
            });
            return uuid;
        }
    };

    function setUUID() {
        var defaultValue = CQ.TargetedDialogHelper.generateUUID();
        $("form.cq-dialog input[name='location']").val(defaultValue);
    };

    function run() {
        // form submit handler
        // only register if in dialog is in 'newpage' mode
        // otherwise is handled by TargetedContentManager.js
        if (window.location.href.indexOf("/libs/cq/personalization/touch-ui/content/v2/commons/targeteddialog") > -1) {
            $("body").on("submit", "form.cq-dialog", function(e) {
                var $form = $(this);
                $form.attr("action", $form.attr("action") + ".target.json");
                $("input[name='resourceType']", $form).val(CQ.TargetingConstants.TARGET_COMPONENT_RTYPE);
            });
        }
    };

    if ($("body").length) {
        run();
    } else {
        $(run);
    }

    $(document).on("dialog-ready", setUUID);
    $(document).on("foundation-contentloaded", setUUID);

}(document, Granite.$, Granite));