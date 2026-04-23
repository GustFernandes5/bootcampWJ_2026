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
/* global Class: true */
/* jshint strict: false */
(function (CUI) {
  CUI.rte.Eventing = (function ($) {
    //'use strict';

    var handlerMap = [];

    var delayed = [];

    var Wrapper = new Class({

      construct: function ($obj, eventName, handler, delay, scope, editContext) {
        this.$obj = $obj;
        this.eventName = eventName;
        this.handler = handler;
        this.delay = delay;
        this.scope = scope;
        this.editContext = editContext;
      },

      execute: function (jqEvent) {
        var evt = new CUI.rte.adapter.JQueryEvent(jqEvent, this.editContext);
        if (this.delay > 0) {
          for (var s = delayed.length - 1; s >= 0; s--) {
            var toCheck = delayed[s];
            if ((toCheck.obj = this.$obj) && (toCheck.evt === this.eventName) &&
              (toCheck.handler === this.handler)) {
              window.clearTimeout(toCheck.tid);
              delayed.splice(s, 1);
            }
          }
          var self = this;
          var task = function () {
            self.handler.call(self.scope, evt);
          };
          var taskDef = {
            'obj': this.$obj,
            'evt': this.eventName,
            'handler': this.handler
          };
          taskDef.tid = window.setTimeout(task, this.delay);
          delayed.push(taskDef);
        } else {
          this.handler.call(this.scope, evt);
        }
      }

    });


    return {

      on: function (editContext, obj, eventName, handler, scope, options) {
        var $obj = $(obj);
        options = options || {};
        var delay = (options.buffer ? options.buffer : 0);
        var idScope = scope || options.scope || obj || handler;
        scope = scope || options.scope || $obj;
        var wrapper = new Wrapper($obj, eventName, handler, delay, scope, editContext);
        var fn = CUI.rte.Utils.scope(wrapper.execute, wrapper);
        handlerMap.push({
          'name': eventName,
          'handler': handler,
          'idScope': idScope,
          'wrapper': wrapper,
          'fn': fn
        });
        $obj.on(eventName, fn);
      },

      un: function(obj, eventName, handler, scope) {
        var idScope = scope || obj || handler;
        scope = idScope;
        var fn = null;
        for (var e = 0; e < handlerMap.length; e++) {
          var def = handlerMap[e];
          if ((def.name === eventName) && (def.handler === handler) &&
            (def.idScope === idScope)) {
            fn = handlerMap[e].fn;
            handlerMap.splice(e, 1);
            break;
          }
        }
        if (fn === null  || fn === undefined) {
          throw new Error(
            'Unregistered handler provided for event \'' + eventName + '\'.');
        }
        $(obj).off(eventName, fn);
      }

    };

  }(window.jQuery));
}(window.CUI));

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
 * This class implaments a {@link CUI.rte.EditorEvent} for the jQuery toolkit.
 * @class CUI.rte.adapter.ExtEvent
 * @extends CUI.rte.EditorEvent
 */
/* global Class: true */
/* jshint strict: false */
(function (CUI) {
  //'use strict';

  CUI.rte.adapter.JQueryEvent = new Class({

    toString: 'JQueryEvent',

    extend: CUI.rte.EditorEvent,

    /**
     * The native jQuery event
     * @type jQuery.Event
     * @private
     */
    nativeEvent: null,

    /**
     * Creates a new editor event from the specified jQuery event.
     * @param {jQuery.Event} jqEvent The underlying, native jQuery event
     * @param {CUI.rte.EditContext} editContext The editor context for the event
     */
    construct: function (jqEvent, editContext) {
      var isMac = CUI.rte.Common.ua.isMac;
      this.nativeEvent = jqEvent;
      // map to common properties
      var cfg = {
        'type': jqEvent.type,
        'key': jqEvent.keyCode || jqEvent.charCode,
        'charCode': jqEvent.charCode || jqEvent.keyCode,
        'metaKeyPressed': jqEvent.metaKey,
        'ctrlKeyPressed': jqEvent.ctrlKey | (isMac && jqEvent.metaKey),
        'shiftKeyPressed': jqEvent.shiftKey,
        'pos': {
          'x': jqEvent.pageX,
          'y': jqEvent.pageY
        },
        'button': jqEvent.button,
        'editContext': editContext
      };
      this._init(cfg);
    },

    // overrides CUI.rte.EditorEvent#isTab
    isTab: function () {
      return (this.charCode === 9);
    },

    // overrides CUI.rte.EditorEvent#isEnter
    isEnter: function () {
      return (this.charCode === 13);
    },

    // overrides CUI.rte.EditorEvent#isSpace
    isSpace: function () {
      return (this.charCode === 32);
    },

    // overrides CUI.rte.EditorEvent#isBackSpace
    isBackSpace: function () {
      return (this.charCode === 8);
    },

    // overrides CUI.rte.EditorEvent#isDelete
    isDelete: function () {
      return (this.charCode === 46);
    },

    // overrides CUI.rte.EditorEvent#isCaretKey
    isCaretKey: function () {
      return (this.charCode >= 37) && (this.charCode <= 40);
    },

    // overrides CUI.rte.EditorEvent#isCaretMovement
    isCaretMovement: function () {
      return this.isCaretKey() ||
        ((this.charCode >= 33) && (this.charCode <= 36));
    },

    // overrides CUI.rte.EditorEvent#preventDefault
    preventDefault: function () {
      this.nativeEvent.preventDefault();
    },

    // overrides CUI.rte.EditorEvent#stopPropagation
    stopPropagation: function () {
      this.nativeEvent.stopPropagation();
    },

    // overrides CUI.rte.EditorEvent#stopEvent
    stopEvent: function () {
      this.nativeEvent.preventDefault();
      this.nativeEvent.stopPropagation();
    },

    // overrides CUI.rte.EditorEvent#getOriginalTarget
    getOriginalTarget: function() {
      return this.nativeEvent.target;
    }

  });

}(window.CUI));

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
(function (CUI) {
  'use strict';
  CUI.rte.Query = (function ($) {
    return {

      selectNode: function (q, dom) {
        var result = $(dom).find(q);
        if (result.length === 0) {
          return null;
        }
        return result[0];
      },

      select: function (q, dom) {
        return $(dom).find(q);
      }

    };

  }(window.jQuery));
}(window.CUI));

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
(function (CUI) {
  'use strict';
  CUI.rte.AdapterUtils = (function ($) {

    return {

      isArray: function (obj) {
        return $.isArray(obj);
      },

      isString: function (obj) {
        return typeof obj === 'string';
      },

      apply: function (obj, config, defaults) {
        return $.extend(obj, config, defaults);
      },

      getPagePosition: function (dom) {
        var pos = $(dom).offset();
        return [pos.left, pos.top];
      },

      getWidth: function (dom) {
        return $(dom).width();
      },

      getHeight: function (dom) {
        return $(dom).height();
      },

      jsonDecode: function (str) {
        return $.parseJSON(str);
      },

      getBlankImageUrl: function () {
        return CUI.rte.Theme.BLANK_IMAGE;
      }

    };

  }(window.jQuery));
}(window.CUI));

