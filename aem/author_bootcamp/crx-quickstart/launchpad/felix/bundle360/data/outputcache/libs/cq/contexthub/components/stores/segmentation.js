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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.aem.segmentation - store.segmentation.js');

(function ($) {
    'use strict';

    /* default configuration */
    var defaultConfig = {
        service: {
            script: true,
            timeout: 3000,
            path: window.ContextHub.Paths.SEGMENTATION_PATH + '.seg.js'
        }
    };

    /**
     * Initializes Segmentation Store.
     *
     * @constructor
     * @extends ContextHub.Store.PersistedJSONPStore
     * @param {String} name - store name
     * @param {Object} config - config
     */
    var SegmentationStore = function(name, config) {
        this.config = $.extend(true, {}, defaultConfig, config);
        this.init(name, this.config);

        /* check resolved segments now */
        this.refreshData();

        /* listen to SegmentEngine updates */
        ContextHub.eventing.on(ContextHub.Constants.EVENT_SEGMENT_UPDATED, function() {
            requestAnimationFrame(this.refreshData.bind(this));
        }.bind(this));

        /* do not fetch segment definitions if opt-out cookie is set */
        if (ContextHub.isOptedOut()) {
            /* announce readiness immediately */
            this.announceReadiness();
        } else {
            /* load the segments */
            this.reloadSegments();
        }
    };

    /* inherit from ContextHub.Store.PersistedJSONPStore */
    ContextHub.Utils.inheritance.inherit(SegmentationStore, ContextHub.Store.PersistedJSONPStore);

    /**
     * Unregisters all segments, fetches and registers current segments.
     *
     * @param {Boolean} [keepRemainingData]
     */
    SegmentationStore.prototype.reset = function(keepRemainingData) {
        ContextHub.SegmentEngine.SegmentManager.unregisterAllSegments();
        this.uber('reset', keepRemainingData);
    };

    /**
     * Performs a query to remote service if opt-out cookie is not set.
     *
     * @this ContextHub.Store.JSONPStore
     * @param {Boolean} reload
     */
    SegmentationStore.prototype.queryService = function(reload) {
        if (ContextHub.isOptedOut()) {
            return;
        }

        this.uber('queryService', reload);

    };

    /**
     * Reloads the segments.
     */
    SegmentationStore.prototype.reloadSegments = function() {
        this.reset();
    };

    /**
     * Describes number of resolved segments.
     *
     * @private
     * @param {Number} number - number
     * @return {String}
     */
    var numberToWords = function(number) {
        var result;
        number = parseInt(number, 10) || 0;

        if (number <= 0) {
            result = 'No segment';
        } else if (number <= 5) {
            result = number + ' segment' + (number > 1 ? 's' : '');
        } else {
            var around = Math.floor(number / 5) * 5;
            result = (number === around ? '' : 'More than ') + around + ' segments';
        }

        return result;
    };

    /**
     * Creates fresh list of resolved segments in SegmentEngine.
     *
     * @returns {Array} - list of resolved segments
     */
    SegmentationStore.prototype.refreshData = function() {
        var resolvedSegments = [];
        var counter;

        /* iterate over resolved segments list and prepare popover list */
        $.each(ContextHub.SegmentEngine.getResolvedSegments(), function(idx, segment) {
            var segmentPath = segment.getPath();

            if (segmentPath) {
                var segmentUrl = segmentPath + '.html';

                var item = {
                    label: segment.getTitle() || segment.getName() || segmentPath,
                    link: segmentUrl,
                    path: segmentPath
                };

                resolvedSegments.push(item);
            }
        });

        /* store list in persistence */
        counter = resolvedSegments.length;
        this.setItem('segments', resolvedSegments);
        this.setItem('summary', numberToWords(counter));

        return resolvedSegments;
    };

    /**
     * Alias. Returns resolved segments. {@see ContextHub.SegmentEngine.SegmentManager.getResolvedSegments}
     */
    SegmentationStore.prototype.getResolvedSegments = function() {
        return ContextHub.SegmentEngine.SegmentManager.getResolvedSegments();
    };

    /**
     * Alias. Returns unresolved segments. {@see ContextHub.SegmentEngine.SegmentManager.getUnresolvedSegments}
     */
    SegmentationStore.prototype.getUnresolvedSegments = function() {
        return ContextHub.SegmentEngine.SegmentManager.getUnresolvedSegments();
    };

    /* register the store */
    ContextHub.Utils.storeCandidates.registerStoreCandidate(SegmentationStore, 'aem.segmentation', 0, function() {
        return !!ContextHub.SegmentEngine;
    });

}(ContextHubJQ));
