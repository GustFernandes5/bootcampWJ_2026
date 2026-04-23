/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2014 Adobe Systems Incorporated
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

/* eslint no-extend-native: 0, new-cap: 0 */

/**
 * globals
 * -------
 *
 * {@see Function.prototype.bind}
 */

(function() {
    'use strict';

    if (!Function.prototype.bind) {
        /**
         * Polyfill for Function.prototype.bind()
         *
         * @param {Function} that
         * @returns {Function}
         */
        Function.prototype.bind = function bind(that) {
            var target = this;
            var args = [].slice.call(arguments, 1);

            var bound = function() {
                var func;

                if (this instanceof bound) {
                    var emptyFunction = function() {};
                    emptyFunction.prototype = target.prototype;

                    var self = new emptyFunction();
                    var result = target.apply(self, args.concat([].slice.call(arguments)));

                    func = (Object(result) === result) ? result : self;
                } else {
                    func = target.apply(that, args.concat([].slice.call(arguments)));
                }

                return func;
            };

            return bound;
        };
    }

}());

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2014 Adobe Systems Incorporated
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
 * {@see ContextHub.debug}
 * {@see ContextHub.console.log}
 * {@see ContextHub.console.warn}
 * {@see ContextHub.console.info}
 * {@see ContextHub.console.error}
 * {@see ContextHub.console.debug}
 * {@see ContextHub.console.time}
 * {@see ContextHub.console.timeEnd}
 * {@see ContextHub.console.timeStamp}
 */

(function(window) {
    'use strict';

    window.ContextHub = window.ContextHub || {};

    /**
     * Returns func if ContextHub's debugger is turned on, empty function otherwise.
     *
     * @private
     * @param {Function} func - function
     * @param {Boolean} [alwaysReturn] - return function even if debug is turned off
     * @returns {Function}
     */
    var returnFunction = function(func, alwaysReturn) {
        return ((window.ContextHubKernelConfig.debug || alwaysReturn) && func) ? Function.prototype.bind.call(func, window.console) : function() {};
    };

    /**
     * Initializes ContextHub's logger at specific level ('info' by default).
     *
     * @private
     * @param {String} [requestedLevel] - one of logging levels: 'info' (default), 'debug' or 'all'
     */
    var overrideConsole = function(requestedLevel) {
        var original = window.console || {};
        var nothing = function() {};

        /* level 'all' provides: .log(), .warn(), .debug(), .info() */
        ContextHub.console = {
            log: returnFunction(original.log),
            warn: returnFunction(original.warn),
            info: returnFunction(original.info),
            error: returnFunction(original.error, true),
            debug: returnFunction(original.debug),
            time: returnFunction(original.time),
            timeEnd: returnFunction(original.timeEnd),
            timeStamp: returnFunction(original.timeStamp)
        };

        /* turn off specific loggers basing on selected level */
        var debugLevel = requestedLevel || 'info';

        /* level 'info' provides: .log(), .warn(), so disable other loggers */
        if (debugLevel === 'info') {
            ContextHub.console.info = nothing;
            ContextHub.console.debug = nothing;
        }

        /* level 'debug' provides: .debug(), .info(), so disable other loggers */
        if (debugLevel === 'debug') {
            ContextHub.console.log = nothing;
            ContextHub.console.warn = nothing;
        }
    };

    /**
     * Enables/disables ContextHub's logger if param is provided, otherwise just returns the current debug state.
     *
     * @param {Boolean} [enable] - if provided, enables/disables the logger
     * @param {String} [level] - one of logging levels: 'info' (default), 'debug' or 'all'
     */
    function debugToggle(enable, level) {
        /* change the debug state if argument is provided */
        if (typeof enable !== 'undefined') {
            window.ContextHubKernelConfig.debug = enable === true;
            overrideConsole(level);
        }

        /* return current debug state */
        return !!window.ContextHubKernelConfig.debug;
    }

    /* initialize ContextHub.console for the first time and export debug() method */
    overrideConsole();
    ContextHub.debug = debugToggle;

}(window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2014 Adobe Systems Incorporated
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

/* eslint no-eval: 0, no-use-before-define: 0 */

/**
 * globals
 * -------
 *
 * {@see ContextHub.Utils.JSON.stringify}
 * {@see ContextHub.Utils.JSON.parse}
 */

(function($, window) {
    'use strict';

    window.ContextHub = window.ContextHub || {};
    window.ContextHub.Utils = window.ContextHub.Utils || {};
    window.ContextHub.Utils.JSON = window.ContextHub.Utils.JSON || {};

    /**
     * Converts character to a unicode format.
     *
     * @private
     * @param {String} character - single character
     * @return {String} - character in unicode
     */
    var returnUnicode = function(character) {
        return '\\u' + ('0000' + character.charCodeAt(0).toString(16)).slice(-4);
    };

    /**
     * Quotes sensitive characters.
     *
     * @private
     * @param {String} str - string to quote
     * @return {String} - quoted string
     */
    var quoteString = function(str) {
        var sensitiveCharacters = /["\\\x00-\x1f\x7f-\x9f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;
        var replacementMapping = { '\b': '\\b', '\t': '\\t', '\n': '\\n', '\f': '\\f', '\r': '\\r', '"': '\\"', '\\': '\\\\' };

        var escapeCharacter = function(character) {
            var mapped = replacementMapping[character];
            return mapped ? mapped : returnUnicode(character);
        };

        return '"' + str.replace(sensitiveCharacters, escapeCharacter) + '"';
    };

    /**
     * Converts date object to a string representation.
     *
     * @private
     * @param {Date} date - date object
     * @return {String} - serialized date
     */
    var serializeDate = function(date) {
        var year = date.getUTCFullYear();
        var month = ContextHub.Shared.pad(date.getUTCMonth() + 1);
        var day = ContextHub.Shared.pad(date.getUTCDate());
        var hours = ContextHub.Shared.pad(date.getUTCHours());
        var minutes = ContextHub.Shared.pad(date.getUTCMinutes());
        var seconds = ContextHub.Shared.pad(date.getUTCSeconds());
        var milliseconds = ContextHub.Shared.pad(date.getUTCMilliseconds(), 3);

        return '"' + year + '-' + month + '-' + day + 'T' + hours + ':' + minutes + ':' + seconds + '.' + milliseconds + 'Z"';
    };

    /**
     * Converts array to a string representation.
     *
     * @private
     * @param {Array} array - array input
     * @return {String} - serialized array
     */
    var serializeArray = function(array) {
        var result = [];

        for (var idx = 0; idx < array.length; idx++) {
            result.push(stringify(array[idx]) || 'null');
        }

        return '[' + result.join(',') + ']';
    };

    /**
     * Converts object to a string representation.
     *
     * @private
     * @param {Object} object - object
     * @return {String} - serialized object
     */
    var serializeObject = function(object) {
        var result = [];

        for (var item in object) {
            if (Object.prototype.hasOwnProperty.call(object, item)) {
                var type = typeof item;

                if (type !== 'number' && type !== 'string') {
                    continue;
                }

                var value = object[item];
                type = typeof value;

                if (type !== 'function' && type !== 'undefined') {
                    result.push(quoteString(item) + ':' + stringify(value));
                }
            }
        }

        return '{' + result.join(',') + '}';
    };

    /**
     * Polyfill for JSON.stringify()
     *
     * @param {Object} data - object
     * @return {String|undefined} - serialized object
     */
    // eslint-disable-next-line complexity
    var stringify = function(data) {
        var type = $.type(data);

        /* set proper type for arrays */
        if (type === 'object' && $.isArray(data)) {
            type = 'array';
        }

        /* serialize data using different methods basing on the type */
        switch (type) {
            case 'null':
            case 'boolean':
                return String(data);

            case 'undefined':
                return undefined;

            case 'array':
                return serializeArray(data);

            case 'number':
                return String(isFinite(data) ? data : 'null');

            case 'string':
                return quoteString(data);

            case 'date':
                return serializeDate(data);

            case 'regexp':
                /* not supported */
                return '{}';

            case 'function':
                /* not supported */
                return undefined;

            /* rest of the cases */
            case 'object':
            default:
                return serializeObject(data);
        }
    };

    /**
     * Polyfill for JSON.parse()
     *
     * @param {String} data - serialized object
     * @return {Object} - object
     */
    var parse = function(data) {
        /* sanitize malicious input */
        var unicodeExceptions = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;
        data = String(data).replace(unicodeExceptions, returnUnicode);

        /* quick matching to check if provided string is a serialized JSON object */
        var filtered = data
            .replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, '@')
            .replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, ']')
            .replace(/(?:^|:|,)(?:\s*\[)+/g, '');

        return (/^[\],:{}\s]*$/.test(filtered)) ? eval('(' + data + ')') : {};
    };

    /* check if JSON is natively supported by a browser */
    var nativeJSONSupported = window.JSON && JSON.stringify && JSON.parse;

    /**
     * JSON.stringify polyfill.
     *
     * @param {Object} data - json object
     * @return {String} - serialized object
     */
    ContextHub.Utils.JSON.stringify = nativeJSONSupported ? JSON.stringify : stringify;

    /**
     * JSON.parse polyfill.
     *
     * @type {JSON.parse}
     * @param {String} data - serialized json object
     * @return {Object} - parsed json object
     */
    ContextHub.Utils.JSON.parse = function(data) {
        var json;

        try {
            json = (nativeJSONSupported ? JSON.parse : parse)(data);
        } catch (e) {
            /* provided input data is not a json */
            json = {};
        }

        return json;
    };

}(ContextHubJQ, window));

