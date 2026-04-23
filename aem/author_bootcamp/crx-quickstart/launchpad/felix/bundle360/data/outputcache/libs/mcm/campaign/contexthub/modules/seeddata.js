/*
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2015 Adobe Systems Incorporated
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

;(function($) {
    'use strict';

    var seedStore;
    var metadataStore;

    function getDisplayValue (key) {
        var value = seedStore.getItem(key);
        var metadata = metadataStore.getMetadataVariable(key.replace(/\//g, '.'));
        if (!metadata) {
            return value;
        }
        if (metadata.type == 'boolean') {
            if (value == '1') {
                return 'true';
            } else {
                return 'false';
            }
        } else if (metadata.type == 'date') {
            return new Date(value).toLocaleDateString();
        } else if (metadata.type == 'byte' && metadata.values && metadata.values[value]) {
            return metadata.values[value].label;
        }
        return value;
    }

    function getLabel (key) {
        var metadata = metadataStore.getMetadataVariable(key.replace(/\//g, '.'));
        if (metadata && metadata.label) {
            return metadata.label;
        }
        var i = key.lastIndexOf('/');
        return i > 0 ? key.substring(i + 1) : key;
    }

    /**
     * Returns a list based on all the properties of the given {@code raw} object
     *
     * @param {Object} raw - The object to create a list of entries from
     * @param {string} path - The current path in the tree structure
     * @returns {Array} - The formatted list of entries
     */
    function getListRecursive (raw, path) {
        var list = [];
        for (var key in raw) {
            var currentPath = path + '/' + key;
            if (raw[key]) {
                if (typeof raw[key] === 'object') {
                    list = list.concat(getListRecursive(raw[key], currentPath));
                } else {
                    list.push({
                        disabled: true,
                        name:  ContextHub.I18n.get(getLabel(currentPath)),
                        key: currentPath,
                        value: getDisplayValue(currentPath)
                    });
                }
            }
        }

        return list;
    }

    /**
     * Returns the flattened list of formatted entries
     *
     * @param {Object} storeMapping - Key value pair of stores
     * @returns {Array} - The flattened and formatted list of entries
     */
    function getList (storeMapping) {
        if (storeMapping && storeMapping.campaign) {
            if (!seedStore) {
                seedStore = ContextHub.getStore(storeMapping.campaign);
            }

            if (!metadataStore) {
                metadataStore = ContextHub.getStore(storeMapping.metadata);
            }

            var list = [];
            if (seedStore && metadataStore.isDataAvailable()) {
                var seedData = seedStore.getTree();
                for (var key in seedData) {
                    if (seedData.hasOwnProperty(key)) {
                        list = list.concat(getListRecursive(seedData[key], key));
                    }
                }
            }
        }

        return list;
    }

    var CampaignRenderer = function () {
    };

    ContextHub.Utils.inheritance.inherit(CampaignRenderer, ContextHub.UI.BaseModuleRenderer);

    CampaignRenderer.prototype.defaultConfig = {
        icon: "coral-Icon--adobeCampaign",
        title: "Adobe Campaign",
        clickable: true,
        editable: false,
        storeMapping: {
            profile: "profile",
            campaign: "seeddata",
            metadata: "metadata"
        },
        template: '<p class="contexthub-module-line1">{{i18n "Adobe Campaign"}}</p>' +
        '{{#if profile.campaign.seedId}}' +
            '<p class="contexthub-module-line2">{{profile.displayName}}</p>' +
        '{{else}}' +
            '<p class="contexthub-module-line2">-</p>' +
        '{{/if}}',
        listType: "input"
    };

    CampaignRenderer.prototype.render = function(module) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);
        config.list = getList(config.storeMapping);
        module.config = config;

        config.clickable = config.list && config.list.length > 0;

        return this.uber('render', module);
    };

    CampaignRenderer.prototype.getPopoverContent = function(module) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);
        config.list = getList(config.storeMapping);

        if (!config.list || config.list.length < 1) {
            return;
        }

        module.config = config;

        return this.uber('getPopoverContent', module);
    };

    // Check if the content contains the campaign meta tag
    // ContextHub and the current page content live into two separate iFrames
    var campaignTag = $(window.top.document).find('#ContentFrame').contents().find('#campaignContextHub').eq(0);
    if (campaignTag.length > 0 && !!(campaignTag.attr('data-register'))) {
        ContextHub.UI.ModuleRenderer("campaign.seeddata", new CampaignRenderer());
    }

}(ContextHubJQ));