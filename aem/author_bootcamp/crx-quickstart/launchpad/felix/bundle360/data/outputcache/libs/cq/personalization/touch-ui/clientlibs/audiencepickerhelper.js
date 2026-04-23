/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2015 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 ******************************************************************************/
(function(document, $) {
    "use strict";

    window.AudiencePickerHelper = window.AudiencePickerHelper || (function() {
            var _self = {
                PROFILE_ATTRIBUTES_LOADED_EVENT: "profile-attributes-loaded"
            };

            var engineTnt = "tnt";

            var buildParams = function (configObj) {
                var params  = "?path="   + configObj.path;
                    params += "&engine=" + configObj.engine;

                if (configObj.engine == engineTnt) {
                    var clientCode = $("coral-select-item[value='" + configObj.tntConfigPath + "']").attr("itemprop");
                    params += "&clientcode=" + clientCode;

                    if (configObj.isAbActivity) {
                        params += "&allAudiences=true";
                    }
                } else {
                    params += "&brand=" + configObj.brand;
                }

                return params;
            };

            _self.getAudienceWorkflowConfigRules = function(engineType, tntConfigPath) {
                var workflowConfigRules = undefined;

                if (engineType == engineTnt) {
                    var profileAttributesUrl = tntConfigPath + "/jcr:content.profileattributes.json";
                    var mobileConfigUrl = tntConfigPath + "/jcr:content.mobile.json";

                    workflowConfigRules = {
                        VISITOR_PROFILE: {
                            url: profileAttributesUrl,
                            postprocessor: function (data) {
                                $(document).trigger(_self.PROFILE_ATTRIBUTES_LOADED_EVENT);
                                return data;
                            }
                        },
                        MOBILE: {
                            url: function (data) {
                                return mobileConfigUrl
                                    + "?paramName=" + data.parameter
                                    + "&term=" + data.search
                                    + "&limit=100";
                            },
                            ajax: {
                                dataType: 'json'
                            },
                            postprocessor: function (response) {
                                return response.results;
                            }
                        }
                    };
                }

                return workflowConfigRules;
            };

            /**
             * Initializes and returns the audience picker
             * @param audiencePickerConfig
             * {
             *  engine: targeting engine
             *  brand: brand name
             *  tntConfigPath: test and target config client code
             *  url: audiences fetch json url
             * }
             */
            _self.getAudiencePicker = function (audiencePickerConfig) {
                var audiencesEndpoint = audiencePickerConfig.url;
                var audiencesListingsEndpoint = audiencePickerConfig.listingUrl;
                var params = buildParams(audiencePickerConfig);
                var createAudienceEnabled = !!audiencePickerConfig.createEnabled
                        && audiencePickerConfig.engine == engineTnt;

                var workflowConfigRules = _self.getAudienceWorkflowConfigRules(audiencePickerConfig.engine, audiencePickerConfig.tntConfigPath);

                var picker = new TSDK.UI.AudiencePicker({
                    config: {
                        search: "server",
                        create: createAudienceEnabled,
                        pagination: true,
                        engine: audiencePickerConfig.engine,
                        multiTenant: true,
                        multiTenantHiddenPathSegment: "/etc/segmentation"
                    },
                    fetchOptions: {
                        url: audiencesEndpoint + params,
                        listingsUrl: audiencesListingsEndpoint,
                        baseUrl: audiencesEndpoint,
                        urlParams: params,
                        preprocess: function (response) {
                            return response.items;
                        },
                        hasMore: 'hasMore',
                        pageSize: 100
                    },
                    audienceWorkflow: {
                        rules: workflowConfigRules
                    }
                });

                return picker;
            };

            return _self;
        }());
})(document, Granite.$);