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
 * {@see ContextHub.Store.Core}
 * {@see ContextHub.Store.Core.defaultConfig}
 * {@see ContextHub.Store.Core.prototype.init}
 * {@see ContextHub.Store.Core.prototype.clean}
 * {@see ContextHub.Store.Core.prototype.reset}
 * {@see ContextHub.Store.Core.prototype.setItem}
 * {@see ContextHub.Store.Core.prototype.getItem}
 * {@see ContextHub.Store.Core.prototype.removeItem}
 * {@see ContextHub.Store.Core.prototype.getKeys}
 * {@see ContextHub.Store.Core.prototype.getTree}
 * {@see ContextHub.Store.Core.prototype.addAllItems}
 * {@see ContextHub.Store.Core.prototype.addReference}
 * {@see ContextHub.Store.Core.prototype.removeReference}
 * {@see ContextHub.Store.Core.prototype.getReferences}
 * {@see ContextHub.Store.Core.prototype.resolveReference}
 * {@see ContextHub.Store.Core.prototype.pauseEventing}
 * {@see ContextHub.Store.Core.prototype.resumeEventing}
 * {@see ContextHub.Store.Core.prototype.isEventingPaused}
 * {@see ContextHub.Store.Core.prototype.announceReadiness}
 * {@see ContextHub.Store.Core.prototype.onUpdate}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.generic-stores - ContextHub.Store.Core.js');

(function($, window) {
    'use strict';

    window.ContextHub.Store = window.ContextHub.Store || {};

    /**
     * In-memory persistence implementation.
     *
     * @private
     * @constant
     * @type {PersistenceMode}
     */
    var inMemoryPersistence =
        new ContextHub.Utils.Persistence.prototype.PersistenceMode(
            /* persistence name */
            'memory',

            /**
             * Persistence implementation.
             *
             * @param {Object} config
             * @returns {PersistencePublicAPI}
             */
            function implementation(config) {
                /* applying settings */
                var container = config.container;
                var storage = config.storage;

                /* returns everything stored in specific storage container */
                var getTree = function() {
                    var tree = (($.type(storage) === 'object') ? storage : {})[container];
                    return ($.type(tree) === 'object') ? tree : {};
                };

                /* saves entire tree in specific storage container */
                var saveTree = function(tree) {
                    storage = ($.type(storage) === 'object') ? storage : {};
                    storage[container] = tree;
                };

                /* returns public interface */
                var prototype = ContextHub.Utils.Persistence.prototype.PersistenceMode.prototype;

                return {
                    setItem: prototype.setItem.bind(this, saveTree, getTree),
                    getItem: prototype.getItem.bind(this, getTree),
                    removeItem: prototype.removeItem.bind(this, saveTree, getTree),
                    getKeys: function() {
                        return ContextHub.Utils.JSON.tree.getKeys(getTree());
                    },
                    getTree: getTree
                };
            }
        );

    /**
     * Constructs a ContextHub.Store.Core store.
     *
     * @constructor
     */
    ContextHub.Store.Core = function() {};

    /**
     * Initialize this store.
     *
     * @param {String} name - store name
     * @param {Object} config - configuration
     */
    ContextHub.Store.Core.prototype.init = function(name, config) {
        this.config = $.extend(true, {}, ContextHub.Store.Core.defaultConfig, config);
        this.name = name;
        this.eventChannel = ContextHub.Constants.EVENT_STORE_UPDATED + ':' + this.name;
        this.storeDataKey = '/store/' + this.name;
        this.data = {};
        this.references = {};

        /* if persistence wasn't set, use in-memory persistence */
        if (!this.config.persistence) {
            this.config.persistence = new ContextHub.Utils.Persistence({
                container: 'data',
                mode: inMemoryPersistence,
                storage: this.data
            });
        }

        /* if eventing wasn't set, use dummy one */
        if (!this.config.eventing) {
            var nothing = function() {};

            this.config.eventing = {
                trigger: nothing,
                isPaused: nothing,
                pause: nothing,
                resume: nothing
            };
        }

        /* return public interface */
        this.persistence = this.config.persistence;
        this.eventing = this.config.eventing;

        /* set initial values (existing keys will not be overwritten) */
        var wasPaused = this.isEventingPaused();
        this.pauseEventing();

        $.each(this.config.initialValues || {}, function(key, value) {
            if (!this.getItem(key)) {
                this.setItem(key, value);
            }
        }.bind(this));

        if (!wasPaused) {
            this.resumeEventing();
        }
    };

    /**
     * Default configuration of ContextHub.Store.Core
     *
     * @namespace ContextHub.Store.Core.defaultConfig
     */
    ContextHub.Store.Core.defaultConfig = {
        eventDeferring: 16 * 2,
        eventing: ContextHub.eventing,
        persistence: ContextHub.persistence
    };

    /**
     * Cleans store's persistence.
     *
     * @this ContextHub.Store.Core
     */
    ContextHub.Store.Core.prototype.clean = function() {
        this.removeItem('/');
    };

    /**
     * Resets store's persistence. If keepRemainingData is true, all key/value pairs which are not
     * initial data will not get removed from the persistence.
     *
     * @this ContextHub.Store.Core
     * @param {Boolean} [keepRemainingData] - if true, store won't be cleared before reapplying initial data
     */
    ContextHub.Store.Core.prototype.reset = function(keepRemainingData) {
        var wasPaused = this.isEventingPaused();
        this.pauseEventing();

        if (!keepRemainingData) {
            this.clean();
        }

        this.addAllItems(this.config.initialValues || {});

        if (!wasPaused) {
            this.resumeEventing();
        }
    };

    /**
     * Stores key/value pair in the persistence. Event 'data' is triggered if current value is different than old value
     * of specified key. Additionally optional parameter options can override default eventing configuration.
     * Triggered event contains following information: store name, key, old value, new value, action type ("set").
     * To skip event triggering, options.silent have to be set to true.
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @param {Object} value - value
     * @param {Object} [options] - options
     * @return {Boolean} - true if item was stored, false if old value is the same
     */
    ContextHub.Store.Core.prototype.setItem = function(key, value, options) {
        /* checks if key is just a reference to another key */
        var resolvedKey = this.resolveReference(key);

        /* value setting logic */
        var old = this.getItem(resolvedKey);
        var persistenceNeedsUpdate = true;
        var type = typeof value;

        /* determine if old value is different than new value */
        if (typeof old === type) {
            var isPrimitive = (type === 'string' || type === 'number' || type === 'boolean');

            if (isPrimitive) {
                persistenceNeedsUpdate = (old !== value);
            } else {
                var a = ContextHub.Utils.JSON.stringify(old);
                var b = ContextHub.Utils.JSON.stringify(value);

                persistenceNeedsUpdate = (a.length !== b.length) || (a !== b);
            }
        }

        /* update persistence if needed */
        if (persistenceNeedsUpdate) {
            var wasPersisted = this.persistence.setItem(this.storeDataKey + '/' + resolvedKey, value);

            if (wasPersisted && !(options || {}).silent) {
                this.eventing.trigger(this.eventChannel, {
                    key: resolvedKey,
                    value: value,
                    old: old,
                    action: 'set'
                }, $.extend(true, {
                    defer: this.config.eventDeferring,
                    _: {
                        store: this.name,
                        muteWhenNoData: true
                    }
                }, options));
            }
        }

        return persistenceNeedsUpdate;
    };

    /**
     * Returns value of a specified key.
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @return {Object|null} - value
     */
    ContextHub.Store.Core.prototype.getItem = function(key) {
        /* checks if key is just a reference to another key */
        var resolvedKey = this.resolveReference(key);

        /* returns value */
        return this.persistence.getItem(this.storeDataKey + '/' + resolvedKey);
    };

    /**
     * Removes specified key and it's value from the persistence. If key was found a 'data' event is triggered.
     * Triggered event contains following information: store name, key, old value, new value (null), action type ("remove").
     * To skip event triggering, options.silent have to be set to true.
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @param {Object} [options] - options
     * @return {Boolean} true - if item was removed
     */
    ContextHub.Store.Core.prototype.removeItem = function(key, options) {
        /* checks if key is just a reference to another key */
        var resolvedKey = this.resolveReference(key);

        /* value removing logic */
        var status = false;
        var old = this.getItem(resolvedKey);

        /* if key was found, remove it */
        if (old !== null) {
            status = true;
            var wasPersisted = this.persistence.removeItem(this.storeDataKey + '/' + resolvedKey);

            if (wasPersisted && !(options || {}).silent) {
                this.eventing.trigger(this.eventChannel, {
                    key: resolvedKey,
                    value: null,
                    old: old,
                    store: this.name,
                    action: 'remove'
                }, $.extend(true, {
                    defer: this.config.eventDeferring,
                    _: {
                        store: this.name,
                        muteWhenNoData: true
                    }
                }, options));
            }
        }

        return status;
    };

    /**
     * Returns array of keys of store's persistence. When includeInternals is false, element '_' will be skipped.
     *
     * @this ContextHub.Store.Core
     * @param {Boolean} [includeInternals] - if true, '_' item will be also returned (used by JSONP stores)
     * @return {Array} - store's keys
     */
    ContextHub.Store.Core.prototype.getKeys = function(includeInternals) {
        var tree = this.persistence.getTree();
        tree = ContextHub.Utils.JSON.tree.getItem(tree, this.storeDataKey) || {};

        if (!includeInternals) {
            delete tree._;
        }

        return ContextHub.Utils.JSON.tree.getKeys(tree);
    };

    /**
     * Returns store's persistence tree. When includeInternals is false, element '_' will be skipped.
     *
     * @this ContextHub.Store.Core
     * @param {Boolean} [includeInternals] - if true, '_' item will be also returned (used by JSONP stores)
     * @return {Object|{}} - store's data
     */
    ContextHub.Store.Core.prototype.getTree = function(includeInternals) {
        var tree = this.persistence.getItem(this.storeDataKey) || {};

        if (!includeInternals) {
            delete tree._;
        }

        return tree;
    };

    /**
     * Merges passed tree with store's persistence.
     *
     * @this ContextHub.Store.Core
     * @param {Object} tree - json data object
     * @param {Object} [options] - options
     * @return {Boolean} - true if value was stored, false if old value is the same
     */
    ContextHub.Store.Core.prototype.addAllItems = function(tree, options) {
        var type = $.type(tree);
        var self = this;
        var persistenceModified = false;

        /* accept only object or array */
        if (type === 'object' || type === 'array') {
            $.each(tree, function(key, value) {
                var status = self.setItem(key, value, options);
                persistenceModified = persistenceModified || status;
            });
        }

        return persistenceModified;
    };

    /**
     * Creates a reference to another key ("foo" -> "bar").
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @param {String} anotherKey - another key name
     * @return {Boolean} true - if reference was added
     */
    ContextHub.Store.Core.prototype.addReference = function(key, anotherKey) {
        var keyChunks = ContextHub.Utils.JSON.tree.sanitizeKey(key);
        var anotherKeyChunks = ContextHub.Utils.JSON.tree.sanitizeKey(anotherKey);
        var status = false;

        /* add reference if both keys are valid */
        if (keyChunks && anotherKeyChunks) {
            var referenceSourceKey = '/' + keyChunks.join('/');
            var referenceDestinationKey = '/' + anotherKeyChunks.join('/');

            if (referenceSourceKey !== referenceDestinationKey) {
                status = true;
                this.references[referenceSourceKey] = referenceDestinationKey;
            }
        }

        return status;
    };

    /**
     * Removes a reference.
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @return {Boolean} true - if reference was removed
     */
    ContextHub.Store.Core.prototype.removeReference = function(key) {
        var keyChunks = ContextHub.Utils.JSON.tree.sanitizeKey(key);
        var status = false;

        if (keyChunks) {
            status = true;
            var referenceSourceKey = '/' + keyChunks.join('/');
            delete this.references[referenceSourceKey];
        }

        return status;
    };

    /**
     * Returns all references.
     *
     * @this ContextHub.Store.Core
     * @return {Object} - list of references
     */
    ContextHub.Store.Core.prototype.getReferences = function() {
        return this.references;
    };

    /**
     * Tries to resolve a reference in n-iterations (5 by default).
     *
     * @this ContextHub.Store.Core
     * @param {String} key - key name
     * @param {Number} [retry] -  number of retries
     * @return {String|null} - reference destination key name
     */
    ContextHub.Store.Core.prototype.resolveReference = function(key, retry) {
        /* sanitize the key */
        var keyChunks = ContextHub.Utils.JSON.tree.sanitizeKey(key);
        var traverse = '/' + keyChunks.join('/');

        /* search for reference */
        if (!$.isEmptyObject(this.references) && key) {
            var remainingRetries = retry || 5;
            var anotherKey = traverse;

            while ((remainingRetries > 0) && anotherKey) {
                remainingRetries--;

                /* find best matching reference */
                var chunks = ContextHub.Utils.JSON.tree.sanitizeKey(traverse);
                var bestMatch = '';
                var rest = chunks.slice(0);

                for (var idx = 0; idx < chunks.length && !this.references[bestMatch]; idx++) {
                    bestMatch += '/' + chunks[idx];
                    rest.shift();
                }

                /* get the best match */
                anotherKey = this.references[bestMatch];

                if (anotherKey) {
                    /* add leftover and sanitize the key */
                    anotherKey = anotherKey + '/' + rest.join('/');
                    anotherKey = '/' + ContextHub.Utils.JSON.tree.sanitizeKey(anotherKey).join('/');
                }

                traverse = anotherKey || traverse;
            }
        }

        return traverse;
    };

    /**
     * Pauses eventing for this store.
     *
     * @this ContextHub.Store.Core
     */
    ContextHub.Store.Core.prototype.pauseEventing = function() {
        if (this.eventing) {
            this.eventing.pause(this.eventChannel);
        }
    };

    /**
     * Resumes eventing for this store.
     *
     * @this ContextHub.Store.Core
     */
    ContextHub.Store.Core.prototype.resumeEventing = function() {
        if (this.eventing) {
            this.eventing.resume(this.eventChannel);
        }
    };

    /**
     * Checks if eventing is paused for this store.
     *
     * @this ContextHub.Store.Core
     * @return {Boolean} status - true if eventing is paused
     */
    ContextHub.Store.Core.prototype.isEventingPaused = function() {
        return this.eventing && this.eventing.isPaused(this.eventChannel);
    };

    /**
     * Triggers 'ready' event for this store.
     *
     * @this ContextHub.Store.Core
     */
    ContextHub.Store.Core.prototype.announceReadiness = function() {
        var name = this.name;
        var overlay = null;

        /* add time stamp */
        ContextHub.console.timeStamp('"' + name + '" ready');

        /* we need to add overlay, but only for stores inheriting from JSONPStore */
        if (this instanceof ContextHub.Store.JSONPStore) {
            var storeKeys = this.getKeys();

            overlay = { keys: { all: { hash: {}, list: storeKeys } } };

            $.each(storeKeys, function(idx, key) {
                overlay.keys.all.hash[key] = true;
            });
        }

        /* trigger event */
        this.eventing.trigger(ContextHub.Constants.EVENT_STORE_READY + ':' + name, {}, {
            defer: 0,
            _: {
                action: 'ready',
                store: name,
                wasReadyAt: new Date().getTime(),
                duration: this.duration || 0,
                overlay: overlay
            }
        });
    };

    /**
     * Binds/unbinds update handler to a store. If a handler is not provided, a given selector will be used to unbind
     * previously attached handler, for example:
     *
     * var store = ContextHub.getStore('profile');
     * store.onUpdate('my-handler', function() { ... });   // binds handler
     * store.onUpdate('my-handler');                       // unbinds handler
     *
     * @param {String} selector - unique name
     * @param {Function} [handler] - update handler
     */
    ContextHub.Store.Core.prototype.onUpdate = function(selector, handler) {
        var bindHandler = typeof handler === 'function';
        var eventName = this.eventChannel;

        if (bindHandler) {
            ContextHub.eventing.on(eventName, handler.bind(this), selector);
        } else {
            ContextHub.eventing.off(eventName, selector);
        }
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
 * {@see ContextHub.Store.SessionStore} extends {@see ContextHub.Store.Core}
 * {@see ContextHub.Store.SessionStore.defaultConfig}
 * {@see ContextHub.Store.SessionStore.prototype.init}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.generic-stores - ContextHub.Store.SessionStore.js');

(function($, window) {
    'use strict';

    window.ContextHub.Store = window.ContextHub.Store || {};

    /**
     * Constructs a ContextHub.Store.SessionStore store.
     *
     * @extends ContextHub.Store.Core
     * @constructor
     */
    ContextHub.Store.SessionStore = function() {};

    /**
     * Default configuration of ContextHub.Store.SessionStore
     *
     * @namespace ContextHub.Store.SessionStore.defaultConfig
     */
    ContextHub.Store.SessionStore.defaultConfig = {
        eventDeferring: 16 * 2,
        persistence: null,
        eventing: ContextHub.eventing
    };

    /* inherit from ContextHub.Store.Core */
    ContextHub.Utils.inheritance.inherit(ContextHub.Store.SessionStore, ContextHub.Store.Core);

    /**
     * Initialize this store.
     *
     * @param {String} name - name of the store
     * @param {Object} config - configuration
     */
    ContextHub.Store.SessionStore.prototype.init = function(name, config) {
        this.config = $.extend(true, {}, this.config, ContextHub.Store.SessionStore.defaultConfig, config);
        this.uber('init', name, this.config);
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
 * {@see ContextHub.Store.PersistedStore} extends {@see ContextHub.Store.Core}
 * {@see ContextHub.Store.PersistedStore.defaultConfig}
 * {@see ContextHub.Store.PersistedStore.prototype.init}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.generic-stores - ContextHub.Store.PersistedStore.js');

(function($, window) {
    'use strict';

    window.ContextHub.Store = window.ContextHub.Store || {};

    /**
     * Constructs a ContextHub.Store.PersistedStore store.
     *
     * @extends ContextHub.Store.Core
     * @constructor
     */
    ContextHub.Store.PersistedStore = function() {};

    /**
     * Default configuration of ContextHub.Store.PersistedStore
     *
     * @namespace ContextHub.Store.PersistedStore.defaultConfig
     */
    ContextHub.Store.PersistedStore.defaultConfig = {
        eventDeferring: 16 * 2,
        persistence: ContextHub.persistence
    };

    /* inherit from ContextHub.Store.Core */
    ContextHub.Utils.inheritance.inherit(ContextHub.Store.PersistedStore, ContextHub.Store.Core);

    /**
     * Initialize this store.
     *
     * @param {String} name - name of the store
     * @param {Object} config - configuration
     */
    ContextHub.Store.PersistedStore.prototype.init = function(name, config) {
        this.config = $.extend(true, {}, this.config, ContextHub.Store.PersistedStore.defaultConfig, config);
        this.uber('init', name, this.config);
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
 * {@see ContextHub.Store.JSONPStore} extends {@see ContextHub.Store.Core}
 * {@see ContextHub.Store.JSONPStore.prototype.init}
 * {@see ContextHub.Store.JSONPStore.defaultConfig}
 * {@see ContextHub.Store.JSONPStore.prototype.getServiceDetails}
 * {@see ContextHub.Store.JSONPStore.prototype.configureService}
 * {@see ContextHub.Store.JSONPStore.prototype.getServiceURL}
 * {@see ContextHub.Store.JSONPStore.prototype.queryService}
 * {@see ContextHub.Store.JSONPStore.prototype.getRawResponse}
 * {@see ContextHub.Store.JSONPStore.prototype.reset}
 * {@see ContextHub.Store.JSONPStore.prototype.setUpdateInterval}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.generic-stores - ContextHub.Store.JSONPStore.js');

(function($, window) {
    'use strict';

    window.ContextHub.Store = window.ContextHub.Store || {};

    /**
     * Constructs a ContextHub.Store.JSONPStore store.
     *
     * @namespace ContextHub.Store.JSONPStore
     * @extends ContextHub.Store.Core
     * @constructor
     */
    ContextHub.Store.JSONPStore = function() {};

    /* inherit from ContextHub.Store.Core */
    ContextHub.Utils.inheritance.inherit(ContextHub.Store.JSONPStore, ContextHub.Store.Core);

    /**
     * Generates JS valid name of a callback function.
     *
     * @param {String} name - store name
     * @return {String} javascript valid function name
     */
    var generateCallbackName = function(name) {
        var validName = name || '';
        validName = validName.replace(/[^a-zA-Z0-9]/g, '');

        /* generates hash basing on the name */
        var generate = function() {
            var seed = 0;

            for (var y = 0; y < name.length; y++) {
                seed = ~~(((seed << 5) - seed) + name.charCodeAt(y));
            }

            var x = Math.sin(seed) * 10000;
            return x - Math.floor(x);
        };

        /* extend the name if needed */
        if ((validName.length === 0) || (validName !== name)) {
            validName = 'x' + validName + generate().toString(36).substr(2, 5);
        }

        return validName;
    };

    /**
     * Initialize this store.
     *
     * @param {String} name - name of the store
     * @param {Object} config - configuration
     */
    ContextHub.Store.JSONPStore.prototype.init = function(name, config) {
        this.config = $.extend(true, {}, this.config, ContextHub.Store.JSONPStore.defaultConfig, config);
        this.callbackName = generateCallbackName(name);
        this.uber('init', name, this.config);
        this.setUpdateInterval();
    };

    /**
     * Default configuration of ContextHub.Store.JSONPStore
     *
     * Available config properties:
     * {
     *   eventDeferring: [int],
     *   persistence: [object],
     *   eventing: [object],
     *   service: {
     *     jsonp: [boolean],
     *     script: [boolean],
     *     timeout: [int],
     *     ttl: [int],
     *     secure: [boolean],
     *     host: [string],
     *     port: [int],
     *     path: [string],
     *     params: [object],
     *     synchronous: [boolean]
     *   },
     *   pollInterval: [int]
     * }
     *
     * @namespace ContextHub.Store.JSONPStore.defaultConfig
     */
    ContextHub.Store.JSONPStore.defaultConfig = {
        eventDeferring: 16 * 2,
        persistence: null,
        eventing: ContextHub.eventing,
        service: null
    };

    /**
     * Returns service details.
     *
     * @this ContextHub.Store.JSONPStore
     * @return {Object}
     */
    ContextHub.Store.JSONPStore.prototype.getServiceDetails = function() {
        return this.config.service;
    };

    /**
     * Sets service configuration (updates or overrides the config).
     *
     * @param {Object} serviceConfig - config
     * @param {Boolean} [override] - if true, current config will be overwritten
     * @this ContextHub.Store.JSONPStore
     */
    ContextHub.Store.JSONPStore.prototype.configureService = function(serviceConfig, override) {
        this.config.service = override ? serviceConfig : $.extend(true, {}, this.config.service, serviceConfig);
    };

    /**
     * Resolves given parameter (supported patterns: ${variable:ContextHub.Paths.*} or ${contexthub:/path/to/key} - for
     * example ${contexthub:/store/profile/age} will get replaced with it's value or empty string).
     *
     * @private
     * @param {String} parameter
     * @return {String}
     */
    ContextHub.Store.JSONPStore.prototype.resolveParameter = function(parameter) {
        var parameterValue = ($.type(parameter) === 'boolean') ? String(parameter) : parameter;
        var result = parameterValue || '';
        var allowedPrefix = [
            'ContextHub.Paths.'
        ];

        if ($.type(parameterValue) === 'string') {
            var matches = result.match(/\$\{(contexthub|variable):[^}]+}/g);

            /* replace all matching patterns with values */
            if (matches) {
                $.each(matches, function(idx, item) {
                    /* ${category:key} -> [ 'category', 'key' ] */
                    var chunks = item.slice(2, -1).split(/:/);
                    var category = chunks.shift();
                    var key = chunks.shift();
                    var replacement = null;

                    if (category === 'contexthub') {
                        replacement = ContextHub.persistence.getItem(key);
                    }

                    if ((category === 'variable') && key) {
                        $.each(this.allowedPrefix, function(x, el) {
                            var validPrefix = key.indexOf(el) === 0;

                            if (validPrefix) {
                                replacement = ContextHub.Utils.JSON.tree.getItem(window, key.replace(/\./g, '/'));
                            }

                            return !validPrefix;
                        });
                    }

                    result = result.replace(item, replacement || '');
                }.bind({ allowedPrefix: allowedPrefix }));
            }
        }

        return result;
    };

    /**
     * Returns URL to a service. If {@code resolve} is set to true, all parameters will get resolved too.
     *
     * @this ContextHub.Store.JSONPStore
     * @param {Boolean} resolve - determines whether parameters should be resolved
     * @return {String} - service URL
     */
    // eslint-disable-next-line complexity
    ContextHub.Store.JSONPStore.prototype.getServiceURL = function(resolve) {
        var service = this.getServiceDetails();
        var url = [];
        var params = [];
        var resolvedPath;

        if ($.type(service) !== 'object') {
            return null;
        }

        /* if it's JSONP service, set a callback function */
        if (service.jsonp) {
            var jsonCallback;

            if (service.jsonp === true) {
                jsonCallback = 'callback';
            } else {
                jsonCallback = ('' + service.jsonp).replace(/[^a-zA-Z0-9_$]/g, '');
            }

            service.params = service.params || {};
            service.params[jsonCallback] = 'ContextHub.Callbacks.' + this.callbackName;
        }

        /* build url */
        service.port = (service.port && service.port === 80) ? '' : service.port;

        if (service.host) {
            if (typeof service.secure === 'undefined' || service.secure === 'auto') {
                url.push('//');
            } else {
                url.push(service.secure ? 'https://' : 'http://');
            }

            url.push(service.host);
            url.push(service.port ? (':' + service.port) : '');
        } else {
            url.push(window.location.protocol + '//' + window.location.host);
        }

        service.path = service.path || '/';
        resolvedPath = '' + (resolve ? this.resolveParameter(service.path) : service.path);
        url.push(resolvedPath);

        /* encode query parameters */
        $.each(service.params || {}, function(key, value) {
            params.push(encodeURIComponent(key) + '=' + encodeURIComponent(resolve ? this.resolveParameter(value) : value));
        }.bind(this));

        /* add encoded parameters to url */
        if (params.length) {
            /* add character indicating beginning of the query string or "&" if path already contains some parameters */
            url.push((resolvedPath.indexOf('?') === -1) ? '?' : '&');

            /* join all parameters */
            url.push(params.join('&'));
        }

        return url.join('');
    };

    /**
     * Returns the request options.
     *
     * @this ContextHub.Store.JSONPStore
     * @return {Object} - request options
     */
    ContextHub.Store.JSONPStore.prototype.getRequestOptions = function() {
        function isBasicAuth(auth) { return auth && auth.user && auth.password; }
        function isBearerAuth(auth) { return auth && auth.token && !auth.header; }
        function isCustomAuth(auth) { return auth && auth.token && auth.header; }

        var service = this.getServiceDetails();

        /* ajax request options */
        var options = {
            timeout: service.timeout,
            async: service.synchronous ? false : true,
            method: service.method || 'GET',
            headers: {}
        };

        if (isCustomAuth(service.auth)) {
            options.headers[service.auth.header] = service.auth.token;
        } else if (isBearerAuth(service.auth)) {
            options.headers.Authorization = 'Bearer ' + service.auth.token;
        } else if (isBasicAuth(service.auth)) {
            options.headers.Authorization = 'Basic ' + btoa(service.auth.user + ':' + service.auth.password);
        } else if (service.auth && Object.keys(service.auth).length){
            ContextHub.console.log('Invalid JSONP service authorization options. Please use "user"/"password" or "token" options, instead of: ', JSON.stringify(service.auth));
        }

        return options;
    }

    /**
     * Performs a query to remote service. Event 'ready' is triggered once query is finished.
     * Callback is executed with result set as a parameter.
     *
     * @this ContextHub.Store.JSONPStore
     * @param {Boolean} reload
     */
    // eslint-disable-next-line complexity
    ContextHub.Store.JSONPStore.prototype.queryService = function(reload) {
        var url = this.getServiceURL(true);

        /* do nothing if service is not configured properly */
        if (!url) {
            return;
        }

        /* vars */
        var isScript = this.config.service.jsonp || this.config.service.script;
        var wasPaused = this.isEventingPaused();
        var self = this;

        /* force reload */
        if (reload) {
            this.removeItem('_', { silent: true });
        }

        /* check last response time and service url */
        var lastResponseTime = this.getItem(ContextHub.Constants.SERVICE_RESPONSE_TIME_KEY) || 0;
        var lastUrl = this.getItem(ContextHub.Constants.SERVICE_LAST_URL_KEY);

        /* if response lifetime is still valid and url didn't change since last query, return cached response */
        if ((lastResponseTime + this.config.service.ttl > new Date().getTime()) && (lastUrl === url)) {
            this.duration = 'cached';
            this.announceReadiness();
            return;
        }

        this.setItem(ContextHub.Constants.SERVICE_LAST_URL_KEY, url);

        /* set up callback handler */
        window.ContextHub.Callbacks = window.ContextHub.Callbacks || {};
        ContextHub.Callbacks[this.callbackName] = this.callbackFunction.bind(this);

        /* ajax request options */
        var options = this.getRequestOptions();
        options.url = url;

        if (isScript) {
            $.extend(options, {
                dataType: 'script',
                cache: true
            });
        }

        /* pause eventing and reset timer */
        this.pauseEventing();
        this.duration = 0;
        ContextHub.Shared.timers.start(this.name);

        /* perform a query */
        var request = $.ajax(options);

        /* attach success handler if a requested resource is not a script */
        if (!isScript) {
            request.done(function(result, status, xhr) {
                var responseJSON = ContextHub.Utils.JSON.parse(xhr.responseText);
                ContextHub.Callbacks[self.callbackName](responseJSON);
            });
        }

        /* attach failure handler */
        request.fail(function(error) {
            self.failureHandler(error);
        });

        /* complete the request - resume eventing and announce readiness */
        request.always(function() {
            if (!wasPaused) {
                self.resumeEventing();
            }

            self.announceReadiness();
        });
    };

    /**
     * Default success handler - returns unmodified data. User should override it to post process the response before
     * it's stored in the persistence.
     *
     * @private
     * @param {Object} response
     * @returns {Object}
     */
    ContextHub.Store.JSONPStore.prototype.successHandler = function(response) {
        return response;
    };

    /**
     * Default failure handler - logs error message in the console. User should override it to handle failure properly.
     *
     * @private
     * @this ContextHub.Store.JSONPStore
     * @param {Object} error
     */
    ContextHub.Store.JSONPStore.prototype.failureHandler = function(error) {
        var config = (this.config || {}).service;

        ContextHub.console.log('There was an error while accessing JSONP service in the store "' + this.name + '", configuration: ', config, ', error: ', error);
    };

    /**
     * Stores in persistence data returned by a service (post-processed by a success handler). Stores duration time
     * used to query the JSONP service.
     *
     * @private
     * @this ContextHub.Store.JSONPStore
     * @param {Object} response
     */
    ContextHub.Store.JSONPStore.prototype.callbackFunction = function(response) {
        this.duration = ContextHub.Shared.timers.finish(this.name) + 'ms';

        this.setItem(ContextHub.Constants.SERVICE_RESPONSE_TIME_KEY, new Date().getTime());

        var processedResponse = this.successHandler(response);
        var responseType = (processedResponse instanceof Array) ? [] : {};
        processedResponse = $.extend(true, responseType, processedResponse);

        this.setItem(ContextHub.Constants.SERVICE_RAW_RESPONSE_KEY, processedResponse);
    };

    /**
     * Returns raw response from a service.
     *
     * @this ContextHub.Store.JSONPStore
     * @return {Object}
     */
    ContextHub.Store.JSONPStore.prototype.getRawResponse = function() {
        return this.getItem(ContextHub.Constants.SERVICE_RAW_RESPONSE_KEY) || {};
    };

    /**
     * Resets store's persistence (if keepRemainingData is not set) and performs a query to external service.
     *
     * @param {Boolean} keepRemainingData - indicates if a current data should stay in the persistence
     */
    ContextHub.Store.JSONPStore.prototype.reset = function(keepRemainingData) {
        this.uber('reset', keepRemainingData);
        this.queryService(false);
    };

    /**
     * Start interval which updates the store every given milliseconds.
     *
     * @param {Number} interval - time in milliseconds to update values. Will override JSONP config.
     */
    ContextHub.Store.JSONPStore.prototype.setUpdateInterval = function(interval) {
        interval = isNaN(interval) ? this.config.pollInterval : interval;

        if (this.intervalHandler){
            window.clearInterval(this.intervalHandler);
            this.intervalHandler = null;
        }

        if (interval > 0) {
            var self = this;

            this.intervalHandler = window.setInterval(function() {
                self.queryService(true);
            }, interval);
        }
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
 * {@see ContextHub.Store.PersistedJSONPStore} extends {@see ContextHub.Store.JSONPStore}
 * {@see ContextHub.Store.PersistedJSONPStore.defaultConfig}
 * {@see ContextHub.Store.PersistedJSONPStore.prototype.init}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.generic-stores - ContextHub.Store.PersistedJSONPStore.js');

(function($, window) {
    'use strict';

    window.ContextHub.Store = window.ContextHub.Store || {};

    /**
     * Constructs a ContextHub.Store.PersistedJSONPStore store.
     *
     * @extends ContextHub.Store.JSONPStore
     * @constructor
     */
    ContextHub.Store.PersistedJSONPStore = function() {};

    /**
     * Default configuration of {@see ContextHub.Store.PersistedJSONPStore}
     *
     * @namespace ContextHub.Store.PersistedJSONPStore.defaultConfig
     */
    ContextHub.Store.PersistedJSONPStore.defaultConfig = {
        eventDeferring: 16 * 2,
        persistence: ContextHub.persistence
    };

    /* inherit from ContextHub.Store.JSONPStore */
    ContextHub.Utils.inheritance.inherit(ContextHub.Store.PersistedJSONPStore, ContextHub.Store.JSONPStore);

    /**
     * Initialize this store.
     *
     * @param {String} name - name of the store
     * @param {Object} config - configuration
     */
    ContextHub.Store.PersistedJSONPStore.prototype.init = function(name, config) {
        this.config = $.extend(true, {}, this.config, ContextHub.Store.PersistedJSONPStore.defaultConfig, config);
        this.uber('init', name, this.config);
    };

}(ContextHubJQ, window));

