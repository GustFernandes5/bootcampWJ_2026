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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.aem.pagedata - store.pagedata.js');

(function($) {
    'use strict';

    var defaultConfig = {
        forceExperienceCookie: 'cq-forceexperience',
        service: {
            jsonp: false,
            timeout: 1000,
            path: '${variable:ContextHub.Paths.RESOURCE_PATH}.pagedata.json'
        }
    };

    /**
     * Initializes PageData store.
     *
     * @constructor
     * @extends ContextHub.Store.PersistedJSONPStore
     * @param {String} name - store name
     * @param {Object} config - store config
     */
    var PageDataStore = function(name, config) {
        this.config = $.extend(true, {}, defaultConfig, config);
        this.init(name, this.config);

        this.queryService(true);
    };

    /* inherit from ContextHub.Store.PersistedJSONPStore */
    ContextHub.Utils.inheritance.inherit(PageDataStore, ContextHub.Store.PersistedJSONPStore);

    /**
     * @inheritDoc
     */
    PageDataStore.prototype.successHandler = function(response) {
        this.setItem('/', response || {});
    };

    /**
     * Sets the experience path.
     *
     * @param {String} path - experience path
     */
    PageDataStore.prototype.setExperience = function(path) {
        ContextHub.Utils.Cookie.setItem(this.config.forceExperienceCookie, path, { path: '/' });
    };

    /**
     * Returns the stored experience path.
     *
     * @returns {String} Experience path or undefined
     */
    PageDataStore.prototype.getExperience = function() {
        return ContextHub.Utils.Cookie.getItem(this.config.forceExperienceCookie);
    };

    /**
     * Clears the experience path.
     */
    PageDataStore.prototype.clearExperience = function() {
        ContextHub.Utils.Cookie.removeItem(this.config.forceExperienceCookie);
    };

    /* register the store */
    ContextHub.Utils.storeCandidates.registerStoreCandidate(PageDataStore, 'aem.pagedata', 0);

})(ContextHubJQ);
