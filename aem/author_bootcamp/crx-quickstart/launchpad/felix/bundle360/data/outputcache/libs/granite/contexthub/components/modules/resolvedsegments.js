/*
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2017 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by all applicable intellectual property
 * laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

(function($) {
    'use strict';

    var GraniteHelpers = $.extend(true, {
        HTTP: {
            externalize: function(url) { return url; }
        }
    }, window.top.window.Granite);

    var getFilteredSegmentsList = function(segmentsList, accessiblePaths) {
        var filteredSegmentsList = [];
        $.each(segmentsList, function(i, segment) {
            var segmentSrcPath = segment.path.substr(0, segment.path.lastIndexOf("/"));
            if (accessiblePaths.indexOf(segmentSrcPath) > -1) {
                filteredSegmentsList.push(segment);
            }
        });
        return filteredSegmentsList;
    };

    var numberToWords = function(number) {
        var result;
        number = parseInt(number) || 0;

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

    var ResolvedSegmentsRenderer = function() {
        this.isAccessInfoRequested = false;
        this.isAccessInfoComplete = false;
    };

    ContextHub.Utils.inheritance.inherit(ResolvedSegmentsRenderer, ContextHub.UI.BaseModuleRenderer);

    ResolvedSegmentsRenderer.prototype.defaultConfig = {
        icon: "coral-Icon--targeted",
        title: "Resolved Segments",
        clickable: true,
        listReference: "/store/segmentation/segments",
        listType: "custom",
        storeMapping: {
            s: "segmentation"
        },
        template: "<p class=\"contexthub-module-line1\">Resolved Segments</p><p class=\"contexthub-module-line2\">{{s.summary}}</p>",
        listItemTemplate: "<span>{{label}}</span>",
        itemOnClickNoop: true,
        isFilteredByAccessiblePaths: false
    };

    ResolvedSegmentsRenderer.prototype.render = function(module) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);

        // fetch accessible path info on first module render and force re-render
        if (config.isFilteredByAccessiblePaths && !this.isAccessInfoRequested) {
            var audiencesServletUrl = GraniteHelpers.HTTP.externalize(ContextHub.Paths.CONTEXTHUB_PATH + ".audienceslistings.json");
            var resourcePath = ContextHub.Paths.RESOURCE_PATH;
            var brand = "";
            if (resourcePath && resourcePath.split("/").length > 1) {
                brand = resourcePath.split("/")[2];
            }

            this.accessiblePaths = [];
            this.isAccessInfoRequested = true;

            $.ajax(audiencesServletUrl, {
                data: {
                    brand: brand
                },
                cache: false,
                dataType: "json"
            }).then(function (data) {

                var paths = [];
                if (data.hasOwnProperty("items")) {
                    $.each(data.items, function(i, item) {
                        if (item.hasOwnProperty("path")) {
                            paths.push(item.path);
                        }
                    });
                }

                this.accessiblePaths = paths;
                this.isAccessInfoComplete = true;

                ContextHub.UI.Container.render();

            }.bind(this));
        }
        return this.uber("render", module);
    };

    ResolvedSegmentsRenderer.prototype.postProcessListContext = function(context) {
        if (context.listReference && context.isFilteredByAccessiblePaths) {
            var listReference = ContextHub.Utils.JSON.tree.sanitizeKey(context.listReference);
            var allSegmentsList = [];
            var filteredSegmentsList = [];

            if (listReference && listReference[0] !== "store") {
                listReference.unshift("store");
            }
            listReference = listReference ? ('/' + listReference.join('/')) : null;
            allSegmentsList = ContextHub.getItem(listReference);

            context.list = getFilteredSegmentsList(allSegmentsList, this.accessiblePaths);
        }
        return context;
    };

    ResolvedSegmentsRenderer.prototype.getTemplateContext = function(config) {
        var context = {};
        if (config.storeMapping) {
            $.each(config.storeMapping, function(key, value) {
                var store = ContextHub.getStore(value);

                if (store) {
                    context[key] = store.getTree();

                    if (config.isFilteredByAccessiblePaths && context[key].segments && context[key].summary) {
                        if (this.isAccessInfoComplete) {
                            var filteredSegmentsList = getFilteredSegmentsList(context[key].segments, this.accessiblePaths);
                            context[key].summary = numberToWords(filteredSegmentsList.length);
                        }
                        else {
                            context[key].summary = "";
                        }
                    }
                }
                else {
                    ContextHub.console.log('Could not find store for mapping ' + key + ': ' + value);
                }
            }.bind(this));
        }

        return context;
    };

    ContextHub.UI.ModuleRenderer('granite.resolvedsegments', new ResolvedSegmentsRenderer());

}(ContextHubJQ));