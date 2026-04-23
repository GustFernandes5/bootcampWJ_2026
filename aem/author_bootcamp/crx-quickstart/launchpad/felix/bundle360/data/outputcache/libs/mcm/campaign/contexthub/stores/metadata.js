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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.campaign.metadata - store.campaign.metadata.js');

(function($, window) {
    'use strict';

    var defaultConfig = {
        service: {
            jsonp: false,
            ttl: 0,
            secure: 'auto',
            host: document.location.host,
            port: 80,
            path: Granite.HTTP.externalize(Granite.HTTP.getPath() + '/_jcr_content.campaign.metadata.json')
        },
        persistence: ContextHub.Utils.Persistence({mode: ContextHub.Utils.Persistence.Modes.WINDOW})
    };

    var campaignTag = $('#campaignContextHub');
    if (campaignTag.length) {
        // set method
        defaultConfig.service.method = campaignTag.data('metadata-method') || 'GET';
        var path = campaignTag.data('path');
        if (path) {
            defaultConfig.service.path = Granite.HTTP.externalize(path + '/_jcr_content.campaign.metadata.json');
        }
    }

    var MetadataStore = function(name, config) {
        this.config = $.extend(true, {}, defaultConfig, config);
        this.dataAvailable = false;

        this.init(name, this.config);

        // reset data without triggering events to avoid expensive cleanup in
        // queryService when there is a lot of metadata (see CQ-74497)
        this.setItem('/', {}, { silent: true });

        this.queryService(true);
    };

    ContextHub.Utils.inheritance.inherit(MetadataStore, ContextHub.Store.JSONPStore);

    $.extend(MetadataStore.prototype, {

        isOldMetaDataFormat: function() {
            var version = this.getItem('/_/version');
            return !!version && version === 1 ;
        },

        isDataAvailable: function () {
            return this.dataAvailable;
        },

        /**
         * Returns the JSON defining a metadata variable.
         *
         * @param id the id of the metadata variable (e.g. context.profile.email)
         */
        getMetadataVariable: function (id) {

            function _get(json, id) {
                var pos = id.indexOf('.');
                if (pos == -1) {
                    pos = id.length;
                }
                var key = id.substring(0, pos);
                if (!json.hasOwnProperty(key)) {
                    return null;
                }

                if (pos == id.length) {
                    return json[key];
                }
                return _get(json[key].content, id.substring(pos + 1));
            }

            return _get(this.getTree(), id);
        },

        /**
         * Returns a filtered version of the metadata tree. The supplied filter function is called
         * for every object in the tree representing a metadata variable.
         *
         * @param include a filter function expecting one parameter - the JSON object representing the metadata
         *                variable - and returning true for variables include, false for ones to filter out
         */
        getFilteredTree: function (filter) {

            function _filter(data) {
                for (var key in data) {
                    if (!data.hasOwnProperty(key)) {
                        continue;
                    }
                    if (data[key].type && !filter(data[key])) {
                        delete data[key];
                    } else if(data[key].content) {
                        data[key].content = _filter(data[key].content);
                        // filter items for which all children got filtered out
                        var empty = true;
                        for (var name in data[key].content) {
                            if (data[key].content.hasOwnProperty(name)) {
                                empty = false;
                                break;
                            }
                        }
                        if (empty) {
                            delete data[key];
                        }
                    }
                }
                return data;
            }

            var tree = $.extend(true, {}, this.getTree());
            return _filter(tree);
        },

        /**
         * Helper function converting the supplied metadata to the format required to feed a ColumnView widget.
         */
        convertToColumnViewFormat: function (metadata) {

            // icons used for the column view items
            var iconVariableGroup = 'tags';
            var iconVariable = 'tag'

            function _convert(data, id) {
                // store all metadata objects in an array
                var objs = [];
                for (var key in data) {
                    if (data.hasOwnProperty(key)) {
                        objs.push(data[key]);
                        // store key in object, we need it later
                        data[key].key = key;
                    }
                }

                // sort objects by their order property (if available), else by their label
                objs.sort(function (obj1, obj2) {
                    if (obj1.hasOwnProperty('order') && obj2.hasOwnProperty('order')) {
                        return (obj1.order < obj2.order ? -1 : 1);
                    }
                    if (obj1.hasOwnProperty('order')) {
                        return 1;
                    }
                    return obj1.label.localeCompare(obj2.label);
                });

                // convert objects to the ColumnView format and call recursively
                var items = [];
                for (var i = 0; i < objs.length; i++) {
                    var obj = objs[i];
                    var href = id + (id? '.' : '') + obj.key;
                    var item = {
                        '_links': {
                            'self': {
                                'href': href,
                                'title': obj.label
                            }
                        },
                        'properties': {}
                    };
                    if (obj.tag) {
                        item.value = obj.tag;
                    }
                    if (obj.type) {
                        item.type = obj.type;
                    }
                    if (obj.content) {
                        item.icon = iconVariableGroup;
                        item.hasChildren = true;
                        var subItems = _convert(obj.content, href);
                        if (!subItems.length) {
                            continue;
                        }
                        item._embedded = {
                            'items': subItems
                        }
                    } else {
                        item.icon = iconVariable;
                    }
                    items.push(item);
                }
                return items;
            }

            return {
                _links: { self: { href: 'foo' } },
                _embedded: { items: _convert(metadata, '') }
            };
        },

        successHandler: function(response) {
            if (response) {
                this.dataAvailable = true;
                var version;
                if (response.hasOwnProperty("schema")) {
                    version = 1;
                } else {
                    version = 2;
                }
                this.setItem('/_/version', version);
                this.setItem('/', response);
            }

            return response;
        },

        failureHandler: function(error) {
            ContextHub.console.log('Error while getting mcm campaign metadata information:', error);
        }
    });

    ContextHub.Utils.storeCandidates.registerStoreCandidate(MetadataStore, 'campaign.metadata', 0, function () {
        return (campaignTag.length > 0 && !!(campaignTag.attr('data-register')));
    });

}(ContextHubJQ, window));
