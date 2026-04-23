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

(function($) {
    'use strict';

    /** keep it in sync with {@see ContextHub.Constants.EVENT_NAMESPACE} */
    var CONTEXTHUB_EVENT_NAMESPACE = 'ch';

    /** keep it in sync with {@see ContextHub.Constants.EVENT_UI_INITIALIZED} */
    var EVENT_UI_INITIALIZED = 'ui-initialized';

    /* authoring layer activation event */
    var EVENT_AUTHORING_LAYER_ACTIVATED = 'cq-layer-activated';

    /* authoring event requesting ContextHub's UI toggle */
    var EVENT_AUTHORING_CONTEXTHUB_TOGGLE = 'cq-contexthub-toggle';

    /* emulator bar toggle event */
    var EVENT_AUTHORING_EMULATOR_BAR_TOGGLE = 'cq-emulatorbar-toggle';

    /** event to signal the authoring that contexthub is available to be accessed - keep in sync with ui.globalBar.js */
    var EVENT_AUTHORING_CONTEXTHUB_INIT = 'ch-authoring-hook';

    /* authoring toolbar */
    var AUTHORING_SELECTOR = '.editor-GlobalBar';

    /* ContextHub toggle button */
    var CONTEXTHUB_TOGGLE_BUTTON = '.js-editor-ContextHubTrigger';

    /* emulator toggle button */
    var EMULATOR_TOGGLE_BUTTON = '.js-editor-EmulatorBar-toggle';

    /* page content */
    var PAGE_CONTENT_SELECTOR = '.editor-panel-content-with-header';

    /* 'Preview' layer */
    var LAYER_PREVIEW = 'Preview';

    /* unified shell iframe */
    var unifiedShellFrame = window.parent.document.querySelector(".exc-core-sandbox iframe, #exc iframe");

    /* show/hide ContextHub UI toggle button in authoring toolbar */
    var toggleContextHubButton = function(makeVisible) {
        $(document).trigger($.Event(EVENT_AUTHORING_CONTEXTHUB_INIT, {
            visible: makeVisible
        }));
    };

    var uiAdjustment = function(ev) {
        /* check if the object is already set */
        var UI = window.ContextHub && ContextHub.UI;

        /* otherwise, get UI API from the event data */
        if (!UI && ev) {
            UI = $.extend(true, { data: { data: [ {} ] } }, ev.originalEvent).data.data[0].UI;
        }

        if (UI) {
            var makeVisible = Granite.author.layerManager.getCurrentLayerName() === LAYER_PREVIEW;

            UI.Properties.set('IFRAME_TOP_MARGIN', function() {
                /* check height of all visible elements marked with authoring selector */
                var heights = $(AUTHORING_SELECTOR + ':visible').map(function() {
                    return $(this).height() || 0;
                }).get();

                /* insert a result with 0px height (just in case no toolbar was found) */
                heights.push(0);

                /* return height of the heights element found */
                return Math.max.apply(null, heights);
            });

            UI.Properties.set('VISIBLE', makeVisible);
            UI.Properties.set('PAGE_CONTAINER', $(PAGE_CONTENT_SELECTOR));
            UI.Properties.set('HIDE_CONTAINER_DRAWER', true);

            /* show/hide ContextHub UI toggle button in authoring toolbar */
            toggleContextHubButton(makeVisible);
        }
    };

    var authoringLayerActivated = function(ev) {
        /* ContextHub's UI should be visible only in 'Preview' layer */
        var makeVisible = ev.layer === LAYER_PREVIEW;
        var inUnifiedShell = !!unifiedShellFrame;
        var unifiedShellDocument = unifiedShellFrame && unifiedShellFrame.contentWindow && unifiedShellFrame.contentWindow.document;
        window.ContextHub = window.ContextHub || window.parent.ContextHub;

        /* only if UI is loaded */
        if (window.ContextHub && ContextHub.UI) {
            var doc = inUnifiedShell ? unifiedShellDocument : document;

            /* is container expanded? */
            var isExpanded = !!ContextHub.persistence.getItem(ContextHub.Constants.IS_CONTAINER_EXPANDED);

            /* show / hide iframe */
            ContextHub.UI.Properties.set('VISIBLE', makeVisible);

            /* reload properties, but only if iframe is attached to the document (not always the case - for example when reloading page) */
            if ($.contains(doc.documentElement, (ContextHub.UIFrame || [])[0])) {
                ContextHub.UI.Container.toggle({ state: isExpanded, noTransition: true });
            }

            /* show/hide ContextHub UI toggle button in authoring toolbar */
            toggleContextHubButton(makeVisible);
        }
    };

    var uiToggle = function() {
        var currentTimestamp = +new Date();
        this.toggleTimestamp = this.toggleTimestamp || 0;
        window.ContextHub = window.ContextHub || window.parent.ContextHub;

        /* allow toggling not often than @transition-time + 30ms, as it will interrupt transition and leave it unfinished */
        if (window.ContextHub && ContextHub.UI && ((currentTimestamp - this.toggleTimestamp) > 230)) {
            var emulatorToggle = $(AUTHORING_SELECTOR + ' ' + EMULATOR_TOGGLE_BUTTON);
            var uiVisible = ContextHub.UI.Container.isExpanded();
            this.toggleTimestamp = currentTimestamp;

            /* hide emulator before showing ContextHub UI */
            if (emulatorToggle.hasClass('is-selected') && !uiVisible) {
                emulatorToggle.click();
            }

            ContextHub.UI.Container.toggle();
        }
    };

    var emulatorBarToggle = function(event, data) {
        var emulatorVisible = data && data.isOpen;

        if (emulatorVisible && window.ContextHub && ContextHub.UI && ContextHub.UI.Container.isExpanded()) {
            $(AUTHORING_SELECTOR + ' ' + CONTEXTHUB_TOGGLE_BUTTON).removeClass('is-selected');
            ContextHub.UI.Container.toggle();
        }
    };

    var toggleButtonHighlight = function() {
        if (window.ContextHub && ContextHub.UI) {
            $(AUTHORING_SELECTOR + ' ' + CONTEXTHUB_TOGGLE_BUTTON).toggleClass('is-selected', ContextHub.UI.Container.isExpanded());
        }
    };

    var eventSelector = '.authoring-hook';

    var bindHandler = function(handle, eventName, handler) {
        var name = eventName + eventSelector;

        /* attach handler */
        handle
            .off(name)
            .on(name, handler);
    };

    /* event channel */
    var channel = $(window);

    /* set properties - when ContextHub UI is loaded, but not yet displayed */
    var uiReadyEvent = CONTEXTHUB_EVENT_NAMESPACE + '-' + EVENT_UI_INITIALIZED;

    if (window.ContextHub && ContextHub.eventing.alreadyTriggered(uiReadyEvent)) {
        uiAdjustment();
    } else {
        bindHandler(channel, uiReadyEvent, uiAdjustment);
    }

    /* listen to events triggered by authoring - layer activation */
    bindHandler(channel, EVENT_AUTHORING_LAYER_ACTIVATED, authoringLayerActivated);

    /* request from authoring to open/close ContextHub's UI in a toggle mode */
    bindHandler(channel, EVENT_AUTHORING_CONTEXTHUB_TOGGLE, uiToggle);

    /* listen to emulator-bar notifications (hide ContextHub UI when emulator bar gets displayed) */
    bindHandler(channel, EVENT_AUTHORING_EMULATOR_BAR_TOGGLE, emulatorBarToggle);

    /* highlight ContextHub toggle button when container is expanded */
    bindHandler(unifiedShellFrame ? $(window.parent) : channel, 'ch-ui-container-opened ch-ui-container-closed', toggleButtonHighlight);

}(jQuery));
