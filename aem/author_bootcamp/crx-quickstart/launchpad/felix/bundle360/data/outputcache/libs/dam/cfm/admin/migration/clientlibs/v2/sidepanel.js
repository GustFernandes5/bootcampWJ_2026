/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2016 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

(function($, ns, channel, window) {
    'use strict';

    var sidepanel = ns.Sidepanel;

    /* sidepanel tab class to callback mapping */
    sidepanel.addMapping('sidepanel-tab-variations', function(success) {
        sidepanel.navigateTo('/mnt/overlay/dam/cfm/admin/content/v2/fragment-editor.html', true);
    });

    sidepanel.addMapping('sidepanel-tab-associatedcontent', function(success) {
        sidepanel.navigateTo('/mnt/overlay/dam/cfm/admin/content/v2/associated-content.html', true);
    });

    sidepanel.addMapping('sidepanel-tab-metadata', function(success) {
        sidepanel.navigateTo('/mnt/overlay/dam/cfm/admin/content/v2/metadata-editor.html', true);
    });

    sidepanel.addMapping('sidepanel-tab-structure', function(success) {
        sidepanel.navigateTo('/mnt/overlay/dam/cfm/admin/content/v2/fragment-editor.html', true,
            { tab: 'sidepanel-tab-structure' });
    });

    sidepanel.addMapping('sidepanel-tab-timeline', function(success) {
        sidepanel.navigateTo('/mnt/overlay/dam/cfm/admin/content/v2/fragment-editor.html', true,
            { tab: 'sidepanel-tab-timeline' });
    });

    /* sidepanel tab on click generic handler */
    channel.on('click', '#SidePanel coral-tab', function() {
        var tabId = $(this).attr('id');
        var tabContent = $('[aria-labelledby="' + tabId + '"]  .sidepanel-tab');
        var tabClass = tabContent.attr('class').match('sidepanel-tab-[^ ]+') || [ '' ];
        var handler = sidepanel.getMapping(tabClass.pop());

        if (handler) {
            handler();
        }
    });

}(jQuery, window.Dam.CFM, jQuery(document), this));
