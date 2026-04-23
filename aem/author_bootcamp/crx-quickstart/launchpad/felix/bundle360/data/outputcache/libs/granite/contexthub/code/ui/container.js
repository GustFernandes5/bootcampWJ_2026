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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.I18n.js');

(function($) {
    'use strict';

    window.ContextHub.I18n = window.ContextHub.I18n || {};

    ContextHub.I18n.get = function() {
        /* start with empty list or arguments */
        var args = [];

        /* create a list of arguments out of 'arguments' javascript object */
        if (arguments && arguments.length) {
            for (var x = 0; x < arguments.length; x++) {
                var value = arguments[x];
                var type = $.type(value);

                /* stop adding arguments if once they are not a string or number */
                if (type !== 'string' && type !== 'number') {
                    break;
                }

                args.push(value);
            }
        }

        /* text to translate */
        var rawText = args.shift();

        /* if last argument is a comment - drop it */
        if (args.length > 0) {
            var last = (args[args.length - 1] || '').trim();

            if (last.match(new RegExp('^{{')) && last.match(new RegExp('}}$'))) {
                args.pop();
            }
        }

        /* patching function */
        var patchText = function(text, snippets) {
            var result = text;

            if (snippets) {
                if ($.isArray(snippets)) {
                    for (var y = 0; y < snippets.length; y++) {
                        result = text.replace(('{' + y + '}'), snippets[y]);
                    }
                } else {
                    result = text.replace('{0}', snippets);
                }
            }

            return result;
        };

        /* return patched text */
        return patchText(rawText, args);
    };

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.Constants.EVENT_UI_MODE_REGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_RENDERER_REGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_RENDERER_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_ADDED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_REMOVED}
 * {@see ContextHub.Constants.EVENT_UI_MODE_SELECTED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_REGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_RENDERER_REGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_RENDERER_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_ADDED}
 * {@see ContextHub.Constants.EVENT_UI_MODULE_REMOVED}
 * {@see ContextHub.Constants.EVENT_UI_CONTAINER_ADDED}
 * {@see ContextHub.Constants.EVENT_UI_CONTAINER_OPENED}
 * {@see ContextHub.Constants.EVENT_UI_CONTAINER_CLOSED}
 * {@see ContextHub.Constants.EVENT_UI_PROPERTY_MODIFIED}
 * {@see ContextHub.Constants.EVENT_UI_RENDERED}
 * {@see ContextHub.Constants.EVENT_UI_INITIALIZED}
 * {@see ContextHub.Constants.ACTIVE_UI_MODE}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.constants.js');

(function($) {
    'use strict';

    window.ContextHub = window.ContextHub || {};

    var constants = {
        /**
         * Fired when a mode is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_REGISTERED: 'ui-mode-registered',

        /**
         * Fired when a mode is unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_UNREGISTERED: 'ui-mode-unregistered',

        /**
         * Fired when a mode renderer is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_RENDERER_REGISTERED: 'ui-mode-renderer-registered',

        /**
         * Fired when a mode renderer is unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_RENDERER_UNREGISTERED: 'ui-mode-renderer-unregistered',

        /**
         * Fired when a new mode is added.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_ADDED: 'ui-mode-added',

        /**
         * Fired when a mode is removed.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_REMOVED: 'ui-mode-removed',

        /**
         * Fired when a mode is selected by the user.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODE_SELECTED: 'ui-mode-selected',

        /**
         * Fired when a new module is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_REGISTERED: 'ui-module-registered',

        /**
         * Fired when a module is unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_UNREGISTERED: 'ui-module-unregistered',

        /**
         * Fired when a module renderer is registered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_RENDERER_REGISTERED: 'ui-module-renderer-registered',

        /**
         * Fired when a module renderer is unregistered.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_RENDERER_UNREGISTERED: 'ui-module-renderer-unregistered',

        /**
         * Fired when a new module is added.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_ADDED: 'ui-module-added',

        /**
         * Fired when a module is removed.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_MODULE_REMOVED: 'ui-module-removed',

        /**
         * Fired when the UI container is added to the page.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_CONTAINER_ADDED: 'ui-container-added',

        /**
         * Fired when the ContextHub UI is opened.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_CONTAINER_OPENED: 'ui-container-opened',

        /**
         * Fired when the ContextHub UI is collapsed.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_CONTAINER_CLOSED: 'ui-container-closed',

        /**
         * Fired when a property is modified.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_PROPERTY_MODIFIED: 'ui-property-modified',

        /**
         * Fired every time the ContextHub UI is rendered (e.g. after a property change).
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_RENDERED: 'ui-rendered',

        /**
         * Fired when UI container gets initialized.
         *
         * @constant
         * @type {String}
         */
        EVENT_UI_INITIALIZED: 'ui-initialized',

        /**
         * Indicates active UI mode.
         *
         * @constant
         * @type {String}
         */
        ACTIVE_UI_MODE: '/_/active-ui-mode'
    };

    /* extending the definition of constants */
    ContextHub.Constants = $.extend(true, ContextHub.Constants, constants);

    /* expose jquery for coralui */
    window.$ = ContextHubJQ;
    window.jQuery = ContextHubJQ;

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
 * {@see ContextHub.Constants.EVENT_UI_RENDERER_REGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_RENDERER_UNREGISTERED}
 * {@see ContextHub.Constants.EVENT_UI_CONFIG_LOADED}
 * {@see ContextHub.Constants.EVENT_UI_PROPERTY}
 * {@see ContextHub.Constants.EVENT_UI_INITIALIZATION}
 */

ContextHub.console.log('[loading] contexthub.constants - task.aliases-for-deprecated-ui-constants.js');

(function($) {
    'use strict';

    window.ContextHub = window.ContextHub || {};

    /* creating aliases for backwards compatibility */
    var constants = {
        /**
         * Fired when a module renderer is registered.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_UI_RENDERER_REGISTERED: ContextHub.Constants.EVENT_UI_MODULE_RENDERER_REGISTERED,

        /**
         * Fired when a module renderer is unregistered.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_UI_RENDERER_UNREGISTERED: ContextHub.Constants.EVENT_UI_MODULE_RENDERER_UNREGISTERED,

        /**
         * Unused event name. Was indicating that config was loaded.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_UI_CONFIG_LOADED: '',

        /**
         * Fired when a property is modified.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_UI_PROPERTY: ContextHub.Constants.EVENT_UI_PROPERTY_MODIFIED,

        /**
         * Fired when UI container gets initialized.
         *
         * @constant
         * @deprecated
         * @type {String}
         */
        EVENT_UI_INITIALIZATION: ContextHub.Constants.EVENT_UI_INITIALIZED
    };

    /* extending the definition of constants */
    ContextHub.Constants = $.extend(true, ContextHub.Constants, constants);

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.UI}
 * {@see ContextHub.UI.handlebars}
 * {@see ContextHub.UI.initialized}
 * {@see ContextHub.UI.setConfig}
 * {@see ContextHub.UI.getConfig}
 * {@see ContextHub.UI.Container}
 * {@see ContextHub.UI.Container.toggle}
 * {@see ContextHub.UI.Container.isExpanded}
 * {@see ContextHub.UI.Container.fullscreen}
 * {@see ContextHub.UI.Container.visible}
 * {@see ContextHub.UI.Container.getActiveMode}
 * {@see ContextHub.UI.Container.selectMode}
 * {@see ContextHub.UI.Container.render}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.Core.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /**
     * ContextHub's UI core.
     */
    ContextHub.UI = {};

    /**
     * Definition of UI config.
     *
     * @typedef {Object} ContextHubUIConfig
     * @property {Object} modes - list of modes
     * @property {Object} handlebarHelpers - handlebar helpers
     * @property {String} [error] - potential error message
     */

    /**
     * Default UI config.
     *
     * @type {ContextHubUIConfig}
     */
    var defaultConfig = {
        modes: [],
        handlebarHelpers: {
            i18n: ContextHub.I18n.get
        }
    };

    /* helpers */
    var ns = ContextHub.UI;
    var uiConfig = $.extend(true, {}, defaultConfig);

    /**
     * Handlebars initialization.
     */
    ns.handlebars = Handlebars.create();

    /**
     * Indicates if ui was initialized.
     *
     * @type {Boolean}
     */
    ns.initialized = false;

    /**
     * Sets the initial config for ContextHub UI.
     *
     * @param {ContextHubUIConfig} config - config
     */
    ns.setConfig = function(config) {
        var modeId = ContextHub.persistence.getItem(ContextHub.Constants.ACTIVE_UI_MODE);

        /* store the config */
        uiConfig = $.extend(true, {}, defaultConfig, config);

        /* initialize handlebars helpers */
        $.each(uiConfig.handlebarHelpers, function(name, handler) {
            Handlebars.registerHelper(name, handler);
        });

        /* register modes */
        $.each(uiConfig.modes, function(idx, mode) {
            ns.Mode(mode);
        });

        /* render */
        ns.initialized = true;
        ns.Container.selectMode({ modeId: modeId });
    };

    /**
     * Returns UI config.
     *
     * @return {ContextHubUIConfig} - ui config
     */
    ns.getConfig = function() {
        return $.extend(true, {}, uiConfig);
    };

    /**
     * Definition of Container.
     *
     * @typedef {Object} ContextHubContainer
     * @property {jQuery} element - container element
     */

    /**
     * UI container.
     *
     * @type {ContextHubContainer}
     */
    ns.Container = {
        indicators: {
            collapsed: 'contexthub-collapsed',
            fullscreen: 'full-screen',
            visible: 'is-visible',
            activeMode: 'active-mode'
        },
        element: $()
    };

    /**
     * Definition of possible options for {@see #toggle}.
     *
     * @typedef {Object} uiToggleOptions
     * @property {Boolean} [state] - expands if set to true, collapses otherwise
     * @property {Boolean} [animate] - animates transition if set to true
     */

    /**
     * Toggles (or sets) state of UI's appearance (expanded <-> collapsed).
     *
     * @param {uiToggleOptions} [options] - options
     */
    ns.Container.toggle = function(options) {
        var config = options || {};
        var state = (typeof config.state === 'boolean') ? !config.state : undefined;
        var animate = config.animate === true;
        var className = ns.Container.indicators.collapsed;
        var eventName;

        /* toggle / set requested state and check current state */
        state = $(ns.Container.element).toggleClass(className, state).hasClass(className);
        eventName = state ? ContextHub.Constants.EVENT_UI_CONTAINER_CLOSED : ContextHub.Constants.EVENT_UI_CONTAINER_OPENED;

        /* is the container visible */
        var isVisible = ns.Properties.get('VISIBLE');

        if (isVisible) {
            /* remember the state */
            ContextHub.persistence.setItem(ContextHub.Constants.IS_CONTAINER_EXPANDED, !state);
        }

        /* adjust #ContentScrollView margin depending on contexthub ui visibility */
        var excIframe = window.parent.document.querySelector('.exc-core-sandbox iframe');
        var contentDoc = excIframe ? excIframe.contentWindow.document : window.parent.document;
        var contentScrollView = contentDoc.querySelector('#ContentScrollView');

        if (contentScrollView) {
            var unifiedShellHeight = ns.Properties.get('UNIFIED_SHELL_HEIGHT') || 48;
            var iframeTopMargin = ns.Properties.get('IFRAME_TOP_MARGIN') || 0;
            var contextHubHeight = ns.Properties.get('CONTAINER_EXPANDED_HEIGHT') || 0;
            var shiftBy = excIframe ? unifiedShellHeight : iframeTopMargin;

            if (isVisible && ns.Container.isExpanded()) {
                shiftBy += contextHubHeight;
            }

            contentScrollView.style.top = shiftBy + 'px';
        }

        ContextHub.eventing.trigger(eventName, {}, { defer: 0, _: { state: !state } });

        /* resize iframe */
        ns.Container.visible({ animate: animate });
    };

    /**
     * Returns true if container is expanded.
     *
     * @return {Boolean} - true if container is expanded
     */
    ns.Container.isExpanded = function() {
        return !ns.Container.element.hasClass(ns.Container.indicators.collapsed);
    };

    /**
     * Makes ContextHub's iframe regular/fullscreen or checks the current state.
     *
     * @param {Boolean} [request] - if provided, will make iframe regular/fullscreen, otherwise will return current state
     */
    ns.Container.fullscreen = function(request) {
        var changeState = typeof request === 'boolean';
        var iframe = ContextHub.UIFrame;
        var state = false;

        /* set/check the current state */
        if (iframe) {
            var className = ns.Container.indicators.fullscreen;

            /* current state */
            state = changeState ? request : iframe.hasClass(className);

            /* turning off full-screen? hide all modal windows */
            if (state === false) {
                $('.coral-Modal').each(function(idx, el) {
                    var modal = $(el).data('modal');

                    if (modal) {
                        modal.hide();
                    } else {
                        el.hidden = true;

                        $(el).fadeOut(300, 'linear', function() {
                            $(this).remove();
                            $('.coral-Modal-backdrop').remove();
                        });
                    }
                });
            }

            /* change the state */
            ns.Properties.set('FULL_SCREEN', state);
            iframe.toggleClass(className, state);
            $('body').toggleClass(className, state);

            /* resize iframe */
            ns.Container.visible();
        }

        return state;
    };

    /**
     * Definition of possible options for {@see #visible}.
     *
     * @typedef {Object} uiVisibleOptions
     * @property {Boolean} [state] - if true, will make iframe visible/invisible, otherwise will return current state
     * @property {Boolean} [animate] - animates transition if set to true
     */

    /**
     * Shows/hides ContextHub's iframe or checks the current state.
     *
     * @param {uiVisibleOptions} [options] - options
     */
    // eslint-disable-next-line complexity
    ns.Container.visible = function(options) {
        var config = options || {};
        var iframe = ContextHub.UIFrame;
        var state = false;

        /* set/check the current state */
        if (iframe) {
            var changeState = typeof config.state === 'boolean';
            var container = ns.Container.element;
            var page = ns.Properties.get('PAGE_CONTAINER') || $('');
            var pageTop = (page.css('position') === 'absolute') ? 'top' : 'padding-top';
            var className = ns.Container.indicators.visible;

            /* current state */
            state = changeState ? config.state : ns.Properties.get('VISIBLE');

            /* store current state and check sizes */
            ns.Properties.set('VISIBLE', !!state);

            /* check sizes after changing state */
            var iframeTopMargin = ns.Properties.get('IFRAME_TOP_MARGIN');
            var iframeHeight = ns.Properties.get('IFRAME_HEIGHT');
            var openerHeight = ns.Properties.get('CONTAINER_OPENER_HEIGHT');
            var expectedPosition = iframeTopMargin + iframeHeight - openerHeight;

            /* show / hide opener */
            container.toggleClass('contexthub-without-opener', ns.Properties.get('HIDE_CONTAINER_DRAWER'));

            if ((config.animate !== true) || (state === false)) {
                /* set iframe's size and position */
                iframe
                    .toggleClass(className, state)
                    .css({
                        height: iframeHeight,
                        zIndex: ns.Properties.get('CONTAINER_UI_Z_INDEX'),
                        top: iframeTopMargin,
                        display: state ? 'block' : 'none'
                    });

                /* vertical-align iframe content to the bottom */
                if (iframeHeight) {
                    container.css('margin-top', Math.min(0, iframeHeight - container.outerHeight()) + 'px');
                }

                /* move page content (except when in full screen mode) or about to be closed */
                if (!ns.Properties.get('FULL_SCREEN') || state === false) {
                    var excIframe = window.parent.document.querySelector('.exc-core-sandbox iframe');

                    if (!excIframe) {
                        page
                            .css('transition', '')
                            .css(pageTop, expectedPosition);
                    }
                }
            } else {
                /* set iframe's position and initial size (before transition) */
                iframe
                    .toggleClass(className, state)
                    .css({
                        height: Math.max(0, parseFloat(page.css(pageTop)) - iframeTopMargin),
                        zIndex: ns.Properties.get('CONTAINER_UI_Z_INDEX'),
                        top: iframeTopMargin,
                        display: state ? 'block' : 'none'
                    });

                /* transition watcher */
                var timestamp;
                var previousValue;

                /* transition end handler */
                var onTransitionComplete = function() {
                    /* set final position */
                    iframe
                        .css({
                            height: iframeHeight,
                            top: iframeTopMargin,
                            display: state ? 'block' : 'none'
                        });
                };

                /* element observer */
                var observer = function() {
                    var now = new Date().getTime();
                    var value = parseFloat(page.css(pageTop));

                    /* watched element changed its position */
                    if (previousValue !== value) {
                        var newHeight = Math.max(0, Math.floor(Math.abs(value)) - iframeTopMargin);

                        if (newHeight) {
                            container.css('margin-top', Math.ceil(Math.min(0, newHeight - container.outerHeight() + openerHeight)) + 'px');
                        }

                        iframe.css('height', Math.ceil(newHeight));
                        previousValue = value;
                        timestamp = now;
                    }

                    /* kill observer after 100ms of idle state */
                    if ((now - (timestamp || now)) < 100) {
                        requestAnimationFrame(observer);
                    } else {
                        onTransitionComplete();
                    }
                };

                /* start transition */
                observer();

                page
                    .css('transition', pageTop + ' 0.2s linear')
                    .css(pageTop, expectedPosition);
            }
        }

        return state;
    };

    /**
     * Returns active mode.
     *
     * @return {ContextHub.UI.Mode|null} - active mode or null
     */
    ns.Container.getActiveMode = function() {
        var modeId = ContextHub.persistence.getItem(ContextHub.Constants.ACTIVE_UI_MODE);
        var annotation = ns.Container.element.data(ns.Container.indicators.activeMode);
        var mode = ns.ModeManager.getMode(modeId);

        /* if container annotation does not match currently loaded module - return null as it's invalid state */
        if (annotation && (modeId !== annotation)) {
            mode = null;
        }

        return mode;
    };

    /**
     * Definition of possible options for {@see #selectMode}.
     *
     * @typedef {Object} selectModeOptions
     * @property {String} modeId - mode id
     * @property {Boolean} [repaint] - indicates if container should be repaint
     * @property {Boolean} [animate] - animates transition if set to true
     */

    /**
     * Selects requested mode.
     *
     * @param {selectModeOptions} options - options
     */
    ns.Container.selectMode = function(options) {
        var config = options || {};
        var modeId = config.modeId;
        var repaint = config.repaint === true;
        var animate = config.animate === true;
        var activeMode = ns.Container.getActiveMode();
        var annotation = ns.Container.element.data(ns.Container.indicators.activeMode);
        var mode = ns.ModeManager.getMode(modeId);

        /* if requested mode doesn't exist, load first one from the list if container annotation is empty (nothing is loaded yet) */
        if (!mode && !annotation) {
            mode = ns.ModeManager.getAllModes().shift();
        }

        /* if mode doesn't exist or it's already loaded */
        if (!mode || (activeMode && (activeMode.getId() === mode.getId()))) {
            return;
        }

        /* switch to a given mode */
        var id = mode.getId();

        /* remember the choice and trigger event */
        ContextHub.persistence.setItem(ContextHub.Constants.ACTIVE_UI_MODE, id);
        ns.Container.element.data(ns.Container.indicators.activeMode, id);
        ContextHub.eventing.trigger(ContextHub.Constants.EVENT_UI_MODE_SELECTED, {}, { defer: 0, _: { mode: mode } });

        /* render the content */
        ContextHub.UI.Container.render({ repaint: repaint, animate: animate });
    };

    /**
     * Definition of possible options for storeUpdated property.
     *
     * @typedef {Object} storeUpdatedOptions
     * @property {String} storeName - store name
     * @property {Object} updatedKeys - list of the keys that were updated
     */

    /**
     * Definition of possible options for {@see #render}.
     *
     * @typedef {Object} uiRenderOptions
     * @property {ContextHub.UI.Mode|ContextHub.UI.ModuleRenderer} [update] - what to update
     * @property {storeUpdatedOptions} [storeUpdated] - info about the store which got updated
     * @property {Boolean} [repaint] - indicates if container should be repaint (update parameter will be ignored)
     * @property {Boolean} [animate] - animates transition if set to true
     */

    /**
     * Renders current mode (and modules) of ContextHub's UI. Update parameter defines what only should be updated: whole mode or module
     * (of a current mode if any).
     *
     * @param {uiRenderOptions} [options] - options
     */
    ns.Container.render = function(options) {
        /* todo: respect update, storeUpdated and repaint properties, create "more ..." button */
        var config = options || {};
        var animate = config.animate === true;

        /* do nothing if UI was not yet initialized */
        if (ns.initialized !== true) {
            return;
        }

        /* helpers */
        var container = ns.Container.element;
        var containerContent = container.find('.contexthub-content');
        var activeMode = ns.Container.getActiveMode();
        var instance = activeMode ? ns.ModeManager.getModeRenderer(activeMode.getType()) : null;

        /**
         * @type {jQuery}
         */
        var newContent = $('<div>');

        /* reset button */
        newContent.append(ns.handlebars.compile(ContextHub.UI.Templates.BUTTON_RESET)());

        /* is mode renderer registered? */
        if (instance) {
            var allModes = ns.ModeManager.getAllModes();
            var modeRenderer = instance.getRenderer();

            /* create mode selector buttons if there is more than one mode */
            if (allModes.length > 1) {
                var activeModeId = activeMode.getId();
                var modesList = $(ns.Templates.BUTTON_GROUP);
                var modeTemplate = ns.handlebars.compile(ns.Templates.MODE);

                $.each(allModes, function(idx, mode) {
                    mode.details.isActive = (mode.details.id === activeModeId) ? 'active-mode' : '';
                    modesList.append(modeTemplate(mode.details));
                });

                newContent.append(modesList);

                var buttons = modesList.find('button');
                
                buttons.each(function (idx, btn) {
                    $(btn).attr('aria-current', $(btn).hasClass('active-mode'));
                })
            }

            /* render modules of a current mode */
            /* todo: pass storeUpdatedOptions to render only what's needed */
            var scrollableWrapper = $('<div>')
                .addClass('module-container')
                .append(modeRenderer.renderModules(activeMode));

            newContent.append(scrollableWrapper);
        }

        /* animate transition? */
        if (animate) {
            /* fade out */
            container.addClass('reloading').hasClass('reloading');

            /* wait for animation to complete */
            window.setTimeout(function() {
                /* replace the content and fade in */
                containerContent.html(newContent.children());
                window.setTimeout(function() { container.removeClass('reloading'); }, 10);
            }, 100);
        } else {
            containerContent.html(newContent.children());
        }

        /* announce that ui was rendered */
        ContextHub.eventing.trigger(ContextHub.Constants.EVENT_UI_RENDERED, {}, { defer: 0 });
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
 * {@see ContextHub.UI.Properties}
 * {@see ContextHub.UI.Properties.set}
 * {@see ContextHub.UI.Properties.get}
 * {@see ContextHub.UI.Properties.getAll}
 * {@see ContextHub.UI.Properties.remove}
 * {@see ContextHub.UI.Properties.removeAll}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.Properties.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /**
     * Properties helper.
     */
    ContextHub.UI.Properties = {};

    /* helpers */
    var ns = ContextHub.UI.Properties;

    /**
     * Default properties.
     */
    var defaultProperties = {
        /**
         * Returns height of the tap area to toggle container.
         *
         * @private
         * @return {Number} - height of opener
         */
        CONTAINER_OPENER_HEIGHT: function() {
            return ns.get('HIDE_CONTAINER_DRAWER') ? 0 : 8;
        },

        /**
         * Returns height of collapsed container (@container-collapsed-height + tap-area).
         *
         * @private
         * @return {Number} - height of collapsed container
         */
        CONTAINER_COLLAPSED_HEIGHT: function() {
            var result = ns.get('CONTAINER_OPENER_HEIGHT');

            return result ? (result + 8) : 0;
        },

        /**
         * Returns height of expanded container (2 * @container-vertical-spacing + @container-element-height + tap-area).
         *
         * @private
         * @return {Number} - height of collapsed container
         */
        CONTAINER_EXPANDED_HEIGHT: function() {
            return 2 * 14 + 38 + ns.get('CONTAINER_OPENER_HEIGHT');
        },

        /* default z-index */
        CONTAINER_UI_Z_INDEX: 890,

        /* shifts ContextHub's iframe in case there is another toolbar that would get covered */
        IFRAME_TOP_MARGIN: 0,

        /**
         * Calculates height of the iframe.
         *
         * @private
         * @return {Number}
         */
        IFRAME_HEIGHT: function() {
            var result = 0;

            if (ns.get('VISIBLE')) {
                result = ns.get(ContextHub.UI.Container.isExpanded() ? 'CONTAINER_EXPANDED_HEIGHT' : 'CONTAINER_COLLAPSED_HEIGHT');

                /* should be full screen? */
                if (ns.get('FULL_SCREEN')) {
                    var reduceHeight = ns.get('IFRAME_TOP_MARGIN') || 0;
                    var prefix = /webkit/.test(window.top.navigator.userAgent.toLowerCase()) ? '-webkit-' : '';

                    result = reduceHeight ? (prefix + 'calc(100% - ' + reduceHeight + 'px)') : '100%';
                }
            }

            return result;
        },

        /* indicates if ContextHub's iframe should be visible */
        VISIBLE: true,

        /* indicates whether iframe is expanded to full screen */
        FULL_SCREEN: false,

        /* indicates if container drawer should be hidden */
        HIDE_CONTAINER_DRAWER: false
    };

    /**
     * Current properties.
     */
    var properties = $.extend(true, {}, defaultProperties);

    /**
     * Triggers an update event.
     *
     * @private
     * @param {String} propertyName - property name
     * @param {Object} oldValue - old value
     * @param {Object} newValue - new value
     */
    var announceUpdate = function(propertyName, oldValue, newValue) {
        ContextHub.eventing.trigger(ContextHub.Constants.EVENT_UI_PROPERTY_MODIFIED, {
            key: propertyName,
            action: 'set',
            old: oldValue,
            value: newValue
        }, { defer: 16 });
    };

    /**
     * Sets given property.
     *
     * @param {String} propertyName - property name
     * @param {Object|Function} value - value
     */
    ns.set = function(propertyName, value) {
        var currentValue = ns.get(propertyName);

        /* set new value */
        if (currentValue !== value) {
            properties[propertyName] = value;
            announceUpdate(propertyName, currentValue, value);
        }
    };

    /**
     * Returns property value.
     *
     * @param {String} propertyName - property name
     * @return {Object} - value of the property
     */
    ns.get = function(propertyName) {
        var result = properties[propertyName];

        return (typeof result === 'function') ? result() : result;
    };

    /**
     * Definition of possible options for {@see #getAll}.
     *
     * @typedef {Object} getAllOptions
     * @property {Boolean} [returnUnprocessed] - returns unprocessed properties
     */

    /**
     * Returns all properties.
     *
     * @param {getAllOptions} [options] - options
     * @return {Object} - all properties
     */
    ns.getAll = function(options) {
        var config = options || {};
        var returnUnprocessed = config.returnUnprocessed === true;
        var result = $.extend(true, {}, properties);

        /* process values */
        if (returnUnprocessed !== true) {
            $.each(result, function(propertyName) {
                result[propertyName] = ns.get(propertyName);
            });
        }

        return result;
    };

    /**
     * Removes given property.
     *
     * @param {String} propertyName - property name
     */
    ns.remove = function(propertyName) {
        var currentValue = ns.get(propertyName);

        /* remove property */
        delete properties[propertyName];

        if (typeof currentValue !== 'undefined') {
            announceUpdate(propertyName, currentValue, undefined);
        }
    };

    /**
     * Definition of possible options for {@see #removeAll}.
     *
     * @typedef {Object} removeAllOptions
     * @property {Boolean} [setDefaults] - set default properties back
     */

    /**
     * Returns all properties.
     *
     * @param {removeAllOptions} [options] - options
     */
    ns.removeAll = function(options) {
        var config = options || {};
        var setDefaults = config.setDefaults === true;

        /* remove current properties */
        $.each(properties, function(propertyName) {
            ns.remove(propertyName);
        });

        /* set back defaults */
        if (setDefaults) {
            $.each(defaultProperties, function(propertyName, value) {
                ns.set(propertyName, value);
            });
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

/**
 * globals
 * -------
 *
 * {@see ContextHub.UI.Mode}
 * {@see ContextHub.UI.Mode.prototype.isValid}
 * {@see ContextHub.UI.Mode.prototype.getId}
 * {@see ContextHub.UI.Mode.prototype.getType}
 * {@see ContextHub.UI.Mode.prototype.getModules}
 * {@see ContextHub.UI.Mode.prototype.unregister}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.Mode.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* helpers */
    var ns = ContextHub.UI;
    var baseModeRenderer = 'contexthub.base-mode-renderer';

    /**
     * Definition of UI Mode.
     *
     * @typedef {Object} ContextHubMode
     * @property {String} id - mode id
     * @property {String} icon - module icon name
     * @property {String} title - module title
     * @property {Array} modules - list of module types assigned to this mode
     */

    /**
     * List of required properties ({@see ContextHubMode})
     */
    var requiredProperties = ['id', 'modules'];

    /**
     * Default values for properties.
     *
     * @type {ContextHubMode}
     */
    var defaultProperties = {
        id: '',
        icon: '',
        title: '',
        type: baseModeRenderer,
        modules: []
    };

    /**
     * Validates mode's definition.
     *
     * @param {ContextHubMode} modeDefinition - mode definition
     */
    var isConfigComplete = function(modeDefinition) {
        var result = true;
        var properties = modeDefinition || {};

        /* check if all required properties are set */
        $.each(requiredProperties, function(idx, key) {
            if (typeof properties[key] === 'undefined') {
                result = false;
            }

            /* stop checking if a given property is missing */
            return result;
        });

        return result;
    };

    /**
     * Registers new UI mode.
     *
     * @constructor
     * @param {ContextHubMode} modeDefinition - mode definition
     * @return {ContextHub.UI.Mode} - mode
     */
    // eslint-disable-next-line consistent-return
    ns.Mode = function(modeDefinition) {
        /* create new object if needed */
        var Class = ContextHub.UI.Mode;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialization */
        this.details = {};
        this.valid = false;

        if (isConfigComplete(modeDefinition)) {
            /* apply defaults */
            this.details = $.extend(true, {}, defaultProperties, modeDefinition);

            /* sanitize */
            var id = this.details.id
                .replace(/ /g, '-')
                .replace(/[^a-z0-9\-]/ig, '')
                .toLowerCase();

            this.details.id = id.trim();

            /* check if it's valid */
            this.valid = (this.details.id.length > 0) && (this.details.modules.length > 0);

            /* registration */
            ns.ModeManager.registerMode(this);
        }
    };

    /**
     * Unregisters this mode.
     */
    ns.Mode.prototype.isValid = function() {
        return this.valid === true;
    };

    /**
     * Returns mode id.
     *
     * @return {String} - mode id
     */
    ns.Mode.prototype.getId = function() {
        return this.details.id;
    };

    /**
     * Returns mode type.
     *
     * @return {String} - mode type
     */
    ns.Mode.prototype.getType = function() {
        return this.details.type;
    };

    /**
     * Returns modules assigned to this mode.
     *
     * @return {Array} - list of modules of this mode
     */
    ns.Mode.prototype.getModules = function() {
        return this.details.modules;
    };

    /**
     * Unregisters this mode.
     */
    ns.Mode.prototype.unregister = function() {
        ns.ModeManager.unregisterMode(this);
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
 * {@see ContextHub.UI.ModeRenderer}
 * {@see ContextHub.UI.ModeRenderer.prototype.getType}
 * {@see ContextHub.UI.ModeRenderer.prototype.getRenderer}
 * {@see ContextHub.UI.ModeRenderer.prototype.unregister}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.ModeRenderer.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* namespace */
    var ns = ContextHub.UI;

    /**
     * Registers new UI mode renderer.
     *
     * @constructor
     * @param {String} modeType - mode type
     * @param {Object} renderer - mode renderer class
     * @return {ContextHub.UI.ModeRenderer} - mode renderer
     */
    // eslint-disable-next-line consistent-return
    ns.ModeRenderer = function(modeType, renderer) {
        /* create new object if needed */
        var Class = ContextHub.UI.ModeRenderer;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialization */
        var type = modeType.trim().replace(/[^a-z0-9\-\.]/ig, '');
        this.details = {};

        if (type.length && (typeof renderer === 'object')) {
            this.details = {
                type: type,
                renderer: renderer
            };

            /* registration */
            ns.ModeManager.registerModeRenderer(this);
        }
    };

    /**
     * Returns renderer type.
     *
     * @return {String} - mode renderer type
     */
    ns.ModeRenderer.prototype.getType = function() {
        return this.details.type;
    };

    /**
     * Returns renderer implementation.
     *
     * @return {Object} - mode renderer implementation
     */
    ns.ModeRenderer.prototype.getRenderer = function() {
        return this.details.renderer;
    };

    /**
     * Unregisters this mode renderer.
     */
    ns.ModeRenderer.prototype.unregister = function() {
        ns.ModeManager.unregisterModeRenderer(this);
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
 * {@see ContextHub.UI.ModeManager}
 * {@see ContextHub.UI.ModeManager.registerMode}
 * {@see ContextHub.UI.ModeManager.unregisterMode}
 * {@see ContextHub.UI.ModeManager.getMode}
 * {@see ContextHub.UI.ModeManager.getAllModes}
 * {@see ContextHub.UI.ModeManager.registerModeRenderer}
 * {@see ContextHub.UI.ModeManager.unregisterModeRenderer}
 * {@see ContextHub.UI.ModeManager.getModeRenderer}
 * {@see ContextHub.UI.ModeManager.getAllModeRenderers}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.ModeManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* helpers */
    var ns = ContextHub.UI;
    var registeredModes = {};
    var registeredModeRenderers = {};

    /**
     * UI Mode Manager.
     */
    ns.ModeManager = {};

    /**
     * Triggers given event.
     *
     * @private
     * @param {String} eventName - event name
     * @param {String} key - key
     * @param {Object} eventData - event data
     */
    var announce = function(eventName, key, eventData) {
        ContextHub.eventing.trigger(eventName, $.extend({
            key: key,
            action: 'set',
            value: eventName
        }, eventData), { defer: 0 });
    };

    /**
     * Registers given mode.
     *
     * @param {ContextHub.UI.Mode} mode - mode
     */
    ns.ModeManager.registerMode = function(mode) {
        /* do nothing if argument is not a mode instance or it's not valid */
        if (!(mode instanceof ContextHub.UI.Mode) || !mode.isValid()) {
            return false;
        }

        /* do nothing if a given mode id is already in use */
        var modeId = mode.getId();

        if (ContextHub.UI.ModeManager.getMode(modeId)) {
            return false;
        }

        /* add mode to the list */
        var lastMode = ns.ModeManager.getAllModes({ returnInternals: true }).pop() || { order: 0 };
        var order = lastMode.order + 1;

        registeredModes[modeId] = {
            order: order,
            mode: mode
        };

        /* announce mode registration */
        announce(ContextHub.Constants.EVENT_UI_MODE_REGISTERED, modeId, { mode: mode });

        return true;
    };

    /**
     * Unregisters given mode.
     *
     * @param {String|ContextHub.UI.Mode} modeId - mode id or mode instance
     */
    ns.ModeManager.unregisterMode = function(modeId) {
        var mode;

        /* get mode */
        if (modeId instanceof ContextHub.UI.Mode) {
            mode = modeId;
        } else {
            mode = ns.ModeManager.getMode(modeId);
        }

        /* if mode was found */
        if (mode) {
            var id = mode.getId();

            /* remove mode from the list */
            mode.valid = false;
            delete registeredModes[id];

            /* announce mode unregistration */
            announce(ContextHub.Constants.EVENT_UI_MODE_UNREGISTERED, id, { mode: mode });
        }
    };

    /**
     * Returns mode of a given id.
     *
     * @param {String} modeId - mode id
     * @param {Boolean} [returnInternals] - request for internal data as well
     * @return {ContextHub.UI.Mode|null} - mode or null
     */
    ns.ModeManager.getMode = function(modeId, returnInternals) {
        var mode = registeredModes[modeId] || null;

        /* return just mode itself */
        if (mode && !returnInternals) {
            mode = mode.mode;
        }

        return mode;
    };

    /**
     * Definition of possible options for {@see #getAllModes}.
     *
     * @typedef {Object} getAllModesOptions
     * @property {Boolean} [returnLookup] - returns lookup instead of array if set to true
     * @property {Boolean} [returnInternals] - returns internal if set to true
     */

    /**
     * Returns list of modes.
     *
     * @param {getAllModesOptions} [options] - options
     * @return {Object} - all registered modes
     */
    ns.ModeManager.getAllModes = function(options) {
        var config = options || {};
        var returnLookup = config.returnLookup === true;
        var returnInternals = config.returnInternals === true;
        var result = returnLookup ? {} : [];

        if (returnLookup) {
            result = $.extend(true, {}, registeredModes);
        } else {
            /* create array */
            $.each(registeredModes, function(modeId, definition) {
                result.push(definition);
            });

            /* sort modes ascending basing on the order property */
            result.sort(function(a, b) {
                return a.order - b.order;
            });
        }

        /* get rid off internals */
        if (!returnInternals) {
            $.each(result, function(modeId, definition) {
                result[modeId] = definition.mode;
            });
        }

        return result;
    };

    /**
     * Registers given mode renderer.
     *
     * @param {ContextHub.UI.ModeRenderer} renderer - mode renderer
     * @return {Boolean} - true if given mode renderer gets registered
     */
    ns.ModeManager.registerModeRenderer = function(renderer) {
        /* do nothing if argument is not a mode renderer instance */
        if (!(renderer instanceof ContextHub.UI.ModeRenderer)) {
            return false;
        }

        /* do nothing if a given mode renderer is already in use */
        var modeType = renderer.getType();

        if (ContextHub.UI.ModeManager.getModeRenderer(modeType)) {
            return false;
        }

        /* add mode renderer to the list */
        registeredModeRenderers[modeType] = renderer;

        /* announce mode renderer registration */
        announce(ContextHub.Constants.EVENT_UI_MODE_RENDERER_REGISTERED, modeType, { renderer: renderer });

        return true;
    };

    /**
     * Unregisters given mode renderer.
     *
     * @param {String|ContextHub.UI.ModeRenderer} modeType - mode type or mode instance
     */
    ns.ModeManager.unregisterModeRenderer = function(modeType) {
        var renderer;

        /* get mode */
        if (modeType instanceof ContextHub.UI.ModeRenderer) {
            renderer = modeType;
        } else {
            renderer = ns.ModeManager.getModeRenderer(modeType);
        }

        /* if mode renderer was found */
        if (renderer) {
            var id = renderer.getType();

            /* remove mode renderer from the list */
            delete registeredModeRenderers[id];

            /* announce mode renderer unregistration */
            announce(ContextHub.Constants.EVENT_UI_MODE_RENDERER_UNREGISTERED, id, { renderer: renderer });
        }
    };

    /**
     * Returns mode renderer of a given type.
     *
     * @param {String} modeType - mode renderer type
     * @return {ContextHub.UI.ModeRenderer|null} - mode renderer or null
     */
    ns.ModeManager.getModeRenderer = function(modeType) {
        return registeredModeRenderers[modeType] || null;
    };

    /**
     * Definition of possible options for {@see #getAllModeRenderers}.
     *
     * @typedef {Object} getAllModeRenderersOptions
     * @property {Boolean} [returnLookup] - returns lookup instead of array if set to true
     */

    /**
     * Returns list of mode renderers.
     *
     * @param {getAllModeRenderersOptions} [options] - options
     * @return {Object} - all registered mode renderers
     */
    ns.ModeManager.getAllModeRenderers = function(options) {
        var config = options || {};
        var returnLookup = config.returnLookup === true;
        var result = returnLookup ? {} : [];

        if (returnLookup) {
            result = $.extend(true, {}, registeredModeRenderers);
        } else {
            /* create array */
            $.each(registeredModeRenderers, function(modeType, renderer) {
                result.push(renderer);
            });
        }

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
 * {@see ContextHub.UI.ModuleRenderer}
 * {@see ContextHub.UI.ModuleRenderer.prototype.getType}
 * {@see ContextHub.UI.ModuleRenderer.prototype.getRenderer}
 * {@see ContextHub.UI.ModuleRenderer.prototype.unregister}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.ModuleRenderer.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* namespace */
    var ns = ContextHub.UI;

    /**
     * Registers new UI module renderer.
     *
     * @constructor
     * @param {String} moduleType - module type
     * @param {Object} renderer - module renderer class
     * @return {ContextHub.UI.ModuleRenderer} - module renderer
     */
    // eslint-disable-next-line consistent-return
    ns.ModuleRenderer = function(moduleType, renderer) {
        /* create new object if needed */
        var Class = ContextHub.UI.ModuleRenderer;

        if (!(this instanceof Class)) {
            return ContextHub.Utils.inheritance.newInstance(Class, arguments);
        }

        /* initialization */
        var type = moduleType.trim().replace(/[^a-z0-9\-\.]/ig, '');
        this.details = {};

        if (type.length && (typeof renderer === 'object')) {
            this.details = {
                type: type,
                renderer: renderer
            };

            /* registration */
            ns.ModuleManager.registerModuleRenderer(this);
        }
    };

    /**
     * Returns renderer type.
     *
     * @return {String} - module renderer type
     */
    ns.ModuleRenderer.prototype.getType = function() {
        return this.details.type;
    };

    /**
     * Returns renderer implementation.
     *
     * @return {Object} - module renderer implementation
     */
    ns.ModuleRenderer.prototype.getRenderer = function() {
        return this.details.renderer;
    };

    /**
     * Unregisters this module renderer.
     */
    ns.ModuleRenderer.prototype.unregister = function() {
        ns.ModuleManager.unregisterModuleRenderer(this);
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
 * {@see ContextHub.UI.ModuleManager}
 * {@see ContextHub.UI.ModuleManager.registerModuleRenderer}
 * {@see ContextHub.UI.ModuleManager.unregisterModuleRenderer}
 * {@see ContextHub.UI.ModuleManager.getModuleRenderer}
 * {@see ContextHub.UI.ModuleManager.getAllModuleRenderers}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.ModuleManager.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* helpers */
    var ns = ContextHub.UI;
    var registeredModuleRenderers = {};

    /**
     * UI Module Manager.
     */
    ns.ModuleManager = {};

    /**
     * Triggers given event.
     *
     * @private
     * @param {String} eventName - event name
     * @param {String} key - key
     * @param {Object} eventData - event data
     */
    var announce = function(eventName, key, eventData) {
        ContextHub.eventing.trigger(eventName, $.extend({
            key: key,
            action: 'set',
            value: eventName
        }, eventData), { defer: 0 });
    };

    /**
     * Registers given module renderer.
     *
     * @param {ContextHub.UI.ModuleRenderer} renderer - module renderer
     * @return {Boolean} - true if given module renderer gets registered
     */
    ContextHub.UI.ModuleManager.registerModuleRenderer = function(renderer) {
        /* do nothing if argument is not a module renderer instance */
        if (!(renderer instanceof ContextHub.UI.ModuleRenderer)) {
            return false;
        }

        /* do nothing if a given module renderer is already in use */
        var moduleType = renderer.getType();

        if (ContextHub.UI.ModuleManager.getModuleRenderer(moduleType)) {
            return false;
        }

        /* add module renderer to the list */
        registeredModuleRenderers[moduleType] = renderer;

        /* announce module renderer registration */
        announce(ContextHub.Constants.EVENT_UI_MODULE_RENDERER_REGISTERED, moduleType, { renderer: renderer });

        return true;
    };

    /**
     * Unregisters given module renderer.
     *
     * @param {String|ContextHub.UI.ModuleRenderer} moduleType - module type or module instance
     */
    ns.ModuleManager.unregisterModuleRenderer = function(moduleType) {
        var renderer;

        /* get module */
        if (moduleType instanceof ContextHub.UI.ModuleRenderer) {
            renderer = moduleType;
        } else {
            renderer = ns.ModuleManager.getModuleRenderer(moduleType);
        }

        /* if module renderer was found */
        if (renderer) {
            var id = renderer.getType();

            /* remove module renderer from the list */
            delete registeredModuleRenderers[id];

            /* announce module renderer unregistration */
            announce(ContextHub.Constants.EVENT_UI_MODULE_RENDERER_UNREGISTERED, id, { renderer: renderer });
        }
    };

    /**
     * Returns module renderer of a given type.
     *
     * @param {String} moduleType - module renderer type
     * @return {ContextHub.UI.ModuleRenderer|null} - module renderer or null
     */
    ns.ModuleManager.getModuleRenderer = function(moduleType) {
        return registeredModuleRenderers[moduleType] || null;
    };

    /**
     * Definition of possible options for {@see #getAllModuleRenderers}.
     *
     * @typedef {Object} getAllModuleRenderersOptions
     * @property {Boolean} [returnLookup] - returns lookup instead of array if set to true
     */

    /**
     * Returns list of module renderers.
     *
     * @param {getAllModuleRenderersOptions} [options] - options
     * @return {Object} - all registered module renderers
     */
    ns.ModuleManager.getAllModuleRenderers = function(options) {
        var config = options || {};
        var returnLookup = config.returnLookup === true;
        var result = returnLookup ? {} : [];

        if (returnLookup) {
            result = $.extend(true, {}, registeredModuleRenderers);
        } else {
            /* create array */
            $.each(registeredModuleRenderers, function(moduleType, renderer) {
                result.push(renderer);
            });
        }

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
 * {@see ContextHub.UI.Templates.CONTAINER}
 * {@see ContextHub.UI.Templates.BUTTON_RESET}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - template.container.js');

(function() {
    'use strict';

    /* helpers */
    var ns = ContextHub.UI;

    ns.Templates = ns.Templates || {};

    /* container template */
    ns.Templates.CONTAINER =
        '<div class="contexthub-container contexthub-collapsed">' +
        '    <div class="contexthub-content-wrapper">' +
        '        <div class="contexthub-content"></div>' +
        '    </div>' +
        '    <div class="contexthub-opener js-toggle-container">' +
        '        <div class="coral-MinimalButton contexthub-handle">' +
        '            <i class="coral-Icon coral-Icon--chevronUp coral-Icon--sizeXS"></i>' +
        '        </div>' +
        '    </div>' +
        '</div>';

    /* reset button template */
    ns.Templates.BUTTON_RESET =
        '<button is="coral-button" variant="cta" icon="revert" iconsize="S" class="contexthub-reset js-reset-stores" title=\'{{i18n "Reset"}}\'></button>';

})();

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
 * {@see ContextHub.UI.Templates.BUTTON_GROUP}
 * {@see ContextHub.UI.Templates.MODE}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - template.mode.js');

(function() {
    'use strict';

    /* helpers */
    var ns = ContextHub.UI;

    ns.Templates = ns.Templates || {};

    /* button group template */
    ns.Templates.BUTTON_GROUP =
        '<coral-buttongroup name="button-group"></coral-buttongroup>';

    /* mode template */
    ns.Templates.MODE =
        '<button is="coral-button" class="coral-ButtonGroup-item contexthub-mode js-select-mode {{isActive}}" data-mode="{{id}}" title="{{i18n title}}">' +
            '<coral-icon icon="{{iconName icon}}" size="S"></coral-icon>' +
            '<coral-button-label>{{i18n title}}</coral-button-label>' +
        '</button>';

})();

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
 * {@see ContextHub.UI.Templates.MODULE}
 * {@see ContextHub.UI.Templates.POPOVER}
 * {@see ContextHub.UI.Templates.LIST}
 * {@see ContextHub.UI.Templates.LIST_ITEM_DEFAULT}
 * {@see ContextHub.UI.Templates.LIST_ITEM_CHECKMARK}
 * {@see ContextHub.UI.Templates.LIST_ITEM_CHECKBOX}
 * {@see ContextHub.UI.Templates.LIST_ITEM_RADIO}
 * {@see ContextHub.UI.Templates.LIST_ITEM_INPUT}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - template.module.js');

(function() {
    'use strict';

    /* helpers */
    var ns = ContextHub.UI;

    ns.Templates = ns.Templates || {};

    /* module template */
    ns.Templates.MODULE =
        '<div class="coral-ButtonGroup contexthub-module{{#if clickable}} clickable{{/if}}">' +
            '{{#if image}}' +
                '<button class="coral-ButtonGroup-item coral-Button contexthub-module-button contexthub-image" ' +
                'style="background-image: url(\'{{image}}\')">{{i18n title}}</button>' +
            '{{else}}' +
                '<button class="coral-ButtonGroup-item coral-Button contexthub-module-button" title="{{i18n title}}">' +
                    '<coral-icon icon="{{iconName icon}}" size="S"></coral-icon>' +
                '</button>' +
            '{{/if}}' +
            '<div class="contexthub-module-description" role="button" tabindex="0">' +
                '{{content}}' +
            '</div>' +
        '</div>';

    /* popover template (expanded version of a module) */
    ns.Templates.POPOVER =
        '<div class="coral-Popover contexthub-popover">' +
        '    <div class="coral-Popover-content">' +
        '        {{#if title}}' +
        '           <div class="contexthub-popover-title">' +
        '               {{#if fullscreen}}<button class="u-coral-pullRight contexthub-fullscreen-button" is="coral-button" variant="quiet" icon="fullScreen" iconsize="S" title="{{i18n "Fullscreen"}}" aria-label="{{i18n "Fullscreen"}}"></button>{{/if}}' +
        '               {{i18n title}}' +
        '           </div>' +
        '        {{/if}}' +
        '        <div class="contexthub-popover-content"></div>' +
        '    </div>' +
        '</div>';

    /* list template */
    ns.Templates.LIST =
        '<ul class="coral-SelectList is-visible is-inline">' +
        '    {{#each list}}' +
        '        <li class="coral-SelectList-item coral-SelectList-item--option" tabindex="0" data-position="{{@index}}">' +
        '            {{#if image}}' +
        '                <img src="{{image}}"/>' +
        '            {{else}}' +
        '                {{#if icon}}' +
        '                    <coral-icon icon="{{iconName icon}}" class="coral-SelectList-item-icon" size="S" title="{{i18n title}}"></coral-icon>' +
        '                {{/if}}' +
        '            {{/if}}' +
        '            {{> item}}' +
        '        </li>' +
        '    {{/each}}' +
        '</ul>';

    /* list item (default variant) */
    ns.Templates.LIST_ITEM_DEFAULT =
        '<span>' +
        '    {{#if selected}}<strong>{{i18n title}}</strong>{{else}}{{i18n title}}{{/if}}' +
        '</span>';

    /* list item type checkmark (selected if 'selected' property is set on the element) */
    ns.Templates.LIST_ITEM_CHECKMARK =
        '<span>' +
        '    {{#if selected}}<strong>{{i18n title}}</strong>{{else}}{{i18n title}}{{/if}}' +
        '</span>' +
        '{{#if selected}}' +
        '    <coral-icon icon="check" size="S" title="{{i18n "Selected"}}"></coral-icon>' +
        '{{/if}}';

    /* list item type checkbox (selected if 'selected' property is set on the element) */
    ns.Templates.LIST_ITEM_CHECKBOX =
        '<span>' +
        '    {{#if selected}}<strong>{{i18n title}}</strong>{{else}}{{i18n title}}{{/if}}' +
        '</span>' +
        '<coral-checkbox {{#if selected}} checked{{/if}}></coral-checkbox>';

    /* list item type radio (selected if 'selected' property is set on the element) */
    ns.Templates.LIST_ITEM_RADIO =
        '<span>' +
        '    {{#if selected}}<strong>{{i18n title}}</strong>{{else}}{{i18n title}}{{/if}}' +
        '</span>' +
        '<coral-radio {{#if selected}} checked{{/if}}></coral-radio>';

    /* list item type input */
    ns.Templates.LIST_ITEM_INPUT =
        '<span data-li-title="{{{key}}}">{{{name}}}</span>' +
        '<input type="text" class="property-edit" data-persistence-key="{{{key}}}" data-previous-value="{{{value}}}" ' +
        'value="{{{value}}}" {{#if disabled}} disabled{{/if}}/>';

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.UI.addMode}
 * {@see ContextHub.UI.removeMode}
 * {@see ContextHub.UI.getMode}
 * {@see ContextHub.UI.registerModeRenderer}
 * {@see ContextHub.UI.registerRenderer}
 * {@see ContextHub.UI.getRegisteredRenderers}
 * {@see ContextHub.UI.unregisterModeRenderer}
 * {@see ContextHub.UI.getRegisteredModeRenderers}
 * {@see ContextHub.UI.addModule}
 * {@see ContextHub.UI.removeModule}
 * {@see ContextHub.UI.getModules}
 * {@see ContextHub.UI.unregisterRenderer}
 * {@see ContextHub.UI.setProperty}
 * {@see ContextHub.UI.getProperty}
 * {@see ContextHub.UI.getProperties}
 * {@see ContextHub.UI.removeProperty}
 * {@see ContextHub.UI.toggle}
 * {@see ContextHub.UI.setFullscreen}
 * {@see ContextHub.UI.isFullscreen}
 * {@see ContextHub.UI.isExpanded}
 * {@see ContextHub.UI.reloadContainerProperties}
 * {@see ContextHub.UI.savePreference}
 * {@see ContextHub.UI.getPreference}
 * {@see ContextHub.UI.selectMode}
 * {@see ContextHub.UI.render}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - task.aliases-for-deprecated-ui-api.js');

(function($, window) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /* namespace */
    var ns = ContextHub.UI;

    /**
     * Creates a proxy that will display information that function is deprecated and will call its replacement.
     *
     * @private
     * @param {String} deprecatedName - deprecated name
     * @param {Function} replacement - replacement for deprecated function
     * @return {Object} - result of the replacement function
     */
    var callDeprecated = function(deprecatedName, replacement) {
        var result;

        /* show info */
        ContextHub.console.warn('[warning] Do not use', deprecatedName, 'because it is deprecated!');

        /* call replacement of the deprecated function (skip two first arguments) */
        if (typeof replacement === 'function') {
            result = replacement.apply(null, [].slice.call(arguments, 2));
        }

        return result;
    };

    /* deprecate ContextHub.UI.addMode */
    ns.addMode = callDeprecated.bind(null, 'ContextHub.UI.addMode', ns.Mode);

    /* deprecate ContextHub.UI.removeMode */
    ns.removeMode = callDeprecated.bind(null, 'ContextHub.UI.removeMode', function(modeId) {
        var mode = ns.ModeManager.getMode(modeId);

        if (mode) {
            mode.unregister();
        }
    });

    /* deprecate ContextHub.UI.getMode */
    ns.getMode = callDeprecated.bind(null, 'ContextHub.UI.getMode', ns.ModeManager.getMode);

    /* deprecate ContextHub.UI.registerModeRenderer */
    ns.registerModeRenderer = callDeprecated.bind(null, 'ContextHub.UI.registerModeRenderer', ns.ModeRenderer);

    /* deprecate ContextHub.UI.registerRenderer */
    ns.registerRenderer = callDeprecated.bind(null, 'ContextHub.UI.registerRenderer', ns.ModuleRenderer);

    /* deprecate ContextHub.UI.getRegisteredRenderers */
    ns.getRegisteredRenderers = callDeprecated.bind(null, 'ContextHub.UI.getRegisteredRenderers', function() {
        return ns.ModuleManager.getAllModuleRenderers({ returnLookup: true });
    });

    /* deprecate functions that were never used */
    ns.unregisterModeRenderer = callDeprecated.bind(null, 'ContextHub.UI.unregisterModeRenderer');
    ns.getRegisteredModeRenderers = callDeprecated.bind(null, 'ContextHub.UI.getRegisteredModeRenderers');
    ns.addModule = callDeprecated.bind(null, 'ContextHub.UI.addModule');
    ns.removeModule = callDeprecated.bind(null, 'ContextHub.UI.removeModule');
    ns.getModules = callDeprecated.bind(null, 'ContextHub.UI.getModules');
    ns.unregisterRenderer = callDeprecated.bind(null, 'ContextHub.UI.unregisterRenderer');

    /* deprecate ContextHub.UI.setProperty */
    ns.setProperty = callDeprecated.bind(null, 'ContextHub.UI.setProperty', ns.Properties.set);

    /* deprecate ContextHub.UI.getProperty */
    ns.getProperty = callDeprecated.bind(null, 'ContextHub.UI.getProperty', ns.Properties.get);

    /* deprecate ContextHub.UI.getProperties */
    ns.getProperties = callDeprecated.bind(null, 'ContextHub.UI.getProperties', ns.Properties.getAll);

    /* deprecate ContextHub.UI.removeProperty */
    ns.removeProperty = callDeprecated.bind(null, 'ContextHub.UI.removeProperty', ns.Properties.removeAll);

    /* deprecate ContextHub.UI.toggle */
    ns.toggle = callDeprecated.bind(null, 'ContextHub.UI.toggle', function(state, noTransition) {
        ns.Container.toggle({ state: state, noTransition: noTransition });
    });

    /* deprecate ContextHub.UI.getContainer */
    ns.getContainer = callDeprecated.bind(null, 'ContextHub.UI.getContainer', function() {
        return $(ns.Container.element);
    });

    /* deprecate ContextHub.UI.setFullscreen */
    ns.setFullscreen = callDeprecated.bind(null, 'ContextHub.UI.setFullscreen', ns.Container.fullscreen);

    /* deprecate ContextHub.UI.isFullscreen */
    ns.isFullscreen = callDeprecated.bind(null, 'ContextHub.UI.isFullscreen', ns.Container.fullscreen.bind(null, null));

    /* deprecate ContextHub.UI.isExpanded */
    ns.isExpanded = callDeprecated.bind(null, 'ContextHub.UI.isExpanded', ns.Container.isExpanded);

    /* deprecate ContextHub.UI.reloadContainerProperties */
    ns.reloadContainerProperties = callDeprecated.bind(null, 'ContextHub.UI.reloadContainerProperties', ns.Container.visible);

    /* deprecate ContextHub.UI.savePreference */
    ns.savePreference = callDeprecated.bind(null, 'ContextHub.UI.savePreference');

    /* deprecate ContextHub.UI.getPreference */
    ns.getPreference = callDeprecated.bind(null, 'ContextHub.UI.getPreference');

    /* deprecate ContextHub.UI.selectMode */
    ns.selectMode = callDeprecated.bind(null, 'ContextHub.UI.selectMode', function(modeId) {
        ns.Container.selectMode({ modeId: modeId });
    });

    /* deprecate ContextHub.UI.render */
    ns.render = callDeprecated.bind(null, 'ContextHub.UI.render', function() {
        ns.Container.render({ repaint: true });
    });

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - task.announce-ui-readiness.js');

(function($, windowTop) {
    'use strict';

    window.ContextHub.UI = window.ContextHub.UI || {};

    /**
     * Announces that ContextHub's UI is ready.
     *
     * @private
     */
    var announceReadiness = function() {
        /* helpers */
        var ns = ContextHub.UI;
        var config = window.ContextHubUIConfig;
        var pageBody = $('body');

        /* check if config is present */
        if ((typeof config === 'undefined') || config.error) {
            ContextHub.console.error('ContextHub UI is not initialized! Check your config.');

            /* remove iframe and ui namespace */
            $(ContextHub.UIFrame).remove();
            delete ContextHub.UIFrame;
            delete ContextHub.UI;
            windowTop.ContextHub = ContextHub;

            return;
        }

        /* todo: pass api through the eventData */
        /* trigger event and pass ContextHub's UI API */
        ContextHub.eventing.trigger(ContextHub.Constants.EVENT_UI_INITIALIZED, { UI: ns }, { defer: 0 });

        /* add ui to page */
        ns.Container.element = $(ns.handlebars.compile(ns.Templates.CONTAINER)());

        pageBody
            .addClass('browser-' + (ContextHub.getItem('surferinfo/browser/family') || 'unknown').toLowerCase())
            .prepend(ns.Container.element);

        /* load config and trigger event */
        ns.setConfig(config);
        ns.Container.render();
        ContextHub.eventing.trigger(ContextHub.Constants.EVENT_UI_CONTAINER_ADDED, {}, { defer: 0 });
    };

    /* initialize ui when document is ready */
    $(window.document).ready(announceReadiness);

})(ContextHubJQ, window.top);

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - task.container-updater.js');

(function() {
    'use strict';

    /* trigger container update on data modification */
    ContextHub.eventing.on(ContextHub.Constants.EVENT_STORE_UPDATED, function(event, details) {
        ContextHub.UI.Container.render({
            storeUpdated: {
                storeName: details.store,
                updatedKeys: details.keys
            }
        });
    });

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - task.attach-click-handlers.js');

(function($, window) {
    'use strict';

    /* helpers */
    var channel = $(window.document);
    var eventName = 'click';

    /* actions */
    var actions = [
        /* toggle contexthub ui (expanded <-> collapsed) */
        {
            selector: '.js-toggle-container',
            handler: ContextHub.UI.Container.toggle
        },

        /* reset contexthub stores */
        {
            selector: '.js-reset-stores',
            handler: ContextHub.resetAllStores.bind(null, false)
        },

        /* select contexthub ui mode */
        {
            selector: '.js-select-mode',
            handler: function(event) {
                ContextHub.UI.Container.selectMode({ modeId: $(event.currentTarget).data('mode'), animate: true });
            }
        }
    ];

    /* attach all actions */
    $.each(actions, function(idx, task) {
        var action = eventName + task.selector;

        channel
            .off(action)
            .on(action, task.selector, task.handler);
    });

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
 * {@see ContextHub.UI.Renderers.Mode}
 * {@see ContextHub.UI.Renderers.Module}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - task.initialize-ui-renderers.js');

(function() {
    'use strict';

    /* namespace */
    var ns = ContextHub.UI;

    /* prepare the namespaces for renderers */
    ns.Renderers = {
        Mode: {},
        Module: {}
    };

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.UI.Renderers.Mode.BaseModeRenderer} (mode type: contexthub.base-mode-renderer)
 * {@see ContextHub.UI.Renderers.Mode.BaseModeRenderer.prototype.renderModules}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ui.base-mode-renderer.js');

(function($) {
    'use strict';

    /* namespace */
    var ns = ContextHub.UI;
    var modeType = 'contexthub.base-mode-renderer';

    /**
     * Constructs BaseModeRenderer.
     *
     * @constructor
     */
    ns.Renderers.Mode.BaseModeRenderer = function() {};

    /**
     * Returns html element containing modules of a given mode.
     *
     * @param {ContextHub.UI.Mode} mode - mode
     * @return {ContextHubJQ} - html element containing module of a given mode
     */
    ns.Renderers.Mode.BaseModeRenderer.prototype.renderModules = function(mode) {
        var result = $();

        if (mode instanceof ns.Mode) {
            /* render each module */
            $.each(mode.getModules(), function(idx, module) {
                var instance = ns.ModuleManager.getModuleRenderer(module.type);

                if (instance) {
                    try {
                        module.uuid = module.uuid || ContextHub.Shared.uuid();
                        result = result.add($(instance.getRenderer().render(module)));
                    } catch (error) {
                        ContextHub.console.error('Module renderer "' + module.type + '" triggered an error:', error);
                    }
                } else {
                    ContextHub.console.warn('Module renderer for "' + module.type + '" was not found!');
                }
            });
        }

        return result;
    };

    /* register mode renderer */
    ns.ModeRenderer(modeType, new ns.Renderers.Mode.BaseModeRenderer());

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

/**
 * globals
 * -------
 *
 * {@see ContextHub.UI.Renderers.Module.BaseModuleRenderer} (mode type: contexthub.base-module-renderer)
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ui.base-module-renderer.js');

(function($) {
    'use strict';

    /* namespace */
    var ns = ContextHub.UI;
    var moduleType = 'contexthub.base-module-renderer';

    /**
     * Constructs BaseModuleRenderer.
     *
     * @constructor
     */
    ns.Renderers.Module.BaseModuleRenderer = function() {
        var config = ns.getConfig();
        var i18nHandler = config.i18n ? config.i18n : ContextHub.I18n.get;

        $.extend({});
        ns.handlebars.registerHelper('i18n', i18nHandler);
    };

    // todo: ContextHub.UI.BaseModuleRenderer.js

    /* register module renderer */
    ContextHub.UI.ModuleRenderer(moduleType, new ns.Renderers.Module.BaseModuleRenderer());

})(ContextHubJQ);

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

/* eslint no-shadow: 0, key-spacing: 0, comma-spacing: 0 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui - ContextHub.UI.BaseModuleRenderer.js');

(function($) {
    'use strict';

    var handlebars = ContextHub.UI.handlebars;
    var popover = null;

    // noinspection JSValidateTypes

    /**
     * @classdesc <code>Class</code> with basic render functionality. Extend this class to create a specific renderer.
     *
     * Instances of this class should have a <code>defaultConfig</code> member that is always merged with the module
     * config before using any of the values. This class supports the following configuration keys:
     *
     * <ul>
     *     <li><code>image</code> - a URL to an image to display as icon</li>
     *     <li><code>icon</code> - an icon class (image takes precedence) from CoralUI (e.g. "icon-globe")</li>
     *     <li><code>title</code> - a title for the modules rendered by this</li>
     *     <li><code>fullscreen</code> - whether modules of this type support fullscreen</li>
     *     <li><code>template</code> - a handlebars template that will be rendered in the module; use at most two
     *         <code>&lt;p&gt;</code> tags</li>
     *     <li><code>storeMapping</code> - a (key -> ContextHub store) mapping that will be used when rendering the
     *          template - the stores can be accessed in templates by key</li>
     *     <li><code>list</code> - an array of items to display as a list in a popover when the module is clicked</li>
     *     <li><code>listType</code> - how to display selected list items: 'checkmark', 'checkbox' or 'radio'</li>
     *     <li><code>popoverTemplate</code> - a Handlebars template to render in a popover when the module is clicked.</li>
     * </ul>
     *
     * The <code>BaseModuleRenderer</code> registers itself as a renderer for modules with type 'contexthub.base'.
     *
     * @see {@link ContextHub.UI.BaseModuleRenderer#getPopoverContent|getPopoverContent} for more information on the popover-related keys
     * @class ContextHub.UI.BaseModuleRenderer
     */
    ContextHub.UI.BaseModuleRenderer = function() {
        var config = window.ContextHubUIConfig || {};
        var i18nHandler = config.i18n ? config.i18n : ContextHub.I18n.get;

        handlebars.registerHelper('i18n', i18nHandler);
        handlebars.registerHelper('iconName', function(iconName) {
            return (iconName || '').replace(/coral-Icon--/, '');
        });

        this.moduleTemplate = handlebars.compile(ContextHub.UI.Templates.MODULE);
        this.popoverTemplate = handlebars.compile(ContextHub.UI.Templates.POPOVER);
    };

    ContextHub.UI.BaseModuleRenderer.prototype.defaultConfig = function() {
    };


    /**
     * Default render method: compiles the handlebars template and displays it next to an image or icon, according
     * to the configuration.
     *
     * Also re-renders the popover if it's currently shown for the module in question.
     *
     * @instance
     * @param {Object} module the module to render
     * @return {jQuery|HTMLElement} the module content.
     */
    ContextHub.UI.BaseModuleRenderer.prototype.render = function(module) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);
        var popover = this.getPopover(module);
        var context = $.extend(true, {}, config, { content: this.getContent(module) });

        if (popover) {
            this.updatePopoverContent(popover, this.getPopoverContent(module, popover.variant || 'default'));
        }

        var moduleContent = $(this.moduleTemplate(context));
        moduleContent.addClass('module-' + module.type.replace(/\./g, '-'));

        if (config.clickable) {
            var moduleIcon = moduleContent;
            var isGenericModule = module.type === 'contexthub.base';
            var iconButtons = moduleIcon.find('.contexthub-module-button');
            var descriptionButtons = moduleIcon.find('.contexthub-module-description');

            iconButtons.attr('aria-expanded', false);
            descriptionButtons.attr('aria-expanded', false);

            if (config.editable) {
                moduleIcon = moduleIcon.find('.contexthub-module-button');

                /* popover for generic module will always point at the icon */
                if (isGenericModule) {
                    module.config.pointAt = '.contexthub-module-button';
                }

                moduleContent.find('.contexthub-module-description').on('click keydown', function(event) {

                    if (event.type === 'click' || (event.type === 'keydown' && (event.keyCode === 13 || event.keyCode === 32) )) {
                    /* clicking handler should work only when 'clickable' class is set on the module element */
                        if (!$(event.currentTarget).closest('.contexthub-module').hasClass('clickable')) {
                            return;
                        }

                        this.onClickModuleDescription(module, event);
                    }
                }.bind(this));
            }

            $(moduleIcon).click(function(event) {
                /* clicking handler should work only when 'clickable' class is set on the module element */
                if (!$(event.currentTarget).closest('.contexthub-module').hasClass('clickable')) {
                    return;
                }

                /* if it's a generic module and it's editable - show only popover with edition */
                if (isGenericModule && config.editable) {
                    moduleContent.find('.contexthub-module-description').click();
                } else {
                    this.onClickModuleIcon(module, event);
                }
            }.bind(this));
        }

        return moduleContent;
    };

    /**
     * Update the contents of this module. By default, calls render() if the configuration doesn't have a <code>storeMapping</code>
     * or one of the mapped stores is the store with data changes. Otherwise, returns <code>null</code>.
     *
     * @instance
     * @param {object} module the module which is being updated
     * @param {jQuery} content the current contents of the module
     * @param {ContextHub.Store.Core} store the store which has updated data
     * @returns {jQuery|HTMLElement|null} the new content, or <code>null</code> if nothing has changed
     */
    ContextHub.UI.BaseModuleRenderer.prototype.update = function(module, content, store) {
        var config = $.extend({}, this.defaultConfig, module.config);
        if (!config.storeMapping ||
            $.inArray(store, $.map(config.storeMapping, function(v) { return v; })) !== -1) {
            return this.render(module);
        }
        return null;
    };

    /**
     * Updates the content of the popover.
     * @param popover
     * @param popoverContent
     */
    ContextHub.UI.BaseModuleRenderer.prototype.updatePopoverContent = function(popover, popoverContent) {
        var scrollPosition = popover.$element.find('ul.contexthub-popover-content').scrollTop();

        /* mark elements as popover content */
        popoverContent.addClass('contexthub-popover-content');

        /* post-process content */
        this.postProcessPopoverContent(popoverContent);

        /* remove all elements, except all with 'do-not-update' class and skip first one in the list */
        popover.$element.find('.contexthub-popover-content:not(.do-not-update):not(:first)').remove();

        /* replace first element with new content */
        popover.$element.find('.contexthub-popover-content:not(.do-not-update)').replaceWith(popoverContent);
        popoverContent.trigger('cui-contentloaded');
        popover.$element.find('ul.contexthub-popover-content').scrollTop(scrollPosition);
    };

    /**
     * Called when the user clicks on the module's icon (or anywhere in the module - if 'editable' setting is set
     * to false). By default it renders a {@link CUI.Popover} with the content returned by
     * {@link ContextHub.UI.BaseModuleRenderer#getPopoverContent|getPopoverContent} inside. Override this method
     * to implement more exotic behavior.
     *
     * @instance
     * @param {Object} module the module that was clicked
     * @param {Event} event the user event
     */
    ContextHub.UI.BaseModuleRenderer.prototype.onClickModuleIcon = function(module, event) {
        var config = $.extend({}, this.defaultConfig, module.config);
        var view = $(event.target).closest('.contexthub-module');
        var variant = 'default';
        var selected = !event.currentTarget.classList.contains('is-selected');
        var selectedValue = !event.currentTarget.querySelector('.is-selected');

        if(event.currentTarget.getAttribute('aria-expanded')) {
            event.currentTarget.setAttribute('aria-expanded', selected);
        } else {
            event.currentTarget.firstChild.setAttribute('aria-expanded', selectedValue);
        }


        if (!popover) {
            var popoverContent = this.getPopoverContent(module, variant);

            if (popoverContent) {
                var popoverHtml = $(this.popoverTemplate(config));
                var popoverType = (config.listType || 'default').replace(/[^a-zA-Z0-9]/g, '');

                popoverHtml.addClass('contexthub-popover-' + module.type.replace(/\./g, '-'));
                popoverHtml.addClass('listType--' + popoverType);
                popoverHtml.addClass('mode-' + variant);
                popoverHtml.appendTo(ContextHub.UI.Container.element);

                if (config.fullscreen) {
                    popoverHtml.find('.coral-Icon--fullScreen, [icon="fullScreen"]').click(function(thisEvent) {
                        this.onFullscreenClicked(module, thisEvent, variant);
                    }.bind(this));
                }

                ContextHub.UI.Container.fullscreen(true);

                popover = new CUI.Popover({
                    pointAt: view.find('.contexthub-module-button'),
                    element: popoverHtml
                });

                /* need to override default behaviour which would hide popover on blur - also when clicking an element inside popover */
                popover._focusOutHandler = function(thisEvent) {
                    $(thisEvent.currentTarget).removeClass('is-focused');
                    view.find('.contexthub-module-button').attr('aria-expanded', false);
                };

                popover.owner = module.uuid;
                popover.variant = variant;
                this.updatePopoverContent(popover, $(popoverContent));

                popover.on('hide', function() {
                    $(popoverHtml).remove();
                    popover = null;

                    /* stay in full screen mode if requested (leaving fullscreen will be handled manually) */
                    if (!$('body').hasClass('keep-full-screen')) {
                        ContextHub.UI.Container.fullscreen(false);
                    }
                });

                popover.show();
                view.data('popover', popover);

                event.stopPropagation();
            }
        }
    };

    /**
     * Called when the user clicks on the module's description ('editable' setting have to be set to true in order
     * to use this functionality). By default it renders a {@link CUI.Popover} with the key/value editing. Override
     * {@link ContextHub.UI.BaseModuleRenderer.moduleEditing} to provide custom behavior.
     *
     * @instance
     * @param {Object} module - the module that was clicked
     * @param {Event} event - the user event
     */
    ContextHub.UI.BaseModuleRenderer.prototype.onClickModuleDescription = function(module, event) {
        var config = $.extend({}, this.defaultConfig, module.config);
        var selected = !event.currentTarget.classList.contains('is-selected');
 
        event.currentTarget.setAttribute('aria-expanded', selected);

        this.moduleEditing(module, event, config);
    };

    ContextHub.UI.BaseModuleRenderer.prototype.postProcessPopoverContent = function(content) {
        /* set title on li element */
        $.each(content.find('[data-li-title]'), function(idx, element) {
            var title = ($(element).data('li-title') || '').replace(/^\/store/, '');
            $(element).removeAttr('data-li-title').closest('li').attr('title', title);
        });
    };

    /**
     * Allows to post process list context before generating html. This method have to be overwritten in order to do post processing.
     *
     * @param {Object} context
     * @returns {Object}
     */
    ContextHub.UI.BaseModuleRenderer.prototype.postProcessListContext = function(context) {
        return context;
    };

    /**
     *  Module editing feature. Override this method to provide a custom behavior.
     *
     * @param {Object} module - this module
     * @param {Object} event - user event
     * @param {Object} config - module config
     */
    ContextHub.UI.BaseModuleRenderer.prototype.moduleEditing = function(module, event, config) {
        var view = $(event.target).closest('.contexthub-module');
        var variant = 'module-editing';

        if (!popover) {
            var popoverContent = this.getPopoverContent(module, variant, { list: config.editable.key || null, listType: 'input' });
            var popoverHtml = $(this.popoverTemplate(config));
            var popoverType = (config.listType || 'default').replace(/[^a-zA-Z0-9]/g, '');

            popoverHtml.addClass('contexthub-popover-' + module.type.replace(/\./g, '-'));
            popoverHtml.addClass('listType--' + popoverType);
            popoverHtml.addClass('mode-' + variant);
            popoverHtml.appendTo(ContextHub.UI.Container.element);

            /* set focus in the input after clicking popover item */
            popoverHtml.click(function(thisEvent) {
                $(thisEvent.target).closest('li').find('input').focus();
            });

            popoverHtml.find('.coral-Icon--fullScreen, [icon="fullScreen"]').click(function(thisEvent) {
                this.onFullscreenClicked(module, thisEvent, variant);
            }.bind(this));

            ContextHub.UI.Container.fullscreen(true);

            popover = new CUI.Popover({
                pointAt: view.find(module.config.pointAt || '.contexthub-module-description'),
                element: popoverHtml
            });

            /* need to override default behaviour which would hide popover on blur - also when clicking an element inside popover */
            popover._focusOutHandler = function(thisEvent) {
                $(thisEvent.currentTarget).removeClass('is-focused');
                view.find(module.config.pointAt || '.contexthub-module-description').attr('aria-expanded', false);
            };

            popover.owner = module.uuid;
            popover.variant = variant;
            this.updatePopoverContent(popover, $(popoverContent));

            popover.on('hide', function() {
                $(popoverHtml).remove();
                popover = null;

                /* stay in full screen mode if requested (leaving fullscreen will be handled manually) */
                if (!$('body').hasClass('keep-full-screen')) {
                    ContextHub.UI.Container.fullscreen(false);
                }
            });

            popover.show();
            view.data('popover', popover);

            event.stopPropagation();
        }
    };

    /**
     * Called when the user clicks the fullscreen icon in the module. By default throws an exception as it is not
     * implemented.
     *
     * @instance
     * @param {Object} module the module on which the user clicked the fullscreen icon
     * @param {Event} event the user event
     * @param {String} [fullscreenVariant] - allows to distinguish what kind of fullscreen renderer should be used
     */
    ContextHub.UI.BaseModuleRenderer.prototype.onFullscreenClicked = function(module, event, fullscreenVariant) {
        (function() {})(module, event, fullscreenVariant);

        throw 'Override onFullscreen to add fullscreen support to your ' +
        'renderer (or set fullscreen to false in the config)';
    };

    /**
     * Called when the user clicks on an item in the list. By default throws an exception as it is not implemented.
     *
     * @instance
     * @param {Object} module the module that the list was configured for
     * @param {Number} position the position in the list of the item that was clicked
     * @param {Object} data the data that was specified for this item in the list
     * @param {Event} event the user event
     */
    ContextHub.UI.BaseModuleRenderer.prototype.onListItemClicked = function(module, position, data, event) {
        (function() {})(position, data, event);

        /* do not throw error if user didn't implement onListItemClicked, but requested dummy implementation */
        if ($.extend(true, { config: {} }, module).config.itemOnClickNoop) {
            return;
        }

        throw 'onListItemClicked not implemented by BaseModuleRenderer';
    };

    /**
     * Get the context for template resolution.  By default the context contains each mapped store's tree.
     *
     * @instance
     * @param config a previously-resolved config
     * @returns {Object} an object containing the context
     */
    ContextHub.UI.BaseModuleRenderer.prototype.getTemplateContext = function(config) {
        var context = {};

        if (config.storeMapping) {
            $.each(config.storeMapping, function(key, value) {
                var store = ContextHub.getStore(value);

                if (store) {
                    context[key] = store.getTree();
                } else {
                    ContextHub.console.log('Could not find store for mapping ' + key + ': ' + value);
                }
            });
        }

        return context;
    };

    /**
     * Get the content that should be displayed for this module (next to the image / icon). By default renders the
     * configured <code>template</code> with the configured <code>storeMapping</code>.
     *
     * @instance
     * @param {Object} module the module to get the content for
     * @returns {base.HandlebarsEnvironment.SafeString|string|null}
     */
    ContextHub.UI.BaseModuleRenderer.prototype.getContent = function(module) {
        var config = $.extend({}, this.defaultConfig, module.config);

        if (config.template) {
            var context = this.getTemplateContext(config);

            return new handlebars.SafeString(handlebars.compile(config.template)(context));
        }

        return null;
    };

    /**
     * If a popover is currently displayed return it, otherwise return <code>null</code>.
     *
     * @instance
     * @param {Object} [module] the module to get the popover for (return the global popover if null)
     * @returns {CUI.Popover|null}
     */
    ContextHub.UI.BaseModuleRenderer.prototype.getPopover = function(module) {
        if (!popover) {
            return null;
        }

        if (module && popover.owner !== module.uuid) {
            return null;
        }

        return popover;
    };

    /**
     * <p>
     * Get the content that should be displayed in the popover when the module is clicked. Override this method
     * to implement more sophisticated behavior. The default implementation can render two types of content:
     * </p>
     * <h3>Lists</h3>
     * <p>
     * If the configuration contains a <code>list</code> key it is rendered as a HTML list (<code>&lt;ul&gt;</code>). The
     * configuration value for the list should be an array of objects with the following keys:
     * </p>
     * <ul>
     *     <li><code>title</code> <em>mandatory</em> the text to display for this item</li>
     *     <li><code>image</code> <em>optional</em> a URL to an image that should be displayed on the left</li>
     *     <li><code>icon</code> <em>optional</em> a CUI icon class that should be displayed on the left;
     *         ignored if an image is specified</li>
     *     <li><code>selected</code> <em>optional</em> whether this item should be displayed as selected (see
     *         below)</li>
     *     <li><code>data</code> <em>optional</em> extra data that should be passed to
     *         {@link ContextHub.UI.BaseModuleRenderer#onListItemClicked|onListItemClicked}</li>
     * </ul>
     * <p>
     * By default, items that have <code>selected = true</code> are displayed with bold. Other options can be
     * specified by adding a <code>listType</code> key in your configuration with one of the following values:
     * </p>
     * <ul>
     *     <li><code>checkmark</code> - a checkmark icon is displayed next to selected items</li>
     *     <li><code>checkbox</code> - a checkbox is displayed next to all items, checked for those that are
     *         selected</li>
     *     <li><code>radio</code> - a radio button is displayed next to all items, checked for those that are
     *         selected</li>
     * </ul>
     *
     * <h3>Templates</h3>
     * <p>
     *     If the configuration contains a <code>popoverTemplate</code> key it is rendered as a Handlebars template with the
     *     configured <code>storeMapping</code>. Furthermore, if the template contains a form,
     *     {@link ContextHub.UI.BaseModuleRenderer#onSave|onSave} will be called when it is submitted and the popover will be hidden.
     * </p>
     *
     * @instance
     * @param {Object} module - the module for which to generate popover content
     * @param {String} [popoverVariant] - allows to distinguish what kind of popover renderer should be used
     * @param {Object} [configOverride] - config
     * @returns {jQuery|Element|string|null}
     */
    // eslint-disable-next-line complexity
    ContextHub.UI.BaseModuleRenderer.prototype.getPopoverContent = function(module, popoverVariant, configOverride) {
        var config = $.extend(true, {}, this.defaultConfig, module.config, configOverride);

        /* config merging can also merge the list - we don't want that */
        if (module.config && module.config.list) {
            config.list = module.config.list;
        }

        /* list items are stored in the persistence under listReference key */
        if (config.listReference) {
            var listReference = ContextHub.Utils.JSON.tree.sanitizeKey(config.listReference);

            if (listReference && listReference[0] !== 'store') {
                listReference.unshift('store');
            }

            listReference = listReference ? ('/' + listReference.join('/')) : null;
            config.list = ContextHub.getItem(listReference);
        }

        /* list is array */
        if (config.list) {
            var attachOnClick = true;
            var listType = config.listType;
            var itemTemplate;

            switch (listType) {
                case 'checkmark':
                    itemTemplate = ContextHub.UI.Templates.LIST_ITEM_CHECKMARK;
                    break;

                case 'checkbox':
                    itemTemplate = ContextHub.UI.Templates.LIST_ITEM_CHECKBOX;
                    break;

                case 'radio':
                    itemTemplate = ContextHub.UI.Templates.LIST_ITEM_RADIO;
                    break;

                case 'input':
                    itemTemplate = ContextHub.UI.Templates.LIST_ITEM_INPUT;
                    config.list = this.prepareGenericList(config.list, config);
                    attachOnClick = false;
                    break;

                case 'custom':
                    itemTemplate = config.listItemTemplate || $('<span/>').text('"listItemTemplate" not defined');
                    break;

                default:
                    itemTemplate = ContextHub.UI.Templates.LIST_ITEM_DEFAULT;
            }

            /* register desired item template */
            handlebars.registerPartial('item', itemTemplate);

            /* compile template */
            var template = handlebars.compile(ContextHub.UI.Templates.LIST);

            /* get list html */
            if (typeof this.postProcessListContext === 'function') {
                config = this.postProcessListContext(config);
            }

            var html = $(template(config));

            /* attach image loading error handler */
            if (config && config.imageErrorHandler) {
                html.find('img').one('error', config.imageErrorHandler);
            }

            /* persist changes if persistence keys were provided */
            html.find('input[data-persistence-key]')
                .on('blur', this.handleInputBlur.bind(this))
                .on('keydown', this.handleOnKeyPress.bind(this));

            /* attach row on-click */
            if (attachOnClick) {
                var handler = function(event) {
                    this.getPopover().hide();
                    var position = $(event.target).closest('li').data('position');
                    module.config = config;
                    this.onListItemClicked(module, position, config.list[position].data || {}, event);
                }.bind(this);
                  
                html.click('li', handler);
                  
                html.on("keydown", function(event) {
                    if(event.keyCode === 13 || event.keyCode === 32) {
                        handler(event);
                    }
                }.bind(this));
            }

            return html;
        } else if (config.popoverTemplate) {
            var context = this.getTemplateContext(config);
            var content = $(handlebars.compile(config.popoverTemplate)(context));
            var that = this;
            var form = content.is('form') ? content : content.find('form');

            if (form && form.length > 0) {
                form.on('submit', function(event) {
                    event.preventDefault();
                    that.onSave(module, this, event);
                    that.getPopover().hide();
                });
            }

            return content;
        }
        return null;
    };

    ContextHub.UI.BaseModuleRenderer.prototype.prepareGenericList = function(list, config) {
        var result = [];
        var data;
        var keys;

        /* it's already list */
        if (typeof list === 'object') {
            return list;
        }

        /* unsupported argument */
        if (typeof list !== 'string') {
            return [];
        }

        /* provided 'list' argument is in fact a path in ContextHub's persistence, where the data is stored - lets fetch it */
        var path = ContextHub.Utils.JSON.tree.sanitizeKey(list);

        if (path[0] !== 'store') {
            path = $.merge(['store'], path);
        }

        path = '/' + path.join('/');
        data = ContextHub.getItem(path) || [];
        delete data._;
        keys = ContextHub.Utils.JSON.tree.getKeys(data);

        /* create a fast lookup of unwanted and disabled for editing properties */
        var hiddenProperties = {};
        var disabledProperties = {};

        if (config.editable) {
            var createLookup = function(userList) {
                var result = {};
                var wildcard = {};

                $.each(userList || [], function(idx, key) {
                    var name = ContextHub.Utils.JSON.tree.sanitizeKey(key);

                    if (name) {
                        if (name[0] !== 'store') {
                            name.unshift('store');
                        }

                        name = '/' + name.join('/');

                        /* wildcard is: 'a/b/*' */
                        if (name.match(/\/\*$/)) {
                            wildcard[name.replace(/..$/, '')] = true;
                        } else {
                            result[name] = true;
                        }
                    }
                });

                result._wildcard = wildcard;

                return result;
            };

            hiddenProperties = createLookup(config.editable.hidden);
            disabledProperties = createLookup(config.editable.disabled);
        }

        var isOnTheList = function(key, lookup) {
            var isFound = lookup[key] === true;

            if (!isFound) {
                $.each(hiddenProperties._wildcard || {}, function(item) {
                    isFound = key.indexOf(item) === 0;
                    return isFound === false;
                });
            }

            return isFound;
        };

        /* converts data object { key1: value1, key2: value2 } into [ { key: key1, value: value1 }, { key: key2, value: value2 } ] */
        // eslint-disable-next-line consistent-return
        $.each(keys, function(idx, key) {
            var name = ContextHub.Utils.JSON.tree.sanitizeKey(key);

            if (typeof name === 'undefined') {
                return true;
            }

            /* having a key /foo/bar/qwerty, use 'qwerty' as a key name */
            name = name.pop();

            /* get value and convert js types to string */
            var value = ContextHub.Utils.JSON.tree.getItem(data, key);
            var type = typeof value;

            switch (type) {
                case 'boolean':
                    value = value ? 'true' : 'false';
                    break;

                case 'undefined':
                case 'null':
                    value = '';
                    break;

                default:
            }

            /* skip element as value type is not supported - only string or number is supported */
            if (typeof value === 'object') {
                return true;
            }

            var propertyKey = path + key;

            if (!isOnTheList(propertyKey, hiddenProperties)) {
                result.push({
                    key: propertyKey,
                    name: name,
                    value: value,
                    disabled: isOnTheList(propertyKey, disabledProperties)
                });
            }
        });

        return result;
    };

    ContextHub.UI.BaseModuleRenderer.prototype.handleInputBlur = function(event) {
        var input = $(event.currentTarget);
        var previousValue = input.data('previous-value');

        /* if it's null or undefined - use empty string instead */
        if (previousValue === null || (previousValue) === 'undefined') {
            previousValue = '';
        }

        /* convert to string */
        previousValue = '' + previousValue;
        var currentValue = input.val();

        if (previousValue !== currentValue) {
            var persistenceKey = input.data('persistence-key');

            input.data('previous-value', currentValue);

            if (persistenceKey) {
                ContextHub.setItem(persistenceKey, currentValue);
            }
        }
    };

    ContextHub.UI.BaseModuleRenderer.prototype.handleOnKeyPress = function(event) {
        var input = $(event.currentTarget);
        var previousValue = String(input.data('previous-value')).trim();

        if (event.keyCode === 13) {
            /* leave the input element once enter is pressed */
            input.blur();
        } else if (event.keyCode === 27) {
            /* set previous value and leave input */
            input
                .val(previousValue || '')
                .blur();
        }
    };

    /**
     * <p>
     *     Called when a popover form is submitted. By default it looks for elements with <code>data-store</code> and
     *     <code>data-property</code> attributes and saves their values in ContextHub. The <code>data-store</code> attribute should
     *     have a value that is contained in the configured <code>storeMapping</code>, i.e. not an actual store name.
     * </p>
     *
     * @instance
     * @see ContextHub.UI.BaseModuleRenderer#getPopoverContent
     * @param {Object} module the module for which to generate popover content
     * @param {HTMLFormElement} form the form which was submitted
     */
    ContextHub.UI.BaseModuleRenderer.prototype.onSave = function(module, form) {
        var config = $.extend({}, this.defaultConfig, module.config);

        $(form).find('[data-store][data-property]').each(function(i, element) {
            var $e = $(element);
            var storeName = config.storeMapping[$e.data('store')];
            var property = $e.data('property');
            var value = $e.val();

            if (storeName && property && value) {
                var store = ContextHub.getStore(storeName);
                if (store) {
                    store.setItem(property, value);
                }
            }
        });
    };

    /**
     * Hide the popover when the container is closed
     */
    ContextHub.eventing.on(ContextHub.Constants.EVENT_UI_CONTAINER_CLOSED, function () {
        if (popover) {
            popover.hide();
        }
    });

    ContextHub.UI.ModuleRenderer('contexthub.base', new ContextHub.UI.BaseModuleRenderer());

}(ContextHubJQ));

