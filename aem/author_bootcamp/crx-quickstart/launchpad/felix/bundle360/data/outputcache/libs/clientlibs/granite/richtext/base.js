/*************************************************************************
 *
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2012 Adobe Systems Incorporated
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
 **************************************************************************/

window.CUI = window.CUI || {};
(function (CUI) {
  'use strict';
  CUI.rte = CUI.rte || {};
  CUI.rte.templates = CUI.rte.templates || {};
  CUI.rte.commands = {};
  CUI.rte.plugins = {};
  CUI.rte.adapter = {};
  CUI.rte.genhtml = {};
  CUI.rte.ui = {};
  CUI.rte.ui.ext = {};
  CUI.rte.ui.cui = {};
  CUI.rte.ui.stub = {};
}(window.CUI));

/**
 Crockford's new_constructor pattern, modified to allow walking the prototype chain, automatic constructor/destructor chaining, easy toString methods, and syntactic sugar for calling superclass methods

 @see Base

 @function

 @param {Object} descriptor                        Descriptor object
 @param {String|Function} descriptor.toString   A string or method to use for the toString of this class and instances of this class
 @param {Object} descriptor.extend                 The class to extend
 @param {Function} descriptor.construct            The constructor (setup) method for the new class
 @param {Function} descriptor.destruct             The destructor (teardown) method for the new class
 @param {Mixed} descriptor.*                       Other methods and properties for the new class

 @returns {Base} The created class.
 */
var Class;
var Exception;

(function () {
  /**
   @name Base

   @classdesc The abstract class which contains methods that all classes will inherit.
   Base cannot be extended or instantiated and does not exist in the global namespace.
   If you create a class using <code class="prettyprint">new Class()</code> or <code class="prettyprint">MyClass.extend()</code>, it will come with Base' methods.

   @desc Base is an abstract class and cannot be instantiated directly. Constructors are chained automatically, so you never need to call the constructor of an inherited class directly
   @constructs

   @param {Object} options  Instance options. Guaranteed to be defined as at least an empty Object
   */

  /**
   Binds a method of this instance to the execution scope of this instance.

   @name bind
   @memberOf Base.prototype
   @function

   @param {Function} func The this.method you want to bind
   */
  var bindFunc = function (func) {
    // Bind the function to always execute in scope
    var boundFunc = func.bind(this);

    // Store the method name
    boundFunc._methodName = func._methodName;

    // Store the bound function back to the class
    this[boundFunc._methodName] = boundFunc;

    // Return the bound function
    return boundFunc;
  };

  /**
   Extends this class using the passed descriptor.
   Called on the Class itself (not an instance), this is an alternative to using <code class="prettyprint">new Class()</code>.
   Any class created using Class will have this static method on the class itself.

   @name extend
   @memberOf Base
   @function
   @static

   @param {Object} descriptor                        Descriptor object
   @param {String|Function} descriptor.toString   A string or method to use for the toString of this class and instances of this class
   @param {Object} descriptor.extend                 The class to extend
   @param {Function} descriptor.construct            The constructor (setup) method for the new class
   @param {Function} descriptor.destruct             The destructor (teardown) method for the new class
   @param {Anything} descriptor.*                    Other methods and properties for the new class
   */
  var extendClass = function (descriptor) {
    descriptor.extend = this;
    return new Class(descriptor);
  };

  Class = function (descriptor) {
    descriptor = descriptor || {};

    if (descriptor.hasOwnProperty('extend') && !descriptor.extend) {
      throw new Class.NonTruthyExtendError(typeof descriptor.toString === 'function' ? descriptor.toString() : descriptor.toString);
    }

    // Extend Object by default
    var extend = descriptor.extend || Object;

    // Construct and destruct are not required
    var construct = descriptor.construct;
    var destruct = descriptor.destruct;

    // Remove special methods and keywords from descriptor
    delete descriptor.bind;
    delete descriptor.extend;
    delete descriptor.destruct;
    delete descriptor.construct;

    descriptor._construct = construct;
    descriptor._destruct = destruct;

    // Add toString method, if necessary
    if (descriptor.hasOwnProperty('toString') && typeof descriptor.toString !== 'function') {
      // Return the string provided
      var classString = descriptor.toString;
      descriptor.toString = function () {
        return classString.toString();
      };
    }
    else if (!descriptor.hasOwnProperty('toString') && extend.prototype.hasOwnProperty('toString')) {
      // Use parent's toString
      descriptor.toString = extend.prototype.toString;
    }

    // The remaining properties in descriptor are our methods
    var methodsAndProps = descriptor;

    // Create an object with the prototype of the class we're extending
    var prototype = Object.create(extend && extend.prototype);

    // Store super class as a property of the new class' prototype
    prototype.superClass = extend.prototype;

    // Copy new methods into prototype
    if (methodsAndProps) {
      for (var key in methodsAndProps) {
        if (methodsAndProps.hasOwnProperty(key)) {
          prototype[key] = methodsAndProps[key];

          // Store the method name so calls to inherited() work
          if (typeof methodsAndProps[key] === 'function') {
            prototype[key]._methodName = key;
            prototype[key]._parentProto = prototype;
          }
        }
      }
    }

    /**
     Call the superclass method with the same name as the currently executing method

     @name inherited
     @memberOf Base.prototype
     @function

     @param {Arguments} args  Unadulterated arguments array from calling function
     */
    prototype.inherited = function (args) {
      // Get the function that call us from the passed arguments objected
      var caller = args.callee;

      // Get the name of the method that called us from a property of the method
      var methodName = caller._methodName;

      if (!methodName) {
        throw new Class.MissingCalleeError(this.toString());
      }

      // Start iterating at the prototype that this function is defined in
      var curProto = caller._parentProto;
      var inheritedFunc = null;

      // Iterate up the prototype chain until we find the inherited function
      while (curProto.superClass) {
        curProto = curProto.superClass;
        inheritedFunc = curProto[methodName];
        if (typeof inheritedFunc === 'function')
          break;
      }

      if (typeof inheritedFunc === 'function') {
        // Store our inherited function
        var oldInherited = this.inherited;

        // Overwrite our inherited function with that of the prototype so the called function can call its parent
        this.inherited = curProto.inherited;

        // Call the inherited function our scope, apply the passed args array
        var retVal = inheritedFunc.apply(this, args);

        // Revert our inherited function to the old function
        this.inherited = oldInherited;

        // Return the value called by the inherited function
        return retVal;
      }
      else {
        throw new Class.InheritedMethodNotFoundError(this.toString(), methodName);
      }
    };

    // Add bind to the prototype of the class
    prototype.bind = bindFunc;

    /**
     Destroys this instance and frees associated memory. Destructors are chained automatically, so the <code class="prettyprint">destruct()</code> method of all inherited classes will be called for you

     @name destruct
     @memberOf Base.prototype
     @function
     */
    prototype.destruct = function () {
      // Call our destruct method first
      if (typeof destruct === 'function') {
        destruct.apply(this);
      }

      // Build a list of all destructors
      var destructors = [];
      var superClass = this.superClass;
      while (superClass) {
        if (typeof superClass._destruct === 'function') {
          destructors.push(superClass._destruct);
        }

        if (superClass === superClass.superClass) {
          throw new Class.InfiniteInheritanceLoopError(superClass.toString());
        }

        superClass = superClass.superClass;
      }

      // Execute desdestructors in child-first order
      for (var i = 0; i < destructors.length; i++) {
        destructors[i].apply(this);
      }
    };

    // Create a chained construct function which calls the superclass' construct function
    prototype.construct = function (option) {
      // Add a blank object as the first arg to the constructor, if none provided
      var args = Array.prototype.slice.call(arguments);
      if (args[0] === undefined) {
        args[0] = {};
      }

      // Build a list of all constructors
      var constructors = [];
      var superClass = this.superClass;
      while (superClass) {
        if (typeof superClass._construct === 'function') {
          constructors.push(superClass._construct);
        }

        if (superClass === superClass.superClass) {
          throw new Class.InfiniteInheritanceLoopError(superClass.toString());
        }

        superClass = superClass.superClass;
      }

      // Execute constructors in parent-first order
      for (var i = constructors.length - 1; i >= 0; i--) {
        constructors[i].apply(this, args);
      }

      // call constructor
      if (typeof construct === 'function') {
        construct.apply(this, args);
      }
    };

    // Create a function that generates instances of our class and calls our construct functions
    /** @ignore */
    var instanceGenerator = function () {
      // Create a new object with the prototype we built
      var instance = Object.create(prototype);

      // Call all inherited construct functions
      prototype.construct.apply(instance, arguments);

      return instance;
    };

    instanceGenerator.toString = prototype.toString;

    // Set the prototype of our instance generator to the prototype of our new class so things like MyClass.prototype.method.apply(this) work
    instanceGenerator.prototype = prototype;

    // Add extend to the instance generator for the class
    instanceGenerator.extend = extendClass;

    // The constructor, as far as JS is concerned, is actually our instance generator
    prototype.constructor = instanceGenerator;

    return instanceGenerator;
  };

  if (!Object.create) {
    /**
     Polyfill for Object.create. Creates a new object with the specified prototype.

     @author <a href="https://developer.mozilla.org/en/JavaScript/Reference/Global_Objects/Object/create/">Mozilla MDN</a>

     @param {Object} prototype  The prototype to create a new object with
     */
    Object.create = function (prototype) {
      if (arguments.length > 1) {
        throw new Error('Object.create implementation only accepts the first parameter.');
      }
      function Func() {
      }

      Func.prototype = prototype;
      return new Func();
    };
  }

  if (!Function.prototype.bind) {
    /**
     Polyfill for Function.bind. Binds a function to always execute in a specific scope.

     @author <a href="https://developer.mozilla.org/en/JavaScript/Reference/Global_Objects/Function/bind">Mozilla MDN</a>

     @param {Object} scope  The scope to bind the function to
     */
    Function.prototype.bind = function (scope) {
      if (typeof this !== "function") {
        // closest thing possible to the ECMAScript 5 internal IsCallable function
        throw new TypeError("Function.prototype.bind - what is trying to be bound is not callable");
      }

      var aArgs = Array.prototype.slice.call(arguments, 1);
      var fToBind = this;
      /** @ignore */
      var NoOp = function () {
      };
      /** @ignore */
      var fBound = function () {
        return fToBind.apply(this instanceof NoOp ? this : scope, aArgs.concat(Array.prototype.slice.call(arguments)));
      };

      NoOp.prototype = this.prototype;
      fBound.prototype = new NoOp();

      return fBound;
    };
  }

  Exception = new Class({
    extend: Error,
    construct: function () {
      this.name = 'Error';
      this.message = 'General exception';
    },

    toString: function () {
      return this.name + ': ' + this.message;
    }
  });

  var ClassException = Exception.extend({
    name: 'Class Exception'
  });

  // Exceptions
  Class.NonTruthyExtendError = ClassException.extend({
    construct: function (className) {
      this.message = className + ' attempted to extend a non-truthy object';
    }
  });

  Class.InheritedMethodNotFoundError = ClassException.extend({
    construct: function (className, methodName) {
      this.message = className + " can't call method '" + methodName + "', no method defined in parent classes";
    }
  });

  Class.MissingCalleeError = ClassException.extend({
    construct: function (className) {
      this.message = className + " can't call inherited method: calling method did not have _methodName";
    }
  });

  Class.InfiniteInheritanceLoopError = ClassException.extend({
    construct: function (className) {
      this.message = className + " seems to inherit from itself, cannot construct an object";
    }
  });
}());

/*************************************************************************
 *
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2012 Adobe Systems Incorporated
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
 **************************************************************************/

/**
 * This class represents basic editor-related events, such as keystrokes or mouseclicks.
 * @class CUI.rte.EditorEvent
 */
/* global Class: true */
/* jshint strict: false */
(function (CUI) {
  //'use strict';

  CUI.rte.EditorEvent = new Class({

    toString: 'EditorEvent',

    /**
     * The event's type
     * @type String
     * @private
     */
    type: null,

    /**
     * The key (for key-related events)
     * @type String
     * @private
     */
    key: null,

    /**
     * The character code of the key (for key-related events)
     * @type Number
     * @private
     */
    charCode: 0,

    /**
     * Flag that determines if the "Meta" key was held when the event occured
     * @type Boolean
     * @private
     */
    metaKeyPressed: false,

    /**
     * Flag that determines if the "Control" key was held when the event occured
     * @type Boolean
     * @private
     */
    ctrlKeyPressed: false,

    /**
     * The mouse button (for events related to mouse clicks)
     * @type Number
     * @private
     */
    button: Math.NaN,

    /**
     * Property that is used to signal if the event was cancelled by a listener; if a
     * listener sets this to true, event bubbling will be stopped and the system's default
     * behaviour will be  prevented.
     * @property {Boolean} cancelKey
     */
    cancelKey: false,

    /**
     * The edit context for the event
     * @property {CUI.rte.EditContext} editContext
     */
    editContext: null,


    /**
     * Constructor substitution.
     * @private
     */
    _init: function (cfg) {
      CUI.rte.Utils.apply(this, cfg);
    },

    /**
     * Gets the event type.
     * @return {String} The type
     */
    getType: function () {
      return this.type;
    },

    /**
     * <p>Checks if the specified event represents a caret key (left, right, up, down).</p>
     * <p>Returns false for non key-related events.</p>
     * @return {Boolean} True if the specified event represents a caret key
     */
    isCaretKey: function () {
      throw new Error(
        'EditorEvent#isCaretKey must be overridden by the extending class.');
    },

    /**
     * <p>Checks if the specified event describes a caret movement (for example through
     * one of the caret movement keys or pageup/pagedown).</p>
     * <p>Returns false for non key-related events.</p>
     * @return {Boolean} True if the specified event describes a caret movement
     */
    isCaretMovement: function () {
      throw new Error(
        'EditorEvent#isCaretMovement must be overridden by the extending class.');
    },

    /**
     * <p>Gets the key that is connected to the event.</p>
     * <p>Only valid for key-related events; check {@link #getType()} first.</p>
     * @return {String} The key
     */
    getKey: function () {
      return this.key;
    },

    /**
     * <p>Gets the char code that is connected to the event.</p>
     * <p>Only valid for key-related events; check {@link #getType()} first.</p>
     * @return {Number} The char code
     */
    getCharCode: function () {
      return this.charCode;
    },

    /**
     * <p>Checks if the event is related to the Tab key.</p>
     * <p>For non key-related events, this will return false.</p>
     * @return {Boolean} true if the event is related to the Tab key
     */
    isTab: function () {
      throw new Error(
        'EditorEvent#isTab must be overridden by the extending class.');
    },

    /**
     * <p>Checks if the event is related to the Enter key.</p>
     * <p>For non key-related events, this will return false.</p>
     * @return {Boolean} true if the event is related to the Enter key
     */
    isEnter: function () {
      throw new Error(
        'EditorEvent#isEnter must be overridden by the extending class.');
    },

    /**
     * <p>Checks if the event is related to the Space key.</p>
     * <p>For non key-related events, this will return false.</p>
     * @return {Boolean} true if the event is related to the Space key
     */
    isSpace: function () {
      throw new Error(
        'EditorEvent#isSpace must be overridden by the extending class.');
    },

    /**
     * <p>Checks if the event is related to the Backspace key.</p>
     * <p>For non key-related events, this will return false.</p>
     * @return {Boolean} true if the event is related to the Backspace key
     */
    isBackSpace: function () {
      throw new Error(
        'EditorEvent#isBackSpace must be overridden by the extending class.');
    },

    /**
     * <p>Checks if the event is related to the Delete key.</p>
     * <p>For non key-related events, this will return false.</p>
     * @return {Boolean} true if the event is related to the Delete key
     */
    isDelete: function () {
      throw new Error(
        'EditorEvent#isDelete must be overridden by the extending class.');
    },

    /**
     * Determines if one of the Shift keys was held when the event originated.
     * @return {Boolean} True if one of the Shift keys was held
     */
    isShift: function () {
      return this.shiftKeyPressed;
    },

    /**
     * Determines if the Meta key was held when the event originated.
     * @return {Boolean} True if the Meta key was held
     */
    isMeta: function () {
      return this.metaKeyPressed;
    },

    /**
     * Determines if the Control key was held when the event originated.
     * @return {Boolean} True if the Control key was held
     */
    isCtrl: function () {
      return this.ctrlKeyPressed;
    },

    /**
     * <p>Determines the position of the mouse for the event.</p>
     * <p>Only valid for mouse-related events; check {@link #getType()} first.</p>
     * @return {Boolean} True if the Meta key was held
     */
    getPos: function () {
      return this.pos;
    },

    /**
     * <p>Determines the mouse's button state for the event.</p>
     * <p>Only valid for mouse-related events; check {@link #getType()} first.</p>
     * @return {Number} The mouse button held (0 for first/left mouse button)
     */
    getButton: function () {
      return this.button;
    },

    /**
     * Prevents the browser's default behaviour for this event.
     */
    preventDefault: function () {
      throw new Error(
        'EditorEvent#preventDefault must be overridden by the extending class.');
    },

    /**
     * Stops the propagation of the event to parent DOM elements.
     */
    stopPropagation: function () {
      throw new Error(
        'EditorEvent#stopPropagation must be overridden by the extending class.');
    },

    /**
     * Stops the event - shortcut for both preventing the browser's default behaviour and
     * bubbling up to parent elements.
     */
    stopEvent: function () {
      throw new Error(
        'EditorEvent#stopEvent must be overridden by the extending class.');
    },

    /**
     * Returns the original target (before bubbling up) of the event.
     * @return {Node} The original target
     */
    getOriginalTarget: function() {
      throw new Error(
              'EditorEvent#getOriginalTarget must be overridden by the extending class.');
    }

  });

}(window.CUI));

