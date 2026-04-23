/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2015 Adobe Systems Incorporated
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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.aem.analyticsdata - store.analyticsdata.js');

(function($) {
    'use strict';

    var defaultConfig = {};

    var AnalyticsDataStore = function(name, config) {
        this.init(name, this.config);
        this.config = $.extend(true, {}, defaultConfig, config);
    };

    ContextHub.Utils.inheritance.inherit(AnalyticsDataStore, ContextHub.Store.SessionStore);

    ContextHub.Utils.storeCandidates.registerStoreCandidate(AnalyticsDataStore, 'aem.analyticsdata', 0);

}(ContextHubJQ));
