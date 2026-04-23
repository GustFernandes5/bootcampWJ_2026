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

/**
 * Implements the actions that can be triggered on launches statuses.
 * (See com.adobe.cq.wcm.launches.impl.LaunchesResourceStatusProvider)
 */
; (function($, ns, channel, window) {
    'use strict';

    /**
     * Implements the action with id 'launches-leave' allowing to exit the launch and open the production page in page editor.
     */
    channel.on('click', '.editor-StatusBar-action[data-status-action-id=launches-leave]', function() {
        var pagePath = $(this).data('statusData').pagePath;
        var url = Granite.HTTP.externalize("/editor.html" + pagePath + ".html");
        window.open(url, '_self');
    });

    /**
     * Implements the action with id 'launches-navigate' allowing to open the launch page in sites console.
     */
    channel.on('click', '.editor-StatusBar-action[data-status-action-id=launches-navigate]', function() {
        var statusData = $(this).data('statusData');
        var rootsourcePathParent = statusData.launchPath + statusData.rootsource.substr(0, statusData.rootsource.lastIndexOf('/'))
        var url = Granite.HTTP.externalize('/sites.html' + statusData.launchPath + statusData.pagePath + "?rootpath=" + rootsourcePathParent);
        window.open(url);
    });

}(jQuery, Granite.author, jQuery(document), this));
