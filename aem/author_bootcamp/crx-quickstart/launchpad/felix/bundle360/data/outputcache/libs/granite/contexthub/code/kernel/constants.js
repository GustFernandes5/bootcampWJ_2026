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

/* WARNING: Do not add your code to this file - it should stay as simple as possible */

/**
 * globals
 * -------
 *
 * {@see ContextHub.Constants.EVENT_NAMESPACE}
 * {@see ContextHub.Constants.EVENT_ALL_STORES_READY}
 * {@see ContextHub.Constants.EVENT_STORES_PARTIALLY_READY}
 * {@see ContextHub.Constants.EVENT_STORE_REGISTERED}
 * {@see ContextHub.Constants.EVENT_STORE_READY}
 * {@see ContextHub.Constants.EVENT_STORE_UPDATED}
 * {@see ContextHub.Constants.PERSISTENCE_CONTAINER_NAME}
 * {@see ContextHub.Constants.SERVICE_RAW_RESPONSE_KEY}
 * {@see ContextHub.Constants.SERVICE_RESPONSE_TIME_KEY}
 * {@see ContextHub.Constants.SERVICE_LAST_URL_KEY}
 * {@see ContextHub.Constants.IS_CONTAINER_EXPANDED}
 */

ContextHub.console.log('[loading] contexthub.constants - ContextHub.constants.js');

(function($) {
    'use strict';

    /**
     * Declaration of ContextHub's constants ({@see ContextHub.Constants}).
     *
     * @class ContextHub.Constants
     */
    var constants = {
        /**
         * ContextHub's event namespace.
         *
         * @constant
         * @type {String}
         */
        EVENT_NAMESPACE: 'ch',

        /**
         * Indicates that all required stores are registered, initialized and ready to be consumed.
         *
         * @constant
         * @type {String}
         */
        EVENT_ALL_STORES_READY: 'all-stores-ready',

        /**
         * Indicates that not all stores were initialized within a given timeout.
         *
         * @constant
         * @type {String}
         */
        EVENT_STORES_PARTIALLY_READY: 'stores-partially-ready',

        /**
         * Fired when a store is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_STORE_REGISTERED: 'store-registered',

        /**
         * Indicates that stores is ready to work (is triggered immediately after registration, except JSONP stores - it's fired when data is fetched).
         *
         * @constant
         * @type {String}
         */
        EVENT_STORE_READY: 'store-ready',

        /**
         * Fired with every time store updates its persistence.
         *
         * @constant
         * @type {String}
         */
        EVENT_STORE_UPDATED: 'store-updated',

        /**
         * Persistence container name.
         *
         * @constant
         * @type {String}
         */
        PERSISTENCE_CONTAINER_NAME: 'ContextHubPersistence',

        /**
         * Store specific persistence key name where raw JSON result is stored.
         *
         * @constant
         * @type {String}
         */
        SERVICE_RAW_RESPONSE_KEY: '/_/raw-response',

        /**
         * Store specific timestamp indicating when JSON data was fetched.
         *
         * @constant
         * @type {String}
         */
        SERVICE_RESPONSE_TIME_KEY: '/_/response-time',

        /**
         * Store specific url of JSON service used during last call.
         *
         * @constant
         * @type {String}
         */
        SERVICE_LAST_URL_KEY: '/_/url',

        /**
         * Indicates whether ContextHub's UI is expanded.
         *
         * @constant
         * @type {String}
         */
        IS_CONTAINER_EXPANDED: '/_/container-expanded'
    };

    /* extend ContextHub.Constants as contexthub component itself can also add some keys during initialization */
    ContextHub.Constants = $.extend(true, ContextHub.Constants, constants);

    /* timestamp to check time required to parse ContextHub's code - timers check can be found in ContextHub.finalization.js */
    ContextHub.console.time('contexthub.js');
    ContextHub.console.timeStamp('contexthub.start');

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

/* WARNING: Do not add your code to this file - it should stay as simple as possible */
/* WARNING: Constants defined here *are* deprecated. Those aliases can be removed at anytime. */

/**
 * globals
 * -------
 *
 * {@see ContextHub.Constants.EVENT_INITIALIZED}
 * {@see ContextHub.Constants.EVENT_REGISTER}
 * {@see ContextHub.Constants.EVENT_DATA_UPDATE}
 * {@see ContextHub.Constants.CONTAINER_VISIBLE}
 * {@see ContextHub.Constants.EVENT_CONFIG_LOADED}
 */

ContextHub.console.log('[loading] contexthub.constants - ContextHub.constants.deprecated.js');

(function($) {
    'use strict';

    window.ContextHub = window.ContextHub || {};

    /* creating aliases for backwards compatibility */
    var constants = {
        /**
         * Indicates that all required stores are registered, initialized and ready to be consumed.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_INITIALIZED: ContextHub.Constants.EVENT_ALL_STORES_READY,

        /**
         * Fired when a store is registered.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_REGISTER: ContextHub.Constants.EVENT_STORE_REGISTERED,

        /**
         * Fired with every time store updates its persistence.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_DATA_UPDATE: ContextHub.Constants.EVENT_STORE_UPDATED,

        /**
         * Indicates whether ContextHub's UI is expanded.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        CONTAINER_VISIBLE: ContextHub.Constants.IS_CONTAINER_EXPANDED,

        /**
         * Unused event name. Was indicating that config was loaded.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_CONFIG_LOADED: ''
    };

    /* extending the definition of constants */
    ContextHub.Constants = $.extend(true, ContextHub.Constants, constants);

}(ContextHubJQ));

