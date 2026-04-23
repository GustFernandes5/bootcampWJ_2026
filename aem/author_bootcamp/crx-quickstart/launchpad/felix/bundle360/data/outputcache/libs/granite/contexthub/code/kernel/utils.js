/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.cookie.js');

(function($, window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    /* default cookie settings */
    var defaults = {
        path: '/',
        expires: undefined,
        domain: undefined,
        secure: false,
        trimUndefined: true
    };

    /**
     * Returns raw cookies.
     *
     * @private
     * @return {Array}
     */
    var getRawCookies = function() {
        return window.document.cookie ? window.document.cookie.split(/;/) : [];
    };

    /**
     * Parses input to get a cookie name.
     *
     * @private
     * @param {String} text
     * @return {String}
     */
    var parseCookieName = function(text) {
        return decodeURIComponent((text.split(/\=/)[0]).trim());
    };

    /**
     * Parses input to get a cookie value.
     *
     * @private
     * @param {String} text
     * @return {String}
     */
    var parseCookieValue = function(text) {
        return decodeURIComponent((text.split(/\=/).slice(1).join('=')).trim());
    };

    /**
     * Checks if item matches to a filter.
     *
     * @private
     * @param {String} item
     * @param {String|Array|Function|RegExp} filter
     * @return {Boolean}
     */
    var matchesFilter = function(item, filter) {
        var type = $.type(filter);

        if (type === 'object' && $.isArray(filter)) {
            type = 'array';
        }

        switch (type) {
            case 'regexp':
                return filter.test(item);

            case 'string':
                return item === filter;

            case 'function':
                return filter(item) === true;

            case 'array':
                var inArray = false;

                $(filter).each(function(idx, condition) {
                    inArray = matchesFilter(item, condition);
                    return !inArray;
                });

                return inArray;

            default:
                return false;
        }
    };

    /**
     * Returns array containing names of all cookies matching to a filter. Filter is optional.
     *
     * @param {String|Array|Function|RegExp} [filter]
     */
    var getKeys = function(filter) {
        var addAllKeys = typeof filter === 'undefined';
        var cookies = getRawCookies();
        var keys = [];

        $(cookies).each(function(idx, item) {
            var name = parseCookieName(item);

            if (name.length && ($.inArray(name, keys) === -1) && (addAllKeys || matchesFilter(name, filter))) {
                keys.push(name);
            }
        });

        return keys.sort();
    };

    /**
     * Sets cookie (key = value) using provided options or using {@see defaults}.
     *
     * @param {String} key
     * @param {String} value
     * @param {Object} [settings]
     * @return {Boolean|String}
     */
    // eslint-disable-next-line complexity
    var setItem = function(key, value, settings) {
        if (typeof key === 'undefined') {
            return false;
        }

        var type = $.type(value);
        var options = $.extend(true, {}, defaults, settings);
        var cookieValue = (options.trimUndefined && (type === 'undefined' || type === 'null')) ? '' : value;

        /* if expires is number (of days) - create a date object */
        switch ($.type(options.expires)) {
            case 'date':
                break;

            case 'number':
                var expires = new Date();
                expires.setDate(expires.getDate() + options.expires);
                options.expires = expires;
                break;

            default:
                options.expires = undefined;
        }

        /* create and set cookie */
        var cookie = [
            encodeURIComponent(key), '=', encodeURIComponent(cookieValue),
            options.expires ? ('; expires=' + options.expires.toUTCString()) : '',
            options.domain ? ('; domain=' + options.domain) : '',
            options.path ? ('; path=' + options.path) : '',
            options.secure ? '; secure' : ''
        ].join('');

        window.document.cookie = cookie;

        return cookie;
    };

    /**
     * Returns cookie value.
     *
     * @param {String} key
     * @return {String}
     */
    var getItem = function(key) {
        var cookies = getRawCookies();
        var result = null;

        /* iterates over cookie to find the requested one */
        $(cookies).each(function(idx, item) {
            var value = parseCookieValue(item);
            var element = parseCookieName(item);

            if (element === key) {
                result = value;
            }

            /* continue loop until result is null */
            return result === null;
        });

        return result;
    };

    /**
     * Returns all cookies matching to a filter. Filter can be a single string (cookie name), regular expression,
     * function or array with combined previously mentioned values. Filter is optional.
     *
     * @param {String|RegExp|Array|Function} [filter]
     * @return {Object}
     */
    var getAllItems = function(filter) {
        var cookies = {};

        $(getKeys(filter)).each(function(idx, key) {
            var value = getItem(key);
            var type = $.type(value);

            if (type !== 'undefined' && type !== 'null') {
                cookies[key] = value;
            }
        });

        return cookies;
    };

    /**
     * Returns {@code true} if requested cookie exists.
     *
     * @param {String} key
     * @return {Boolean}
     */
    var exists = function(key) {
        return getItem(key) !== null;
    };

    /**
     * Removes a cookie.
     *
     * @param {String} key
     * @param {Object} [options]
     */
    var removeItem = function(key, options) {
        setItem(key, '', $.extend({}, options, { expires: -1 }));
    };

    /**
     * Removes all cookies matching to a filter.
     *
     * @param {String|Array|Function|RegExp} filter
     * @param {Object} [options]
     */
    var vanish = function(filter, options) {
        $(getKeys(filter)).each(function(idx, key) {
            removeItem(key, options);
        });
    };

    /**
     * Public interface for a ContextHub.Utils.Cookie module.
     *
     * @namespace ContextHub.Utils.Cookie
     */
    ContextHub.Utils.Cookie = {
        setItem: setItem,
        getItem: getItem,
        getAllItems: getAllItems,
        getKeys: getKeys,
        exists: exists,
        removeItem: removeItem,
        vanish: vanish
    };

}(ContextHubJQ, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

/* eslint no-use-before-define: 0 */

/**
 * globals
 * -------
 *
 * {@see ContextHub.Utils.JSON.tree.sanitizeKey}
 * {@see ContextHub.Utils.JSON.tree.setItem}
 * {@see ContextHub.Utils.JSON.tree.getItem}
 * {@see ContextHub.Utils.JSON.tree.removeItem}
 * {@see ContextHub.Utils.JSON.tree.getKeys}
 * {@see ContextHub.Utils.JSON.tree.cleanup}
 * {@see ContextHub.Utils.JSON.tree.addAllItems}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.json.js');

(function($, window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    /**
     * Sanitizes provided key (trims all leading blank characters, replaces several '/' to one '/')
     *
     * @private
     * @param {String} key
     * @return {Array|null}
     */
    var sanitizeKey = function(key) {
        var result = null;

        /* accept only string */
        if (typeof key === 'string') {
            result = key.split(/(?:\s*\/+\s*)+/);

            if (result[0] === '') {
                result.shift();
            }

            if (result.length && (result[result.length - 1] === '')) {
                result.pop();
            }
        }

        return result;
    };

    /**
     * Adds a pair key/value to a tree. Original tree is not modified, only returned tree contains new key/value.
     *
     * @param {Object} tree
     * @param {String} key
     * @param {Object} value
     * @param {Boolean} [copyTree]
     * @return {Object}
     */
    var setItem = function(tree, key, value, copyTree) {
        key = sanitizeKey(key);

        if (copyTree) {
            tree = $.extend(true, {}, tree);
        }

        /* add a key/value if key isn't empty */
        if (key) {
            var traverse = tree;
            var node = {};

            /* find requested branch in the tree */
            $.each(key, function(idx, item) {
                node = traverse;
                var type = $.type(traverse[item]);

                if (type !== 'object' && type !== 'array') {
                    traverse[item] = {};
                }

                traverse = traverse[item];
            });

            /* set value */
            node[key.slice(-1)] = value;
        }

        return tree;
    };

    /**
     * Returns a value (or null) of requested key in provided tree.
     *
     * @param {Object} tree
     * @param {String} key
     * @return {Object|null}
     */
    var getItem = function(tree, key) {
        var value = null;
        key = sanitizeKey(key);

        if (key) {
            value = tree;

            /* traverse the tree to find a value */
            for (var x = 0; x < key.length; x++) {
                value = value[key[x]];

                if ((value === null) || (typeof value === 'undefined')) {
                    value = null;
                    break;
                }
            }
        }

        return value;
    };

    /**
     * Removes requested key (or branch) from a tree. Original tree is not modified, only returned tree is updated.
     *
     * @param {Object} tree
     * @param {String} key
     * @param {Boolean} [copyTree]
     * @return {Object}
     */
    // eslint-disable-next-line complexity
    var removeItem = function(tree, key, copyTree) {
        key = sanitizeKey(key);

        if (copyTree) {
            tree = $.extend(true, {}, tree);
        }

        if (key) {
            var validTypes = { object: true, array: true };
            var traverse = tree;
            var branches = [tree];

            /* traverse the tree to find a branch which is requested */
            $.each(key.slice(0, -1), function(idx, item) {
                traverse = traverse[item];
                branches.push(traverse);
                return validTypes[$.type(traverse)] === true;
            });

            /* if branch exists, remove it and cleanup the remaining tree */
            if (traverse) {
                delete traverse[key.slice(-1)];

                /* check if given branch became empty and can be removed as well */
                key.pop();
                branches.pop();

                /* traverse to the root of the tree and check branches on the way */
                while (branches && key && (branches.length > 0) && (key.length > 0)) {
                    var needle = key.pop();
                    traverse = branches.pop();

                    /* check given value */
                    var value = traverse[needle];
                    var type = $.type(value);

                    /* remove branch if it's empty */
                    if (((type === 'object') || (type === 'array')) && $.isEmptyObject(value)) {
                        delete traverse[needle];
                    } else {
                        /* stop traversing if given branch is not empty as its parent won't be empty anyways */
                        break;
                    }
                }
            }
        }

        return tree;
    };

    /**
     * Checks if element is considered as invalid (and should not be parsed).
     *
     * @param {Object} element - element
     * @returns {Boolean} - true if given element is invalid
     */
    var forbiddenElement = /^\[object (DIV|DOM|CSS|HTML|NamedNode|Node|Window)/;

    var isInvalidElement = function(element) {
        if (element) {
            if (element instanceof window.Node) {
                return true;
            }

            if ((element instanceof $) || (typeof element.css === 'function')) {
                return true;
            }

            if ((typeof element.toString === 'function') && forbiddenElement.test(element.toString())) {
                return true;
            }
        }

        return false;
    };

    /**
     * Returns all keys of a provided tree. Parameters 'parent' and 'order' are optional.
     *
     * @param {Object} tree - tree
     * @param {String} [parent] - generated key prefix
     * @param {Function} [order] - custom comparison function
     * @param {Boolean} [skipEmpty] - skips empty nodes
     * @param {Number} [level] - current tree depth level
     */
    // eslint-disable-next-line complexity
    var getKeys = function(tree, parent, order, skipEmpty, level) {
        parent = parent || '/';
        level = level || 0;
        var result;
        var keys = [];
        var type = $.type(tree);

        if ((type === 'object') && isInvalidElement(tree)) {
            type = 'invalid';
        }

        if ((type === 'object') || (type === 'array')) {
            if (skipEmpty) {
                tree = ContextHub.Utils.JSON.tree.cleanup(tree);
            }

            /* iterate over tree items */
            for (var key in tree) {
                if (!tree.hasOwnProperty(key)) {
                    continue;
                }

                var value = tree[key];
                var leaf = parent + key;
                var valueType = $.type(value);

                keys.push(leaf);

                /* make sure that invalid elements (like: dom, $, window, etc) won't be parsed */
                if ((valueType === 'object') && isInvalidElement(value)) {
                    valueType = 'invalid';
                }

                /* if item is object or array, perform recursive call to get it's keys as well */
                if ((valueType === 'object') || (valueType === 'array')) {
                    $.merge(keys, getKeys(value, leaf + '/', null, skipEmpty, level + 1));
                }
            }
        }

        /* sort keys only once - at the last call of getKeys */
        if (level === 0) {
            result = (typeof order === 'function') ? keys.sort(order) : keys.sort();
        } else {
            result = keys;
        }

        return result;
    };

    /**
     * Cleanups provided tree. Original tree is not modified, only returned tree is updated.
     * This method checks values of each branch and removes ones holding only empty objects ([], {}, null, undefined).
     *
     * @param {Object} tree
     * @param {Boolean} [copyTree]
     * @return {Object}
     */
    var cleanup = function(tree, copyTree) {
        if (copyTree) {
            tree = $.extend(true, {}, tree);
        }

        /* get all keys (from the innermost to the most shallow: /a/b/c, /a/b, /a) */
        var keys = getKeys(tree, null, function(a, b) {
            var aa = a.split(/\//).length;
            var bb = b.split(/\//).length;

            if (aa !== bb) {
                return (aa > bb) ? -1 : 1;
            }

            return (a === b) ? 0 : ((a > b) ? 1 : -1);
        });

        /* iterate over array of keys, and remove ones holding only empty objects */
        $.each(keys, function(idx, item) {
            var value = getItem(tree, item);
            var type = $.type(value);

            /* remove empty objects */
            if ((type === 'object' || type === 'array') && $.isEmptyObject(value)) {
                tree = removeItem(tree, item);
            }
        });

        return tree;
    };

    /**
     * Adds to trees. Original tree is not modified, only returned tree is updated.
     *
     * @param {Object} tree
     * @param {Object} secondTree
     * @return {Object}
     */
    var addAllItems = function(tree, secondTree) {
        return $.extend(true, {}, tree, secondTree);
    };

    /**
     * Public interface of ContextHub.Utils.JSON
     *
     * @namespace ContextHub.Utils.JSON
     */
    $.extend(ContextHub.Utils.JSON, {
        tree: {
            sanitizeKey: sanitizeKey,
            setItem: setItem,
            getItem: getItem,
            removeItem: removeItem,
            getKeys: getKeys,
            cleanup: cleanup,
            addAllItems: addAllItems
        }
    });

}(ContextHubJQ, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

/* eslint no-use-before-define: 0, no-unused-vars: 0 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.eventing.js');

(function($, window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    /* scheduling a job */
    var scheduleJob = (function() {
        var method = $.grep([
            window.requestAnimationFrame,
            window.msRequestAnimationFrame,
            window.mozRequestAnimationFrame,
            window.webkitRequestAnimationFrame,
            window.oRequestAnimationFrame
        ], $.isFunction)
            .shift();

        if (!method) {
            var lastExecution = 0;

            method = function(callback) {
                var currentTime = new Date().getTime();
                var defer = Math.max(0, 16 - (currentTime - lastExecution));
                var job = window.setTimeout(function() {
                    callback(currentTime + defer);
                }, defer);

                lastExecution = currentTime + defer;

                return job;
            };
        }

        return method;
    })();

    /* cancelling the job */
    var unscheduleJob = (function() {
        var method = $.grep([
            window.cancelAnimationFrame,
            window.cancelRequestAnimationFrame,
            window.msCancelRequestAnimationFrame,
            window.mozCancelRequestAnimationFrame,
            window.webkitCancelRequestAnimationFrame,
            window.oCancelRequestAnimationFrame
        ], $.isFunction)
            .shift();

        if (!method) {
            method = function(job) {
                window.clearTimeout(job);
            };
        }

        return method;
    })();

    /* Keeps a list of event names triggered in past */
    var eventHistory = {};

    /* List of currently handled events */
    var handledEvents = {};

    /**
     * Adds event 'channel' to it's queue. Object 'data' should contain element 'key' to distinguish unique events.
     *
     * @param {String} channel
     * @param {Object} data
     * @param {Object} options
     */
    var trigger = function(channel, data, options) {
        channel = (channel || '').replace(/^ *| *$/g, '');

        if (channel.length) {
            /* create a new event */
            options = options || {};

            if (!options.hasOwnProperty('defer')) {
                options.defer = this.config.defer;
            }

            addToQueue.call(this, this.config.namespace, {
                channel: channel,
                data: data,
                defer: options.defer,
                _: options._ || {}
            });
        }
    };

    /**
     * Internal method to add event to a queue and update it's execution time if necessary.
     *
     * @private
     * @param {String} namespace
     * @param {Object} userEvent
     */
    // eslint-disable-next-line complexity
    var addToQueue = function(namespace, userEvent) {
        /* get current value */
        var key = '/' + namespace + '/' + userEvent.channel;
        var channelEvents = ContextHub.Utils.JSON.tree.getItem(this.queue, key) || {};

        /* initial values */
        if (!channelEvents.hasOwnProperty('executeAt')) {
            channelEvents.executeAt = null;
        }

        if (!channelEvents.hasOwnProperty('data')) {
            channelEvents.data = [];
        }

        for (var item in userEvent._) {
            if (userEvent._.hasOwnProperty(item) && (typeof channelEvents[item] === 'undefined')) {
                channelEvents[item] = userEvent._[item];
            }
        }

        /* update channel - change execution time if given event should be executed immediately or earlier than it was previously scheduled */
        var executeAt = new Date().getTime() + userEvent.defer;

        if (!channelEvents.executeAt || (userEvent.defer === 0) || (channelEvents.executeAt > executeAt)) {
            channelEvents.executeAt = executeAt;
        }

        if (!$.isEmptyObject(userEvent.data)) {
            channelEvents.data.push(userEvent.data);
        }

        /* save */
        this.queue = ContextHub.Utils.JSON.tree.setItem(this.queue, key, channelEvents);
        this.eventingCounter = userEvent.defer ? this.eventingCounter : 0;

        /* check if queue was empty and start eventing monitor if needed */
        var startEventingMonitor = this.queueIsEmpty === true;
        this.queueIsEmpty = false;

        if (startEventingMonitor) {
            this.eventingMonitor();
        }
    };

    /**
     * Returns event queue.
     *
     * @this ContextHub.Utils.Eventing
     * @return {Object}
     */
    var getQueue = function() {
        return this.queue;
    };

    /**
     * Adds given item to an array.
     *
     * @private
     * @param {Object} where
     * @param {Object} item
     */
    var addItemTo = function(where, item) {
        where.list.push(item.key);
        where.hash[item.key] = item;
    };

    /**
     * Optimizes event removing redundant actions (like indirect values of the same key).
     *
     * @private
     * @param {Object} event
     * @return {Object}
     */
    // eslint-disable-next-line complexity
    var optimizeEvent = function(event) {
        var optimized = $.extend(true, {}, event, { data: [] });
        var data = {};

        var updateData = function(entry, idx1, idx2) {
            var entryKey = entry.key || ('temp' + Math.random());
            var previous = data[entryKey];
            var old = (previous || {}).old || null;

            /* update data */
            data[entryKey] = $.extend(true, {}, entry);
            data[entryKey]._idx = parseFloat(idx1 + '.' + (idx2 || 0));

            /* update old value if we are overwriting previously processed data */
            if (previous) {
                data[entryKey].old = old;
            }
        };

        /* reduce unnecessary actions */
        for (var idx = 0; idx < event.data.length; idx++) {
            var item = event.data[idx];

            /* multiple updates? */
            var oldKeys = ContextHub.Utils.JSON.tree.getKeys(item.old);
            var newKeys = ContextHub.Utils.JSON.tree.getKeys(item.value);

            if (oldKeys.length || newKeys.length) {
                var keyPrefix = (item.key === '/') ? '' : item.key;
                var counter = 1;
                var x;
                var key;

                /* old elements */
                for (x = 0; x < oldKeys.length; x++, counter++) {
                    key = oldKeys[x];

                    updateData({
                        key: keyPrefix + key,
                        value: null,
                        old: ContextHub.Utils.JSON.tree.getItem(item.old, key),
                        action: 'remove'
                    }, idx, counter);
                }

                /* new elements */
                for (x = 0; x < newKeys.length; x++, counter++) {
                    key = newKeys[x];

                    updateData({
                        key: keyPrefix + key,
                        value: ContextHub.Utils.JSON.tree.getItem(item.value, key),
                        old: ContextHub.Utils.JSON.tree.getItem(item.old || {}, key),
                        action: 'set'
                    }, idx, counter);
                }
            } else {
                /* indicates if a given item can be optimized (contains key that is not internal "_" and action is set) */
                var canBeOptimized = !!(item.key && item.action) && !/^\/_\//.test(item.key);
                var previousOccurrence = data[item.key] || {};

                /* check if previous occurrence in the queue has the same value as current one */
                if (canBeOptimized && (previousOccurrence.old === item.value)) {
                    delete data[item.key];
                } else {
                    updateData(item, idx);
                }
            }
        }

        /* sort the result to maintain the original order */
        data = $.map(data, function(entry) { return entry; })
            .sort(function(a, b) {
                return a._idx - b._idx;
            });

        /* prepare a list of modified keys for easier data manipulation (list - good for iteration, hash - good for O(1) access) */
        var keys = {
            set: { list: [], hash: {} },
            removed: { list: [], hash: {} },
            all: { list: [], hash: {} }
        };

        /* iterate over data set and create data.keys object (with properties: all, set, removed) */
        $.each(data, function(nr, entry) {
            /* remove sorting index */
            delete entry._idx;

            /* items with key and action are added to a "keys" property (to sort out items by action: removed, set, all) */
            if (entry.key && entry.action) {
                addItemTo(this.keys.all, entry);

                if (entry.action === 'set') {
                    addItemTo(this.keys.set, entry);
                }

                if (entry.action === 'remove') {
                    addItemTo(this.keys.removed, entry);
                }
            }
        }.bind({ keys: keys }));

        /* overwrite data property and set information regarding keys */
        optimized.data = data;
        optimized.keys = keys;

        return optimized;
    };

    /**
     * Returns true if specified event was triggered in past. Useful when one want to check if event was triggered before
     * .on() trap was set. Allows to avoid endless waiting if specified event is triggered only once.
     *
     * @param {String} eventName - event name
     * @return {boolean} true if specified event was already triggered
     */
    var alreadyTriggered = function(eventName) {
        var key = eventName;

        /* add the namespace if needed */
        if (key.indexOf(this.config.namespace + '-') !== 0) {
            key = this.config.namespace + '-' + key;
        }

        /* drop the selector if present */
        if (key.indexOf('.') !== -1) {
            key = key.split(/\./).shift();
        }

        return eventHistory[key] === true;
    };

    /**
     * Returns the top window to broadcast to
     * @returns {null}
     */
    var getTopWindowBroadcast = function() {
        if (!this.windowBroadcast.initialized) {
            var w = window;
            var parent = window.parent;
            try {
                while (w.location.origin === parent.location.origin) {
                    w = parent;
                    parent = parent.parent;
                    if ( w === window.top) {
                        break;
                    }
                }
            } catch (e) {
                // ignore SecurityError
            }
            try {
                this.windowBroadcast.top = (this.config.broadcast === w) ? null : w;
            } catch(e) {
                // ignore SecurityError
            }
            this.windowBroadcast.initialized = true;
        }
        return this.windowBroadcast.top;
    };

    /**
     * Fires event (if channel is "namespace:one:two" three events will get fired: "namespace:one:two", "namespace:one"
     * and "namespace" to allow listeners decide to which namespace they should bind their handlers).
     *
     * @private
     * @param {String} channelName
     * @param {Object} event
     */
    // eslint-disable-next-line complexity
    var fireEvent = function(channelName, event) {
        var name = this.config.namespace + '-' + channelName;
        var duration = event.duration ? '(' + event.duration + ') ' : '';
        var debugEnabled = ContextHub.debug();
        var eventBroadcast = $(this.config.broadcast);
        var topWindowBroadcast = getTopWindowBroadcast.call(this);

        /* optimize event's data and set a name */
        event = optimizeEvent(event);
        event.event = name;

        /* overlay event data if needed */
        if (event.overlay) {
            event = $.extend(true, event, event.overlay);
        }

        /* remove event from the queue */
        delete (this.queue[this.config.namespace] || {})[channelName];
        this.queueIsEmpty = $.isEmptyObject(this.queue[this.config.namespace]);

        /* should we trigger event if data is empty? */
        if (!event.muteWhenNoData || (event.muteWhenNoData && (event.data.length > 0))) {
            /* trigger event (several events will get triggered - see method's description) */
            for (var namespace = name.split(/:/), currentChannel = channelName.split(/:/), chunk = namespace.length; chunk > 0; chunk--) {
                event.channel = currentChannel.slice(0, chunk).join(':');

                /* fire event */
                var group = namespace.slice(0, chunk).join(':');
                eventBroadcast.trigger(group, event);

                /* broadcast to window.top if ContextHub is using different broadcast */
                if (topWindowBroadcast && topWindowBroadcast.document) {
                    /* externalEvent handler can reach data by accessing: event.originalEvent.data */
                    var externalEvent = topWindowBroadcast.document.createEvent('Event');
                    externalEvent.initEvent(group, true, true);
                    externalEvent.data = event;
                    topWindowBroadcast.dispatchEvent(externalEvent);
                }

                /* low level debug (debugEnabled used to avoid redundant call in case debug is disabled) */
                if (debugEnabled) {
                    ContextHub.console.debug(ContextHub.Shared.timestamp(), group, '-', event);
                }

                /* memorize, that it was executed already */
                eventHistory[group] = true;
            }

            ContextHub.console.log(ContextHub.Shared.timestamp(), '[event]', name, duration + '-', event);
        }
    };

    /**
     * Eventing loop, it's called every 16ms (with skipping to avoid throttling on heavy loaded computers) to
     * make website highly responsive (60fps). It fires events at scheduled time. Eventing can be paused and later resumed.
     * If queue is empty, eventing monitor gets suspended and initialized again when new event arrives.
     *
     * @this ContextHub.Utils.Eventing
     * @private
     */
    var eventingMonitor = function() {
        if (!this.running || this.queueIsEmpty) {
            return;
        }

        /* event throttling - execute monitor's routines at every n-th call (n * 16 ms) */
        if ((this.eventingCounter++ % this.periodicity) === 0) {
            $.each(this.queue[this.config.namespace] || {}, function(name, channel) {
                if (!channel.paused && new Date().getTime() > channel.executeAt) {
                    fireEvent.call(this, name, channel);
                }
            }.bind(this));
        }

        scheduleJob(this.eventingMonitor);
    };

    /**
     * Enables eventing (while eventing is disabled, events are queued).
     *
     * @this ContextHub.Utils.Eventing
     */
    var enableEventing = function() {
        this.running = true;
        this.eventingMonitor();
    };

    /**
     * Disabled eventing (new events will be queued).
     *
     * @this ContextHub.Utils.Eventing
     */
    var disableEventing = function() {
        this.running = false;
    };

    /**
     * Checks if eventing is running.
     *
     * @this ContextHub.Utils.Eventing
     */
    var isRunning = function() {
        return this.running;
    };

    /**
     * Clears eventing queue.
     *
     * @this ContextHub.Utils.Eventing
     */
    var clearQueue = function() {
        this.queue = {};
    };

    /**
     * Sets attribute/value pair for a given channel.
     *
     * @private
     * @this ContextHub.Utils.Eventing
     */
    var setAttribute = function(channel, attribute, value) {
        this.queue = ContextHub.Utils.JSON.tree.setItem(this.queue, '/' + this.config.namespace + '/' + channel + '/' + attribute, value);
    };

    /**
     * Returns attribute of a given channel.
     *
     * @private
     * @this ContextHub.Utils.Eventing
     */
    var getAttribute = function(channel, attribute) {
        return ContextHub.Utils.JSON.tree.getItem(this.queue, '/' + this.config.namespace + '/' + channel + '/' + attribute);
    };

    /**
     * Flushes all events of a given channel.
     *
     * @this ContextHub.Utils.Eventing
     */
    var flush = function(channel) {
        setAttribute.call(this, channel, 'executeAt', 0);
    };

    /**
     * Pauses eventing of a given channel.
     *
     * @this ContextHub.Utils.Eventing
     */
    var pause = function(channel) {
        setAttribute.call(this, channel, 'paused', true);
    };

    /**
     * Resumes eventing of a given channel.
     *
     * @this ContextHub.Utils.Eventing
     */
    var resume = function(channel) {
        setAttribute.call(this, channel, 'paused', undefined);
    };

    /**
     * Checks if eventing is paused for a given channel.
     *
     * @this ContextHub.Utils.Eventing
     */
    var isPaused = function(channel) {
        return getAttribute.call(this, channel, 'paused') === true;
    };

    /**
     * Splits name by space characters and adds specified namespace to each element if necessary. Returns back string
     * with space-separated elements (prefixed with namespace).
     *
     * @private
     * @param {String|Array} name - single event name or a list
     * @param {String} namespace - namespace
     * @param {String} selector - selector
     * @return {String}
     */
    var addNamespace = function(name, namespace, selector) {
        var eventNameSuffix = selector ? ('.' + selector) : '';
        var events = (typeof name === 'string') ? name.split(/ /) : name;

        for (var x = 0; x < events.length; x++) {
            var item = events[x];

            /* add a namespace if needed */
            if (item.indexOf(namespace + '-') !== 0) {
                events[x] = namespace + '-' + item + eventNameSuffix;
            }
        }

        return events.join(' ');
    };

    /**
     * Binds handler for a specific event name (containing eventing namespace).
     *
     * @this ContextHub.Utils.Eventing
     * @param {String|Array} name - event name
     * @param {Function} handler - event handler
     * @param {String} [selector] - selector
     * @param {Boolean} [triggerForPastEvents] - if handler should be called also if a given even was triggered in the past
     */
    var on = function(name, handler, selector, triggerForPastEvents) {
        name = addNamespace(name, this.config.namespace, selector);

        /* bind event handler */
        $(this.config.broadcast).on(name, handler);
        handledEvents[name] = true;

        /* execute handler if event was already triggered in past */
        if (triggerForPastEvents) {
            var executeHandler = false;
            var context = this;

            $.each(name.split(/ /), function(idx, group) {
                executeHandler = alreadyTriggered.call(context, group);
                return executeHandler !== true;
            });

            if (executeHandler) {
                handler();
            }
        }
    };

    /**
     * Binds handler for a specific event name (containing eventing namespace) for one time execution.
     *
     * @this ContextHub.Utils.Eventing
     * @param {String|Array} name - event name
     * @param {Function} handler - event handler
     * @param {String} [selector] - selector
     * @param {Boolean} [triggerForPastEvents] - if handler should be called also if a given even was triggered in the past
     */
    var once = function(name, handler, selector, triggerForPastEvents) {
        var executeHandler = false;
        name = addNamespace(name, this.config.namespace, selector);

        /* execute handler if event was already triggered in past */
        if (triggerForPastEvents) {
            var context = this;

            $.each(name.split(/ /), function(idx, group) {
                executeHandler = alreadyTriggered.call(context, group);
                return executeHandler !== true;
            });
        }

        if (executeHandler) {
            handler();
        } else {
            /* bind event handler for one time execution */
            $(this.config.broadcast).one(name, handler);
            handledEvents[name] = true;
        }
    };

    /**
     * Unbinds handler for a specific event name (containing eventing namespace).
     *
     * @this ContextHub.Utils.Eventing
     * @param {String|Array} name - event name
     * @param {String} selector - selector
     */
    var off = function(name, selector) {
        name = addNamespace(name, this.config.namespace, selector);

        /* unbind event handler */
        $(this.config.broadcast).off(name);
        delete handledEvents[name];
    };

    /**
     * Unbinds all event handlers.
     */
    var unbindAllHandlers = function() {
        for (var eventName in handledEvents) {
            if (handledEvents.hasOwnProperty(eventName)) {
                ContextHub.eventing.off(eventName);
            }
        }

        handledEvents = {};
    };

    /**
     * Constructs a ContextHub.Utils.Eventing.
     *
     * @this ContextHub.Utils.Eventing
     * @namespace ContextHub.Utils.Eventing
     * @param {Object} config
     * @return {Object}
     * @constructor
     */
    ContextHub.Utils.Eventing = function(config) {
        this.config = $.extend(true, {}, ContextHub.Utils.Eventing.defaultConfig, config);
        this.eventingCounter = 0;
        this.periodicity = Math.floor(Math.max(16, this.config.periodicity) / 16);
        this.eventingMonitor = eventingMonitor.bind(this);

        this.windowBroadcast = {
            top: null,
            initialized: false
        };

        /* clear eventing queue */
        clearQueue.call(this);

        /* enable eventing if autoStart is set */
        if (this.config.autoStart) {
            enableEventing.call(this);
        } else {
            disableEventing.call(this);
        }

        /* public interface */
        return {
            log: this.log,
            trigger: trigger.bind(this),
            getQueue: getQueue.bind(this),
            isRunning: isRunning.bind(this),
            enableEventing: enableEventing.bind(this),
            disableEventing: disableEventing.bind(this),
            alreadyTriggered: alreadyTriggered.bind(this),
            clearQueue: clearQueue.bind(this),
            flush: flush.bind(this),
            pause: pause.bind(this),
            resume: resume.bind(this),
            isPaused: isPaused.bind(this),
            once: once.bind(this),
            on: on.bind(this),
            off: off.bind(this),
            unbindAllHandlers: unbindAllHandlers.bind(this),
            namespace: this.config.namespace,
            broadcast: this.config.broadcast,
            handledEvents: handledEvents
        };
    };

    /**
     * Default configuration of ContextHub.Utils.Eventing
     *
     * @namespace ContextHub.Utils.Eventing.defaultConfig
     */
    ContextHub.Utils.Eventing.defaultConfig = {
        autoStart: true,
        defer: 100,
        periodicity: 16 * 12,
        namespace: ContextHub.Constants.EVENT_NAMESPACE,
        broadcast: window
    };

}(ContextHubJQ, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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
 * {@see ContextHub.Utils.Persistence}
 * {@see ContextHub.Utils.Persistence.prototype.PersistenceMode}
 * {@see ContextHub.Utils.Persistence.prototype.PersistenceMode.prototype.setItem}
 * {@see ContextHub.Utils.Persistence.prototype.PersistenceMode.prototype.getItem}
 * {@see ContextHub.Utils.Persistence.prototype.PersistenceMode.prototype.removeItem}
 * {@see ContextHub.Utils.Persistence.Modes}
 * {@see ContextHub.Utils.Persistence.Modes.LOCAL}
 * {@see ContextHub.Utils.Persistence.Modes.SESSION}
 * {@see ContextHub.Utils.Persistence.Modes.COOKIE}
 * {@see ContextHub.Utils.Persistence.Modes.WINDOW}
 * {@see ContextHub.Utils.Persistence.defaultConfig}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.persistence.js');

(function($, window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    /* helpers */
    var USER_SPACE_REGEXP = new RegExp('^/*store($|/)');
    var OPT_OUT_EXCEPTION_REGEXP = new RegExp('^/*store/(emulators|surferinfo|segmentation)($|/)');

    /**
     * Constructs new persistence mode.
     *
     * @param {String} name - persistence name
     * @param {Function} implementation - function which needs to return getTree() and saveTree() methods
     * @param {Function} [isSupported] - function which returns true if given persistence is supported by the browser
     * @return {Object} - returns persistence object
     * @constructor
     */
    function PersistenceMode(name, implementation, isSupported) {
        this.cachedTree = null;

        return $.extend(true, {}, {
            /* persistence name */
            name: name,

            /* call isSupported() if it's provided, otherwise return true */
            isSupported: isSupported || function() { return true; },

            /* public interface */
            getInterface: function(context) {
                var logic = implementation.call(this, context);

                return {
                    name: name,
                    getItem: logic.getItem,
                    setItem: logic.setItem,
                    removeItem: logic.removeItem,
                    getKeys: logic.getKeys,
                    getTree: logic.getTree
                };
            },

            /* reference to this instance */
            _self: this
        });
    }

    /**
     * Sets key/value pair using provided saveTree/getTree implementations.
     *
     * @param {Function} saveTree - method for storing the whole data tree
     * @param {Function} getTree - method returning the whole data tree (used to fetch the data where new key/value will be added)
     * @param {String} key - key
     * @param {Object} value - value
     * @return {Boolean} true if data was persisted
     */
    PersistenceMode.prototype.setItem = function(saveTree, getTree, key, value) {
        /* do nothing if opt-out cookie is set */
        var userSpace = (key || '').match(USER_SPACE_REGEXP) && !(key || '').match(OPT_OUT_EXCEPTION_REGEXP);

        if (userSpace && ContextHub.isOptedOut()) {
            return false;
        }

        /* get tree and set new item */
        var data = this.cachedTree || getTree();

        data = ContextHub.Utils.JSON.tree.setItem(data, key, value);
        saveTree(data);
        this.cachedTree = data;

        return true;
    };

    /**
     * Returns value of the key using provided getTree implementation.
     *
     * @param {Function} getTree - method returning the whole data tree
     * @param {String} key - key
     * @return {Object} value - value
     */
    PersistenceMode.prototype.getItem = function(getTree, key) {
        /* get tree and return requested item */
        var data = this.cachedTree || getTree();
        this.cachedTree = data;

        return ContextHub.Utils.JSON.tree.getItem(data, key);
    };

    /**
     * Removes requested key using provided saveTree/getTree implementations.
     *
     * @param {Function} saveTree - method for storing the whole data tree
     * @param {Function} getTree - method returning the whole data tree (used to fetch the data from which given key will be removed)
     * @param {String} key - key
     * @return {Boolean} true if data was removed
     */
    PersistenceMode.prototype.removeItem = function(saveTree, getTree, key) {
        /* do nothing if opt-out cookie is set */
        var userSpace = (key || '').match(USER_SPACE_REGEXP) && !(key || '').match(OPT_OUT_EXCEPTION_REGEXP);

        if (userSpace && ContextHub.isOptedOut()) {
            return false;
        }

        /* get tree, remove requested item and persist changes */
        var data = this.cachedTree || getTree();

        data = ContextHub.Utils.JSON.tree.removeItem(data, key);
        saveTree(data);
        this.cachedTree = null;

        return true;
    };

    /* dummy persistence mode */
    var MODE_NULL = new PersistenceMode(
        'null',
        function() {
            return {
                setItem: function() { return false; },
                getItem: function() { return {}; },
                removeItem: function() {},
                getKeys: function() { return []; },
                getTree: function() { return {}; }
            };
        }
    );

    /**
     * Checks if requested storage is supported. If it's not supported, it checks proposed 'fallback' storage(s).
     *
     * @private
     * @return {Boolean} - true if storage got initialized
     */
    var setupStorage = function() {
        var initialized = false;

        /* check if proposed storage is supported, if not - check a fallback list */
        $($.merge([this.config.mode], this.config.fallback || [])).each(function(idx, mode) {
            if (mode && mode.isSupported()) {
                initialized = true;
                this.config.mode = mode;
            }

            return !initialized;
        }.bind(this));

        /* if storage wasn't initialized - use a dummy storage */
        if (!initialized) {
            this.config.mode = MODE_NULL;
        }

        return initialized;
    };

    /**
     * Constructs a ContextHub.Utils.Persistence
     *
     * @param {Object} [config] - persistence configuration
     * @return {Object} - persistence instance
     * @constructor
     */
    ContextHub.Utils.Persistence = function(config) {
        this.config = $.extend(true, {}, ContextHub.Utils.Persistence.defaultConfig, config);

        /* initialize */
        var preferredMode = this.config.mode;
        var initialized = setupStorage.call(this);

        var publicInterface = {
            initialized: initialized,
            usingFallback: (this.config.mode !== preferredMode),
            window: this.config.window,
            container: this.config.container
        };

        /* add public methods of the selected storage */
        $.extend(publicInterface, this.config.mode.getInterface.call(this.config.mode._self, this.config));

        return publicInterface;
    };

    /* provide PersistenceMode to allow creating custom storage */
    ContextHub.Utils.Persistence.prototype.PersistenceMode = PersistenceMode;

    /* default persistence modes */
    ContextHub.Utils.Persistence.Modes = {};

    /**
     * @typedef {Object} PersistencePublicAPI
     * @property {Function} setItem
     * @property {Function} getItem
     * @property {Function} removeItem
     * @property {Function} getKeys
     * @property {Function} getTree
     */

    /**
     * Returns set of methods which are public api to the instantiated storage.
     *
     * @private
     * @param {Function} saveTree - implementation of data storing
     * @param {Function} getTree - implementation of data receiving
     * @returns {PersistencePublicAPI}
     */
    var generatePersistenceMethods = function(saveTree, getTree) {
        var setItem = PersistenceMode.prototype.setItem.bind(this, saveTree, getTree);
        var getItem = PersistenceMode.prototype.getItem.bind(this, getTree);
        var removeItem = PersistenceMode.prototype.removeItem.bind(this, saveTree, getTree);

        var getKeys = function() {
            var data = getTree();
            return ContextHub.Utils.JSON.tree.getKeys(data);
        };

        /* return public persistence api */
        return {
            setItem: setItem,
            getItem: getItem,
            removeItem: removeItem,
            getKeys: getKeys,
            getTree: getTree
        };
    };

    /* localStorage */
    ContextHub.Utils.Persistence.Modes.LOCAL =
        new PersistenceMode(
            /* persistence name */
            'local',

            /**
             * Persistence implementation.
             *
             * @param {Object} config
             * @returns {PersistencePublicAPI}
             */
            function implementation(config) {
                /* applying settings */
                var container = config.container;
                var storage = config.window.localStorage;

                /* returns everything stored in specific storage container */
                var getTree = function() {
                    var data = null;

                    /* preventing: Uncaught SecurityError: Failed to execute 'getItem' on 'Storage': access is denied for this document. */
                    try {
                        data = storage.getItem(container);
                    } catch (e) {
                        data = null;
                    }

                    data = ContextHub.Utils.JSON.parse(data);
                    return ($.type(data) === 'object') ? data : {};
                };

                /* saves entire tree in specific storage container */
                var saveTree = function(tree) {
                    var data = ContextHub.Utils.JSON.stringify(tree);
                    storage.setItem(container, data);
                };

                return generatePersistenceMethods.call(this, saveTree, getTree);
            },

            /* persistence compatibility check */
            function isSupported() {
                var identifier = 'contexthub.test.' + this.name;
                var supported;

                try {
                    var storage = window.localStorage;
                    storage.setItem(identifier, identifier);
                    supported = storage.getItem(identifier) === identifier;
                    storage.removeItem(identifier);
                } catch (e) {
                    supported = false;
                }

                return supported;
            }
        );

    /* sessionStorage */
    ContextHub.Utils.Persistence.Modes.SESSION =
        new PersistenceMode(
            /* persistence name */
            'session',

            /**
             * Persistence implementation.
             *
             * @param {Object} config
             * @returns {PersistencePublicAPI}
             */
            function implementation(config) {
                /* applying settings */
                var container = config.container;
                var storage = config.window.sessionStorage;

                /* returns everything stored in specific storage container */
                var getTree = function() {
                    var data = storage.getItem(container);
                    data = ContextHub.Utils.JSON.parse(data);
                    return ($.type(data) === 'object') ? data : {};
                };

                /* saves entire tree in specific storage container */
                var saveTree = function(tree) {
                    var data = ContextHub.Utils.JSON.stringify(tree);
                    storage.setItem(container, data);
                };

                return generatePersistenceMethods.call(this, saveTree, getTree);
            },

            /* persistence compatibility check */
            function isSupported() {
                var identifier = 'contexthub.test.' + this.name;
                var supported;

                try {
                    var storage = window.sessionStorage;
                    storage.setItem(identifier, identifier);
                    supported = storage.getItem(identifier) === identifier;
                    storage.removeItem(identifier);
                } catch (e) {
                    supported = false;
                }

                return supported;
            }
        );

    /* cookie */
    ContextHub.Utils.Persistence.Modes.COOKIE =
        new PersistenceMode(
            /* persistence name */
            'cookie',

            /**
             * Persistence implementation.
             *
             * @param {Object} config
             * @returns {PersistencePublicAPI}
             */
            function implementation(config) {
                /* applying settings */
                var container = config.container;
                var storage = ContextHub.Utils.Cookie;

                /* returns everything stored in specific storage container */
                var getTree = function() {
                    var data = storage.getItem(container);
                    data = ContextHub.Utils.JSON.parse(data);
                    return ($.type(data) === 'object') ? data : {};
                };

                /* saves entire tree in specific storage container */
                var saveTree = function(tree) {
                    var data = ContextHub.Utils.JSON.stringify(tree);
                    storage.setItem(container, data);
                };

                return generatePersistenceMethods.call(this, saveTree, getTree);
            },

            /* persistence compatibility check */
            function isSupported() {
                var identifier = 'contexthub.test.' + this.name;

                window.document.cookie = identifier + '=1';
                var supported = window.document.cookie.indexOf(identifier) !== -1;
                window.document.cookie = identifier + '=; expires=Thu, 01-Jan-1970 00:00:01 GMT';

                return supported;
            }
        );

    /* window.name */
    ContextHub.Utils.Persistence.Modes.WINDOW =
        new PersistenceMode(
            /* persistence name */
            'window',

            /**
             * Persistence implementation.
             *
             * @param {Object} config
             * @returns {PersistencePublicAPI}
             */
            function implementation(config) {
                /* applying settings */
                var container = config.container;
                var storage = config.window;

                /* returns everything stored in specific storage container */
                var getTree = function() {
                    var data = ContextHub.Utils.JSON.parse(storage.name)[container];
                    return ($.type(data) === 'object') ? data : {};
                };

                /* saves entire tree in specific storage container */
                var saveTree = function(tree) {
                    var data = ContextHub.Utils.JSON.parse(storage.name);
                    data[container] = tree;
                    storage.name = ContextHub.Utils.JSON.stringify(data);
                };

                return generatePersistenceMethods.call(this, saveTree, getTree);
            }
        );

    /* default configuration of ContextHub.Utils.Persistence */
    ContextHub.Utils.Persistence.defaultConfig = {
        container: ContextHub.Constants.PERSISTENCE_CONTAINER_NAME,

        window: window,

        mode: ContextHub.Utils.Persistence.Modes.LOCAL,

        fallback: [
            ContextHub.Utils.Persistence.Modes.SESSION,
            ContextHub.Utils.Persistence.Modes.WINDOW
        ]
    };

}(ContextHubJQ, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.storeCandidates.js');

(function($, window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    /**
     * Map contains a priority-sorted list of candidates for a specific store type.
     *
     * @private
     * @type {Object}
     */
    var data = {};

    /**
     * Always returns true.
     *
     * @constant
     * @private
     * @returns {Boolean} - Always returns true.
     */
    var CANDIDATE_APPLIES = function() { return true; };

    /**
     * Registers a store candidate.
     *
     * @param {Object} store - The store instance, for instance a ContextHub.Helpers.SurferInfo object.
     * @param {String} storeType - Store type, for instance 'contexthub.profile'.
     * @param {Number} priority - The priority of the store. A value of '0' is recommended for built-in stores, to allow custom stores to override the default implementations by specifying a higher value.
     * @param {Function} [applies=CANDIDATE_APPLIES] - A function to invoke then a store candidate is evaluated. Should return true if the store is applicable to the current environment. If parameter not provided - CANDIDATE_APPLIES (returning true) is used.
     */
    var registerStoreCandidate = function(store, storeType, priority, applies) {
        var candidates;
        var entry = {
            store: store,
            priority: priority,
            applies: applies || CANDIDATE_APPLIES
        };

        data[storeType] = data[storeType] || [];
        candidates = data[storeType];
        candidates.push(entry);
        candidates.sort(function(a, b) { return b.priority - a.priority; });
    };

    /**
     * @typedef {Object} StoreDefinition
     * @property {String} type
     * @property {Boolean} required
     */

    /**
     * Returns a store from the registered candidates.
     *
     * <p>If multiple store candidates exist for the same store name, the one with the highest priority will be returned.</p>
     *
     * @param {StoreDefinition} storeDefinition - store definition
     * @return {ContextHub.Store.Core|ContextHub.Store.JSONPStore|ContextHub.Store.PersistedJSONPStore|ContextHub.Store.PersistedStore|ContextHub.Store.SessionStore} - store instance
     */
    // eslint-disable-next-line consistent-return
    var getStoreFromCandidates = function(storeDefinition) {
        var candidates = data[storeDefinition.type] || [];
        var idx;
        var entry;

        /* search for matching candidate */
        for (idx = 0; idx < candidates.length; idx++) {
            entry = candidates[idx];

            if (entry.applies(entry.store, entry.priority)) {
                return entry.store;
            }
        }

        /* if no matching candidate was found and store is required to initialize - throw error message */
        if (storeDefinition.required === true) {
            ContextHub.console.error('No suitable store implementation found for type: "' + storeDefinition.type + '".');
        }
    };

    /**
     * Returns mapping containing registered store candidates (for specific store type - if storeType is provided, or for all known store types).
     *
     * @param {String} [storeType] - Store type.
     * @returns {Object} - Map with registered candidates.
     */
    var getRegisteredCandidates = function(storeType) {
        var mapping = data;

        if (storeType) {
            mapping = mapping[storeType] || [];
        }

        return mapping;
    };

    /**
     * Returns a list of store types that have at least one store candidate registered.
     *
     * @returns {Array} - List of supported store types.
     */
    var getSupportedStoreTypes = function() {
        var result = [];

        $.each(data, function(storeType) {
            result.push(storeType);
        });

        return result.sort();
    };

    ContextHub.Utils.storeCandidates = {
        registerStoreCandidate: registerStoreCandidate,
        getStoreFromCandidates: getStoreFromCandidates,
        getRegisteredCandidates: getRegisteredCandidates,
        getSupportedStoreTypes: getSupportedStoreTypes
    };

}(ContextHubJQ, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

/* eslint no-proto: 0, new-cap: 0 */

/**
 * globals
 * -------
 *
 * {@see ContextHub.Utils.inheritance.inherit}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.inheritance.js');

(function(window) {
    'use strict';

    window.ContextHub.Utils = window.ContextHub.Utils || {};

    ContextHub.Utils.inheritance = {
        /**
         * Extends child object by parent object.
         *
         * @param {Object} child - child object
         * @param {Function} parent - parent object
         * @returns {Object} - extended object
         */
        inherit: function(child, parent) {
            child.prototype = new parent();
            child.prototype.constructor = parent;

            var depth = {};
            var previouslyExecuted;

            /* calls 'name' method of inherited object */
            // eslint-disable-next-line complexity
            child.prototype.uber = function(name) {
                depth[name] = depth[name] || 0;

                var func;
                var result;
                var here;
                var skip = depth[name];

                /* skip already called methods */
                if (skip) {
                    here = parent.prototype;

                    while (skip) {
                        here = here.constructor.prototype;
                        skip--;
                    }

                    if (here && (here[name] === previouslyExecuted)) {
                        here = here.constructor.prototype || {};
                    }

                    func = here[name];
                } else {
                    /* 'name' was called on one of inherited objects (and not this instance itself) - we need to find implementation */
                    here = this;

                    while (here && !here.hasOwnProperty(name)) {
                        here = here.__proto__ || here.constructor.prototype;
                    }

                    func = here[name];

                    if (func === this[name]) {
                        func = (here.__proto__ || here.constructor.prototype)[name];
                    }
                }

                depth[name]++;
                previouslyExecuted = func;

                if (typeof func === 'function') {
                    result = func.apply(this, Array.prototype.slice.apply(arguments, [1]));
                }

                previouslyExecuted = null;
                depth[name]--;

                return result;
            };

            return child;
        },

        /**
         * Creates new instance of a given Class by calling the constructor with a given arguments.
         *
         * @param {Object} Class - class
         * @param {Object} args - arguments that will be passed to the constructor
         */
        newInstance: function(Class, args) {
            return new (Class.bind.apply(Class, [null].concat([].slice.call(args))))();
        }
    };

}(window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2022 Adobe Systems Incorporated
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
 * {@see Granite.HTTP.externalize}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.utils - ContextHub.Utils.granite.js');

(function (window) {
    'use strict';

    // -- cherry-picked from: https://git.corp.adobe.com/Granite/com.adobe.granite.platform.clientlibs/blob/master/http/src/HTTP.js
    var SCRIPT_URL_REGEXP = /^(?:http|https):\/\/[^/]+(\/.*)\/(?:etc\.clientlibs|etc(\/.*)*\/clientlibs|libs(\/.*)*\/clientlibs|apps(\/.*)*\/clientlibs|etc\/designs).*\.js(\?.*)?$/;
    var URI_REGEXP = /^(([^:/?#]+):)?(\/\/([^/?#]*))?([^?#]*)(\?([^#]*))?(#(.*))?/;
    var contextPathCache = null;
    
    var detectContextPath = function() {
        try {
            if (window.CQURLInfo) {
                contextPathCache = window.CQURLInfo.contextPath || '';
            } else {
                var scripts = document.getElementsByTagName('script');

                for (var i = 0; i < scripts.length; i++) {
                    var result = SCRIPT_URL_REGEXP.exec(scripts[i].src);

                    if (result) {
                        contextPathCache = result[1];
                        return contextPathCache;
                    }
                }

                contextPathCache = '';
            }
        } catch (e) {
            // ignored
        }

        return contextPathCache;
    };

    var getContextPath = function() {
        if (contextPathCache === null) {
            contextPathCache = detectContextPath();
        }

        return contextPathCache;
    };

    var externalize = function(url) {
        try {
            var contextPath = getContextPath();

            if (url.indexOf('/') === 0 && contextPath && url.indexOf(contextPath + '/') !== 0) {
                url = contextPath + url;
            }
        } catch (e) {
            // ignored
        }
        return url;
    };

    var removeParameters = function(uri) {
        var queryIndex = uri.indexOf('?');

        if (queryIndex >= 0) {
            return uri.substring(0, queryIndex);
        }

        return uri;
    };

    var removeAnchor = function(uri) {
        var fragmentIndex = uri.indexOf('#');

        if (fragmentIndex >= 0) {
            return uri.substring(0, fragmentIndex);
        }

        return uri;
    };

    var getSchemeAndAuthority = function(uri) {
        if (!uri) {
            return '';
        }

        var result = URI_REGEXP.exec(uri);

        if (result === null) {
            return '';
        }

        return [result[1], result[3]].join('');
    };

    var internalize = function(url, doc) {
        if (url.charAt(0) === '/') {
            if (contextPathCache === url) {
                return '';
            } else if (contextPathCache && url.indexOf(contextPathCache + '/') === 0) {
                return url.substring(contextPathCache.length);
            }

            return url;
        }

        if (!doc) {
            doc = document;
        }

        var docHost = getSchemeAndAuthority(doc.location.href);
        var urlHost = getSchemeAndAuthority(url);

        if (docHost === urlHost) {
            return url.substring(urlHost.length + (contextPathCache ? contextPathCache.length : 0));
        }

        return url;
    };

    var getPath = function(url) {
        if (!url) {
            url = window.location.pathname;            
        } else {
            url = removeParameters(url);
            url = removeAnchor(url);
        }

        url = internalize(url);

        var i = url.indexOf('.', url.lastIndexOf('/'));

        if (i !== -1) {
            url = url.substring(0, i);
        }

        return url;
    };
    // -- end of: https://git.corp.adobe.com/Granite/com.adobe.granite.platform.clientlibs/blob/master/http/src/HTTP.js

    // expose granite polyfills
    window.Granite = window.Granite || {};
    window.Granite.HTTP = window.Granite.HTTP || {};
    window.Granite.HTTP.externalize = window.Granite.HTTP.externalize || externalize;
    window.Granite.HTTP.getPath = window.Granite.HTTP.getPath || getPath;
})(window);

