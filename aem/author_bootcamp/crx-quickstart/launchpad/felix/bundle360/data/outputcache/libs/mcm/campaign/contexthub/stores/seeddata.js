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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.campaign.seeddata - store.campaign.seeddata.js');

(function($, window) {
    'use strict';

    var hasSeedId = false;
    var regex = new RegExp(/(^[a-zA-Z0-9\/_-]+)*(\.[a-zA-Z]+)?/);
    var match = regex.exec(document.location.pathname);
    var path = '';
    if (match) {
        path = match[1] + '/_jcr_content.campaign.seeddata.json';
    }

    var defaultConfig = {
        service: {
            jsonp: false,
            ttl: 0, //30 * 60 * 1000,
            secure: 'auto',
            host: document.location.host,
            port: 80,
            path:  path + '/${contexthub:/store/profile/campaign/seedId}'
        },
        persistence: ContextHub.Utils.Persistence({mode: ContextHub.Utils.Persistence.Modes.WINDOW})
    };

    var SeeddataStore = function(name, config) {
        this.config = $.extend(true, {}, defaultConfig, config);

        this.init(name, this.config);
    };

    ContextHub.Utils.inheritance.inherit(SeeddataStore, ContextHub.Store.JSONPStore);

    $.extend(SeeddataStore.prototype, {

        successHandler: function(response) {
            if (response) {
                this.setItem('/', response);
            }

            return response;
        },

        failureHandler: function(error) {
            ContextHub.console.log('Error while getting mcm campaign seeddata information:', error);
        },

        queryService: function (reload) {
            if (hasSeedId) {
                this.uber('queryService', reload);
            }
        }
    });

    var hasProfileSeedId = function () {
        var profileStore = ContextHub.getStore('profile');
        if (profileStore) {
            var profile = profileStore.getItem('/');
            hasSeedId = !!(profile && profile.campaign && profile.campaign.seedId);
        }
        return hasSeedId;
    };

    ContextHub.Utils.storeCandidates.registerStoreCandidate(SeeddataStore, 'campaign.seeddata', 0, function () {
        var campaignTag = $('#campaignContextHub').eq(0);
        var register = (campaignTag.length > 0 && !!(campaignTag.attr('data-register')));

        if (register) {
            ContextHub.eventing.on(ContextHub.Constants.EVENT_STORE_UPDATED + ':profile', function(event, data){
                var seeddataStore = ContextHub.getStore('seeddata');
                
                if (seeddataStore) {
                    seeddataStore.setItem('/', {});
                    if (hasProfileSeedId()) {
                        seeddataStore.queryService(false);
                    }
                }
            });
        }

        return register;
    });

}(ContextHubJQ, window));
