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

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction}
 * {@see ContextHub.SegmentEngine.PageInteraction.info}
 * {@see ContextHub.SegmentEngine.PageInteraction.getPropertyPlaceholders}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Page Interaction - singleton class.
     */
    ContextHub.SegmentEngine.PageInteraction = {};

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.PageInteraction.info = {
        /* property name: <span data-contexthub-property="..." ... /> */
        propertyHolder: 'data-contexthub-property',

        /* property processor name: <span ... data-processor="first, second, ..."/> */
        processorHolder: 'data-processor',

        /* default value: <span ... data-default-value="..."/> */
        defaultHolder: 'data-default-value'
    };

    /**
     * Returns a list of all placeholders added to the page.
     *
     * @param {String} [storeName] - store name
     * @returns {Array}
     */
    ContextHub.SegmentEngine.PageInteraction.getPropertyPlaceholders = function(storeName) {
        var selector = '[' + ContextHub.SegmentEngine.PageInteraction.info.propertyHolder + (storeName ? '^="%1"]' : ']');
        var placeholders = $([ selector.replace(/%1/, '/' + storeName), selector.replace(/%1/, storeName) ].join(', '));
        var result = [];

        $.each(placeholders, function(idx, item) {
            var placeholder = ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder(item);

            if (placeholder.isValid()) {
                result.push(placeholder);
            }
        });

        return result;
    };

})(ContextHubJQ, window);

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.update}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getPropertyName}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getKey}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getDefaultValue}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getValueProcessors}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.isValid}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.PropertyPlaceholder.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Invalidates cache for a given property placeholder. (Have to be called with the context of PropertyPlaceholder).
     * Since element can be modified in the meantime, we have to invalidate cache using this method.
     *
     * @private
     */
    var invalidateCache = function() {
        var property = this.element.attr(ContextHub.SegmentEngine.PageInteraction.info.propertyHolder);

        /* clear values if element or property name was removed */
        if (!this.element || !property) {
            this.storeName = null;
            this.keyName = null;
            this.propertyName = null;
            this.defaultValue = null;
            this.processors = [];

            return;
        }

        /* for example: profile/age -> [ 'profile', 'age' ] */
        var key = ContextHub.Utils.JSON.tree.sanitizeKey(property);

        /* for example: 'profile' */
        this.storeName = key.shift();

        /* for example: '/age' */
        this.propertyName = '/' + key.join('/');

        /* for example: '/profile/age' */
        this.keyName = '/' + this.storeName + this.propertyName;

        /* default value */
        this.defaultValue = $.trim(this.element.attr(ContextHub.SegmentEngine.PageInteraction.info.defaultHolder) || '');

        /* property value processors */
        this.processors = [];

        $.each((this.element.attr(ContextHub.SegmentEngine.PageInteraction.info.processorHolder) || '').split(/,/), function(idx, processor) {
            var processorName = $.trim(processor);

            if (processorName.length) {
                this.processors.push(processorName);
            }
        }.bind(this));
    };

    /**
     * Creates PropertyPlaceholder object basing on a given html element.
     *
     * @constructor
     * @param {HTMLElement} element - html element
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder = function(element) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        this.element = $(element);
        invalidateCache.call(this);
    };

    /**
     * Updates a given placeholder.
     *
     * @param {Object} [value] - updates placeholder (with a given value if provided, otherwise property value is used).
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.update = function(value) {
        invalidateCache.call(this);

        /* get the starting value */
        var newValue = value;
        var valueProcessors = this.getValueProcessors();

        /* value not provided? check store property */
        if (!newValue) {
            newValue = ContextHub.get(this.getKey());
        }

        /* value was not set? use default value */
        if (!newValue || (newValue === '')) {
            newValue = this.getDefaultValue();
        }

        /* process value */
        for (var x = 0; x < valueProcessors.length; x++) {
            var name = valueProcessors[x];
            var processor = ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.getProcessor(name);

            newValue = $.trim(processor.handler.call(this, newValue));
        }

        /* update placeholder */
        if (this.element.val() !== newValue) {
            this.element.text(newValue);
        }
    };

    /**
     * Returns property name of a given placeholder.
     *
     * @returns {String} - property name
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getPropertyName = function() {
        invalidateCache.call(this);

        return this.propertyName || '';
    };

    /**
     * Returns property key name (same as used by the store in persistence).
     *
     * @returns {String} - property key name
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getKey = function() {
        invalidateCache.call(this);

        return this.keyName || '';
    };

    /**
     * Returns default value of a placeholder.
     *
     * @returns {String} - default value of a placeholder
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getDefaultValue = function() {
        invalidateCache.call(this);

        return this.defaultValue || '';
    };

    /**
     * Returns a list of property value processors.
     *
     * @returns {Array} - list of property value processors to be applied
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.getValueProcessors = function() {
        return this.processors || [];
    };

    /**
     * Returns true if given PropertyPlaceholder is valid.
     *
     * @returns {Boolean} - true if this property placeholder is valid
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder.prototype.isValid = function() {
        return !!this.propertyName;
    };

})(ContextHubJQ, window);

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.unregister}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.unregisterAllProcessors}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.getAllProcessors}
 * {@see ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.getProcessor}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.PropertyProcessor.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Registered property processors.
     *
     * @type {Object}
     */
    var registeredProcessors = {};

    /**
     * Property Processor Manager - singleton class. Registers property processor.
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor = {};

    /**
     * Registers given property processor - old one will be overwritten.
     *
     * @param {String} processorName - processor name
     * @param {Function} handler - processor handler
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register = function(processorName, handler) {
        if ((typeof processorName === 'string') && processorName.length) {
            registeredProcessors[processorName] = {
                processorName: processorName,
                handler: handler
            };
        }
    };

    /**
     * Unregisters given property processor.
     *
     * @param {String} processorName - processor name
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.unregister = function(processorName) {
        delete registeredProcessors[processorName];
    };

    /**
     * Unregisters all property processors.
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.unregisterAllProcessors = function() {
        registeredProcessors = {};
    };

    /**
     * Returns all property processors.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.getAllProcessors = function() {
        return registeredProcessors;
    };

    /**
     * Dummy property processor.
     *
     * @private
     * @type {Object}
     */
    var dummyProcessor = {
        processorName: 'default',
        handler: function(value) {
            return value;
        }
    };

    /**
     * Returns property processor handler registered for a given name.
     *
     * @param {String} processorName - processor name
     * @return {Object} - property processor (dummy processor is passed if a requested one does not exist)
     */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.getProcessor = function(processorName) {
        return registeredProcessors[processorName] || dummyProcessor;
    };

})(ContextHubJQ, window);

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.info}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.register}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.unregister}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.updatePlaceholder}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getVariantContent}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getBestCandidate}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getCurrentlyLoaded}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.isRegistered}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getTeaserId}
 * {@see ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.Teaser.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /*
     * Supported WCM modes: https://docs.adobe.com/docs/en/aem/6-3/develop/ref/javadoc/com/day/cq/wcm/api/WCMMode.html
     * Note that teaser contains end-user content, thus we don't want any decorations which "edit" potentially brings.
     */
    var SUPPORTED_WCMMODES = {
        analytics: 1,
        design: 1,
        disabled: 1,
        preview: 1,
        read_only: 1
    };

    /**
     * Updates given url by adding "wcmmode" parameter (only on author) if it's needed.
     *
     * @private
     * @param {String} url - url
     * @returns {String} updated url
     */
    var updateVariantUrl = function(url) {
        var result = Granite.HTTP.externalize(url) || url;
    
        if (ContextHub.Constants.MODE === 'ui') {
            var wcmMode = new RegExp('[\?&]wcmmode=([^&#]*)').exec(window.location.href);

            /* check request parameter or cookie if needed */
            if (wcmMode && (wcmMode.length > 1)) {
                wcmMode = (wcmMode[1] || '').toLowerCase();
            } else {
                wcmMode = ContextHub.Utils.Cookie.getItem('wcmmode');
            }

            /* update url if supported wcmmode was requested */
            if (SUPPORTED_WCMMODES[wcmMode]) {
                result += ((url.indexOf('?') === -1) ? '?' : '&') + 'wcmmode=' + wcmMode;
            }
        }
        return result;
    };

    /**
     * Registers new teaser.
     *
     * @constructor
     * @param {Object} options - teaser options
     * @return {ContextHub.SegmentEngine.PageInteraction.Teaser}
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser = function(options) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.PageInteraction.Teaser;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialize */
        options = options || {};

        this.details = {
            locationId: $.trim(options.locationId),
            variants: options.variants || [],
            strategy: $.trim(options.strategy),
            trackingURL: $.trim(options.trackingURL)
        };

        this.register();
    };

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.info = {
        className: 'Teaser',
        loadEvent: ContextHub.Constants.EVENT_TEASER_LOADED
    };

    /**
     * Registers this teaser.
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.register = function() {
        /* do nothing if required properties were not set or teaser is already registered */
        if (!this.details.locationId.length || !this.details.variants.length || this.isRegistered()) {
            return;
        }

        /* register new teaser */
        this.registered = ContextHub.SegmentEngine.PageInteraction.TeaserManager.register(this);
    };

    /**
     * Unregisters this teaser.
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.unregister = function() {
        this.registered = false;
        ContextHub.SegmentEngine.PageInteraction.TeaserManager.unregister(this);
    };

    /**
     * Updates (loads specific teaser) the teaser placeholder.
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.updatePlaceholder = function() {
        // todo: monitor updatePlaceholder() calls and execute function only once per 32ms
        var variant = this.getBestCandidate();
        var url = null;

        /* do nothing if teaser candidate is the same as currently loaded */
        if (variant) {
            var current = this.currentlyLoaded || {};

            /* updating variant url based on currently used "wcmmode" */
            url = updateVariantUrl(variant.url);

            if ((current.path === variant.path) && (current.url === url)) {
                return;
            }
        }

        /* update placeholder */
        if (variant) {
            /* remember which variant is loaded */
            this.currentlyLoaded = $.extend(true, {}, variant, { url: url });

            /* get variant content */
            this.getVariantContent(url, function(content) {
                var element = $('#' + this.details.locationId);

                // todo: provide a way to update content (fast, slow, fade-in, fade-out, etc)
                /* update placeholder */
                element.html(content);

                /* announce that teaser variant was loaded */
                ContextHub.eventing.trigger(ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.info.loadEvent, {
                    teaser: this,
                    variant: variant,
                    key: this.details.locationId,
                    action: 'set',
                    value: 'loaded'
                }, {
                    defer: 0
                });
            }.bind(this));
        } else {
            /* clear element */
            delete this.currentlyLoaded;
            // todo: clearElement()
        }
    };

    /**
     * Returns content of chosen teaser variant.
     *
     * @param {String} url - content url
     * @param {Function} successHandler - success handler
     * @param {Function} [failureHandler] - failure handler
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getVariantContent = function(url, successHandler, failureHandler) {
        var cache = ContextHub.SegmentEngine.PageInteraction.Cache.get(url);

        /* is result cached? */
        if (cache) {
            successHandler.call(this, cache.content, cache.status, cache.xhr);
            return;
        }

        /* result was not cached - perform ajax call */
        var options = {
            url: url,
            async: true
        };

        /* perform request */
        var request = $.ajax(options);

        /* on success */
        request.done(function(content, status, xhr) {
            ContextHub.SegmentEngine.PageInteraction.Cache.set(url, { content: content, status: status, xhr: xhr, url: url });
            successHandler.call(this, content, status, xhr);
        });

        /* on failure */
        if (typeof failureHandler === 'function') {
            request.fail(function(error) {
                failureHandler.call(this, error);
            });
        }
    };

    /**
     * Returns best teaser candidate for a given strategy.
     *
     * @returns {Object|null} - best matching teaser
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getBestCandidate = function() {
        var teaser = null;
        var candidates = [];
        var defaultCandidates = [];
        var resolvedSegments = ContextHub.SegmentEngine.SegmentManager.getResolvedSegments({ returnLookup: true });
        var teaserVariants = this.details.variants;

        // todo: use pre-selected experience if campaign store is loaded and campaign is forced: (campaignStore && campaignStore.isCampaignSelected())

        /* iterate over all candidates */
        for (var x = 0; x < teaserVariants.length; x++) {
            var item = teaserVariants[x];
            var segments = item.segments || [];
            var matching = false;
            var isDefault = false;

            /* by default - no boost for this teaser variant */
            item.boost = 0;

            /* if a teaser variant have empty list of segments, it's automatically considered as a valid candidate */
            if (segments.length === 0) {
                matching = true;
                isDefault = true;
            } else {
                /* iterate over a list of segments assigned to a given teaser variant and note highest segment boost */
                for (var y = 0; y < segments.length; y++) {
                    var segment = resolvedSegments[segments[y]];

                    /* is this given segment resolved? */
                    if (typeof segment !== 'undefined') {
                        /* teaser variant is a valid candidate if at least one of required segments is resolved */
                        matching = true;

                        /* note highest boost */
                        item.boost = Math.max(item.boost, segment.boost || 0);
                    }
                }
            }

            /* given teaser variant is considered as a valid candidate */
            if (matching) {
                var bucket = isDefault ? defaultCandidates : candidates;

                bucket.push(item);
            }
        }

        /* add default variants if candidates list is empty or strategy is "random" */
        if ((candidates.length === 0) || (this.details.strategy === 'random')) {
            candidates = [].concat.call(candidates, defaultCandidates);
        }

        /* choose one teaser variant from a list of candidates */
        if (candidates.length) {
            /* sort candidates descending basing on a boost property */
            candidates.sort(function(a, b) {
                return b.boost - a.boost;
            });

            /* choose one candidate basing on selected strategy (or first candidate if strategy does not exist) */
            teaser = ContextHub.SegmentEngine.PageInteraction.StrategyManager.chooseCandidate(candidates, this.details.strategy);
        }

        return teaser;
    };

    /**
     * Returns information about currently loaded teaser.
     *
     * @returns {Object|null} - currently loaded teaser or null
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getCurrentlyLoaded = function() {
        return this.currentlyLoaded || null;
    };

    /**
     * Returns true if this teaser is registered.
     *
     * @return {Boolean} - true if teaser is registered
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.isRegistered = function() {
        return this.registered === true;
    };

    /**
     * Returns teaser id (html element id).
     *
     * @returns {String} - teaser id
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.getTeaserId = function() {
        return this.details.locationId;
    };

    /**
     * Pretty print of the teaser.
     *
     * @override
     * @returns {String} - human readable Teaser object representation
     */
    ContextHub.SegmentEngine.PageInteraction.Teaser.prototype.toString = function() {
        var details = [];

        $.each(details, function(key, value) {
            details.push(key + ': "' + value + '"');
        });

        return this.info.className + '(' + details.join(', ') + ')';
    };

})(ContextHubJQ, window);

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.info}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.register}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.unregister}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.unregisterAllTeasers}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.getAllTeasers}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.getTeaser}
 * {@see ContextHub.SegmentEngine.PageInteraction.TeaserManager.refreshAllTeasers}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.TeaserManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Registered teasers.
     *
     * @type {Object}
     */
    var registeredTeasers = {};

    /**
     * Teaser Manager - singleton class. Registers, unregisters teasers.
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager = {};

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.info = {
        registerEvent: ContextHub.Constants.EVENT_TEASER_REGISTERED,
        unregisterEvent: ContextHub.Constants.EVENT_TEASER_UNREGISTERED
    };

    /**
     * Registers given teaser.
     *
     * @param {ContextHub.SegmentEngine.PageInteraction.Teaser} teaser - teaser to register
     * @returns {Boolean} - true if teaser was registered
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.register = function(teaser) {
        /* do nothing if argument is not a segment instance or if condition is not set */
        if (!(teaser instanceof ContextHub.SegmentEngine.PageInteraction.Teaser)) {
            return false;
        }

        registeredTeasers[teaser.getTeaserId()] = teaser;

        /* announce segment registration */
        ContextHub.eventing.trigger(ContextHub.SegmentEngine.PageInteraction.TeaserManager.info.registerEvent, {
            teaser: teaser,
            key: teaser.getTeaserId(),
            action: 'set',
            value: 'registered'
        }, {
            defer: 0
        });

        return true;
    };

    /**
     * Unregisters given teaser.
     *
     * @param {String|ContextHub.SegmentEngine.PageInteraction.Teaser} teaserId - teaser id or teaser instance
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.unregister = function(teaserId) {
        var teaser;

        if (teaserId instanceof ContextHub.SegmentEngine.PageInteraction.Teaser) {
            teaser = teaserId;
        } else {
            teaser = this.getTeaser(teaserId);
        }

        if (teaser) {
            teaser.registered = false;
            delete registeredTeasers[teaser.getTeaserId()];

            /* announce segment unregistration */
            ContextHub.eventing.trigger(ContextHub.SegmentEngine.PageInteraction.TeaserManager.info.unregisterEvent, {
                teaser: teaser,
                key: teaser.getTeaserId(),
                action: 'remove',
                value: 'unregistered'
            }, {
                defer: 0
            });
        }
    };

    /**
     * Unregisters all teasers.
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.unregisterAllTeasers = function() {
        $.each(registeredTeasers, function(teaserId, teaser) {
            teaser.unregister();
        });
    };

    /**
     * Returns all registered teasers.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.getAllTeasers = function() {
        return registeredTeasers;
    };

    /**
     * Returns registered teaser with a specific id.
     *
     * @param {String} teaserId - teaser id
     * @return {ContextHub.SegmentEngine.PageInteraction.Teaser|null} - teaser or null
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.getTeaser = function(teaserId) {
        return registeredTeasers[teaserId] || null;
    };

    /**
     * Updates all teasers on a page.
     *
     * @param {Boolean} [invalidateSegments] - indicates whether segments should be re-resolved
     */
    ContextHub.SegmentEngine.PageInteraction.TeaserManager.refreshAllTeasers = function(invalidateSegments) {
        if (invalidateSegments) {
            ContextHub.SegmentEngine.SegmentManager.invalidateCache();
        }

        for (var teaserId in registeredTeasers) {
            if (registeredTeasers.hasOwnProperty(teaserId)) {
                var teaser = registeredTeasers[teaserId];

                teaser.updatePlaceholder();
            }
        }
    };

})(ContextHubJQ, window);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.StrategyManager.js');

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.register}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.unregister}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.unregisterAllStrategies}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.getAllStrategies}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.getStrategy}
 * {@see ContextHub.SegmentEngine.PageInteraction.StrategyManager.chooseCandidate}
 */

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Registered strategies.
     *
     * @type {Object}
     */
    var registeredStrategies = {};

    /**
     * Strategy Manager - singleton class.
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager = {};

    /**
     * Registers given strategy - old one will be overwritten.
     *
     * @param {String} strategyName - strategy name
     * @param {String} displayName - display name
     * @param {Function} handler - strategy handler
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.register = function(strategyName, displayName, handler) {
        if ((typeof strategyName === 'string') && strategyName.length) {
            registeredStrategies[strategyName] = {
                strategyName: strategyName,
                displayName: displayName,
                handler: handler
            };
        }
    };

    /**
     * Unregisters given strategy.
     *
     * @param {String} strategyName - strategy name
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.unregister = function(strategyName) {
        delete registeredStrategies[strategyName];
    };

    /**
     * Unregisters all strategies.
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.unregisterAllStrategies = function() {
        registeredStrategies = {};
    };

    /**
     * Returns all strategies.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.getAllStrategies = function() {
        return registeredStrategies;
    };

    /**
     * Dummy strategy - returns first candidate.
     *
     * @private
     * @type {Object|null}
     */
    var dummyStrategy = {
        strategyName: 'default',
        displayName: 'Default (first teaser candidate)',
        handler: function(candidates) {
            return (candidates || [])[0] || null;
        }
    };

    /**
     * Returns strategy handler registered for a given name.
     *
     * @param {String} strategyName - strategy name
     * @return {Object} - strategy (dummy strategy is passed if a requested one does not exist)
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.getStrategy = function(strategyName) {
        return registeredStrategies[strategyName] || dummyStrategy;
    };

    /**
     * Chooses one candidate basing on selected strategy.
     *
     * @param {Array} candidates - list of candidates
     * @param {String} strategyName - strategy name
     * @returns {Object|null} - returns candidate or null
     */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.chooseCandidate = function(candidates, strategyName) {
        var strategy = ContextHub.SegmentEngine.PageInteraction.StrategyManager.getStrategy(strategyName);

        return strategy.handler.call(this, candidates);
    };

})(ContextHubJQ, window);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - PageInteraction.Cache.js');

/**
 * globals
 * -------
 *
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache}
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache.set}
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache.get}
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache.getAllItems}
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache.clear}
 * {@see ContextHub.SegmentEngine.PageInteraction.Cache.clearAllItems}
 */

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine.PageInteraction = window.ContextHub.SegmentEngine.PageInteraction || {};

    /**
     * Cache registry.
     *
     * @type {Object}
     */
    var cache = {};

    /**
     * Cache Manager - singleton class.
     */
    ContextHub.SegmentEngine.PageInteraction.Cache = {};

    /**
     * Stores specified value under a given key.
     *
     * @param {String} key - key name
     * @param {Object} value - value
     */
    ContextHub.SegmentEngine.PageInteraction.Cache.set = function(key, value) {
        cache[key] = value;
    };

    /**
     * Returns cached value stored under a given key.
     *
     * @param {String} key - key name
     * @returns {Object|null} - stored value
     */
    ContextHub.SegmentEngine.PageInteraction.Cache.get = function(key) {
        return cache[key] || null;
    };

    /**
     * Returns cache storage.
     *
     * @returns {Object} - storage
     */
    ContextHub.SegmentEngine.PageInteraction.Cache.getAllItems = function() {
        return cache || {};
    };

    /**
     * Removes data stored under given key.
     *
     * @param {String} key - key name
     */
    ContextHub.SegmentEngine.PageInteraction.Cache.clear = function(key) {
        delete cache[key];
    };

    /**
     * Removes all data from cache.
     */
    ContextHub.SegmentEngine.PageInteraction.Cache.clearAllItems = function() {
        cache = {};
    };

})(ContextHubJQ, window);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - util.case-manipulation.js');

(function() {
    'use strict';

    /**
     * Function returning lowercase string given as an input.
     *
     * @param {String} value - input string
     * @returns {String} lowercase string
     */
    var toLowerCase = function(value) {
        return String(value).toLowerCase();
    };

    /**
     * Function returning uppercase string given as an input.
     *
     * @param {String} value - input string
     * @returns {String} uppercase string
     */
    var toUpperCase = function(value) {
        return String(value).toUpperCase();
    };

    /**
     * Function returning title case string given as an input.
     *
     * @param {String} value - input string
     * @returns {String} title case string
     */
    var toTitleCase = function(value) {
        return String(value).toLowerCase().replace(/(^| )+(.)/g, function(letter) { return letter.toUpperCase(); });
    };

    /* property processors registration */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register('lower-case', toLowerCase);
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register('upper-case', toUpperCase);
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register('title-case', toTitleCase);

})();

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - util.number-formatting.js');

(function() {
    'use strict';

    /**
     * Converts unix timestamp to a date (format: YYYY-mm-dd HH:MM:SS).
     *
     * @param {Number} timestamp - unix timestamp
     * @returns {String} - formatted date
     */
    var timestampToDate = function(timestamp) {
        var pad = function(number) { return ((number <= 9) ? '0' : '') + number; };
        var date = new Date(timestamp * 1000);
        date = isNaN(date.getMilliseconds()) ? new Date() : date;

        return [
            [ date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDay()) ].join('-'),
            [ pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds()) ].join(':')
        ].join(' ');
    };

    /* number formatting utilities registration */
    ContextHub.SegmentEngine.PageInteraction.PropertyProcessor.register('timestamp-to-date', timestampToDate);

})();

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - task.page-update-watcher.js');

(function($, window) {
    'use strict';

    /* is mutation observer supported? */
    var MutationObserver = window.MutationObserver || window.WebKitMutationObserver;

    if (MutationObserver) {
        /* observer configuration */
        var config = {
            childList: true,
            attributes: true,
            characterData: true,
            subtree: true,
            attributeOldValue: true,
            characterDataOldValue: true,
            attributeFilter: [
                ContextHub.SegmentEngine.PageInteraction.info.propertyHolder,
                ContextHub.SegmentEngine.PageInteraction.info.defaultHolder,
                ContextHub.SegmentEngine.PageInteraction.info.processorHolder
            ]
        };

        /* observer instance */
        $(function() {
            var observer = new MutationObserver(function(mutations) {
                var placeholderSelector = '[' + ContextHub.SegmentEngine.PageInteraction.info.propertyHolder + ']';
                var toUpdate = [];

                /* iterate over dom changes */
                for (var x = 0; x < mutations.length; x++) {
                    var mutation = mutations[x];

                    /* find property placeholders and add them to the list */
                    $.merge(toUpdate, $(mutation.addedNodes).filter(placeholderSelector));

                    /* attribute update */
                    if (mutation.attributeName && mutation.target) {
                        toUpdate.push(mutation.target);
                    }
                }

                /* should we update something? */
                $.each($.unique(toUpdate), function(idx, element) {
                    var placeholder = ContextHub.SegmentEngine.PageInteraction.PropertyPlaceholder(element);

                    /* update placeholder */
                    if (placeholder.isValid()) {
                        placeholder.update();
                    }
                });
            });

            /* start observing changes */
            observer.observe(window.document.body, config);
        });
    }

    /* find all already existing property placeholders and do initial update */
    $(function() {
        var placeholders = ContextHub.SegmentEngine.PageInteraction.getPropertyPlaceholders();

        /* update placeholders */
        $.each(placeholders, function(idx, placeholder) {
            if (placeholder.isValid()) {
                placeholder.update();
            }
        });
    });

}(ContextHubJQ, window));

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - task.data-update-watcher.js');

(function($) {
    'use strict';

    /* event selector */
    var eventSelector = 'page-interaction';

    /* "store-updated" listener used to update page elements using ContextHub's properties */
    ContextHub.eventing.on(ContextHub.Constants.EVENT_STORE_UPDATED, function(event, data) {
        var storeName = (data || {}).store;
        var matchingPlaceholders = ContextHub.SegmentEngine.PageInteraction.getPropertyPlaceholders(storeName);

        /* update placeholders */
        $.each(matchingPlaceholders, function(idx, placeholder) {
            /* check if value of a given property was modified (either set or removed) */
            var propertyName = placeholder.getPropertyName();
            var wasUpdated = this.eventData.keys.set.hash[propertyName];
            var wasRemoved = this.eventData.keys.removed.hash[propertyName];
            var value = wasUpdated ? wasUpdated.value : undefined;

            /* update placeholder */
            if (wasUpdated || wasRemoved) {
                placeholder.update(value);
            }
        }.bind({ eventData: data }));
    }, eventSelector, true);

}(ContextHubJQ));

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - task.teaser-update.js');

(function($) {
    'use strict';

    var UPDATE_DELAY = 80;
    var scheduledUpdate = 0;

    /* updates all teasers on the page */
    var updateAllTeasers = function() {
        // todo: CQ-54356 (if pagedata has an experience set - use it instead and return (simulation))
        var allTeasers = ContextHub.SegmentEngine.PageInteraction.TeaserManager.getAllTeasers();

        $.each(allTeasers, function(id, teaser) {
            if (teaser.isRegistered()) {
                teaser.updatePlaceholder();
            }
        });
    };

    /* triggers teaser update on the page (that takes effect 80ms after last request to avoid race conditions) */
    var requestTeaserUpdate = function() {
        var now = new Date().getTime();

        /* should we update teasers already? */
        if ((now - scheduledUpdate) >= UPDATE_DELAY) {
            updateAllTeasers();
            scheduledUpdate = 0;
            return;
        }

        /* if not, retry in next animation frame (in ~16ms) */
        window.requestAnimationFrame(requestTeaserUpdate);
    };

    // todo: CQ-54356 (do nothing if campaign store is loaded and campaign is pre-selected by a user)

    /* wait for stores to initialize to start teaser updater */
    ContextHub.eventing.once([ ContextHub.Constants.EVENT_ALL_STORES_READY, ContextHub.Constants.EVENT_STORES_PARTIALLY_READY ], function() {
        /* update teaser placeholder when: segments are updated, campaign store is updated, teaser gets registered */
        var updateEvents = [
            ContextHub.Constants.EVENT_SEGMENT_UPDATED,
            ContextHub.Constants.EVENT_STORE_UPDATED + ':campaign',
            ContextHub.Constants.EVENT_TEASER_REGISTERED
        ];

        ContextHub.eventing.off(updateEvents, 'teaser-updater');
        ContextHub.eventing.on(updateEvents, function() {
            var startNewTask = scheduledUpdate === 0;

            /* reschedule updating */
            scheduledUpdate = new Date().getTime() + UPDATE_DELAY;

            /* start new task if needed */
            if (startNewTask) {
                requestTeaserUpdate();
            }
        }, 'teaser-updater', true);
    }, 'teaser-initialization', true);

}(ContextHubJQ));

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - strategy.first.js');

(function() {
    'use strict';

    /**
     * Returns first candidate or null.
     *
     * @param {Array} candidates - list of candidates
     * @returns {Object|null} - returns first candidate or null
     */
    var firstCandidate = function(candidates) {
        return (candidates || [])[0] || null;
    };

    /* register strategy */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.register('first', 'First candidate', firstCandidate);

})();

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - strategy.last.js');

(function() {
    'use strict';

    /**
     * Returns last candidate or null.
     *
     * @param {Array} candidates - list of candidates
     * @returns {Object|null} - returns last candidate or null
     */
    var lastCandidate = function(candidates) {
        var item;

        if (candidates) {
            item = candidates[candidates.length - 1];
        }

        return item || null;
    };

    /* register strategy */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.register('last', 'Last candidate', lastCandidate);

})();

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.page-interaction - strategy.random.js');

(function() {
    'use strict';

    /**
     * Returns random candidate or null.
     *
     * @param {Array} candidates - list of candidates
     * @returns {Object|null} - returns random candidate or null
     */
    var randomCandidate = function(candidates) {
        var item;

        if (candidates) {
            item = candidates[Math.floor(Math.random() * candidates.length)];
        }

        return item || null;
    };

    /* register strategy */
    ContextHub.SegmentEngine.PageInteraction.StrategyManager.register('random', 'Random', randomCandidate);

})();

