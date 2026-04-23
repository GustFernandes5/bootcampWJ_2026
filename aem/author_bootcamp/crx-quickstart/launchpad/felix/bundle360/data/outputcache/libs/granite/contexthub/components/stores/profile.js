/*
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by all applicable intellectual property
 * laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.granite.profile - store.profile.js');

(function($) {
    'use strict';

    /* default config */
    var defaultConfig = {
        service: {
            jsonp: false,
            timeout: 1000,
            path: '${contexthub:/store/profile/path}.infinity.json'
        },

        initialValues: {
            path: ContextHub.Constants.ANONYMOUS_HOME || '/home/users/a/anonymous'
        }
    };

    /**
     * Calculates age from the birthday.
     *
     * @private
     * @param {String} birthday - birthday
     */
    var calculateAge = function(birthday) {
        var YEAR_IN_MS = 24 * 3600 * 365.25 * 1000;
        var date = new Date(birthday).getTime();

        return ~~((Date.now() - date) / YEAR_IN_MS);
    };

    /**
     * Profile store implementation.
     *
     * @constructor
     * @extends ContextHub.Store.PersistedJSONPStore
     * @param {String} name - store name
     * @param {Object} config - store config
     */
    var ProfileStore = function(name, config) {
        /* prepare config */
        this.config = $.extend(true, {}, defaultConfig, config);

        /* initialize store */
        this.init(name, this.config);

        /* update age if birthday property gets set */
        this.onUpdate('age-update', function(event, data) {
            var birthday = data.keys.set.hash['/birthday'];

            if (birthday && birthday.value) {
                var self = this;

                window.setTimeout(function() {
                    self.setItem('age', calculateAge(birthday.value));
                }, 50);
            }
        });

        /* query service */
        this.queryService(false);
    };

    /* inherit from ContextHub.Store.PersistedJSONPStore */
    ContextHub.Utils.inheritance.inherit(ProfileStore, ContextHub.Store.PersistedJSONPStore);

    /**
     * Definition of ProfileData.
     *
     * @typedef {Object} ProfileData
     * @property {String} aboutMe - user description
     * @property {Number} age - user age
     * @property {String} avatar - user avatar path
     * @property {String} birthday - birthday
     * @property {String} city - city
     * @property {String} state - state
     * @property {String} country - country
     * @property {String} displayName - display name
     * @property {String} email - user email
     * @property {String} familyName - family name
     * @property {String} gender - user gender
     * @property {String} givenName - given name
     * @property {String} path - user path
     * @property {String} postalCode - postal code
     * @property {String} streetAddress - user address
     * @property {String} hobbies - user address

     */

    ProfileStore.prototype.defaults = {
        path: null,
        displayName: null,
        givenName: null,
        familyName: null,
        avatar: null,
        gender: null,
        birthday: null,
        age: null,
        email: null,
        aboutMe: null,
        streetAddress: null,
        city: null,
        state: null,
        country: null,
        postalCode: null,
        hobbies: null
    };

    /**
     * Profile fetching success handler.
     *
     * @param {Object} response - response
     */
    ProfileStore.prototype.successHandler = function(response) {
        /* pause eventing for this store */
        this.pauseEventing();

        /* user home path */
        var path = this.getItem('path');

        if (path) {
            path = Granite.HTTP.externalize(path);
        }

        /**
         * @type ProfileData
         */
        var result = $.extend(true, {}, this.defaults, response.profile);
        var haveAvatar = !!ContextHub.Utils.JSON.tree.getItem(result, '/photos/primary/image');

        /* skip all keys starting with "jcr:" or "sling:" */
        var skipKeys = /\/(jcr|sling|):/;

        $.each(ContextHub.Utils.JSON.tree.getKeys(result), function(idx, key) {
            if (key.match(skipKeys)) {
                result = ContextHub.Utils.JSON.tree.removeItem(result, key);
            }
        });

        /* add path */
        result = ContextHub.Utils.JSON.tree.setItem(result, 'path', path);

        /* set profile photo */
        if (haveAvatar) {
            result = ContextHub.Utils.JSON.tree.setItem(result, 'avatar', path + '/profile/photos/primary/image');
        }

        /* set age - (not 100% accurate) */
        if (result.birthday) {
            result = ContextHub.Utils.JSON.tree.setItem(result, 'age', calculateAge(result.birthday));
        }

        /* authorizableId */
        result.authorizableId = result.authorizableId || response['rep:authorizableId'];

        /* set displayName */
        var displayName = 'anonymous';

        if (result.givenName && result.familyName) {
            displayName = [ result.givenName, result.familyName ].filter(Boolean).join(' ');
        } else if (result.givenName) {
            displayName = result.givenName;
        } else if (result.familyName) {
            displayName = result.familyName;
        } else if (result.authorizableId) {
            displayName = result.authorizableId;
        }

        result = ContextHub.Utils.JSON.tree.setItem(result, 'displayName', displayName);

        /* store result */
        this.setItem('/', result);

        /* set a cookie SessionPersistence=...|PROFILEDATA:=authorizableId%25[authorizableId] - for server side features */
        var cookieValue = (result.displayName === 'anonymous') ? 'anonymous' : result.authorizableId;
        var profileData = cookieValue ? ('authorizableId=' + cookieValue) : null;

        ContextHub.Shared.CookieContainer.setItem('SessionPersistence', 'PROFILEDATA', profileData);

        /* resume eventing */
        this.resumeEventing();
    };

    /**
     * Loads a given profile.
     *
     * @param {String} path - profile path
     */
    ProfileStore.prototype.loadProfile = function(path) {
        var store = ContextHub.getStore('profile');

        store.setItem('path', path ? Granite.HTTP.externalize(path) : path);
        store.queryService(true);
    };

    /* register the store */
    ContextHub.Utils.storeCandidates.registerStoreCandidate(ProfileStore, 'granite.profile', 0);

}(ContextHubJQ));
