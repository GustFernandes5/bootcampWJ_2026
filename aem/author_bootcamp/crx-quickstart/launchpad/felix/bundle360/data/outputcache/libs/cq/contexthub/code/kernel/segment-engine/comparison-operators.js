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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.and.js');

(function() {
    'use strict';

    /**
     * Returns boolean value of two objects in javascript && conjunction.
     *
     * @param {Object} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if both objects are true
     */
    var andOperator = function(left, right) {
        return !!(left && right);
    };

    /* comparison operators registration */
    ContextHub.SegmentEngine.OperatorManager.register('and', andOperator);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.or.js');

(function() {
    'use strict';

    /**
     * Returns boolean value of two objects in javascript || alternative.
     *
     * @param {Object} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if one of the objects is true
     */
    var orOperator = function(left, right) {
        return !!(left || right);
    };

    /* comparison operators registration */
    ContextHub.SegmentEngine.OperatorManager.register('or', orOperator);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.equal.js');

(function($) {
    'use strict';

    /**
     * Compares two objects.
     *
     * @private
     * @param {Object} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if objects are equal
     */
    var equalGeneric = function(left, right) {
        return left === right;
    };

    /**
     * Compares two strings. Arguments are converted to String object before comparison.
     *
     * @private
     * @param {String} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if strings are equal
     */
    var equalString = function(left, right) {
        left = String(left);
        right = String(right);

        return left === right;
    };

    /**
     * Compares two numbers. Arguments are converted to Number object before comparison.
     *
     * @private
     * @param {Number} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if numbers are equal
     */
    var equalNumber = function(left, right) {
        left = Number(String(left) || undefined);
        right = Number(String(right) || undefined);

        return left === right;
    };

    /**
     * Converts given object to boolean.
     *
     * @private
     * @param {Boolean|Object} bool - bool
     * @returns {Boolean} - true if bool is true
     */
    var toBoolean = function(bool) {
        if (typeof bool !== 'boolean') {
            bool = (/^true$/i).test($.trim(String(bool)));
        }

        return bool;
    };

    /**
     * Compares two booleans. Arguments are converted to Boolean object before comparison.
     *
     * @private
     * @param {Boolean} left - left side
     * @param {String|Boolean} right - right side
     * @returns {Boolean} - true if booleans are equal
     */
    var equalBoolean = function(left, right) {
        left = toBoolean(left);
        right = toBoolean(right);

        return left === right;
    };

    /**
     * Compares two dates. Arguments are converted to Date object before comparison.
     *
     * @private
     * @param {Date} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if dates are equal
     */
    var equalDate = function(left, right) {
        left = new Date(left || undefined);
        right = new Date(right || undefined);

        return Number(left) === Number(right);
    };

    /**
     * Checks if given string matches to a given regular expression. Right side argument is converted (if needed)
     * to RegExp object before comparison.
     *
     * @private
     * @param {String} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if string matches given regular expression
     */
    var equalRegExp = function(left, right) {
        var result = false;

        if (typeof left === 'string' && right) {
            /* create RegExp object if needed */
            if (!(right instanceof RegExp)) {
                right = new RegExp(right);
            }

            /* do regular expression test */
            result = right.test(left);
        }

        return result;
    };

    /* comparison operators registration */
    ContextHub.SegmentEngine.OperatorManager.register('equal', equalGeneric);
    ContextHub.SegmentEngine.OperatorManager.register('equal.string', equalString);
    ContextHub.SegmentEngine.OperatorManager.register('equal.number', equalNumber);
    ContextHub.SegmentEngine.OperatorManager.register('equal.boolean', equalBoolean);
    ContextHub.SegmentEngine.OperatorManager.register('equal.date', equalDate);
    ContextHub.SegmentEngine.OperatorManager.register('equal.regexp', equalRegExp);

})(ContextHubJQ);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.not-equal.js');

(function($) {
    'use strict';

    /**
     * Creates function returning opposed boolean value.
     *
     * @private
     * @param {Function} handler - handler
     * @returns {Function} - handler returning opposed value
     */
    var negation = function(handler) {
        return function() {
            return !handler.apply(this, arguments);
        };
    };

    /* create operator brother (equal -> not-equal) returning opposed boolean value for every 'equal.*' operator already registered */
    $.each(ContextHub.SegmentEngine.OperatorManager.getAllOperators(), function(operatorName, comparisonOperator) {
        if (/^equal(\.|$)/.test(operatorName)) {
            /* comparison operator registration */
            ContextHub.SegmentEngine.OperatorManager.register('not-' + operatorName, negation(comparisonOperator.handler));
        }
    });

})(ContextHubJQ);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.less-than.js');

(function() {
    'use strict';

    /**
     * Compares two objects.
     *
     * @param {Object} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is less than right
     */
    var lessThanGeneric = function(left, right) {
        return left < right;
    };

    /**
     * Compares two strings. Arguments are converted to String object before comparison.
     *
     * @private
     * @param {String} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is less than right (lexicographical order)
     */
    var lessThanString = function(left, right) {
        left = String(left);
        right = String(right);

        return left < right;
    };

    /**
     * Compares two numbers. Arguments are converted to Number object before comparison.
     *
     * @private
     * @param {Number} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is less than right
     */
    var lessThanNumber = function(left, right) {
        left = Number(String(left) || undefined);
        right = Number(String(right) || undefined);

        return left < right;
    };

    /**
     * Compares two dates. Arguments are converted to Date object before comparison.
     *
     * @private
     * @param {Date} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left date is before right
     */
    var lessThanDate = function(left, right) {
        left = new Date(left || undefined);
        right = new Date(right || undefined);

        return Number(left) < Number(right);
    };

    /* comparison operators registration */
    ContextHub.SegmentEngine.OperatorManager.register('less-than', lessThanGeneric);
    ContextHub.SegmentEngine.OperatorManager.register('less-than.string', lessThanString);
    ContextHub.SegmentEngine.OperatorManager.register('less-than.number', lessThanNumber);
    ContextHub.SegmentEngine.OperatorManager.register('less-than.date', lessThanDate);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.less-than-or-equal.js');

(function($) {
    'use strict';

    /**
     * Function returning false (used when comparison operator wasn't found).
     *
     * @private
     * @param {String} operatorName - operator name
     * @param {String|null} dataType - data type
     * @returns {Function} - operator handler
     */
    var unknownHandler = function(operatorName, dataType) {
        ContextHub.console.error('[-] [SegmentEngine] Comparison operator not found:', (operatorName + (dataType ? '.' + dataType : '')));

        return function() { return false; };
    };

    /**
     * Returns operator handler for a given operator name and data type, otherwise {@see unknownHandler}.
     *
     * @private
     * @param {String} operatorName - operator name
     * @param {String|null} dataType - data type
     * @returns {Function} - operator handler
     */
    var getHandler = function(operatorName, dataType) {
        var comparisonOperator = ContextHub.SegmentEngine.OperatorManager.getOperator(operatorName, dataType) || {};

        return comparisonOperator.handler || unknownHandler(operatorName, dataType);
    };

    /**
     * Creates a function using combination of 'less-than' / 'equal' for a given data type.
     *
     * @param {String|null} dataType - data type
     * @returns {Function} - combination of 'less-than' / 'equal' operator handlers
     */
    var generateLessThanOrEqual = function(dataType) {
        var lessThanHandler = getHandler('less-than', dataType);
        var equalHandler = getHandler('equal', dataType);

        return function() {
            return lessThanHandler.apply(this, arguments) || equalHandler.apply(this, arguments);
        };
    };

    /*
     * create operator brother (less-than -> less-than-or-equal) as combination of 'less-than' / 'equal' (in alternative)
     * for every 'less-than.*' operator already registered
     */
    $.each(ContextHub.SegmentEngine.OperatorManager.getAllOperators(), function(operatorName) {
        if (/^less-than(\.|$)/.test(operatorName)) {
            var elements = operatorName.split('.', 2);

            /* original operator name and it's data type */
            var originalOperatorName = elements.shift();
            var dataType = elements.shift();

            /* new operator name */
            var newOperatorName = originalOperatorName.replace('less-than', 'less-than-or-equal');

            if (dataType) {
                newOperatorName += '.' + dataType;
            }

            /* comparison operator registration */
            ContextHub.SegmentEngine.OperatorManager.register(newOperatorName, generateLessThanOrEqual(dataType));
        }
    });

})(ContextHubJQ);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.greater-than.js');

(function() {
    'use strict';

    /**
     * Compares two objects.
     *
     * @param {Object} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is greater than right
     */
    var greaterThanGeneric = function(left, right) {
        return left > right;
    };

    /**
     * Compares two strings. Arguments are converted to String object before comparison.
     *
     * @private
     * @param {String} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is greater than right (lexicographical order)
     */
    var greaterThanString = function(left, right) {
        left = String(left);
        right = String(right);

        return left > right;
    };

    /**
     * Compares two numbers. Arguments are converted to Number object before comparison.
     *
     * @private
     * @param {Number} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left is greater than right
     */
    var greaterThanNumber = function(left, right) {
        left = Number(String(left) || undefined);
        right = Number(String(right) || undefined);

        return left > right;
    };

    /**
     * Compares two dates. Arguments are converted to Date object before comparison.
     *
     * @private
     * @param {Date} left - left side
     * @param {Object} right - right side
     * @returns {Boolean} - true if left date is after right
     */
    var greaterThanDate = function(left, right) {
        left = new Date(left || undefined);
        right = new Date(right || undefined);

        return Number(left) > Number(right);
    };

    /* comparison operators registration */
    ContextHub.SegmentEngine.OperatorManager.register('greater-than', greaterThanGeneric);
    ContextHub.SegmentEngine.OperatorManager.register('greater-than.string', greaterThanString);
    ContextHub.SegmentEngine.OperatorManager.register('greater-than.number', greaterThanNumber);
    ContextHub.SegmentEngine.OperatorManager.register('greater-than.date', greaterThanDate);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.segment-engine.operators - Operator.greater-than-or-equal.js');

(function($) {
    'use strict';

    /**
     * Function returning false (used when comparison operator wasn't found).
     *
     * @private
     * @param {String} operatorName - operator name
     * @param {String|null} dataType - data type
     * @returns {Function} - operator handler
     */
    var unknownHandler = function(operatorName, dataType) {
        ContextHub.console.error('[-] [SegmentEngine] Comparison operator not found:', (operatorName + (dataType ? '.' + dataType : '')));

        return function() { return false; };
    };

    /**
     * Returns operator handler for a given operator name and data type, otherwise {@see unknownHandler}.
     *
     * @private
     * @param {String} operatorName - operator name
     * @param {String|null} dataType - data type
     * @returns {Function} - operator handler
     */
    var getHandler = function(operatorName, dataType) {
        var comparisonOperator = ContextHub.SegmentEngine.OperatorManager.getOperator(operatorName, dataType) || {};

        return comparisonOperator.handler || unknownHandler(operatorName, dataType);
    };

    /**
     * Creates a function using combination of 'greater-than' / 'equal' for a given data type.
     *
     * @param {String|null} dataType - data type
     * @returns {Function} - combination of 'greater-than' / 'equal' operator handlers
     */
    var generateGreaterThanOrEqual = function(dataType) {
        var greaterThanHandler = getHandler('greater-than', dataType);
        var equalHandler = getHandler('equal', dataType);

        return function() {
            return greaterThanHandler.apply(this, arguments) || equalHandler.apply(this, arguments);
        };
    };

    /*
     * create operator brother (greater-than -> greater-than-or-equal) as combination of 'greater-than' / 'equal' (in alternative)
     * for every 'greater-than.*' operator already registered
     */
    $.each(ContextHub.SegmentEngine.OperatorManager.getAllOperators(), function(operatorName) {
        if (/^greater-than(\.|$)/.test(operatorName)) {
            var elements = operatorName.split('.', 2);

            /* original operator name and it's data type */
            var originalOperatorName = elements.shift();
            var dataType = elements.shift();

            /* new operator name */
            var newOperatorName = originalOperatorName.replace('greater-than', 'greater-than-or-equal');

            if (dataType) {
                newOperatorName += '.' + dataType;
            }

            /* comparison operator registration */
            ContextHub.SegmentEngine.OperatorManager.register(newOperatorName, generateGreaterThanOrEqual(dataType));
        }
    });

})(ContextHubJQ);

