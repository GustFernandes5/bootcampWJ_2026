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
 * {@see window.injectContextHubUI}
 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.ui.inject - ContextHub.UI.inject.js');

(function($) {
    'use strict';

    /** keep it in sync with {@see ContextHub.Constants.EVENT_NAMESPACE} */
    var CONTEXTHUB_EVENT_NAMESPACE = 'ch';

    /** keep it in sync with {@see ContextHub.Constants.EVENT_UI_INITIALIZED} */
    var EVENT_UI_INITIALIZED = 'ui-initialized';

    /** keep it in sync with {@see ContextHub.Constants.EVENT_UI_CONTAINER_ADDED} */
    var EVENT_UI_CONTAINER_ADDED = 'ui-container-added';

    /* ContextHub's UI iframe */
    var CONTEXTHUB_UI_IFRAME_ID = 'contexthub-ui-iframe';

    /**
     * @typedef {Object} InjectContextHubOptions
     * @property {String} address
     * @property {String} display
     */

    /**
     * Creates iframe, loads scripts/styles inside and adds the iframe to the targetDocument. Also 'onReady'
     * is called once container is being added to the page.
     *
     * @param {HTMLDocument|HTMLElement} targetDocument - html element where iframe should be appended
     * @param {ContextHub} ContextHub - ContextHub
     * @param {Array} scripts - list of scripts to include in the iframe
     * @param {Array} styles - list of styles to include in the iframe
     * @param {InjectContextHubOptions} options - options
     * @param {Function} [onReady] - function called once ContextHub injection to the iframe is done
     */
    window.injectContextHubUI = function(targetDocument, ContextHub, scripts, styles, options, onReady) {
        onReady = onReady || function() {};

        /* default settings, will be overlaid with user provided settings */
        options = $.extend(true, {
            address: 'about:blank',
            display: 'block',
            top: 0
        }, options);

        /* remove any element with ContextHub's id */
        $(targetDocument).find('#' + CONTEXTHUB_UI_IFRAME_ID).remove();

        /* create new iframe */
        var $iframe = $('<iframe/>')
            .attr({
                id: CONTEXTHUB_UI_IFRAME_ID,
                src: options.address
            })
            .css({
                border: 'none',
                position: 'fixed',
                width: '100%',
                height: '0px',
                left: 0,
                top: options.top,
                zIndex: options.zIndex,
                display: options.display || 'auto',
                transition: 'left 0.5s'
            });

        /* when iframe gets loaded */
        $iframe.on('load', function() {
            var iframe = $iframe[0];
            var iframeDoc = iframe.contentDocument;

            /* add ContextHub alias */
            iframe.contentWindow.ContextHub = ContextHub;

            /* load scripts */
            $.each(scripts, function(idx, scriptSrc) {
                var script = iframeDoc.createElement('script');

                script.type = 'text/javascript';
                script.src = scriptSrc;
                script.async = false;

                iframeDoc.head.appendChild(script);
            });

            /* load styles */
            $.each(styles, function(idx, styleHref) {
                var link = iframeDoc.createElement('link');

                link.rel = (styleHref.slice(-5) === '.less') ? 'stylesheet/less' : 'stylesheet';
                link.type = 'text/css';
                link.href = styleHref;

                iframeDoc.head.appendChild(link);
            });
        });

        /* is document ready? append iframe with ContextHub's UI container */
        if (targetDocument.body) {
            $(targetDocument.body).find('.header-main').append($iframe);
        } else {
            /* if not, wait with inclusion */
            $(targetDocument).ready(function() {
                $(targetDocument.body).append($iframe);
            });
        }

        /* create alias in ContextHub namespace to the UI iframe */
        ContextHub.UIFrame = $iframe;

        /* creates alias to ContextHub namespace in top window */
        $(window).one(CONTEXTHUB_EVENT_NAMESPACE + '-' + EVENT_UI_INITIALIZED, function(ev, data) {
            /* get the ContextHub UI API from the event data */
            // todo: get UI from eventData
            var UI = $.extend(true, { data: [{}] }, data).data[0].UI;

            if (UI) {
                window.top.ContextHub = ContextHub;
                window.top.ContextHub.UI = ContextHub.UI || UI;
            }
        });

        /* call onReady() once ContextHub's UI container inclusion to the iframe is done */
        $(window).on(CONTEXTHUB_EVENT_NAMESPACE + '-' + EVENT_UI_CONTAINER_ADDED, function() {
            if (window.ContextHub && ContextHub.UI) {
                /* call user provided onReady function and pass options object */
                onReady(ContextHub.UI, this.options || {});

                /* was the ContextHub expanded before page reload? */
                var containerExpanded = ContextHub.persistence.getItem(ContextHub.Constants.IS_CONTAINER_EXPANDED);

                ContextHub.UI.Container.toggle({ state: containerExpanded });
            } else {
                ContextHub.console.error('ContextHub UI initialization failed!');
            }
        }.bind({ options: options }));
    };

})(ContextHubJQ);
