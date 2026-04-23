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

/**
 * globals
 * -------
 *
 * {@see ContextHub.Constants.EVENT_SEGMENT_REGISTERED}
 * {@see ContextHub.Constants.EVENT_SEGMENT_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_SEGMENT_UPDATED}
 * {@see ContextHub.Constants.EVENT_SCRIPT_REGISTERED}
 * {@see ContextHub.Constants.EVENT_SCRIPT_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_SCRIPT_UPDATED}
 * {@see ContextHub.Constants.EVENT_TEASER_REGISTERED}
 * {@see ContextHub.Constants.EVENT_TEASER_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_TEASER_LOADED}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.Constants.js');

(function($) {
    'use strict';

    var SegmentEngineConstants = {
        /**
         * Fired when a segment gets registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_SEGMENT_REGISTERED: 'segment-engine:segment-registered',

        /**
         * Fired when a segment gets unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_SEGMENT_UNREGISTERED: 'segment-engine:segment-unregistered',

        /**
         * Fired when a segment changes state (resolved <-> unresolved).
         *
         * @constant
         * @type {String}
         */
        EVENT_SEGMENT_UPDATED: 'segment-engine:segment-updated',

        /**
         * Fired when a script reference is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_SCRIPT_REGISTERED: 'segment-engine:script-registered',

        /**
         * Fired when a script reference is unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_SCRIPT_UNREGISTERED: 'segment-engine:script-unregistered',

        /**
         * Fired when a script reference returns value different than previous time.
         *
         * @constant
         * @type {String}
         */
        EVENT_SCRIPT_UPDATED: 'segment-engine:script-updated',

        /**
         * Fired when a teaser gets registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_TEASER_REGISTERED: 'segment-engine:teaser-registered',

        /**
         * Fired when a teaser gets unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_TEASER_UNREGISTERED: 'segment-engine:teaser-unregistered',

        /**
         * Fired when a teaser is loaded.
         *
         * @constant
         * @type {String}
         */
        EVENT_TEASER_LOADED: 'segment-engine:teaser-loaded'
    };

    /* extend ContextHub's constants */
    $.extend(true, ContextHub.Constants, SegmentEngineConstants);

}(ContextHubJQ));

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
 * {@see ContextHub.SegmentEngine}
 * {@see ContextHub.SegmentEngine.getResolvedSegments}
 * {@see ContextHub.SegmentEngine.getSegment}
 * {@see ContextHub.SegmentEngine.getComparisonOperators}
 * {@see ContextHub.SegmentEngine.getObjectValue}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = {
        version: '1.2.42-20250815-2345'
    };

    /**
     * Alias. Returns resolved segments. {@see ContextHub.SegmentEngine.SegmentManager.getResolvedSegments}
     */
    ContextHub.SegmentEngine.getResolvedSegments = function(options) {
        return ContextHub.SegmentEngine.SegmentManager.getResolvedSegments(options);
    };

    /**
     * Alias. Returns requested segment. {@see ContextHub.SegmentEngine.SegmentManager.getSegment}
     */
    ContextHub.SegmentEngine.getSegment = function(segmentPath) {
        return ContextHub.SegmentEngine.SegmentManager.getSegment(segmentPath);
    };

    /**
     * Alias. Returns all registered comparison operators. {@see ContextHub.SegmentEngine.OperatorManager.getAllOperators}
     */
    ContextHub.SegmentEngine.getComparisonOperators = function() {
        return ContextHub.SegmentEngine.OperatorManager.getAllOperators();
    };

    /**
     * Returns value of a given object.
     *
     * @param {ContextHub.SegmentEngine.Operator|ContextHub.SegmentEngine.Property|ContextHub.SegmentEngine.ScriptReference|ContextHub.SegmentEngine.SegmentReference|Object} data - reference object
     * @return {Object|Boolean|null} - value of a given object
     */
    ContextHub.SegmentEngine.getObjectValue = function(data) {
        var value;

        if (data === null || data === undefined) {
            /* no value */
            value = null;
        } else if (data instanceof ContextHub.SegmentEngine.Operator) {
            /* check if operator is resolved */
            value = data.isResolved();
        } else if (data instanceof ContextHub.SegmentEngine.Property) {
            /* get value of a property */
            value = data.getValue();
        } else if (data instanceof ContextHub.SegmentEngine.ScriptReference) {
            /* get function result */
            value = data.execute();
        } else if (data instanceof ContextHub.SegmentEngine.SegmentReference) {
            /* check if referenced segment is resolved */
            value = data.isResolved();
        } else {
            /* object is a value itself */
            value = data;
        }

        return value;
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
 * {@see ContextHub.SegmentEngine.Property}
 * {@see ContextHub.SegmentEngine.Property.prototype.info}
 * {@see ContextHub.SegmentEngine.Property.prototype.getKey}
 * {@see ContextHub.SegmentEngine.Property.prototype.getStoreName}
 * {@see ContextHub.SegmentEngine.Property.prototype.getItemName}
 * {@see ContextHub.SegmentEngine.Property.prototype.getValue}
 * {@see ContextHub.SegmentEngine.Property.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.Property.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Creates Property object for a specified key name.
     *
     * @constructor
     * @param key - key name (for example: profile/gender)
     */
    ContextHub.SegmentEngine.Property = function(key) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.Property;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialize */
        key = ContextHub.Utils.JSON.tree.sanitizeKey(key);
        this.key = '/' + key.join('/');
        this.storeName = key.shift();
        this.itemName = key.join('/');
    };

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.Property.prototype.info = {
        className: 'Property',
        updateEvent: ContextHub.Constants.EVENT_STORE_UPDATED
    };

    /**
     * Returns key name used during property registration.
     *
     * @return {String} - key name (for example: profile/gender)
     */
    ContextHub.SegmentEngine.Property.prototype.getKey = function() {
        return this.key;
    };

    /**
     * Returns store name that persists requested key.
     *
     * @return {String} - store name (for example: profile)
     */
    ContextHub.SegmentEngine.Property.prototype.getStoreName = function() {
        return this.storeName;
    };

    /**
     * Returns item name in a store persistence.
     *
     * @return {String} - item name (for example: gender)
     */
    ContextHub.SegmentEngine.Property.prototype.getItemName = function() {
        return this.itemName;
    };

    /**
     * Returns value of a registered property.
     *
     * @return {Object|null}
     */
    ContextHub.SegmentEngine.Property.prototype.getValue = function() {
        return ContextHub.get(this.key);
    };

    /**
     * Pretty print of the property.
     *
     * @override
     * @returns {String} - human readable Property object representation
     */
    ContextHub.SegmentEngine.Property.prototype.toString = function() {
        return this.info.className + '("' + this.getKey() + '") -> ' + this.getValue();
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
 * {@see ContextHub.SegmentEngine.Operator}
 * {@see ContextHub.SegmentEngine.Operator.prototype.getOperatorName}
 * {@see ContextHub.SegmentEngine.Operator.prototype.getOperatorArguments}
 * {@see ContextHub.SegmentEngine.Operator.prototype.isResolved}
 * {@see ContextHub.SegmentEngine.Operator.prototype.traverse}
 * {@see ContextHub.SegmentEngine.Operator.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.Operator.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Creates Operator object. This function takes unlimited number of arguments.
     *
     * @constructor
     * @param {String} operatorName - operator name
     * @param {[ContextHub.SegmentEngine.Property|Object]} [operatorArguments] - one or more object
     */
    ContextHub.SegmentEngine.Operator = function(operatorName, operatorArguments) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.Operator;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* skip first argument, rest is as a list of comparison objects */
        operatorArguments = [].slice.call(arguments, 1);

        /* store the data */
        this.operatorName = operatorName;
        this.operatorArguments = operatorArguments;
    };

    /**
     * Returns operator name.
     *
     * @return {String} - operator name
     */
    ContextHub.SegmentEngine.Operator.prototype.getOperatorName = function() {
        return this.operatorName;
    };

    /**
     * Returns operator arguments.
     *
     * @return {[ContextHub.SegmentEngine.Property|Object]} - operator arguments
     */
    ContextHub.SegmentEngine.Operator.prototype.getOperatorArguments = function() {
        return this.operatorArguments;
    };

    /**
     * Checks if operator resolves to true.
     *
     * @return {Boolean} - returns true if operator condition is true, otherwise false
     */
    ContextHub.SegmentEngine.Operator.prototype.isResolved = function() {
        var result = false;
        var continueEvaluation = true;

        /* operator name */
        var operatorName = this.getOperatorName();
        var isAndOperator = /^and(\.|$)/.test(operatorName);
        var isOrOperator = /^or(\.|$)/.test(operatorName);

        /* get operator arguments */
        var operatorArguments = this.getOperatorArguments();

        /* if the operator is 'and' / 'or' and there is too less arguments (zero or one) - lets fill tha blanks */
        if ((isAndOperator || isOrOperator) && operatorArguments.length < 2) {
            var argumentsCount = operatorArguments.length;

            /* add [null, null] in case there was no arguments at all */
            if (argumentsCount === 0) {
                operatorArguments.push(null);
                operatorArguments.push(null);
            }

            /* if there was only one argument - add the second depending on the operator type */
            if (argumentsCount === 1) {
                operatorArguments.push(isAndOperator ? true : null);
            }
        }

        /* left side */
        var referenceObject = operatorArguments[0];
        var referenceValue = ContextHub.SegmentEngine.getObjectValue(referenceObject);
        var dataType = $.type(referenceValue);

        /* operator handler */
        var comparisonOperator = ContextHub.SegmentEngine.OperatorManager.getOperator(operatorName, dataType);

        /**
         * Checks if a given value and used operator are matching to a special case. If so, the result value is
         * overwritten and further condition resolution is stopped as it's useless.
         *
         * @private
         * @param {Object} value - value
         */
        var checkSpecialCase = function(value) {
            /* since value is false, the whole 'and' condition needs to be false as well */
            if (isAndOperator && value === false) {
                result = false;
                continueEvaluation = false;
            }

            /* the 'or' condition is already satisfied since value is true */
            if (isOrOperator && value === true) {
                result = true;
                continueEvaluation = false;
            }
        };

        /*
         * special case - condition evaluation should be stopped when operator:
         * - 'and' resolved one of arguments to 'false' (as conjunction already failed - no need to check right side)
         * - 'or' resolved one of arguments to 'true' (as condition is already satisfied)
         */
        checkSpecialCase(referenceValue);

        /* get remaining values - it will be overwritten later in continueEvaluation is true */
        var remainingValues = operatorArguments.length ? operatorArguments.slice(1) : [ null ];

        /* comparison */
        if (comparisonOperator && continueEvaluation) {
            /* two arguments should be used (exception for operators: 'and' / 'or' - they take as many arguments as provided) */
            var argumentsToUse = (isAndOperator || isOrOperator) ? operatorArguments.length : 2;

            /* what's the real operator name? ('equal' could be matched to 'equal.string' for example) */
            operatorName = comparisonOperator.operatorName;

            /* right side */
            remainingValues = [];

            for (var loop = 1; (loop < argumentsToUse) && continueEvaluation; loop++) {
                var argument = operatorArguments[loop];
                var argumentValue = ContextHub.SegmentEngine.getObjectValue(argument);

                /* add argument value to a list for further comparison */
                remainingValues.push(argumentValue);

                /* check special case to stop evaluation if needed */
                checkSpecialCase(argumentValue);
            }

            /* do we need to perform another check or resolution is already done? */
            if (continueEvaluation) {
                /* pass all arguments (left and right side) to the operator handler */
                var comparisonValues = [referenceValue].concat([].slice.call(remainingValues));
                result = comparisonOperator.handler.apply(this, comparisonValues);
            }
        }

        /*
         * todo:
         * following debug, *._resolution and getResolutionTree() can be safely removed when condition tree will
         * be done, because it can be achieved more easily with ContextHub.SegmentEngine.Operator.prototype.traverse()
         */
        ContextHub.console.debug('    comparing:', referenceValue, operatorName,
            (remainingValues.length ? remainingValues.join(' ' + operatorName + ' ') : remainingValues + ''), '=', result);

        this._resolution = [ operatorName, result, [].concat.call([ referenceValue ], remainingValues) ];

        return result;
    };

    /**
     * Traverses the condition tree. Calls processor (if provided) and filters out the nodes (if filter was provided).
     *
     * @param {Function} [processor] - processor gets called for each accepted node
     * @param {Function} [filter] - determines if a given node should be accepted
     * @returns {Array} - list of accepted nodes
     */
    ContextHub.SegmentEngine.Operator.prototype.traverse = function(processor, filter) {
        var result = [];

        /* adds node (if it's accepted) to the result set */
        var addNode = function(node) {
            /* add only "decision" nodes that have isResolved method defined */
            if (node && (typeof node.isResolved !== 'function')) {
                return;
            }

            /* check if filter accepts the node */
            if ((typeof filter === 'undefined') || ((typeof filter === 'function') && filter(node))) {
                /* add given node to the result set */
                result.push(node);

                /* call node processor if it was defined */
                if (typeof processor === 'function') {
                    processor(node);
                }
            }
        };

        /* add currently visited node */
        addNode(this);

        /* skip arguments if a given operator is invalid (content is broken/incomplete) */
        if (ContextHub.SegmentEngine.OperatorManager.getOperator(this.operatorName)) {
            /* traverse operator arguments */
            $.each(this.getOperatorArguments(), function(idx, argument) {
                /* traverse deeper if argument is operator */
                if (argument instanceof ContextHub.SegmentEngine.Operator) {
                    $.merge(result, argument.traverse(processor, filter));
                } else {
                    addNode(argument);
                }
            });
        }

        return result;
    };

    /**
     * Pretty print of the operator.
     *
     * @override
     * @returns {String} - human readable Operator object representation
     */
    ContextHub.SegmentEngine.Operator.prototype.toString = function() {
        var result = 'Operator("' + this.getOperatorName() + '"';

        $.each(this.getOperatorArguments(), function(idx, operatorArgument) {
            result += ', ' + operatorArgument;
        });

        result += ') -> ' + this.isResolved();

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
 * {@see ContextHub.SegmentEngine.OperatorManager}
 * {@see ContextHub.SegmentEngine.OperatorManager.register}
 * {@see ContextHub.SegmentEngine.OperatorManager.unregister}
 * {@see ContextHub.SegmentEngine.OperatorManager.unregisterAllOperators}
 * {@see ContextHub.SegmentEngine.OperatorManager.getAllOperators}
 * {@see ContextHub.SegmentEngine.OperatorManager.getOperator}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.OperatorManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Registered comparison operators.
     *
     * @type {Object}
     */
    var registeredOperators = {};

    /**
     * Operator Manager - singleton class. Registers comparison operators and returns requested operator later on.
     */
    ContextHub.SegmentEngine.OperatorManager = {};

    /**
     * Registers given operator - old one will be overwritten.
     *
     * @param {String} operatorName - operator name
     * @param {Function} handler - operator handler
     */
    ContextHub.SegmentEngine.OperatorManager.register = function(operatorName, handler) {
        if ((typeof operatorName === 'string') && operatorName.length && !/\.$/.test(operatorName)) {
            registeredOperators[operatorName] = {
                operatorName: operatorName,
                handler: handler
            };
        }
    };

    /**
     * Unregisters given operator.
     *
     * @param {String} operatorName - operator name
     */
    ContextHub.SegmentEngine.OperatorManager.unregister = function(operatorName) {
        delete registeredOperators[operatorName];
    };

    /**
     * Unregisters all operators.
     */
    ContextHub.SegmentEngine.OperatorManager.unregisterAllOperators = function() {
        registeredOperators = {};
    };

    /**
     * Returns all registered operators.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.OperatorManager.getAllOperators = function() {
        return registeredOperators;
    };

    /**
     * Returns operator handler registered for a given name. For best match operator name is used with combination
     * of data type name. If matching handler can't be found - null is returned.
     *
     * @param {String} operatorName - operator name
     * @param {String} [dataType] - data type
     * @return {Object|null} - comparison operator or null
     */
    ContextHub.SegmentEngine.OperatorManager.getOperator = function(operatorName, dataType) {
        var elements = (operatorName || '').split('.', 2);
        operatorName = elements.shift();
        var preferredType = elements.shift() || '';

        /* precedence order */
        var comparisonOperator =
            registeredOperators[operatorName + '.' + preferredType] ||
            registeredOperators[operatorName + '.' + dataType] ||
            registeredOperators[operatorName];

        return comparisonOperator || null;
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
 * {@see ContextHub.SegmentEngine.Segment}
 * {@see ContextHub.SegmentEngine.Segment.prototype.info}
 * {@see ContextHub.SegmentEngine.Segment.prototype.register}
 * {@see ContextHub.SegmentEngine.Segment.prototype.unregister}
 * {@see ContextHub.SegmentEngine.Segment.prototype.isResolved}
 * {@see ContextHub.SegmentEngine.Segment.prototype.debug}
 * {@see ContextHub.SegmentEngine.Segment.prototype.isRegistered}
 * {@see ContextHub.SegmentEngine.Segment.prototype.isEnabled}
 * {@see ContextHub.SegmentEngine.Segment.prototype.enable}
 * {@see ContextHub.SegmentEngine.Segment.prototype.disable}
 * {@see ContextHub.SegmentEngine.Segment.prototype.getName}
 * {@see ContextHub.SegmentEngine.Segment.prototype.getPath}
 * {@see ContextHub.SegmentEngine.Segment.prototype.getBoost}
 * {@see ContextHub.SegmentEngine.Segment.prototype.getCondition}
 * {@see ContextHub.SegmentEngine.Segment.prototype.getDependencies}
 * {@see ContextHub.SegmentEngine.Segment.prototype.onUpdate}
 * {@see ContextHub.SegmentEngine.Segment.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.Segment.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Registers new segment.
     *
     * @constructor
     * @param {Object|String} options - segment options or segment path
     * @param {ContextHub.SegmentEngine.Operator} condition - segment condition
     * @return {ContextHub.SegmentEngine.Segment}
     */
    ContextHub.SegmentEngine.Segment = function(options, condition) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.Segment;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialize */
        var config = options || {};

        /* config can be: string = path, array = [ name, path, boost ], otherwise it's { name: .., path: .., boost: .. } */
        if (typeof config === 'string') {
            config = { path: options };
        } else if (config.length) {
            config = {
                name: config.shift(),
                path: config.shift(),
                boost: config.shift()
            };
        }

        /* sanitize parameters */
        var segmentName = $.trim(config.name);
        var segmentPath = $.trim(config.path);
        var segmentBoost = parseInt($.trim(config.boost), 10) || 0;

        if (segmentName.length === 0) {
            segmentName = segmentPath.split('/').pop();
        }

        segmentName = segmentName
            .replace(/ /g, '-')
            .replace(/[^a-z0-9\-]/ig, '')
            .toLowerCase();

        /* store values */
        this.title = config.name;
        this.name = segmentName;
        this.path = segmentPath;
        this.boost = segmentBoost;
        this.register(condition);
    };

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.Segment.prototype.info = {
        className: 'Segment',
        updateEvent: ContextHub.Constants.EVENT_SEGMENT_UPDATED
    };

    /**
     * Registers segment. It's alternative way to register segment if the condition wasn't passed to the constructor.
     * Argument condition will be ignored if condition was already passed to the constructor.
     *
     * @param {ContextHub.SegmentEngine.Operator} [condition] - segment condition
     */
    ContextHub.SegmentEngine.Segment.prototype.register = function(condition) {
        /* do nothing if path is not provided or segment is already registered */
        if (this.getPath().length === 0 || this.isRegistered()) {
            return;
        }

        /* register new segment */
        if (condition instanceof ContextHub.SegmentEngine.Operator) {
            this.cachedResult = null;
            this.condition = condition;
            this.enabled = false;
            this.registered = false;
            ContextHub.SegmentEngine.Dependency.findAllDependencies.call(this, this.getCondition());
            ContextHub.SegmentEngine.SegmentManager.register(this);
        }
    };

    /**
     * Unregisters this segment.
     */
    ContextHub.SegmentEngine.Segment.prototype.unregister = function() {
        this.registered = false;
        this.enabled = false;
        this.condition = null;
        this.isResolved();

        ContextHub.SegmentEngine.SegmentManager.unregister(this.getPath());
    };

    /**
     * Checks if segment is resolved.
     *
     * @return {Boolean} - true if segment is resolved
     */
    ContextHub.SegmentEngine.Segment.prototype.isResolved = function() {
        var result = false;

        /* return cached result */
        if (this.cachedResult !== null) {
            ContextHub.console.debug('[+] Segment "' + this.getPath() + '" resolution (cached):', this.cachedResult);
            return this.cachedResult;
        }

        ContextHub.console.debug('[+] Segment "' + this.getPath() + '" resolution:');

        if (this.isEnabled() && this.isRegistered()) {
            result = this.condition.isResolved();
        }

        if (result !== this.cachedResult) {
            this.cachedResult = result;

            ContextHub.eventing.trigger(this.info.updateEvent, {
                resolved: result,
                key: this.getPath(),
                action: 'set',
                value: result
            }, {
                defer: 0,
                _: {
                    resolved: result,
                    path: this.getPath()
                }
            });
        }

        return result;
    };

    /**
     * Creates resolution tree of the segment.
     *
     * @private
     * @param {ContextHub.SegmentEngine.Operator} conditionNode - root node of the condition
     * @param {Object} [resolutionTree] - resolution tree (used internally)
     * @returns {Object} - final resolution tree
     */
    var getResolutionTree = function(conditionNode, resolutionTree) {
        var nodeResolution = conditionNode._resolution;
        var nodeName;
        resolutionTree = resolutionTree || [];

        /* is resolution available? */
        if (nodeResolution) {
            /* get info from resolution node: [ operatorName, operatorResolution, operatorArguments ] */
            var operatorName = nodeResolution.shift();
            var operatorResult = nodeResolution.shift();
            var operatorArguments = nodeResolution.shift();

            /* new node name: operatorName (true|false) */
            nodeName = operatorName + ' (' + operatorResult + ')';

            /* create new node */
            var newNode = {};
            newNode[nodeName] = operatorArguments;

            /* push or return new node - depending if it's middle of the tree or the edge */
            if (resolutionTree instanceof Array) {
                resolutionTree.push(newNode);
            } else {
                return newNode;
            }
        }

        /* walk through operator arguments */
        $.each(conditionNode.operatorArguments, function(idx, childNode) {
            /* visit only operator nodes */
            if (childNode instanceof ContextHub.SegmentEngine.Operator) {
                var treeNode = ((resolutionTree instanceof Array) ? resolutionTree[resolutionTree.length - 1] : resolutionTree)[nodeName];
                var currentNode = (typeof treeNode[idx] === 'boolean') ? {} : [];

                treeNode[idx] = getResolutionTree(childNode, currentNode);
            }
        });

        return resolutionTree;
    };

    /**
     * Shows segment's debug information.
     */
    ContextHub.SegmentEngine.Segment.prototype.debug = function() {
        var segmentCondition = this.getCondition();

        if (segmentCondition) {
            /* resolve segment */
            var isResolved = this.isResolved();

            /* build a debug tree */
            var resolutionTree = getResolutionTree(segmentCondition);

            ContextHub.console.debug('[todo] debug: ', isResolved, resolutionTree);
        } else {
            ContextHub.console.debug('[-] [SegmentEngine] Segment "' + this.getPath() + '" is invalid.');
        }
    };

    /**
     * Returns true if this segment is registered.
     *
     * @return {Boolean} - true if segment is registered
     */
    ContextHub.SegmentEngine.Segment.prototype.isRegistered = function() {
        return this.registered === true;
    };

    /**
     * Returns true if this segment is enabled (note: only valid segment can be registered and then enabled).
     *
     * @return {Boolean} - true if segment is registered
     */
    ContextHub.SegmentEngine.Segment.prototype.isEnabled = function() {
        return this.enabled === true;
    };

    /**
     * Enables segment. Note that only valid segment (having correct condition) can be enabled.
     */
    ContextHub.SegmentEngine.Segment.prototype.enable = function() {
        if (this.condition instanceof ContextHub.SegmentEngine.Operator) {
            this.enabled = true;
        }
    };

    /**
     * Disables segment.
     */
    ContextHub.SegmentEngine.Segment.prototype.disable = function() {
        this.enabled = false;
    };

    /**
     * Returns segment name.
     *
     * @returns {String} - segment name
     */
    ContextHub.SegmentEngine.Segment.prototype.getName = function() {
        return this.name;
    };

	/**
     * Returns segment title.
     *
     * @returns {String} - segment title
     */
    ContextHub.SegmentEngine.Segment.prototype.getTitle = function() {
        return this.title;
    };

    /**
     * Returns segment path.
     *
     * @returns {String} - segment path
     */
    ContextHub.SegmentEngine.Segment.prototype.getPath = function() {
        return this.path;
    };

    /**
     * Returns segment boost.
     *
     * @returns {Number} - segment boost
     */
    ContextHub.SegmentEngine.Segment.prototype.getBoost = function() {
        return this.boost;
    };

    /**
     * Returns segment condition.
     *
     * @returns {ContextHub.SegmentEngine.Operator} - segment condition
     */
    ContextHub.SegmentEngine.Segment.prototype.getCondition = function() {
        return this.condition;
    };

    /**
     * Returns dependencies of a segment.
     *
     * @returns {Array} - list of dependencies
     */
    ContextHub.SegmentEngine.Segment.prototype.getDependencies = function() {
        return this.dependencyList || ContextHub.SegmentEngine.Dependency.getEmptyDependencyList();
    };

    /**
     * Binds/unbinds update handler to a segment. If a handler is not provided, a given selector will be used to unbind
     * previously attached handler, for example:
     *
     * segment.onUpdate('my-handler', function() { ... });   // binds handler
     * segment.onUpdate('my-handler');                       // unbinds handler
     *
     * @param {String} selector - unique name
     * @param {Function} [handler] - update handler
     */
    ContextHub.SegmentEngine.Segment.prototype.onUpdate = function(selector, handler) {
        var bindHandler = typeof handler === 'function';
        var eventName = this.info.updateEvent;

        if (bindHandler) {
            ContextHub.eventing.on(eventName, function(event, data) {
                if (data && data.keys.all.hash[this.segment]) {
                    this.handler();
                }
            }.bind({ segment: this.getPath(), handler: handler }), selector);
        } else {
            ContextHub.eventing.off(eventName, selector);
        }
    };

    /**
     * Pretty print of the segment.
     *
     * @override
     * @returns {String} - human readable Segment object representation
     */
    ContextHub.SegmentEngine.Segment.prototype.toString = function() {
        var parameters = '("' + this.getPath() + '", ' + this.getBoost() + ', ' + this.getCondition() + ')';

        return this.info.className + parameters + ' -> ' + this.isResolved();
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
 * {@see ContextHub.SegmentEngine.SegmentReference}
 * {@see ContextHub.SegmentEngine.SegmentReference.prototype.info}
 * {@see ContextHub.SegmentEngine.SegmentReference.prototype.getSegmentName}
 * {@see ContextHub.SegmentEngine.SegmentReference.prototype.isResolved}
 * {@see ContextHub.SegmentEngine.SegmentReference.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.SegmentReference.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Creates SegmentReference object for a specified segment path.
     *
     * @constructor
     * @param {String} segmentPath - segment path
     * @return {ContextHub.SegmentEngine.SegmentReference}
     */
    ContextHub.SegmentEngine.SegmentReference = function(segmentPath) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.SegmentReference;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialize */
        this.segmentPath = $.trim(segmentPath);
    };

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.SegmentReference.prototype.info = {
        className: 'SegmentReference',
        updateEvent: ContextHub.Constants.EVENT_SEGMENT_UPDATED
    };

    /**
     * Returns segment path.
     *
     * @returns {String} - segment path
     */
    ContextHub.SegmentEngine.SegmentReference.prototype.getSegmentPath = function() {
        return this.segmentPath;
    };

    /**
     * Returns value of a registered segment.
     *
     * @return {Boolean} - true if segment is resolved
     */
    ContextHub.SegmentEngine.SegmentReference.prototype.isResolved = function() {
        var result = false;
        var segment = ContextHub.SegmentEngine.SegmentManager.getSegment(this.getSegmentPath());

        if (segment) {
            result = segment.isResolved();
        }

        return result;
    };

    /**
     * Pretty print of the segment reference.
     *
     * @override
     * @returns {String} - human readable SegmentReference object representation
     */
    ContextHub.SegmentEngine.SegmentReference.prototype.toString = function() {
        return this.info.className + '("' + this.getSegmentPath() + '") -> ' + this.isResolved();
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
 * {@see ContextHub.SegmentEngine.SegmentManager}
 * {@see ContextHub.SegmentEngine.SegmentManager.info}
 * {@see ContextHub.SegmentEngine.SegmentManager.register}
 * {@see ContextHub.SegmentEngine.SegmentManager.unregister}
 * {@see ContextHub.SegmentEngine.SegmentManager.unregisterAllSegments}
 * {@see ContextHub.SegmentEngine.SegmentManager.getAllSegments}
 * {@see ContextHub.SegmentEngine.SegmentManager.getSegment}
 * {@see ContextHub.SegmentEngine.SegmentManager.getResolvedSegments}
 * {@see ContextHub.SegmentEngine.SegmentManager.getUnresolvedSegments}
 * {@see ContextHub.SegmentEngine.SegmentManager.invalidateCache}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.SegmentManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Registered segments.
     *
     * @type {Object}
     */
    var registeredSegments = {};

    /**
     * Segment Manager - singleton class. Registers, unregisters and resolves segments.
     */
    ContextHub.SegmentEngine.SegmentManager = {};

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.SegmentManager.info = {
        registerEvent: ContextHub.Constants.EVENT_SEGMENT_REGISTERED,
        unregisterEvent: ContextHub.Constants.EVENT_SEGMENT_UNREGISTERED
    };

    /**
     * Registers given segment.
     *
     * @param {ContextHub.SegmentEngine.Segment} segment - segment to register
     * @returns {Boolean} - true if segment was registered
     */
    ContextHub.SegmentEngine.SegmentManager.register = function(segment) {
        /* do nothing if argument is not a segment instance or if condition is not set */
        if (!(segment instanceof ContextHub.SegmentEngine.Segment) || !segment.getCondition()) {
            return false;
        }

        registeredSegments[segment.getPath()] = segment;
        segment.enabled = true;
        segment.registered = true;

        /* announce segment registration */
        ContextHub.eventing.trigger(ContextHub.SegmentEngine.SegmentManager.info.registerEvent, {
            key: segment.getPath(),
            action: 'set',
            value: 'registered'
        }, {
            defer: 0
        });

        /* activate dependency monitor */
        ContextHub.SegmentEngine.Dependency.dependencyMonitor(segment, true);
        segment.isResolved();

        return true;
    };

    /**
     * Unregisters given segment.
     *
     * @param {String|ContextHub.SegmentEngine.Segment} segmentPath - segment path or segment instance
     */
    ContextHub.SegmentEngine.SegmentManager.unregister = function(segmentPath) {
        var segment;

        if (segmentPath instanceof ContextHub.SegmentEngine.Segment) {
            segment = segmentPath;
        } else {
            segment = this.getSegment(segmentPath);
        }

        if (segment) {
            segment.registered = false;
            segment.disable();
            delete registeredSegments[segment.getPath()];

            /* deactivate dependency monitor */
            ContextHub.SegmentEngine.Dependency.dependencyMonitor(segment, false);
            segment.cachedResult = null;
            segment.dependencyList = ContextHub.SegmentEngine.Dependency.getEmptyDependencyList();
            segment.isResolved();

            /* announce segment unregistration */
            ContextHub.eventing.trigger(ContextHub.SegmentEngine.SegmentManager.info.unregisterEvent, {
                segment: segment,
                key: segment.getPath(),
                action: 'remove',
                value: 'unregistered'
            }, {
                defer: 0
            });
        }
    };

    /**
     * Unregisters all segments.
     */
    ContextHub.SegmentEngine.SegmentManager.unregisterAllSegments = function() {
        $.each(registeredSegments, function(segmentPath, segment) {
            segment.unregister();
        });
    };

    /**
     * Returns all registered segments.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.SegmentManager.getAllSegments = function() {
        return registeredSegments;
    };

    /**
     * Returns registered segment with a specific path.
     *
     * @param {String} segmentPath - segment path
     * @return {ContextHub.SegmentEngine.Segment|null} - segment or null
     */
    ContextHub.SegmentEngine.SegmentManager.getSegment = function(segmentPath) {
        return registeredSegments[segmentPath] || null;
    };

    /**
     * Returns array of resolved segments.
     *
     * @param {Object} [options] - options
     * @returns {Array|Object} - array or lookup of resolved segments
     */
    ContextHub.SegmentEngine.SegmentManager.getResolvedSegments = function(options) {
        var returnLookup = (options || {}).returnLookup === true;
        var resolvedSegments = returnLookup ? {} : [];
        var duration = ContextHub.Shared.timers.start();

        $.each(registeredSegments, function(segmentPath, segment) {
            if (segment.isResolved()) {
                if (returnLookup) {
                    resolvedSegments[segment.getPath()] = segment;
                } else {
                    resolvedSegments.push(segment);
                }
            }
        });

        ContextHub.console.log(ContextHub.Shared.timestamp(), '[+] checking resolved segments (' + ContextHub.Shared.timers.finish(duration) + 'ms)');
        return resolvedSegments;
    };

    /**
     * Returns array of unresolved segments.
     *
     * @param {Object} [options] - options
     * @returns {Array|Object} - array or lookup of unresolved segments
     */
    ContextHub.SegmentEngine.SegmentManager.getUnresolvedSegments = function(options) {
        var returnLookup = (options || {}).returnLookup === true;
        var unresolvedSegments = returnLookup ? {} : [];
        var duration = ContextHub.Shared.timers.start();

        $.each(registeredSegments, function(segmentPath, segment) {
            if (!segment.isResolved()) {
                if (returnLookup) {
                    unresolvedSegments[segment.getPath()] = segment;
                } else {
                    unresolvedSegments.push(segment);
                }
            }
        });

        ContextHub.console.log(ContextHub.Shared.timestamp(), '[+] checking unresolved segments (' + ContextHub.Shared.timers.finish(duration) + 'ms)');
        return unresolvedSegments;
    };

    /**
     * Invalidates cache and checks which segments are resolved.
     *
     * @returns {Array} - array of resolved segments
     */
    ContextHub.SegmentEngine.SegmentManager.invalidateCache = function() {
        for (var segmentPath in registeredSegments) {
            if (registeredSegments.hasOwnProperty(segmentPath)) {
                var segment = registeredSegments[segmentPath];

                segment.cachedResult = null;
            }
        }

        return ContextHub.SegmentEngine.SegmentManager.getResolvedSegments();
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
 * {@see ContextHub.SegmentEngine.ScriptReference}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.info}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.dependOn}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.getScriptName}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.getScriptHandler}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.getScriptArguments}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.getDependencies}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.execute}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.isResolved}
 * {@see ContextHub.SegmentEngine.ScriptReference.prototype.toString}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.ScriptReference.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Creates ScriptReference object and accepts unlimited arguments for a script handler.
     *
     * @constructor
     * @param {String} scriptName - script name
     * @param {Array} scriptArguments - script arguments
     * @return {ContextHub.SegmentEngine.ScriptReference}
     */
    ContextHub.SegmentEngine.ScriptReference = function(scriptName, scriptArguments) {
        /* create new object if needed */
        var Class = ContextHub.SegmentEngine.ScriptReference;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* skip 'scriptName' argument and store rest of the constructor arguments */
        scriptArguments = [].slice.call(arguments, 1);

        /* initialize */
        this.scriptName = $.trim(scriptName);
        this.scriptArguments = scriptArguments;
        this.cachedResult = null;
        this.dependencyList = ContextHub.SegmentEngine.Dependency.getEmptyDependencyList();

        /* check if parameters should be added as a dependency */
        for (var idx = 0; idx < this.scriptArguments.length; idx++) {
            this.dependOn(this.scriptArguments[idx]);
        }

        /* activate dependency monitor */
        ContextHub.SegmentEngine.Dependency.dependencyMonitor(this, true);
    };

    /**
     * Information about this object.
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.info = {
        className: 'ScriptReference',
        updateEvent: ContextHub.Constants.EVENT_SCRIPT_UPDATED
    };

    /**
     * Adds specific item as a dependency.
     *
     * @param {Object} item - suggested dependency
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.dependOn = function(item) {
        ContextHub.SegmentEngine.Dependency.addDependency.call(this, item);
    };

    /**
     * Returns script name.
     *
     * @returns {String} - script name
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.getScriptName = function() {
        return this.scriptName;
    };

    /**
     * Returns script handler.
     *
     * @returns {Function} - script handler function
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.getScriptHandler = function() {
        return ContextHub.SegmentEngine.ScriptManager.getScript(this.getScriptName());
    };

    /**
     * Returns script arguments.
     *
     * @returns {Array} - script arguments
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.getScriptArguments = function() {
        return this.scriptArguments;
    };

    /**
     * Returns script dependencies.
     *
     * @returns {Object} - list of dependencies
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.getDependencies = function() {
        return this.dependencyList || ContextHub.SegmentEngine.Dependency.getEmptyDependencyList();
    };

    /**
     * Executes script with stored arguments. Arguments that's are {@see ContextHub.SegmentEngine.Operator|Property|ScriptReference},
     * will get resolved and values will be passed to the handler.
     *
     * @returns {Object} - script result
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.execute = function() {
        var result = null;
        var scriptHandler = this.getScriptHandler();

        /* return cached result */
        if (this.cachedResult !== null) {
            return this.cachedResult;
        }

        if (typeof scriptHandler === 'function') {
            var scriptArguments = this.getScriptArguments();
            var scriptArgumentsResolved = [];

            $.each(scriptArguments, function(idx, argument) {
                var argumentValue = ContextHub.SegmentEngine.getObjectValue(argument);
                scriptArgumentsResolved.push(argumentValue);
            });

            /* call script handler function */
            try {
                result = scriptHandler.apply(this, scriptArgumentsResolved);
            } catch (error) {
                ContextHub.console.error('[-] [SegmentEngine] User script "' + this.getScriptName() + '" failed:', error);
                result = null;
            }
        }

        /* trigger update event if result is different than previous value */
        if (this.cachedResult !== result) {
            this.cachedResult = result;

            ContextHub.eventing.trigger(this.info.updateEvent + ':' + this.getScriptName(), {
                script: this,
                key: this.getScriptName(),
                action: 'set',
                resolved: result,
                value: result
            }, {
                defer: 0,
                _: {
                    result: result,
                    scriptName: this.getScriptName()
                }
            });
        }

        return result;
    };

    /**
     * Alias. Executes script.
     *
     * @returns {Object} - script result
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.isResolved = function() {
        return this.execute();
    };

    /**
     * Pretty print of the script.
     *
     * @override
     * @returns {String} - human readable ScriptReference object representation
     */
    ContextHub.SegmentEngine.ScriptReference.prototype.toString = function() {
        var result = this.info.className + '("' + this.getScriptName() + '"';

        $.each(this.getScriptArguments(), function(idx, scriptArgument) {
            if (typeof scriptArgument === 'string') {
                scriptArgument = '"' + scriptArgument + '"';
            }

            result += ', ' + scriptArgument;
        });

        result += ') -> ' + this.execute();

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
 * {@see ContextHub.SegmentEngine.ScriptManager}
 * {@see ContextHub.SegmentEngine.ScriptManager.register}
 * {@see ContextHub.SegmentEngine.ScriptManager.unregister}
 * {@see ContextHub.SegmentEngine.ScriptManager.unregisterAllScripts}
 * {@see ContextHub.SegmentEngine.ScriptManager.getAllScripts}
 * {@see ContextHub.SegmentEngine.ScriptManager.getScript}
 * {@see ContextHub.SegmentEngine.ScriptManager.isRegistered}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.ScriptManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Registered scripts.
     *
     * @type {Object}
     */
    var registeredScripts = {};

    /**
     * Script Manager - singleton class. Registers scripts and returns requested script later on.
     */
    ContextHub.SegmentEngine.ScriptManager = {};

    /**
     * Registers given script - old one will be overwritten.
     *
     * @param {String} scriptName - script name
     * @param {Function} handler - script
     */
    ContextHub.SegmentEngine.ScriptManager.register = function(scriptName, handler) {
        if ((typeof scriptName === 'string') && scriptName.length && (typeof handler === 'function')) {
            registeredScripts[scriptName] = handler;

            /* announce script registration */
            ContextHub.eventing.trigger(ContextHub.Constants.EVENT_SCRIPT_REGISTERED, {
                key: scriptName,
                action: 'set',
                value: 'registered'
            }, {
                defer: 0
            });
        }
    };

    /**
     * Unregisters given script.
     *
     * @param {String} scriptName - script name
     */
    ContextHub.SegmentEngine.ScriptManager.unregister = function(scriptName) {
        if (this.isRegistered(scriptName)) {
            /* announce script unregistration */
            ContextHub.eventing.trigger(ContextHub.Constants.EVENT_SCRIPT_UNREGISTERED, {
                key: scriptName,
                action: 'remove',
                value: 'unregistered'
            }, {
                defer: 0
            });
        }

        delete registeredScripts[scriptName];
    };

    /**
     * Unregisters all scripts.
     */
    ContextHub.SegmentEngine.ScriptManager.unregisterAllScripts = function() {
        $.each(this.getAllScripts(), function(scriptName) {
            this.unregister(scriptName);
        }.bind(this));
    };

    /**
     * Returns all registered scripts.
     *
     * @return {Object}
     */
    ContextHub.SegmentEngine.ScriptManager.getAllScripts = function() {
        return registeredScripts;
    };

    /**
     * Function returning null (used when script wasn't found).
     *
     * @private
     * @param {String} scriptName - script name
     * @returns {Function} - handler
     */
    var unknownHandler = function(scriptName) {
        ContextHub.console.error('[-] [SegmentEngine] User script "' + scriptName + '" not found.');

        return function() { return null; };
    };

    /**
     * Returns script registered for a given name.
     *
     * @param {String} scriptName - script name
     * @return {Function} - script
     */
    ContextHub.SegmentEngine.ScriptManager.getScript = function(scriptName) {
        return registeredScripts[scriptName] || unknownHandler(scriptName);
    };

    /**
     * Checks if a specified script is registered.
     *
     * @param {String} scriptName - script name
     * @returns {Boolean} - true if given script name is registered
     */
    ContextHub.SegmentEngine.ScriptManager.isRegistered = function(scriptName) {
        return !!registeredScripts[scriptName];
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
 * {@see ContextHub.SegmentEngine.Dependency}
 * {@see ContextHub.SegmentEngine.Dependency.getEmptyDependencyList}
 * {@see ContextHub.SegmentEngine.Dependency.addDependency}
 * {@see ContextHub.SegmentEngine.Dependency.findAllDependencies}
 * {@see ContextHub.SegmentEngine.Dependency.dependencyMonitor}
 * {@see ContextHub.SegmentEngine.Dependency.isMatching}
 * {@see ContextHub.SegmentEngine.Dependency.SegmentReferenceHandler}
 * {@see ContextHub.SegmentEngine.Dependency.ScriptReferenceHandler}
 * {@see ContextHub.SegmentEngine.Dependency.PropertyHandler}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine - ContextHub.SegmentEngine.Dependency.js');

(function($, window) {
    'use strict';

    window.ContextHub.SegmentEngine = window.ContextHub.SegmentEngine || {};

    /**
     * Dependency Utility - singleton class.
     */
    ContextHub.SegmentEngine.Dependency = {};

    /* allowed dependencies */
    ContextHub.SegmentEngine.Dependency.allowedDependencies = [
        ContextHub.SegmentEngine.SegmentReference,
        ContextHub.SegmentEngine.ScriptReference,
        ContextHub.SegmentEngine.Property
    ];

    /**
     * Creates empty dependency structure.
     *
     * @returns {Object} - empty dependency structure
     */
    ContextHub.SegmentEngine.Dependency.getEmptyDependencyList = function() {
        var result = {};

        $.each(ContextHub.SegmentEngine.Dependency.allowedDependencies, function(idx, item) {
            result[item.prototype.info.className] = {
                keys: [],
                updateEvent: null
            };
        });

        return result;
    };

    /**
     * Adds given item as a dependency. This method should be called the way that 'this' points to object
     * that user wants to extend, for example: ContextHub.SegmentEngine.Dependency.addDependency.call(SomeObject, item).
     *
     * @param {Object} item - item that will be added as a dependency
     */
    ContextHub.SegmentEngine.Dependency.addDependency = function(item) {
        if (!item) {
            return;
        }

        /* if there is no dependency list yet - create empty structure first */
        this.dependencyList = this.dependencyList || ContextHub.SegmentEngine.Dependency.getEmptyDependencyList();

        /* helpers */
        var name = null;
        var storeName = null;

        /* detect item type - supported are: Property, ScriptReference and SegmentReference */
        if (item instanceof ContextHub.SegmentEngine.Property) {
            name = item.getKey();
            storeName = name.replace(/(^\/|\/$)/g, '').split(/\//).shift() || null;
        } else if (item instanceof ContextHub.SegmentEngine.ScriptReference) {
            name = item.getScriptName();
        } else if (item instanceof ContextHub.SegmentEngine.SegmentReference) {
            name = item.getSegmentPath();
        } else {
            /* other item types are not supported */
            name = null;
        }

        /* add the item if it's supported */
        if (name) {
            var element = this.dependencyList[item.info.className];

            /* store a key name once */
            if (!element[name]) {
                element[name] = true;
                element.keys.push(name);
            }

            /* store additional info */
            element.variant = item.info.className;
            element.updateEvent = item.info.updateEvent;

            /* dependency specific info */
            if (storeName) {
                element.stores = element.stores || {};
                element.stores[storeName] = true;
            }
        }
    };

    /**
     * Traverses the condition tree and extracts all dependencies. This method should be called the way that 'this'
     * points to object that user wants to extend, for example:
     * ContextHub.SegmentEngine.Dependency.findAllDependencies.call(someObject, conditionTree).
     *
     * @param {ContextHub.SegmentEngine.Operator} conditionNode - root node of the condition
     */
    ContextHub.SegmentEngine.Dependency.findAllDependencies = function(conditionNode) {
        var childrenNodes = (conditionNode || {}).operatorArguments;

        /* are there children nodes? */
        if (childrenNodes) {
            var operatorName = conditionNode.operatorName;
            var expectedArguments = Math.min(childrenNodes.length, /^(and|or)(\.|$)/.test(operatorName) ? Number.MAX_VALUE : 2);
            var idx;

            /* iterate over arguments (max 2 arguments are accepted, except for and/or operator which will accept all of them) */
            for (idx = 0; idx < expectedArguments; idx++) {
                var item = childrenNodes[idx];

                if (item instanceof ContextHub.SegmentEngine.Operator) {
                    /* check other nodes recurrently */
                    ContextHub.SegmentEngine.Dependency.findAllDependencies.call(this, item);
                } else {
                    ContextHub.SegmentEngine.Dependency.addDependency.call(this, item);
                }
            }
        }
    };

    /**
     * Dependency monitor handler.
     *
     * @private
     * @param {Event} event - event
     * @param {Object} data - event data
     */
    var dependencyMonitorHandler = function(event, data) {
        var dependencies = this.getDependencies();
        var toCompare = null;

        /* which event needs to be handled? */
        if (data.channel === ContextHub.SegmentEngine.SegmentReference.prototype.info.updateEvent) {
            toCompare = dependencies.SegmentReference;
        } else if (data.channel === ContextHub.SegmentEngine.ScriptReference.prototype.info.updateEvent) {
            toCompare = dependencies.ScriptReference;
        } else if (data.channel === ContextHub.SegmentEngine.Property.prototype.info.updateEvent) {
            toCompare = dependencies.Property;
        } else {
            ContextHub.console.error('[-] [SegmentEngine] Unsupported event type:', data.channel);
        }

        /* if one of dependencies is modified, check if object is now resolved */
        if (toCompare && ContextHub.SegmentEngine.Dependency.isMatching(data, toCompare)) {
            this.cachedResult = null;
            this.isResolved();
        }
    };

    /**
     * Enables / disables dependency monitor for a given object.
     *
     * @param {ContextHub.SegmentEngine.Segment|ContextHub.SegmentEngine.ScriptReference} instance - watched object
     * @param {Boolean} enableMonitor - indicates whether monitor should be enabled or disabled
     */
    ContextHub.SegmentEngine.Dependency.dependencyMonitor = function(instance, enableMonitor) {
        /* item have to be ether Segment or ScriptReference */
        if (!(instance instanceof ContextHub.SegmentEngine.Segment) && !(instance instanceof ContextHub.SegmentEngine.ScriptReference)) {
            return;
        }

        /* meaningful selector name */
        var selector = (instance.getPath || instance.getScriptName).call(instance).replace(/[^a-z]/ig, '');

        /* get dependency list */
        var instanceDependencies = instance.getDependencies();
        var eventNames = [];

        /* list of data that should be monitored */
        for (var dependencies in instanceDependencies) {
            if (instanceDependencies.hasOwnProperty(dependencies)) {
                var item = instanceDependencies[dependencies];

                if (item.keys.length) {
                    eventNames.push(item.updateEvent);
                }
            }
        }

        /* are there any dependencies? */
        if (eventNames.length) {
            eventNames = eventNames.join(' ');

            /* enable or disable monitor? */
            if (enableMonitor) {
                /* this handler monitors dependencies */
                ContextHub.eventing.on(eventNames, dependencyMonitorHandler.bind(instance), selector);
            } else {
                /* deactivate monitor */
                ContextHub.eventing.off(eventNames, selector);
            }
        }
    };

    /**
     * Finds the right dependency checker and executes it.
     *
     * @param {Object} data - data to be compared
     * @param {Object} dependency - dependency list
     * @returns {Boolean} - true if one of dependencies are matching
     */
    ContextHub.SegmentEngine.Dependency.isMatching = function(data, dependency) {
        var variant = (dependency || {}).variant;
        var handler = ContextHub.SegmentEngine.Dependency[variant + 'Handler'];

        return (typeof handler === 'function') ? handler.call(this, data, dependency) : false;
    };

    /**
     * Compares if given data matches to the dependency list.
     *
     * @param {Object} data - data to be compared
     * @param {Object} dependency - dependency list
     * @returns {Boolean} - true if one of dependencies are matching
     */
    ContextHub.SegmentEngine.Dependency.SegmentReferenceHandler = function(data, dependency) {
        for (var idx = 0; idx < dependency.keys.length; idx++) {
            var needle = dependency.keys[idx];

            /* was a needle found in modified data? */
            if (data.keys.all.hash[needle]) {
                return true;
            }
        }

        return false;
    };

    /**
     * Compares if given data matches to the dependency list.
     *
     * @param {Object} data - data to be compared
     * @param {Object} dependency - dependency list
     * @returns {Boolean} - true if one of dependencies are matching
     */
    ContextHub.SegmentEngine.Dependency.ScriptReferenceHandler = function(data, dependency) {
        for (var idx = 0; idx < dependency.keys.length; idx++) {
            var needle = dependency.keys[idx];

            /* was a needle found in modified data? */
            if (data.keys.all.hash[needle]) {
                return true;
            }
        }

        return false;
    };

    /**
     * Compares if given data matches to the dependency list.
     *
     * @param {Object} data - data to be compared
     * @param {Object} dependency - dependency list
     * @returns {Boolean} - true if one of dependencies are matching
     */
    ContextHub.SegmentEngine.Dependency.PropertyHandler = function(data, dependency) {
        /* is data modified in one of dependant stores? */
        if (dependency.stores[data.store]) {
            for (var idx = 0; idx < dependency.keys.length; idx++) {
                /* get rid off store name, for example: /profile/gender -> /gender */
                var needle = dependency.keys[idx];
                needle = needle.substr(needle.indexOf('/', 1));

                /* was a needle found in modified data? */
                if (data.keys.all.hash[needle]) {
                    return true;
                }
            }
        }

        return false;
    };

})(ContextHubJQ, window);

