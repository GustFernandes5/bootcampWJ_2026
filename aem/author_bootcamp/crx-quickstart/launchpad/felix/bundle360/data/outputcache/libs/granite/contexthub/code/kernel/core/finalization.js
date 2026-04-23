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

/* eslint new-cap: 0 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.finalize - ContextHub.store-initialization.js');

(function($, window) {
    'use strict';

    /* helpers */
    var ns = ContextHub;
    var config = window.ContextHubKernelConfig || {};
    var totalDuration = ns.Shared.timers.start();

    /* registering configured stores */
    ns.console.log(ns.Shared.timestamp(), '[+] starting registration and initialization of the stores');

    $.each(config.stores || {}, function(name, definition) {
        /* get store implementation */
        var implementation = ns.Utils.storeCandidates.getStoreFromCandidates(definition);

        /* register if implementation is provided */
        if (implementation) {
            /* we have to use try/catch to catch errors per store */
            try {
                var storeDuration = ns.Shared.timers.start();
                var timestamp = ns.Shared.timestamp();

                /* register store and apply config */
                ns.registerStore(name, new implementation(name, definition.config));
                ns.console.log(timestamp, '[+] initializing "' + name + '" store (' + ns.Shared.timers.finish(storeDuration) + 'ms)');
            } catch (error) {
                ns.console.error('Store "' + definition.type + '" (', implementation, ') could not be initialized:', error);
            }
        }
    });

    /* all stores got initialized */
    ns.console.log(ns.Shared.timestamp(), '[+] all stores initialized (' + ns.Shared.timers.finish(totalDuration) + 'ms)');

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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.finalize - ContextHub.finalization.js');

/* unload handler */
var unloadEverything = function() {
    if (!window.ContextHub) {
        return;
    }

    /* eventing */
    ContextHub.eventing.disableEventing();
    ContextHub.eventing.unbindAllHandlers();

    /* segmentation */
    if (ContextHub.SegmentEngine) {
        ContextHub.SegmentEngine.SegmentManager.unregisterAllSegments();
        ContextHub.SegmentEngine.ScriptManager.unregisterAllScripts();
    }

    /* ui */
    var frame = ContextHub.UIFrame && ContextHub.UIFrame[0].contentWindow;

    if (frame && frame.ContextHubJQ) {
        frame.ContextHubJQ('*').off();
        frame.ContextHubJQ('html').remove();
    }

    /* references */
    if (frame) {
        delete frame.$;
        delete frame.ContextHubJQ;
    }

    delete window.ContextHubJQ;
    delete top.window.ContextHubJQ;
    delete top.window.ContextHub;
};

/* attach unload handlers */
window.onbeforeunload = unloadEverything;

if (window.top !== window) {
    window.top.onbeforeunload = unloadEverything;
}

ContextHub.eventing.on('ui-initialized', function() {
    var frame = ContextHub.UIFrame && ContextHub.UIFrame[0];

    if (frame) {
        frame.contentWindow.onbeforeunload = unloadEverything;
    }
}, 'unload-handler', true);

/* do not add code below this line */
ContextHub.console.timeStamp('contexthub.stop');
ContextHub.console.timeEnd('contexthub.js');

