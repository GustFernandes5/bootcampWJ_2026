/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2020 Adobe Systems Incorporated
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
(function(window, $, Granite) {
    "use strict";

    var NOTIFICATION_SRC = "/mnt/overlay/granite/ui/content/shell/header/actions/pulse.data.json";
    var REFRESH_INTERVAL = 60000;
    var PING_INTERVAL = 2000;

    var KEY_DATA = "granite.shell.badge.data";
    var KEY_TIMESTAMP = "granite.shell.badge.timestamp";

    var lastXhr;

    function getData(subsequentRequest) {
        var timestamp = parseInt(window.sessionStorage.getItem(KEY_TIMESTAMP), 10);

        if((timestamp && timestamp + REFRESH_INTERVAL > Date.now())
            || (lastXhr && lastXhr.state() === "pending")) {
            return;
        }

        lastXhr = $.ajax({
            url: NOTIFICATION_SRC,
            cache: false,
            timeout: REFRESH_INTERVAL
        });

        lastXhr.then(function(data) {
            try {
                if(subsequentRequest) {
                    var oldData = JSON.parse(window.sessionStorage.getItem(KEY_DATA));
                    Granite.AsyncUtil.displayPopupNotifications(data, oldData);
                }
                window.sessionStorage.setItem(KEY_TIMESTAMP, Date.now());
                window.sessionStorage.setItem(KEY_DATA, JSON.stringify(data));
            } catch (e) {
                // eslint-disable-next-line no-console
                console.warn("Notification data could not be stored.", e);
            }
        });
    }

    $(function() {
        getData();
        setInterval(function() {
            getData(true);
        }, PING_INTERVAL);
    });
})(window, Granite.$, Granite);
