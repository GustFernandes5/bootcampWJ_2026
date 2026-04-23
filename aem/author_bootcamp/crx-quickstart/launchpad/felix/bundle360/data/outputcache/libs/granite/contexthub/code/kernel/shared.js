/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013-2015 Adobe Systems Incorporated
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

/**
 * globals
 * -------
 *
 * {@see ContextHub.Shared.pad}
 * {@see ContextHub.Shared.timers.start}
 * {@see ContextHub.Shared.timers.finish}
 * {@see ContextHub.Shared.timestamp}
 * {@see ContextHub.Shared.uuid}
 */

(function($, window) {
    'use strict';

    window.ContextHub.Shared = window.ContextHub.Shared || {};

    /**
     * Prefixes given number with zeros to match requested length.
     *
     * @param {Number} number - given number
     * @param {Number} [length] - number of left hand side leading zeros
     * @return {String} - prefixed number
     */
    ContextHub.Shared.pad = function(number, length) {
        var requested = length || 2;
        var result = String(number);
        var diff = requested - result.length;

        if (diff > 0) {
            var padding = Math.pow(10, Math.min(diff, 20));
            result = String(padding).slice(1) + result;
        }

        return result;
    };

    /* time measurement helper */
    var timestamps = {};

    /**
     * Simple helper offering time duration measurement.
     *
     * @namespace ContextHub.Shared.timers
     */
    ContextHub.Shared.timers = {
        /* logs timestamp for a specified id */
        start: function(id) {
            var timerId = id || 'id' + Math.random();
            timestamps[timerId] = new Date().getTime();
            return timerId;
        },

        /* returns duration of a specified id */
        finish: function(id) {
            var past = timestamps[id];
            return past ? (new Date().getTime() - past) : 0;
        }
    };

    /**
     * Returns formatted (YYYY-mm-dd HH:MM:SS.sss) timestamp.
     *
     * @return {String} - timestamp
     */
    ContextHub.Shared.timestamp = function() {
        var date = new Date();
        var year = date.getYear() + 1900;
        var month = ContextHub.Shared.pad(date.getMonth() + 1);
        var day = ContextHub.Shared.pad(date.getDate());
        var hours = ContextHub.Shared.pad(date.getHours());
        var minutes = ContextHub.Shared.pad(date.getMinutes());
        var seconds = ContextHub.Shared.pad(date.getSeconds());
        var milliseconds = ContextHub.Shared.pad(date.getMilliseconds(), 3);

        return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes + ':' + seconds + '.' + milliseconds;
    };

    /**
     * Generates pseudo-random uuid.
     *
     * @return {String} - uuid
     */
    ContextHub.Shared.uuid = function() {
        function s4() {
            return Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
        }

        return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
    };

    /* logger needs to be here due to ContextHub.Shared.timestamp usage */
    ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.shared - ContextHub.Shared.js');

}(ContextHubJQ, window));

/* eslint new-cap: 0 */

/* log DOM ready event */
ContextHubJQ(function() {
    'use strict';

    ContextHub.console.log(ContextHub.Shared.timestamp(), '[event] DOM ready');
});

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.Shared.CookieContainer.setItem}
 * {@see ContextHub.Shared.CookieContainer.getItem}
 * {@see ContextHub.Shared.CookieContainer.removeItem}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.shared - ContextHub.Shared.CookieContainer.js');

(function($, window) {
    'use strict';

    window.ContextHub.Shared = window.ContextHub.Shared || {};
    window.ContextHub.Shared.CookieContainer = {};

    /* namespace */
    var ns = window.ContextHub.Shared.CookieContainer;

    /**
     * Returns key/value hash.
     *
     * @private
     * @param {String} container - container name
     * @returns {Object} - key/value hash
     */
    var getKeyValues = function(container) {
        var content = ContextHub.Utils.Cookie.getItem(container.trim()) || '';
        var chunksArray = content.split(/\|/);
        var result = {};

        $.each(chunksArray, function(id, chunk) {
            var pair = chunk.match(/(^.*?):=(.*)/);

            if (pair && (pair.length === 3)) {
                pair.shift();

                var key = pair.shift();
                var value = pair.shift();

                result[key] = decodeURIComponent(value);
            }
        });

        return result;
    };

    /**
     * Sets or overrides given key/value pair inside of given container.
     *
     * @param {String} container - container name
     * @param {String} key - key name
     * @param {String|Number|null} value - value
     */
    ns.setItem = function(container, key, value) {
        var name = container.trim();
        var content = getKeyValues(name);
        var cookie = [];

        if (name.length <= 0) {
            return;
        }

        /* set/remove */
        if ((value === null) || (typeof value === 'undefined')) {
            delete content[key];
        } else {
            content[key] = value;
        }

        /* create a cookie value: encodeURIComponent(VAR1:=encodeURIComponent(VAL1)|VAR2:=encodeURIComponent(VAL2)|... */
        $.each(content, function(contentKey, contentValue) {
            cookie.push(contentKey + ':=' + encodeURIComponent(contentValue));
        });

        /* set cookie container */
        ContextHub.Utils.Cookie.setItem(name, cookie.join('|'));
    };

    /**
     * Returns a value of provided key stored inside of given container.
     *
     * @param {String} container - container name
     * @param {String} key - key name
     * @returns {String|undefined} - value
     */
    ns.getItem = function(container, key) {
        var content = getKeyValues(container);

        return content[key];
    };

    /**
     * Removes given key from provided container.
     *
     * @param {String} container - container name
     * @param {String} key - key name
     */
    ns.removeItem = function(container, key) {
        ns.setItem(container, key, null);
    };

}(ContextHubJQ, window));

