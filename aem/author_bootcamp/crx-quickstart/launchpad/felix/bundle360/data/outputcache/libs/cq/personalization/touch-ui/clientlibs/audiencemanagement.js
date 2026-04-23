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
;
(function($, channel, window) {
    /**
     * Audience management UI Helper
     */
    window.AudienceManagement = window.AudienceManagement || (function() {
        var self = {};

        /**
         * Object to keep track of currently creation audience operations
         * @type {Object}
         */
        self.audienceCreateGuard = {};

        var _sendAudienceUpdateXHR = function(audience, tntConfig, audiencePath, successCallback, failCallback) {
            // check if audience creation for the same name is not already in progress
            if (self.audienceCreateGuard[audience.name]) {
                // creation already in progress, event likely triggered 2+ times
                return;
            }

            self.audienceCreateGuard[audience.name] = true;
            var audienceJson = JSON.stringify(audience);

            var windowUI = $(window).adaptTo("foundation-ui");
            windowUI.wait();

            $.ajax({
                type: "post",
                url: tntConfig + "/jcr:content.audienceupdate.json",
                contentType: "application/x-www-form-urlencoded",
                data: {
                    "audienceJson": audienceJson,
                    "audiencePath" : audiencePath,
                    _charset_:"utf-8",
                },
                success: function(data, status, xhr) {
                    self.audienceCreateGuard[audience.name] = false;
                    windowUI.clearWait();
                    if (successCallback) {
                        successCallback.call();
                    }
                },
                error: function(xhr, status, error) {
                    self.audienceCreateGuard[audience.name] = false;
                    windowUI.clearWait();
                    if (failCallback) {
                        failCallback.call(self, xhr)
                    }
                }
            });
        };

        self.editTargetAudience = function(audience, tntConfig, audiencePath, successCallback, failCallback) {
            _sendAudienceUpdateXHR(audience, tntConfig, audiencePath, successCallback, failCallback);
        };

        self.createTargetAudience = function(audience, tntConfig, successCallback, failCallback) {
            _sendAudienceUpdateXHR(audience, tntConfig, "", successCallback, failCallback);
        };

        return self;
    })();
}(jQuery, jQuery(document), this));