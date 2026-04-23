/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
window.CQ = window.CQ || {}
/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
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
;(function ($, ns, channel, window, undefined) {

    /**
     * Namespace of the Edit mode
     *
     * @namespace
     * @alias Granite.author.edit
     */
    ns.target = {};

}(jQuery, Granite.author, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

/**
 * Initialize the CQ.ui namespace
 */
window.CQ.ui = window.CQ.ui || {};
/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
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

/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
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
;(function ($, ns) {
    "use strict";

    /**
     * Namespace for the {@link Granite.author.ui.TargetingAction}s defined in the Target layer
     * Those actions are used by the higher-level {@link Granite.author.edit.ToolbarActions}
     *
     * @namespace
     * @alias Granite.author.edit.EditableActions
     */
    ns.target.TargetingActions = {};

}(jQuery, Granite.author, jQuery(document), this));

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * Eventing manager for setUp and tearDown calls in Targeting Layer
 */
(function($, ns, channel, window) {

    var debugMode = false;

    var _debug = function(args) {
        if (debugMode) {
            console.log(args);
        }
    };

    ns.TargetedContentEventingManager = (function() {

        var self = {};
        var allowSetUp = true;
        var allowTearDown = true;

        var EventDependenciesMap = {
            "setUp": ["targeting-layer-teardown-complete", "targeted-editables-reset"],
            "tearDown": ["targeting-layer-on", "targeted-editables-initialized"]
        };

        var waitForEvents = function(eventDepKey, triggerEvent, callBackFunc) {
            var eventDeps = EventDependenciesMap[eventDepKey];
            var eventCount = eventDeps.length;
            if (eventCount > 0) {
                for (var i = 0 ; i < eventCount ; i++) {
                    channel.one(eventDeps[i], function() {
                        eventCount--
                        if (eventCount == 0) {
                            callBackFunc();
                            channel.trigger(triggerEvent);
                        }
                    });
                }
            } else {
                callBackFunc();
                channel.trigger(triggerEvent);
            }
        };

        self.isSetupAllowed = function() {
            return allowSetUp == true;
        };

        self.isTearDownAllowed = function() {
            return allowTearDown == true;
        };

        self.setUpStart = function () {
            if (allowTearDown) {
                allowTearDown = false;

                waitForEvents("tearDown", "targeting-layer-teardown-allowed", function() {
                    allowTearDown = true;
                });
            }
        };

        self.tearDownStart = function() {
            if (allowSetUp) {
                allowSetUp = false;

                waitForEvents("setUp", "targeting-layer-setup-allowed", function () {
                    allowSetUp = true;
                });
            }
        };

        return self;

    })();

}(jQuery, Granite.author, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * A factory that produces experiences object.
 * This will be deprecated once the new ContextHub API is in place.
 */
;
(function(ns, window) {

    var factory = function() {

        if (factory.instance) {
            return factory.instance;
        }

        var instance = {};

        instance.props = {
            TITLE: "title",
            NAME: "name",
            PATH: "path",
            OFFER: "offer"
        };

        instance.getExperience = function(title, name, path, offer) {

            var newObject = new Object(),
                that=this;
            newObject[this.props.TITLE] = title;
            newObject[this.props.NAME] = name;
            newObject[this.props.PATH] = path;
            newObject[this.props.OFFER] = offer;

            newObject.getPath = function() {
                return this[that.props.PATH];
            }

            return newObject;
        }

        return instance;
    };

    ns.ExperienceFactory = factory();


}(CQ, this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
(function($, ns) {
    /**
     *  Templates container.
     */
    ns.ui.TargetingTemplates =
    {
        'main-template':
            '<div id="ExperienceChooser">'
                + '<div class="foundation-layout-wizard2 foundation-wizard coral--dark" data-foundation-layout="{&quot;name&quot;: &quot;foundation-layout-wizard2&quot;}">'
                    + '<div class="foundation-layout-wizard2-header coral--dark">'
                        + '<div class="foundation-layout-wizard2-title coral-Heading coral-Heading--2">'
                            + '<div class="selected-activity"><div class="selected-activity-description"><div class="selected-activity-description-content"><span>' + Granite.I18n.get("ACTIVITY:") + '</span>' + '<span id="SelectedActivityDescription">' + Granite.I18n.get("Selected Activity") + '</span></div></div></div>'
                            + TargetingUI.MultiSiteTargeting.INHERITANCE_SELECT_TEMPLATE
                        + '</div>'
                        + '<coral-steplist class="foundation-layout-wizard2-steplist">'
                            + '<coral-step selected>'
                            + Granite.I18n.get("Create")
                            + '</coral-step>'
                            + '<coral-step>'
                            + Granite.I18n.get("Target")
                            + '</coral-step>'
                            + '<coral-step>'
                            + Granite.I18n.get("Goals &amp; Settings")
                            + '</coral-step>'
                        + '</coral-steplist>'
                        + '<coral-panelstack class="foundation-layout-wizard2-controls">'
                            + '<coral-panel selected>'
                                + '<coral-panel-content class="foundation-layout-inline2 foundation-layout-inline2-gap">'
                                    + '<div class="foundation-layout-inline2 foundation-layout-inline2-gap">'
                                        + '<button id="WizardBack" class="foundation-layout-inline2-item foundation-wizard-control" coral-wizardview-previous data-foundation-wizard-control-action="prev" type="button" autocomplete="off" is="coral-button">'
                                            + Granite.I18n.get("Back")
                                        + '</button>'
                                        + '<button id="WizardNext" class="foundation-layout-inline2-item foundation-wizard-control" coral-wizardview-next data-foundation-wizard-control-action="next" type="button" autocomplete="off" is="coral-button" variant="primary">'
                                            + Granite.I18n.get("Next")
                                        + '</button>'
                                    + '</div>'
                                + '</coral-panel-content>'
                            + '</coral-panel>'
                        + '</coral-panelstack>'
                    + '</div>'
                    + '<div class="clearfix"></div>'
                + '</div>'
                + '<div id="ExperienceRailContainerAB"></div>'
                + '<div id="ExperienceRailContainerXT"></div>'
            + '</div>'
    }
}(jQuery, CQ));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * Core Target Editor script.
 * This script implements the UI behavior of the Target Editor.
 */
(function($, ns, channel, window) {

    var debugMode = window.location.href.indexOf("?debug-target-mode=true") >= 0
        || window.location.href.indexOf("&debug-target-mode=true") >= 0;

    var _debug = function(args) {
        if (debugMode) {
            console.log(args);
        }
    };

    _debug("[TargetedContentManagerUI] Script loaded");

    /**
     * Listen for 'targeting-layer-on' and 'targeted-editables-initialized' events as early as possible
     */
    var targetingLayerOnTriggered = false;
    var targetedEditablesInitializedTriggered = false;

    channel
        .on("targeting-layer-on.targeted-content-manager-ui", function(event) {
            _debug("[TargetedContentManagerUI] Caught 'targeting-layer-off' event, setting targetingLayerOnTriggered=true!");
            targetingLayerOnTriggered = true;
        })
        .on("targeted-editables-initialized.targeted-content-manager-ui", function(event) {
            _debug("[TargetedContentManagerUI] Caught 'targeted-editables-initialized' event, setting targetedEditablesInitializedTriggered=true!");
            targetedEditablesInitializedTriggered = true;
        })
        .off("cui-contentloaded.targeted-content-manager-ui").on("cui-contentloaded.targeted-content-manager-ui", function(event) {
            if (ns.ui.TargetedContentManagerUi
                && $("#" + ns.ui.TargetedContentManagerUi.CAMPAIGN_SELECTOR_ELEMENT_ID).data("select")) {
                if (targetingLayerOnTriggered) {
                    _debug("[TargetedContentManagerUI] Detected that 'targeting-layer-on' has already been triggered, re-triggering...");
                    ns.ui.TargetedContentManagerUi.targetingLayerOnHandler();
                    targetingLayerOnTriggered = false;
                }

                if (targetedEditablesInitializedTriggered) {
                    _debug("[TargetedContentManagerUI] Detected that 'targeted-editables-initialized' has already been triggered, re-triggering...");
                    ns.ui.TargetedContentManagerUi.targetedEditablesInitializedHandler();
                    targetedEditablesInitializedTriggered = false;
                }
            }
        });

    ns.ui.TargetedContentManagerUi = (function() {

        var self = {},          //this object
            experienceCount,    //the number of experiences we have
            contentFrameContainer = $("#ContentWrapper").parent().get(0),
            initialTop = $(contentFrameContainer).css("top"),        //the "top" property of the content frame. We need this when we reset the ui
            currentExperienceIndex,
            experienceRailVisible = false,

            mainTemplate = $(ns.ui.TargetingTemplates["main-template"]);

        //todo-move these constants to a separate file
        self.ELEMENT_ID = "TargetEditorContent";
        self.EXP_CHOOSER_ELEMENT_ID = "ExperienceChooser";
        self.CAMPAIGN_SELECTOR_ELEMENT_ID = "CampaignSelector";

        self.LOCAL_STORAGE_BRAND_KEY = "mode.target.brand";
        self.LOCAL_STORAGE_ACTIVITY_KEY = "mode.target.activity";

        /**
         * Signals whether the targeting wizard is started or not.
         * This parameter is updated using targeting-ui-experience-rail-shown/hidden events
         * @type {boolean}
         */
        self.targetingWizardStarted = false;

        /**
         * The TargeteContentManager instance
         * @type {{}}
         */
        self.contentManager = {};

        /**
         * The experience that's currently selected in the rail
         * @type {{}}
         */
        self.selectedExperience = {};

        /**
         * Initializes the UI
         * @param contentManager
         */
        self.initialize = function(contentManager) {

            // set ambits for page
            var pagePropsUrl = location.href;
            // cut off selectors after last path segment in suffix
            pagePropsUrl = pagePropsUrl.replace(/.*?\.html(\/.*?\/.*?)\..*/, "$1.targetingconfig.json");
            _debug("[TargetedContentManagerUI] Loading config...");
            $.get(Granite.HTTP.externalize(pagePropsUrl))
             .done(function(data){
                self.forceLocation = data["forceLocation"];
                self.pageAmbits = data["ambits"];
                self.targetingConfigLoaded = true;
                _debug("[TargetedContentManagerUI] Triggering 'target-config-loaded'");
                channel.trigger("target-config-loaded");
             })
             .fail(function(){
                self.targetingConfigLoaded = true;
                _debug("[TargetedContentManagerUI] Could not load config!");
                 if (window.console) {
                     console.error("Unable to load targeting config for page {}.", pagePropsUrl);
                 }
             });

            self.contentManager = contentManager;
            self.contentManager.ui = self;

            self.experienceWizardDialog = false;
            self.audiencePicker = false;

            self.layerInitialized = false;

            self.wizardStarted = false;

            self.experienceRailWidgets = {
                landingPage: {
                    selector: "#ExperienceRailContainerXT",
                    widget: undefined
                },
                abn: {
                    selector: "#ExperienceRailContainerAB",
                    widget: undefined
                }
            };

            // storage for hidden editor item elements
            self.editorLeftContainerHidden = [];

            $("#" + self.ELEMENT_ID).append(mainTemplate);

            // put everything in an object for quick access
            self.$elements = {
                content: $("#" + self.ELEMENT_ID),      // provided by repo
                campaignToolbar: $(".campaigntoolbar"),
                campaignSelector: $("#" + self.CAMPAIGN_SELECTOR_ELEMENT_ID),   // provided by repo
                brandSelector: $("#BrandSelector"),
                experienceChooserContainer: $("#" + self.EXP_CHOOSER_ELEMENT_ID),
                experienceTabs: $(".experience-rail"),
                buttonCreateActivity: $('.create-activity-button'),
                buttonExperienceWizardNext: $("#WizardNext"),
                buttonExperienceWizardBack: $("#WizardBack"),
                buttonStartWizard: $(".targeting-wizard-start")
            };

            // attach delete actions to icons

            // bind event listeners to UI elements
            bindEventsListeners();

            // initialize the MSM support
            TargetingUI.MultiSiteTargeting.initialize({
                contentManagerUI: self
            });

            self.$elements.experienceChooserContainer.hide();
            var updateTargetingUI = function() {
                self.$elements.content.show();
                updateWizardStartButtonState();
                updateAddExperienceModalButtonState();

                // restore cached values if the layer was already initialized once
                if (self.layerInitialized && self.targetingConfigLoaded) {
                    restoreCachedValues();
                } else {
                    channel.on("target-config-loaded", function(){
                        restoreCachedValues();
                    });
                }

            };
            // if the cq-page-info-loaded event is already triggered, we should update the Targeting UI right away rather than waiting for cq-page-info-loaded event
            if (Granite.author.pageInfo && Granite.author.pageInfo.isTargetable && "Targeting" === Granite.author.layerManager.getCurrentLayer()) {
                updateTargetingUI();
            } else {
                self.$elements.content.hide();
                // listen for page info loaded events and update the UI accordingly
                channel.on("cq-page-info-loaded", function(event){
                    if (event.info.isTargetable && event.info.isTargetable === "true" && "Targeting" === Granite.author.layerManager.getCurrentLayer()) {
                      updateTargetingUI();
                    } else {
                      // hide everything if we're not already in targeting mode
                      self.$elements.content.hide();
                    }
                });
            }
        };

        /* **** PRIVATE AREA ****************** */
        self.MessageListener = (function () {
            var _selfMessageListener = {};

            (new Granite.author.MessageChannel("cqauthor", window)).mixin(_selfMessageListener);

            var _wizardReady = function() {
                self.experienceWizardDialog.show();
                $(window).adaptTo("foundation-ui").clearWait();
                _initializeWizardInsideEditor();
                self.experienceWizardDialog.fullscreen = true;
            };

            var _wizardDone = function() {
                closeWizardDialog();
                toggleEditorGlobalBarSidepanel(true);
                restoreBrandActivitySelectionStep();
                updateWizardNextButton(0);
                self.wizardStarted = false;
            };

            var _wizardNotification = function(payload) {
                Granite.author.ui.helpers.notify({
                    content: payload.content,
                    type: payload.type
                });
            }

            var _wizardValidation = function(payload) {
                if (payload) {
                    self.$elements.buttonExperienceWizardNext.removeAttr("disabled");
                } else {
                    self.$elements.buttonExperienceWizardNext.attr("disabled", "true");
                }
            };

            var _wizardInheritanceUpdate = function() {
                TargetingUI.MultiSiteTargeting.loadActivityInheritanceStatus();
            };

            var _wizardWait = function() {
                $(window).adaptTo("foundation-ui").wait();
            };

            var _wizardClearWait = function() {
                $(window).adaptTo("foundation-ui").clearWait();
            };

            var _wizardBlockNavigation = function() {
                self.$elements.buttonExperienceWizardNext.attr("disabled", "true");
                self.$elements.buttonExperienceWizardBack.attr("disabled", "true");
            };

            var _wizardAllowNavigation = function() {
                self.$elements.buttonExperienceWizardNext.removeAttr("disabled");
                self.$elements.buttonExperienceWizardBack.removeAttr("disabled");
            };

            var commands = {};
            commands["wizard-ready"] = _wizardReady;
            commands["wizard-done"] = _wizardDone;
            commands["wizard-validation"] = _wizardValidation;
            commands["wizard-notification"] = _wizardNotification;
            commands["wizard-inheritance-update"] = _wizardInheritanceUpdate;
            commands["wizard-wait"] = _wizardWait;
            commands["wizard-clear-wait"] = _wizardClearWait;
            commands["wizard-block-navigation"] = _wizardBlockNavigation;
            commands["wizard-allow-navigation"] = _wizardAllowNavigation;

            _selfMessageListener.subscribeRequestMessage("targeting-editor-cmd", function (message) {

                if (typeof message === "undefined") {
                    return;
                }

                if (message.data && message.data.cmd) {
                    if (commands[message.data.cmd]) {
                        commands[message.data.cmd].apply(undefined, [message.data.payload]);
                    }
                }

            });

            return _selfMessageListener;
        })();

        var updateAddExperienceModalButtonState = function () {
            if (self.getCurrentBrand() !== ""
                    || self.contentManager.currentBrand !== "") {
                $("[href='#create-activity-modal']").css("display", "");
                self.$elements.buttonCreateActivity.removeAttr("disabled");
            } else {
                $("[href='#create-activity-modal']").css("display", "none");
                self.$elements.buttonCreateActivity.attr("disabled", "disabled");
            }
        };

        var updateWizardStartButtonState = function () {
            var selectedActivity = self.$elements.campaignSelector.val();
            if (selectedActivity === undefined || selectedActivity === ""
                    || self.contentManager.currentActivity === "") {
                self.$elements.buttonStartWizard.attr("disabled", "disabled");
            } else {
                self.$elements.buttonStartWizard.removeAttr("disabled", "disabled");
            }
        };

        var restoreCachedValues = function() {
            // check local storage for brand and/or activity
            var cachedBrand = localStorage.getItem(self.LOCAL_STORAGE_BRAND_KEY);
            var cachedActivity = localStorage.getItem(self.LOCAL_STORAGE_ACTIVITY_KEY);

            var selectBrand = undefined;
            if (!cachedBrand) {
                selectBrand = self.getCurrentBrand();
                _debug("[TargetedContentManagerUI] No cached brand, using default selected " + selectBrand);
            } else {
                selectBrand = cachedBrand;
                _debug("[TargetedContentManagerUI] Restoring cached brand " + cachedBrand);
            }

            if (cachedActivity
                    && cachedActivity.indexOf(selectBrand + "/" + self.getAmbit()) == -1) {
                // don't restore an activity that's not in the current ambit
                cachedActivity = false;
            }

            var restoreStatus = {
                brand: !!cachedBrand,
                activity: !!cachedActivity
            };

            if (selectBrand) {
                _debug("[TargetedContentManagerUI] Restoring cached brand " + selectBrand);
                try {
                    self.$elements.brandSelector.val(selectBrand);

                    brandChooserSelectHandler({
                        target: self.$elements.brandSelector,
                        // only select first activity if we don't have a cached value
                        // will lead to race condition between requests otherwise
                        selectFirstActivity: cachedActivity !== undefined
                    });

                    restoreStatus.brand = true;
                } catch (error) {
                    _debug("[TargetedContentManagerUI] Can't restore cached value for the brand! " + error);
                }
            }

            if (cachedActivity) {
                _debug("[TargetedContentManagerUI] Restoring cached activity " + cachedActivity);
                var cachedActivityEntry = self.$elements.campaignSelector.find("[value='" + cachedActivity + "']");

                // only select activity if it's under the current brand
                if (cachedActivityEntry.length > 0
                    && cachedActivityEntry.css("display") != "none") {
                    try {
                        self.$elements.campaignSelector.val(cachedActivity);

                        activityChooserSelectHandler({
                            target: self.$elements.campaignSelector
                        });

                        restoreStatus.activity = true;
                        self.contentManager.currentActivity = cachedActivity;
                    } catch (error) {
                        _debug("[TargetedContentManagerUI] Can't restore cached value for the activity! " + error);
                    }
                } else {
                    _debug("[TargetedContentManagerUI] Cached activity not found in dropdown");
                }
            }

            if (!restoreStatus.brand) {
                selectFirstBrand();
                filterActivities();
            }

            if (!restoreStatus.activity) {
                selectFirstActivity();
            }

            updateAddExperienceModalButtonState();
        };

        var openCreateActivityDialog = function(event) {
            var modalContainer = $("#create-activity-modal");
            if (modalContainer.length > 0) {
                var ccEnginePresent = !!(Granite.author.ContentFrame.contentWindow.CQ_Analytics && Granite.author.ContentFrame.contentWindow.CQ_Analytics.StoreRegistry && Granite.author.ContentFrame.contentWindow.CQ_Analytics.StoreRegistry.getStore('segments'));
                var chEnginePresent = !!(Granite.author.ContentFrame.contentWindow.ContextHub && Granite.author.ContentFrame.contentWindow.ContextHub.getStore('segmentation'));

                var targetingEngineSelect = $('coral-select.targeting-engine', modalContainer).get(0);

                if (!chEnginePresent) {
                   targetingEngineSelect.items.getAll().forEach(function(element,index) {
                       if (element && element.value === CQ.TargetingConstants.ENGINE_CONTEXTHUB) {
                           element.remove();
                       }
                   });
                }

                if (!ccEnginePresent) {
                    targetingEngineSelect.items.getAll().forEach(function(element,index) {
                        if (element && element.value === 'cq') {
                            element.remove();
                        }
                    });
                }
                targetingEngineSelect.value = targetingEngineSelect.items.first.value;

                // TODO: verify  property 'tntConfigPath' is not deprecated
                if (Granite.author && Granite.author.pageInfo 
                        && !Granite.author.pageInfo.tntConfigPath) {
                    $('coral-dialog-content form coral-alert').remove();
                    $('coral-dialog-content form', modalContainer).prepend(
                        new Coral.Alert().set({
                            variant: "warning",
                            content: {
                              innerHTML: Granite.I18n.get('No Adobe Target cloud service configuration<br>is associated with this site.')
                            }
                        })
                    );
                }
    
                _initializeActivityTypes(modalContainer.find("form"));

                _bindActivityFormEngineSelectionHandler(modalContainer.find("form"));
                _bindActivityFormTargetConfigSelectionHandler(modalContainer.find("form"));

                modalContainer[0].show();
            }
        };

        var _initializeActivityTypes = function(activityForm){

            var tntConfigWidget = activityForm.find(".targeting-config"),
                activityTypeWidget = activityForm.find(".targeting-activity-type")[0];

            if (tntConfigWidget !== null && activityTypeWidget !== null) {
                var tntConfig = tntConfigWidget.val();
                if (tntConfig) {
                    _populateActivityTypes(tntConfig, activityTypeWidget);
                }
            }
        };

        var openAddExperienceDialog = function(experienceOptions, experiencesWidget) {
            var modalContainer = $("#create-experience-modal");
            if (modalContainer.length > 0) {
                modalContainer[0].show();

                $(".add-experience-cancel").off("click.delete-experience")
                    .on("click.delete-experience", function (e) {
                        experiencesWidget.deleteExperience(experienceOptions.index, experienceOptions.experience);
                    });

                // listen for the "add experience" submit event
                $(document).off("click", ".add-experience-submit-button")
                    .on("click", ".add-experience-submit-button", function (e) {
                    e.preventDefault();

                    handleAddExperience(modalContainer, experienceOptions);
                });

                var defaultExperienceTitle = experienceOptions.experience.title || experienceOptions.experience.name;
                var defaultExperienceName = experienceOptions.experience.name;

                if (experienceOptions.experience
                    && experienceOptions.experience.audience) {
                    modalContainer.find("#experienceSegments").val(experienceOptions.experience.audience.path);

                    defaultExperienceTitle = experienceOptions.experience.audience.name;
                    defaultExperienceName = experienceOptions.experience.audience.name;
                } else {
                    modalContainer.find("#experienceSegments").val("");
                }

                $("#experienceTitleInput").val(defaultExperienceTitle.substr(0, 20));
                $("#experienceNameInput").val(defaultExperienceName.toLowerCase().replace(/[^a-zA-Z0-9_\-,]/gi, "-"));

                if (experienceOptions.experience.name != "") {
                    modalContainer.find(".add-experience-submit-button").prop("disabled", false);
                } else {
                    modalContainer.find(".add-experience-submit-button").prop("disabled", true);
                }

                $("#experienceNameInput").on("input change", function(event) {
                    var saveBtn = modalContainer.find(".add-experience-submit-button");
                    // validator is not finished when event is fired, so validate manually
                    var validator = $(window).adaptTo("foundation-registry").get('foundation.validation.validator')
                                             .filter(function(data){
                                                 if (data.selector === '[data-foundation-validation~="cq.personalization.pagename"]') {
                                                     return true;
                                                 }
                                             });
                    var isInvalid = validator ? validator[0].validate(event.target) !== undefined : false;

                    if (isInvalid) {
                        saveBtn.attr("disabled", true);
                    } else {
                        saveBtn.attr("disabled", false);
                    }
                });

                var evt = new Event({target: $("#experienceNameInput").get(0) });
                $("#experienceNameInput").trigger("input", evt);
            }
        };

        var closeWizardDialog = function () {

            $("#PersonalizationWizardDialog").remove();

            self.experienceWizardDialog = false;

            var wizardStepList = $("coral-steplist")[0];
            wizardStepList.previous();
            wizardStepList.previous();

            $(".experience-rail").show();

            // restore editor panel header z-index
            $(".editor-panel-header").css("z-index", "");

            self.$elements.brandSelector.find("button").removeAttr("disabled");
            self.$elements.campaignSelector.find("button").removeAttr("disabled");
            self.$elements.buttonExperienceWizardNext.removeAttr("disabled");

            // refresh activity data
            self.contentManager.onActivitySelected(self.contentManager.currentActivity);

            channel.trigger("dialog-closed");
        };

        /**
         * Updates the wizard's next button based on the current step of the wizard
         * All steps except the last should show a forward icon button
         * Last step should show a "Save" button
         */
        var updateWizardNextButton = function(stepIndex) {
            // check if we reached the final step
            if (stepIndex == 2) {
                self.$elements.buttonExperienceWizardNext.get(0).label.innerHTML = Granite.I18n.get("Save");
            } else {
                self.$elements.buttonExperienceWizardNext.get(0).label.innerHTML = Granite.I18n.get("Next");
            }
        };

        var handleExperienceWizardNext = function(event) {
            var lastStepItem = $("#ExperienceChooser").find("coral-step").last();
            var isLastStep = $(lastStepItem).is(".is-selected");
            var prevIndex = -1;

            if (!self.experienceWizardDialog) {

                var ambitPath = self.$elements.brandSelector.val() + "/" + self.getAmbit();

                var wizardSrc = Granite.HTTP.externalize("/libs/cq/personalization/touch-ui/content/v2/activities/createactivitywizard.html"
                    + ambitPath
                    + "?mode=editor"
                    + "&path=" + Granite.author.pageInfo.status.path
                    + "&activity=" + self.contentManager.currentActivity);

                self.experienceWizardDialog = new Coral.Dialog().set({
                    id: "PersonalizationWizardDialog",
                    content: {
                        innerHTML: "<iframe id='PersonalizationWizardFrame' name='PersonalizationWizardFrame' src='" + wizardSrc + "'></iframe>"
                    },
                    backdrop: "none"
                });

                $(window).adaptTo("foundation-ui").wait();
                document.body.appendChild(self.experienceWizardDialog);

                // close the sidepanel, if opened
                Granite.author.SidePanel.close();
                // hide sidepanel toggle
                toggleEditorGlobalBarSidepanel(false);

                // update editor panel header z-index
                $(".editor-panel-header").css("z-index", 10020);

                // hide the experiences
                var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type];
                if (experiencesWidgetObj) {
                    $(experiencesWidgetObj.selector).hide();
                }

                $(".experience-rail").hide();
                $("#BrandSelector").find("button").attr("disabled", "disabled");
                $("#CampaignSelector").find("button").attr("disabled", "disabled");
                $(".editor-EmulatorBar").removeClass("is-visible");
            } else if (isLastStep) {
                // save all the stuff
                self.MessageListener.postMessage("personalization-wizard-cmd", {"cmd": "wizard:save"});
            } else {
                prevIndex = experienceWizardNext();
            }

            if (!isLastStep) {
                updateWizardNextButton(prevIndex + 1);
            }
        };

        var handleExperienceWizardBack = function(event) {
            var prevIndex = experienceWizardBack();
            updateWizardNextButton(prevIndex - 1);
        }

        var experienceWizardNext = function () {
            _debug("[TargetedContentManagerUI] Advancing the wizard to the next step.");
            self.MessageListener.postMessage("personalization-wizard-cmd", {"cmd": "wizard:next"});

            var previousWizardIndex = getCurrentWizardStep();
            $("#ExperienceChooser").find("coral-steplist")[0].next();

            return previousWizardIndex;
        }

        var getCurrentWizardStep = function() {
            var steps = $("#ExperienceChooser").find("coral-step");
            var currentIndex = -1;
            for (var idx = 0 ; idx < steps.length ; idx++) {
                var currentStep = steps[idx];

                if ($(currentStep).is(".is-selected")) {
                    currentIndex = idx;
                    break;
                }
            }

            return currentIndex;
        };

        /**
         * Toggles visibility of the editor global bar left container action
         * items with the exception of the 'toggle-sidepanel'. The hidden
         * elements are temporarily stored in 'self.editorLeftContainerHidden'.
         * 
         * @param {Boolean}
         *            visible true shows actions, false hides them.
         */
        var toggleEditorGlobalBarLeftContainer = function(visible) {
            var items = $('.editor-GlobalBar coral-actionbar-primary .editor-GlobalBar-item');
            if (!visible) {
                $.each(items, function(idx, elm){
                    if (!$(elm).hasClass('toggle-sidepanel') 
                            && $(elm).is(':visible')) {
                        self.editorLeftContainerHidden.push(elm);
                        $(elm).attr('disabled','disabled');
                    }
                })
            } else {
                $.each(self.editorLeftContainerHidden, function(idx, elm){
                    $(elm).removeAttr('disabled');
                });
                self.editorLeftContainerHidden = [];
            }
        }

        var toggleEditorGlobalBarSidepanel = function(visible) {
            var toggle = $('.editor-GlobalBar coral-actionbar-primary .editor-GlobalBar-item.toggle-sidepanel');
            if (visible) {
                toggle.removeAttr('disabled');
            } else {
                toggle.attr('disabled','disabled');
            }
        }

        var restoreBrandActivitySelectionStep = function () {
            // hide the experiences container and show the campaign toolbar
            self.$elements.campaignToolbar.show();
            self.$elements.experienceChooserContainer.hide();
            // show editor left container actions
            toggleEditorGlobalBarLeftContainer(true);

            channel.trigger("targeting-ui-experience-rail-hidden");

            _toggleModeChange(true);
        };

        var experienceWizardBack = function() {
            var previousWizardIndex = getCurrentWizardStep();
            $("#ExperienceChooser").find("coral-steplist")[0].previous();

            if (self.experienceWizardDialog) {
                self.MessageListener.postMessage("personalization-wizard-cmd", {"cmd": "wizard:previous"});
            }

            if (previousWizardIndex == 1) {
                // close the wizard if on the first step
                closeWizardDialog();

                // show the experiences
                var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type];
                if (experiencesWidgetObj) {
                    $(experiencesWidgetObj.selector).show();
                }

                // show sidepanel toggle
                toggleEditorGlobalBarSidepanel(true);
            } else if (previousWizardIndex == 0) {
                restoreBrandActivitySelectionStep();
                self.wizardStarted = false;
            }

            return previousWizardIndex;
        }

        var selectFirstOption = function(el) {
            var value = undefined;
            el.find("[value]").each(function(index, element) {
                if ($(element).css("display") != "none") {
                    value = $(element).attr("value");
                    return false;
                }
            });

            if (value) {
                el.val(value);
            }

            return value;
        };

        /**
         * Hide activities outside of current ambit scope
         */
        var filterActivities = function () {
            var currentBrand = self.$elements.brandSelector.val();
            self.contentManager.currentBrand = currentBrand;
            var ambitPath = currentBrand + "/" + self.getAmbit();
            // hide activities outside of current ambit scope
            // handle Coral
            $.each(self.$elements.campaignSelector.find("coral-selectlist coral-selectlist-item"), function(index, option) {
                var campaign = $(option).attr("value");
                if (campaign
                    && campaign.indexOf(ambitPath + "/") != 0) {
                    $(option).hide();
                }
            });
            // handle Native
            var $nativeSelect = self.$elements.campaignSelector.find("select");
            if ($nativeSelect.data("html") === undefined) {
                $nativeSelect.data("html", $nativeSelect.html());
            }
            $.each(self.$elements.campaignSelector.find("select option"), function(index, option){
                var campaign = $(option).attr("value");
                if (campaign && campaign.indexOf(ambitPath + "/") !== 0) {
                    $(option).remove();
                }
            });
        };

        var selectFirstBrand = function() {
            selectFirstOption(self.$elements.brandSelector);
        };

        var selectFirstActivity = function () {
            var selectedActivity = selectFirstOption(self.$elements.campaignSelector);

            self.contentManager.onActivitySelected(selectedActivity);

            // update selected activity in the experiences rail
            updateSelectedActivityRail(selectedActivity);
            updateWizardStartButtonState();
        };

        /**
         * Callback handler for handling brand selection
         * 
         * @param {Object}  event Event object
         * @param {Element} event.target Target DOM Element
         * @param {Boolean} event.selectFirstActivity Optional indicator to trigger selectFirstActivity() 
         */
        var brandChooserSelectHandler = function(event) {
            // restore activity options
            self.$elements.campaignSelector.find("coral-selectlist coral-selectlist-item").show();
            var $nativeSelect = self.$elements.campaignSelector.find("select"),
                nativeHTML = $nativeSelect.data("html");
            if (nativeHTML !== undefined) {
                $nativeSelect.html(nativeHTML);
            }

            var currentBrand = $(event.target).val();
            if (currentBrand != "") {
                localStorage.setItem(self.LOCAL_STORAGE_BRAND_KEY, currentBrand);
                filterActivities();
            }

            if (!event.selectFirstActivity) {
                selectFirstActivity();
            }
            updateAddExperienceModalButtonState();
        };

        var updateSelectedActivityRail = function(selectedActivity) {
            if (selectedActivity != "") {
                var selectedOption = self.$elements.campaignSelector.find("[value='" + selectedActivity + "']");
                var selectedActivityDescription = $(".selected-activity-description-content").contents()[1];
                if (selectedOption.length > 0
                    && selectedActivityDescription) {
                    selectedActivityDescription.innerHTML = selectedOption[0].innerHTML;
                }

                // load msm status for this activity
                TargetingUI.MultiSiteTargeting.loadActivityInheritanceStatus();
            }
        };

        var activityChooserSelectHandler = function(event) {
            var currentActivity = "";
            try {
                currentActivity = $(event.target)[0].selectedItem.value;
            } catch (error) {
                currentActivity = $(event.target)[0].value;
            }
            _debug("[TargetedContentManagerUI] Selected activity [" + currentActivity + "]");
            if (currentActivity !== self.contentManager.currentActivity) {
                self.contentManager.onActivitySelected(currentActivity);
                if (currentActivity === "") {
                    self.$elements.experienceChooserContainer.hide();
                    channel.trigger("targeting-ui-experience-rail-hidden");
                }

                if (currentActivity != "") {
                    localStorage.setItem(self.LOCAL_STORAGE_ACTIVITY_KEY, currentActivity);
                }
            }

            // update selected activity in the experiences rail
            updateSelectedActivityRail(currentActivity);
            updateWizardStartButtonState();
        };

        /**
         * Toggles (hides) the mode change switcher (the layer change, the preview and the annotations buttons)
         * @param visible true to enable the mode change switcher, false otherwise
         */
        var _toggleModeChange = function(visible) {
            var state = visible ? "visible": "hidden";

            var layerSwitch = $(".editor-GlobalBar-item.js-editor-LayerSwitcherTrigger[data-layer='Targeting']"),
                container = layerSwitch.parents("coral-actionbar-secondary");

            $(container).css({
                "visibility": state
            });

            var emulatorButton = $(".js-editor-EmulatorBar-toggle");
            emulatorButton.css({
                "visibility": state
            });
        };


        /**
         * Registers event listeners
         */
        var bindEventsListeners = function() {

            // The "create activity" button
            $(".create-activity-button").on("click", openCreateActivityDialog);

            // Handle experience wizard next/previos hit
            self.$elements.buttonExperienceWizardNext.on("click", handleExperienceWizardNext);
            self.$elements.buttonExperienceWizardBack.on("click", handleExperienceWizardBack);

            self.$elements.buttonStartWizard.on("click", function(e) {
                if (self.contentManager.experiences.length > 0) {
                    // show the experience rail
                    self.showExperienceRail();

                    // hide brand and activity toolbar
                    self.$elements.campaignToolbar.hide();

                    // hide editor left container actions
                    toggleEditorGlobalBarLeftContainer(false);

                    channel.trigger("targeting-ui-experience-rail-shown");

                    _toggleModeChange(false);

                    self.wizardStarted = true;

                    var createEnabled = $("#CanCreateAudience").val() == "true";

                    // initialize audience picker
                    var brandPath = self.getCurrentBrand();
                    var splitBrand = brandPath.split("/");
                    var brand = splitBrand[splitBrand.length - 1];

                    var pickerConfig = {
                        path: Granite.author.pageInfo.status.path,
                        engine: self.contentManager.currentActivityProperties.engineType,
                        brand: brand,
                        tntConfigPath: self.contentManager.currentActivityProperties.tntConfigPath,
                        url: brandPath + "/" + self.getAmbit() + "/jcr:content.audiences.json",
                        listingUrl: brandPath + "/" + self.getAmbit() + "/jcr:content.audienceslistings.json",
                        isAbActivity: self.contentManager.currentActivityProperties.type == "abn",
                        createEnabled: createEnabled
                    };

                    self.audiencePicker = AudiencePickerHelper.getAudiencePicker(pickerConfig);
                }
            });

            channel.off("targeting-layer-on.targeted-content-manager-ui")
                .off("targeted-editables-initialized.targeted-content-manager-ui");

            self.targetingLayerOnHandler = function(event) {
                self.show();

                // keep track that we initialized this once
                self.layerInitialized = true;
            };

            // campaign (activity) selection
            self.$elements.campaignSelector
                .on("change", function(event) {
                    _debug("[TargetedContentManagerUI] Detected change on " + event.target);
                    activityChooserSelectHandler(event);
                });

            self.$elements.brandSelector
                .on("change", function(event) {
                    brandChooserSelectHandler(event);
                });

            self.targetedEditablesInitializedHandler = function(event) {
                if (self.targetingConfigLoaded) {
                    _debug("[TargetedContentManagerUI] Restoring cache immediately")
                    restoreCachedValues();
                } else {
                    _debug("[TargetedContentManagerUI] Waiting for 'target-config-loaded' event to restore cache");
                    channel.one("target-config-loaded", function(){
                        restoreCachedValues();
                    });
                }
            };

            _debug("[TargetedContentManagerUI] Listening for events [targeting-ui-experience-rail-shown," +
                " targeting-ui-experience-rail-hidden," +
                " targeting-layer-off," +
                " targeting-layer-on," +
                " targeted-editables-initialized" +
                " cq-sidepanel-resized] ...");
            // listen on experience rail to know when to resize the content frame
            channel
                .on("targeting-ui-experience-rail-shown.experience-rail-visible", function(event) {
                    if (!experienceRailVisible) {
                        $(contentFrameContainer).css("top", $(".editor-panel-header").height());
                        experienceRailVisible = true;
                    }
                    self.targetingWizardStarted = true;
                })
                .on("targeting-ui-experience-rail-hidden.experience-rail-hidden", function(event) {
                    if (experienceRailVisible) {
                        $(contentFrameContainer).css("top", $(".editor-panel-header").height());
                        experienceRailVisible = false;
                        self.targetingWizardStarted = false;
                        // select the DEFAULT experience
                        if (self.contentManager.experiences[0]) {
                            self.contentManager.switchExperience(self.contentManager.experiences[0].path);
                        }
                    }
                })
                .on("targeting-layer-off", function(event) {
                    _debug("[TargetedContentManagerUI] Caught 'targeting-layer-off' event, tearing down...");
                    self.tearDown();
                })
                .on("targeting-layer-on.targeted-content-manager-ui", function(event){
                    _debug("[TargetedContentManagerUI] Caught 'targeting-layer-on' event, showing Targeted Content Manager UI...");
                    self.targetingLayerOnHandler(event);
                }).on("targeted-editables-initialized.targeted-content-manager-ui", function(event) {
                    _debug("[TargetedContentManagerUI] Caught 'targeted-editables-initialized' event");
                    self.targetedEditablesInitializedHandler(event);
                }).on("cq-sidepanel-resized", function(e) {
                    // expand or colapse the experiences right rail
                    var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type].widget;
                    if (experiencesWidgetObj) {
                        if(Granite.author.ui.SidePanel.isOpened()) {
                            experiencesWidgetObj.collapseRail();
                        } else {
                            experiencesWidgetObj.expandRail();
                        }
                    }
                });
        }

        /**
         * Handler for the "addExperience" dialog.
         * Fills additional fields on the form.
         * @param $form
         * @param experienceOptions
         */
        var handleAddExperience = function(addExperienceDialog, experienceOptions) {

            var $form = addExperienceDialog.find("#create-experience-form");
            var experienceTitle = $form.find("#experienceTitleInput").val();
            var experienceName = $form.find("#experienceNameInput").val();

            // fill in the additional details
            $form.find("#experienceName").attr("value", experienceName);
            $form.find("#experienceTitle").attr("value", experienceTitle);
            var windowUI = $(window).adaptTo("foundation-ui");
            windowUI.wait();
            // hide the dialog
            $form.find("#experienceTitleInput").val("");
            addExperienceDialog[0].hide();
            $.ajax({
                type: "post",
                url: ns.TargetedContentManager.currentActivity + "/*",
                contentType: "application/x-www-form-urlencoded",
                data: $form.serialize()
            }).done(function (html) {
                var sanitizeHtml = Granite.UI.Foundation.Utils.sanitizeHtml(html);
                var $html = $(sanitizeHtml);
                var path = $html.find("#Location").attr("href");

                // add the experience to the list
                // this also creates offers for that experience
                var addedExperience = ns.ExperienceFactory.getExperience(experienceTitle, experienceName, path, null);
                addedExperience["msmIsLocal"] = true;
                if (experienceOptions.experience
                    && experienceOptions.experience.audience) {
                    addedExperience.audience = experienceOptions.experience.audience;
                }

                var promises = self.contentManager.addExperience(addedExperience);
                var postProcess = function() {

                    // rebuild the experience tabs
                    self.buildExperienceTabs(self.contentManager.experiences);
                    var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type];
                    if (typeof experiencesWidgetObj !== "undefined") {
                        experiencesWidgetObj.widget.switchExperience(self.contentManager.experiences[self.contentManager.experiences.length-1], true);
                    }
                    // select the last experience
                    self.contentManager.switchExperience(self.contentManager.experiences[self.contentManager.experiences.length-1].path);
                    TargetingUI.MultiSiteTargeting.showExperiencesListLocalOfferMarkers();
                    windowUI.clearWait();
                };
                if (promises.length > 0) {
                    $.when.apply(promises).then(function() {
                        postProcess();
                    });
                } else {
                    postProcess();
                }

            }).fail(function (xhr, error, errorThrown) {
                windowUI.clearWait();
            });
        };

        var _bindActivityFormEngineSelectionHandler = function(activityForm) {

            var activityFormEngineSelectionHandler = function(event) {
                var selectedEngine = $(event.target).val();
                var isTarget = CQ.TargetingConstants.ENGINE_TARGET == selectedEngine;
                var targetingConfigWidget = activityForm.find(".targeting-config");
                var activityTypeWidget = activityForm.find(".targeting-activity-type");
                $('coral-dialog-content form coral-alert').remove();
            	console.log('activityFormEngineSelectionHandler: isTarget=' + isTarget + ', Granite.author.pageInfo.tntConfigPath=' + Granite.author.pageInfo.tntConfigPath + ', config value=' + $(targetingConfigWidget)[0].querySelector('[name="targetConfig"]').value + "=");
                if (isTarget && Granite.author && Granite.author.pageInfo && Granite.author.pageInfo.tntConfigPath 
                    && !$(targetingConfigWidget)[0].querySelector('[name="targetConfig"]').value) {
                    // target selected and config applied but not available for use => privilege issue
                	console.log('activityFormEngineSelectionHandler: going to show privilege warning');
                    $('coral-dialog-content form', $("#create-activity-modal")).prepend(
                        new Coral.Alert().set({
                            variant: "warning",
                            content: {
                              innerHTML: Granite.I18n.get('You do not have sufficient privileges to select a Target configuration.')
                            }
                        })
                    );
                	console.log('activityFormEngineSelectionHandler: alert shown successfully');
                }
                if (targetingConfigWidget.length > 0) {
                    targetingConfigWidget[0].disabled = !isTarget;
                }

                if (activityTypeWidget.length > 0) {
                    activityTypeWidget[0].disabled = !isTarget;
                }

            };

            var targetingEngineWidget = activityForm.find(".targeting-engine");
            var targetingEngineSelect = targetingEngineWidget;
            if (targetingEngineSelect) {
                targetingEngineSelect.off("change")
                    .on("change", activityFormEngineSelectionHandler);

                activityFormEngineSelectionHandler({
                    "target": targetingEngineSelect
                });
            }
        };

        var _bindActivityFormTargetConfigSelectionHandler = function(activityForm) {
            var tntSelectHandler = function(event) {
                var tntConfigSelect = $(event.target);
                var tntConfig = $(event.target).val();

                var activityTypeWidget = activityForm.find(".targeting-activity-type")[0];
                if (activityTypeWidget !== null) {
                    _populateActivityTypes(tntConfig,activityTypeWidget);
                }
            };

            var tntConfigSelect = activityForm.find(".targeting-config");
            if (tntConfigSelect) {
                tntConfigSelect.off("change")
                    .on("change", tntSelectHandler);
            }
        };

        var _getActivityFormTargetConfig = function(activityForm) {
            try {
                var targetConfigWidget = activityForm.find(".targeting-config");
                if (targetConfigWidget.length > 0
                    && targetConfigWidget[0].disabled == false) {
                    return targetConfigWidget.val();
                }
            } catch (error) {
                _debug("[TargetedContentManagerUI] Error getting target configuration from activity form!" + error);
            }

            return "";
        };

        var _initializeWizardInsideEditor = function () {
            if (self.experienceWizardDialog) {
                _debug("[TargetedContentManagerUI] Initializing Personalization wizard inside the editor...");
                _debug("[TargetedContentManagerUI] Advancing the wizard to the diagram step.");

                experienceWizardNext();

                _debug("[TargetedContentManagerUI] Initializing Personalization wizard inside the editor completed.");
            }
        };

        var _showAudiencePicker = function(audienceOptions) {
            self.audiencePicker.reset();
            self.audiencePicker.showPicker({
                multiSelection: false
            }).off("selected").on("selected", function (selectedAudiences) {
                if (selectedAudiences.length > 0) {
                    var audience = {
                        name: selectedAudiences[0].name,
                        path: selectedAudiences[0].id
                    };

                    audienceOptions.callback(audience);
                }
            })
            .off("audience:created").on("audience:created", function (audience, success) {
                _debug('[TargetedContentManagerUI] Successfully created audience: ' + audience.name);

                var tntConfig = self.contentManager.currentActivityProperties.tntConfigPath;
                AudienceManagement.createTargetAudience(audience, tntConfig, function() {
                    self.showOperationResult(Granite.I18n.get("Successfully created new audience"), 0);
                    success();
                }, function(xhr) {
                    var message = Granite.I18n.get("Your audience could not be saved successfully. Please try again.");
                    if (xhr && xhr.responseJSON && xhr.responseJSON.errorMessage) {
                        message = Granite.I18n.get("Your audience could not be saved successfully.<br>Reason: {0}", xhr.responseJSON.errorMessage);
                    }

                    $(window).adaptTo("foundation-ui").prompt(Granite.I18n.get("Error"),
                        message,
                        "error",
                        [{
                            id: "ok",
                            text: Granite.I18n.get("Close")
                        }]
                    );
                });
            });
        };

        var _resizeExperiencesSideRail = function() {
            var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type];

            var emulatorToolbar = $(".editor-EmulatorBar");
            if (emulatorToolbar.is(":visible")) {
                $(experiencesWidgetObj.selector).addClass("emulator-visible");
            } else {
                $(experiencesWidgetObj.selector).removeClass("emulator-visible");
            }

            $(experiencesWidgetObj.selector).height($(contentFrameContainer).height());

            TargetingUI.MultiSiteTargeting.showExperiencesListLocalOfferMarkers();
        };

        var _buildExperiencesSideRail = function(widgetConfig) {
            var widget = undefined;
            if (self.contentManager.currentActivityProperties.type == "abn") {
                widget = new TSDK.UI.ExperienceRailAB(widgetConfig);
            } else {
                widget = new TSDK.UI.ExperienceRailXT(widgetConfig)
                    .on('audience:select', function (options) {
                        _showAudiencePicker(options);
                    })
                    .on('audience:edited', function (options) {
                        _debug('[TargetedContentManagerUI] Changed audience at index ' + options.index + ' from [' + options.oldAudience.name + '] to [' + options.newAudience.name + ']');

                        var updatedExperience = self.contentManager.experiences[options.index].path;

                        $.ajax({
                            type: "post",
                            url: updatedExperience + "/jcr:content",
                            contentType: "application/x-www-form-urlencoded",
                            data: {
                                "cq:segments": [options.newAudience.path]
                            }
                        }).done(function (html) {

                        }).fail(function (xhr, error, errorThrown) {
                            self.showOperationResult(Granite.I18n.getMessage("Error updating audience!"), true);
                        });
                    });
            }

            // Close sidepanel if experience is expanded
            widget.on("rail:expanded", function(options){
                Granite.author.ui.SidePanel.close();
            });

            return widget;
        };

        var _populateActivityTypes = function(tntConfig, activityTypeWidget) {

            var activityTypesUrl = tntConfig + "/_jcr_content.activitytypes.json";
            $.ajax(activityTypesUrl)
                .done(function (response) {
                    activityTypeWidget.items.clear();
                    if (response["allowedActivities"] && response["allowedActivities"].length > 0) {
                        $.each(response["allowedActivities"], function(idx, act){
                            activityTypeWidget.items.add({
                                "content":{
                                    innerHTML:act["typeLabel"]
                                },
                                "value":act["type"]
                            });
                        });
                    }
                })
                .fail(function (response) {
                    console.log("Error: ", response);
                });
        };

        /* **** END PRIVATE AREA ****************** */

        $(document).on("cui-contentloaded", function (e) {
            //activity creation code
            var createActivityForm = $("#create-activity-form", e.target);
            if (createActivityForm.length) {
                var dialog = createActivityForm.closest("coral-dialog")[0];

                createActivityForm.off("submit");
                createActivityForm.on("submit", function (e) {
                    e.preventDefault();
                    //set current brand as parent path for the activity to create
                    var currentBrand = self.$elements.brandSelector.val();
                    var ambit = self.getAmbit();
                    createActivityForm.find('input[name="parentPath"]').val(currentBrand + "/" + ambit);

                    var activityTitle = createActivityForm.find('input[name="./jcr:title"]').val();
                    var activityName = createActivityForm.find('input[name="name"]').val();

                    var endpoint = currentBrand + "/" + ambit + "/jcr:content.activityupdate.json";

                    var engineType = createActivityForm.find(".targeting-engine").val();
                    var tntConfig = _getActivityFormTargetConfig(createActivityForm);
                    var activityType = createActivityForm.find(".targeting-activity-type").val();

                    var activityPath = currentBrand + "/" + ambit + "/" + activityName;

                    var postData = {
                        "activityPath": activityPath,
                        "activityTitle": activityTitle,
                        "activityTemplate": "/libs/cq/personalization/templates/campaign",
                        "activityResourceType": "cq/personalization/components/campaignpage",
                        "targetingEngine": engineType,
                        "_charset_": "utf-8"
                    };

                    var activityTypeMarker = "AEM";

                    if (engineType == CQ.TargetingConstants.ENGINE_TARGET) {
                        if (typeof tntConfig != "undefined"
                            && tntConfig != "") {
                            $.extend(postData, {
                                "activityCloudConfigs": tntConfig,
                                "campaignType": activityType
                            });

                            activityTypeMarker = activityType == "landingPage" ? "XT" : "A/B";
                        } else {
                            return false;
                        }
                    }

                    $.ajax({
                        type: createActivityForm.prop("method"),
                        url: endpoint,
                        contentType: createActivityForm.prop("enctype"),
                        data: postData
                    }).done(function (html) {
                        if (self.contentManager && self.contentManager.ClientContext) {
                            var campaignStore = self.contentManager.ClientContext.get("campaign");
                            var triggerCampaignSelection = function () {
                                self.$elements.campaignSelector.trigger($.Event('selected', {selected: activityPath}));
                                campaignStore.removeListener("update", triggerCampaignSelection);
                            };
                            campaignStore.addListener("update", triggerCampaignSelection);
                            campaignStore.reload();
                        }
                        dialog.hide();
                        self.showOperationResult(Granite.I18n.get("The activity was created successfully"), 0);

                        updateWizardStartButtonState();

                        createActivityForm.find('input[name="./jcr:title"]').val("");
                        createActivityForm.find('input[name="name"]').val("");

                        var aType = activityTypeMarker == "AEM" ? "aem" : (activityTypeMarker == "XT") ? "xt" : "ab";
                        var activitySelect = self.$elements.campaignSelector;
                        activitySelect[0].items.add({
                            value: activityPath,
                            content: {
                                innerHTML: "<span class=\"badge\" data-activity-type=\"" + aType + "\">" + activityTypeMarker + "</span>" + activityTitle
                            }
                        });
                        activitySelect.val(activityPath);
                        activitySelect.trigger("change");

                        self.contentManager.currentActivityProperties = {
                            type: activityType,
                            engineType: engineType,
                            tntConfigPath: tntConfig,
                            isLiveCopy: false
                        };

                    }).fail(function (xhr, error, errorThrown) {
                        var cause = undefined;
                        if (xhr.responseJSON) {
                            cause = xhr.responseJSON.message;
                        } else if (xhr.responseText) {
                            var $html = $(xhr.responseText);
                            if ($html.find('#Message').length > 0) {
                                var message = $html.find('#Message').text();
                                if (message) {
                                    cause = message;
                                }
                            }
                        }

                        dialog.hide();
                        createActivityForm.find('input[name="./jcr:title"]').val("");
                        createActivityForm.find('input[name="name"]').val("");
                        self.showOperationResult(Granite.I18n.get("An error occured while creating the activities"), 1, cause);
                    });
                });
            }
        });

        /**
         * Toggles the DOM element for this experience as "selected"
         * @param index { Number } - the index of the "experience" tab in the experiences list
         * @param experience { Object } - the actual experience
         */
        self.selectExperience = function(index, experience) {

            // check if we're not selecting the currently selected experience
            if (self.selectedExperience
                && experience[ns.ExperienceFactory.props.PATH] === self.selectedExperience[ns.ExperienceFactory.props.PATH]) {
                return;
            }

            //cleanup
            $(".experience-row").removeClass("active");

            //set active
            $(".experience-row[data-index=" + index + "]").addClass("active");

            // close the toolbar
            if (window.Granite
                && Granite.author
                && Granite.author.EditorFrame
                && Granite.author.EditorFrame.editableToolbar) {
                Granite.author.EditorFrame.editableToolbar.close();
            }
            // END cleanup

            self.selectedExperience = experience;
        };

        /**
         * Toggle the UI visible
         */
        self.show = function() {
            self.$elements.content.show();
            updateWizardStartButtonState();
            updateAddExperienceModalButtonState();
            $(contentFrameContainer).css("top", parseInt(initialTop, 10) + self.$elements.content.height());
        }

        /**
         * Hides the UI and resets everything
         */
        self.tearDown = function() {
            self.selectedExperience = null;
            self.$elements.experienceChooserContainer.hide();
            self.$elements.content.hide();

            var restoredTop = initialTop ? initialTop : "auto";
            $(contentFrameContainer).css("top", restoredTop);
            self.$elements.campaignSelector.val("").change();
            try {
                self.contentManager.reset();
            } catch(e) {}
            restoreBrandActivitySelectionStep();
        }

        /**
         * Renders the experiences for this campaign
         * @param experiences
         */
        self.buildExperienceTabs = function(experiences) {
            _debug("[TargetedContentManagerUI] Rebuilding experience tabs...");

            // map experiences so title is shown instead of name
            var tsdkExperiences = experiences.map(function(exp){
                exp.name = exp.title;
                exp._name = exp.name;
                return exp;
            });

            //cleanup
            self.selectedExperience = {};

            // overlay the method rendering the experience rename popover
            // so we can limit the experience name to 20 chars
            try {
                if (TSDK.UI.Templates.ExperienceRailComponent.ExperienceRailRenamePopover
                    && !TSDK.UI.Templates.ExperienceRailComponent.ExperienceRailRenamePopoverOverlaid) {
                    TSDK.UI.Templates.ExperienceRailComponent.ExperienceRailRenamePopoverOverlaid = true;

                    var oldPopoverRenderer = TSDK.UI.Templates.ExperienceRailComponent.ExperienceRailRenamePopover;

                    TSDK.UI.Templates.ExperienceRailComponent.ExperienceRailRenamePopover = function (context, options) {
                        var output = oldPopoverRenderer.call(oldPopoverRenderer, context, options);
                        var jqOutput = $(output);
                        jqOutput.find(".experience-title-input").attr("maxlength", 20);

                        return jqOutput[0].outerHTML;
                    };
                }
            } catch (e) {}

            var experiencesWidgetObj = self.experienceRailWidgets[self.contentManager.currentActivityProperties.type];

            if (!experiencesWidgetObj) {
                console.warn("Unsupported activity type " + self.contentManager.currentActivityProperties.type);
                return;
            }

            for (var actType in self.experienceRailWidgets) {
                if (self.experienceRailWidgets.hasOwnProperty(actType)) {
                    $(self.experienceRailWidgets[actType].selector).hide();
                }
            }

            if (!experiencesWidgetObj.widget) {
                var actionArray = [];
                var widgetDataCfg = {};

                if (self.contentManager.currentActivityProperties.type == "abn") {
                    widgetDataCfg = {
                        audience: "All Visitors",
                        experiences: tsdkExperiences
                    };

                    actionArray = [
                        TSDK.Enums.ExperienceRailActions.RENAME_EXPERIENCE,
                        TSDK.Enums.ExperienceRailActions.DUPLICATE,
                        TSDK.Enums.ExperienceRailActions.DELETE
                    ];
                } else {
                    widgetDataCfg = {
                        experiences: tsdkExperiences
                    };

                    actionArray = [
                        TSDK.Enums.ExperienceRailActions.EDIT_AUDIENCE,
                        TSDK.Enums.ExperienceRailActions.RENAME_EXPERIENCE,
                        TSDK.Enums.ExperienceRailActions.DUPLICATE,
                        TSDK.Enums.ExperienceRailActions.DELETE
                    ];
                }

                var widgetConfig = {
                    el: experiencesWidgetObj.selector,
                    visible: true,
                    data: widgetDataCfg,
                    config: {
                        autoAdd: true,
                        activeIndex: 0,
                        noAnimation: false,
                        placement: "right",
                        mode: "expanded",
                        actions: actionArray,
                        minCount: 0,
                        maxCount: 50
                    }
                };


                experiencesWidgetObj.widget = _buildExperiencesSideRail(widgetConfig);

                experiencesWidgetObj.widget
                    .on('error', function (options) {
                        console.log('ERROR: ' + options.message);
                    })
                    .on('rail:collapsing rail:collapsed rail:expanding rail:expanded', function (railWidth) {
                        _debug("[TargetedContentManagerUI] Rail expand/collapse event!");
                    })
                    .on('tab:switched', function (index) {
                        _debug("[TargetedContentManagerUI] Switching to experience idx=" + index);
                        var currentExperience = experiencesWidgetObj.widget.getExperiences()[index];
                        CQ.TargetedContentManager.switchExperience(currentExperience.path);
                        TargetingUI.MultiSiteTargeting.showExperiencesListLocalOfferMarkers();
                    })
                    .on('experience:add', function (options) {
                        _debug("[TargetedContentManagerUI] Experience add called!");
                        //options.callback(getMockExperience());
                        // add audience info if this is AB widget
                    })
                    .on('experience:added', function (options) {
                        openAddExperienceDialog(options, experiencesWidgetObj.widget);
                        _debug('[TargetedContentManagerUI] Added experience [' + options.experience.name + '] at index ' + options.index);
                    })
                    .on("experience:deleted", function (options) {
                        var deletedExperience = options.oldExperience;
                        self.contentManager.deleteExperience(deletedExperience[ns.ExperienceFactory.props.PATH],
                            function(experiences, scope) {
                                scope.showOperationResult(Granite.I18n.getMessage("The experience has been deleted"), 0, "");
                                scope.buildExperienceTabs(experiences);
                                CQ.TargetedContentManager.switchExperience("DEFAULT");
                            },
                            self);
                    })
                    .on('experience:renamed', function(options) {
                        _debug('[TargetedContentManagerUI] Renamed experience at index ' + options.index + ' from [' + options.oldName + '] to [' + options.newName + ']');
                        $.ajax({
                            type: "post",
                            url: options.experience.path + "/jcr:content",
                            contentType: "application/x-www-form-urlencoded",
                            data: {
                                "jcr:title": options.newName,
                                "_charset_": "utf-8"
                            }
                        }).done(function (html) {
                            self.showOperationResult(Granite.I18n.getMessage("The experience has been successfully renamed"), false);

                            // update the experience in the experience store
                            var experienceStore = self.contentManager.experiences;
                            $.each(experienceStore, function(expIdx, currentExperienceObject) {
                                if (currentExperienceObject.path == options.experience.path) {
                                    // found the experience to update
                                    currentExperienceObject.title = options.newName;
                                    return false;
                                }
                            });
                        }).fail(function (xhr, error, errorThrown) {
                            self.showOperationResult(Granite.I18n.getMessage("Error renaming experience!"), true);
                        });
                    });
            } else {
                experiencesWidgetObj.widget.setExperiences([]);
                experiencesWidgetObj.widget.setExperiences(tsdkExperiences);
                if (tsdkExperiences && tsdkExperiences.length > 0) {
                    experiencesWidgetObj.widget.switchExperience(0, true);
                }
            }
            // TODO: Replace with proper event once ATSDK-154 is implemented
            $(experiencesWidgetObj.selector).on('click','.experience-row .menu-button', function(evt) {
                var experience = $(this).closest('.experience-row');
                // same check as in TargetingUI.MultiSiteTargeting.ensureInheritanceBroken
                // to suppress event propagation
                if (TargetingUI.MultiSiteTargeting.isValidInheritance()
                        && !TargetingUI.MultiSiteTargeting._isExperienceLocal(experience)) {
                    evt.preventDefault();
                    evt.stopPropagation();

                    var t = evt.target;
                    TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function(){
                        // Dispatching via t.dispatchEvent(evt) does not work reliably
                        // so we call the internal method directly as workaround
                        experiencesWidgetObj.widget._handleMenuButtonClick(evt);
                    }, experience);

                    return false;
                }

                return true;
            });

            $(experiencesWidgetObj.selector).show();
            _resizeExperiencesSideRail();

            if (self.wizardStarted) {
                self.$elements.buttonStartWizard.trigger("click");
            }

            // setup msm inheritance hooks
            TargetingUI.MultiSiteTargeting.setupInheritanceHooks();
        };

        self.showExperienceRail = function() {
            self.$elements.experienceChooserContainer.show();
            _resizeExperiencesSideRail();
        };


        self.showOperationResult = function(text, isError, cause) {

            var message = isError == 0 ? text : Granite.I18n.get(text + ". Reason: {0}", [cause]),
                type = isError == 0 ? "success" : "error";

            var ui = $(window).adaptTo("foundation-ui");
            ui.notify(null,message,type);
        }

        self.getCurrentBrand = function() {
            return self.$elements.brandSelector.val();
        }

        self.getAmbit = function() {
            var brand = self.getCurrentBrand();
            var ambit = CQ.TargetingConstants.AMBIT_DEFAULT_NAME;
            var ambitReferences = self.pageAmbits || [];
            // we expect one reference per brand, break when found
            for (var i = 0; i < ambitReferences.length; i++) {
                var ambitReference = ambitReferences[i].path;
                // starts with
                if (ambitReference.slice(0, brand.length) == brand) {
                    ambit = ambitReference.replace(/.*\/(.*?)/, "$1");
                    break;
                }
            }
            return ambit;
        }

        self.doSaveToOfferLibrary = function(editable) {
            var targetComponent = self.contentManager.getTargetParent(editable),
                currentBrand = self.getCurrentBrand(),
                ambit = self.getAmbit();

            var offerLibraryPath = currentBrand + "/" + ambit + "/" + CQ.TargetingConstants.OFFER_LIBRARY_DEFAULT_NAME;

            var offerPath = self.contentManager.offers[targetComponent.path],
                url = "/libs/cq/personalization/touch-ui/content/v2/commons/savetolibrarymodal.html"
                    + offerLibraryPath + "/jcr:content"
                    + "?rootPath=" + offerLibraryPath
                    + "&offerSource=" + offerPath;

            var dialog = new Granite.author.ui.Dialog({
                getConfig: function() {
                    return {
                        src:url,
                        loadingMode:"auto",
                        layout:"auto"
                    }
                },
                refresh: function(){
                    var deferred = $.Deferred();
                    return deferred.promise();
                }
            });
            Granite.author.DialogFrame.openDialog(dialog);

            channel.on("dialog-fail", function(event, xhr){
                var response = xhr.responseJSON;
                self.showOperationResult("Failed to save offer", true, response.message);
            });

            channel.one("dialog-success", function(event, xhr){
                channel.off("dialog-fail");
                self.showOperationResult("Offer saved successfully",false);
                self.contentManager.loadOffers(targetComponent, self.contentManager.selectedExperience);
            })

        }

        return self;

    })();

}(jQuery, CQ, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * Core script of the Target Editor.
 * Implements the behavior of the Target Editor. This is strictly tied to the UI script (ui.TargetedContentManagerUI.js)
 */
(function(ns, channel, window) {

    var targetedContentManager = function(ns) {

        var debugMode = window.location.href.indexOf("?debug-target-mode=true") >= 0
            || window.location.href.indexOf("&debug-target-mode=true") >= 0;

        var CAMPAIGN_PROP = "campaign/path", // client context properties
            EXPERIENCE_PROP = "campaign/recipe/path",   // client context properties
            OFFER_INNER_PATH = "jcr:content/par",
            DEFAULT_COMPONENT = "default",
            DEFAULT_EXPERIENCE = DEFAULT_COMPONENT.toUpperCase(),
            DEFAULT_ACTIVITY_TYPE = "landingPage",
            LOCATION_NAME_PARAM = "location",
            COMMAND_SERVLET = "/bin/wcmcommand",
            CMD_DELETE_OP = "deletePage",
            campaignStore;  // keep a reference for the campaign store.

        // END private variables

        var instance = {};

        // reference to the client context kernel.
        // this is injected by the targeteditorloader script.
        /**
         * @deprecated since 6.2, use ContextHub instead
         */
        instance.ClientContext = null;

        instance.ContextHub = null;

        if (this.constructor == targetedContentManager.prototype) {
            throw "This is a singleton!";
        }

        if (targetedContentManager.instance) {
            return targetedContentManager.instance;
        }

        /**
         * Builds a "no-cache" URL by adding a timestamp parameter
         * @param url
         * @returns {string}
         */
        var noCache = function(url) {
            return url + "?ck=" + new Date().getTime();
        }

        var startWith = function(str, prefix) {
            return (str.indexOf(prefix) === 0);
        }

        var debug = function() {
            if (debugMode) {
                console.log.apply(console, arguments);
            }
        };

        var _isEditMode = function() {
            return Granite.author.layerManager.getCurrentLayerName() === "Edit";
        };

        var _isTargetMode = function() {
            return Granite.author.layerManager.getCurrentLayerName() === "Targeting";
        };

        var getElementName = function(path) {
            var pathElements = path.split("/");
            return pathElements[pathElements.length - 1];
        }

        var getExperienceName = function(experience) {
            return getElementName(experience[ns.ExperienceFactory.props.PATH]);
        }

        // Removes an editable for the internal store.
        var forgetEditable = function(forgettable) {

            var keyToRemove = "",
                offerToRemove;
            $.each(instance.editables, function(key, editable) {
                if (forgettable.path === editable.path) {
                    keyToRemove = key;
                }
            });
            if (instance.offers.hasOwnProperty(forgettable.path)) {
                offerToRemove = forgettable.path;
            }

            delete instance.editables[keyToRemove];
            delete instance.offers[offerToRemove];
        }

        // Loads the content in the editable
        // The content  is loaded from the specified URL
        var loadContent = function(editable, url, createEditables) {

            debug("[TargetedContentManager] Loading content of " + editable.path + " from " + url);

            Granite.author.edit.actions.loadContent(editable, url)
                .done(function() {
                    if (!createEditables) {
                        return;
                    }
                    // find the editable node for this target editable
                    var parentDiv = Granite.author.ContentFrame.getEditableNode(editable.path),
                        newOnes = [];
                    // iterate through any config nodes under this and
                    // create editables as necessary
                    $.each(parentDiv.find("cq"), function(i, configNode) {
                        var newEditable = Granite.author.edit.createEditable(configNode);
                        // skip the "end" of the target parsys
                        // and our own editable
                        if (newEditable.type !== CQ.TargetingConstants.TARGET_PARSYS_END_RTYPE
                            && newEditable.path !== editable.path) {
                            newOnes.push(newEditable);
                        }
                    });

                    //sometimes the inner editable gets added to the store before the outer editable
                    //this causes error in retreiving allowed components for the inner editable
                    //therefore sorting the new editables so that outer ones are added first
                    newOnes.sort(function(editable1, editable2){
                        return editable1.path.localeCompare(editable2.path);
                    });

                    $.each(newOnes, function(i, newEditable) {
                        Granite.author.store.add(newEditable);
                    });

                    $.each(newOnes, function(i, newEditable) {
                        Granite.author.overlayManager.create(newEditable);
                    });

                    // remove the drop target from the target component
                    if(editable.overlay != null) {
                        editable.overlay.removeDropTarget();
                    }
                });
        }

        // removes the children editables
        // from the store
        var destroyChildren = function(editable) {
            //remove the children editables, if any.
            var kids = editable.getChildren();
            if (kids && kids.length > 0) {
                $.each(kids, function(i, k) {
                    debug("[TargetedContentManager] Destroying " + k.path);
                    k.destroy();
                    Granite.author.store.remove(k);
                });
            }

        };

        var getContentPolicyDelegatePath = function (teasers){
            if(teasers.XF)
                return encodeURIComponent(teasers.XF);
            else
                return encodeURIComponent(teasers.DEFAULT)
        };

        var _applyOverlayStyling = function(editable) {
            if (editable && editable.overlay
                    && (CQ.TargetedContentManager.isTargetComponent(editable.type)
                            || CQ.TargetedContentManager.isTargetedContainerComponent(editable.type))) {

                var $overlayDom = $(editable.overlay.dom);
                $overlayDom.toggleClass("targeted", true);

                // build a visual "tab" to show Targeted content
                var icon = new Coral.Icon().set({
                    icon: 'targeted'
                });
                var $tabLabel = $("<div class='targeting-icon-overlay targeting-icon-overlay--top'></div>");
                $tabLabel.append(icon);

                $overlayDom.append($tabLabel);
            }
        };

        var _removeChildren = function(editable) {
            var children = editable.getChildren();
            if (children.length > 0) {
                debug("[TargetedContentManager] Removing children of component at " + editable.path);
                $.each(children, function(idx, editable){
                    editable.destroy();
                });
            }
        };

        var _prepareEditMode = function () {
            var editables = Granite.author.editables;
            $.each(editables, function(idx, editable){
                if (CQ.TargetedContentManager.isTargetComponent(editable.type)) {
                    _removeChildren(editable);
                    _applyOverlayStyling(editable);
                }
            });
        };

        /*
         * Loads the experiences for an activity
         */
        var _loadExperiences = function(activity, callback) {

            debug("[TargetedContentManager] Loading experiences for campaign " + activity);
            var self = this,
                defaultExperience = ns.ExperienceFactory.getExperience(Granite.I18n.get("DEFAULT"), "DEFAULT", "DEFAULT", null);

            defaultExperience.audience = {
                path: "DEFAULT",
                name: Granite.I18n.get("DEFAULT")
            };


            //retrieve the experiences from the server
            $.ajax(activity + noCache("/jcr:content.experiences.json"))
                .done(function(data, jqXHR) {

                    //cleanup
                    delete instance.experiences;
                    instance.experiences = new Array();

                    // create the default experience
                    instance.experiences.push(defaultExperience);

                    var experiences = data;
                    $.each(experiences, function(path, title) {
                        var name = path.replace(/^.*\/(.*)$/, "$1");
                        var newExperience = ns.ExperienceFactory.getExperience(title, name, path, null);
                        instance.experiences.push(newExperience);
                    });
                    debug("[TargetedContentManager] Experiences loaded from server: " + instance.experiences.length);
                    _updateExperienceAudiences(activity);
                });
        };

        /**
         * Tears down MsmAuthoringHelper for live copies and removes the
         * decoration on editable actions.
         */
        var _tearDownMsmAuthoringHelper = function() {
            if (Granite && Granite.author && Granite.author.MsmAuthoringHelper) {
                if (MSM.MSMCommons.isLiveCopyPage(Granite.author)) {
                    var disableMsmAuthoringHelper = setInterval(function() {
                        if (Granite.author.MsmAuthoringHelper.isInitialized) {
                            debug("[TargetedContentManagerUI] Ensure MsmAuthoringHelper tear down");
                            Granite.author.MsmAuthoringHelper.tearDown();
                            clearInterval(disableMsmAuthoringHelper);
                        }
                    },300);
                }
            }
        };

        channel.on("editor-frame-mode-changed", function() {
            // Reset the ContextHub in EDIT mode in order to display the default content for targeted components
            if (_isEditMode()) {
                // switching modes may result in page reload therefore we need to delay the operation
                setTimeout(function(){
                        if (instance.ContextHub) {
                            try {
                                instance.ContextHub.resetAllStores();
                            } catch(error) {
                                // we may get an exception in case ContextHub is already in the loading process
                                console.log(error);
                            }
                        }
                        if (instance.ClientContext) {
                            instance.ClientContext.reset();
                        }
                }, 1000);
            }
        });

        channel.on("cq-reusableoffer-dropped", function(event) {
                var editable = event.editable;
                instance.loadOffers(editable, instance.selectedExperience);
            });


        // Style the targeted content overlay in Edit mode

        var TARGETING_LAYER = 'Targeting';
        var loadTargetEditorUI = function () {
            if (!$("#TargetEditorContent").get(0))
                $.ajax({
                    url: "/libs/cq/personalization/touch-ui/content/targeteditor.html" + "?page\x3d" + location.href.replace(/.*?\.html(\/.*\/.*?)\..*/, "$1")
                }).done(function(data, textStatus, jqXHR) {
                    var content = $(data);
                    Granite.author.ui.globalBar.addBarToPanelHeader(content, 0);
                    content.trigger("foundation-contentloaded");
                    setTimeout(function() {
                        ns.ui.TargetedContentManagerUi.initialize(ns.TargetedContentManager)
                    }, 50)
                })
        }

        // "Undocumented" switch to allow re-styling
        instance.SHOW_TARGETED_OVERLAY_IN_EDIT_MODE = true;
        if (instance.SHOW_TARGETED_OVERLAY_IN_EDIT_MODE) {
            channel
                .on("cq-editor-loaded", function (event) {
                    // Hook into the cq-editor-loaded event to detect when the editor was open in Edit mode...
                    if (Granite.author.layerManager.getCurrentLayerName() === "Edit") {
                        setTimeout(_prepareEditMode, 500);
                    }
                })
                .on("cq-layer-activated", function (event) {
                    // ...and hook into the layer activation to re-apply the styling if the layer changed
                    var currentLayer = event["layer"],
                        prevLayer = event["prevLayer"];

                    if(currentLayer == TARGETING_LAYER) {
                        if (Granite.author.layerManager.getLayers()[TARGETING_LAYER] &&
                            Granite.author.layerManager.getLayers()[TARGETING_LAYER].isAvailable())
                            loadTargetEditorUI()
                    }

                    if (currentLayer == "Edit" && prevLayer !== "Edit") {
                        setTimeout(_prepareEditMode, 500);
                    }

                    if (currentLayer == "Preview" && prevLayer === TARGETING_LAYER) {
                        $.each(instance.editables, function(i, e) {
                            Granite.author.edit.EditableActions.REFRESH.execute(e);
                        });
                    }
                });
        }
        channel.on("cq-content-frame-loaded", function(event) {

            // inject the Client Context kernel into the Targeted Content Manager
            var libChecker = setInterval(function(){
                if (typeof ns.TargetedContentManager !== "undefined") {
                    /**
                     * @deprecated since 6.2, use ContextHub instead
                     */
                    debug("[Target Editor Loader] Checking if dependencies are available...");
                    ns.TargetedContentManager.ClientContext = event.frame.contentWindow.ClientContext;
                    ns.TargetedContentManager.ContextHub = event.frame.contentWindow.ContextHub;
                    clearInterval(libChecker);
                    Granite.author.layerManager.updateLayerSelector();
                }
            },100);
        });

        // END styling the overlays in edit mode

        /**
         * The offers for the currently selected experience.
         * Entries: editable.path -> offer.path
         * @type {{}}
         */
        instance.offers = {};

        /**
         * The activity (campaign) currently selected in the UI
         * @type {}
         */
        instance.currentActivity = "";

        /**
         * Properties of the currently selected activity
         * @type {Object}
         */
        instance.currentActivityProperties = {
            type: DEFAULT_ACTIVITY_TYPE,
            engineType: "aem",
            tntConfigPath: undefined,
            isLiveCopy: false,
            inheritanceCancelled: false,
            inheritancePlus: false
        }

        /**
         * The current brand selected in the UI
         * @type {string}
         */
        instance.currentBrand = "";

        /**
         * The currently selected experience. This impacts all the targeted content on the page.
         * @type {Object}
         */
        instance.selectedExperience = { };

        /**
         * The list of experiences currently displayed by the manager. This changes when the selected activity changes
         * @type {Experience}
         */
        instance.experiences = [];

        /**
         * All targeted content on page
         */
        instance.editables = {};

        /**
         * The UI object
         * @type {ui.TargetedContentManagerUi}
         */
        instance.ui = { };

        /**
         * Stores an editable in the internal editable list
         * @param editableToStore
         */
        instance.rememberEditable = function(editableToStore) {
            // iterate through the editables we already have
            // and only add it if necessary
            if (!instance.editables[editableToStore.path]) {
                return $.ajax(editableToStore.path + ".json")
                            .done(function(response, jqXHR) {
                                var editableKey = response[LOCATION_NAME_PARAM] ? response[LOCATION_NAME_PARAM] : editableToStore.path;
                                instance.editables[editableKey] = editableToStore;
                                channel.trigger("targeted-editable-loaded");
                            });
            }
        };

        /**
         * Flag indicating the state of offer loading
         */
        instance.isLoadingOffers = false;

        /**
         * Flag indicating an ongoing targeting request
         */
        instance.isTargetRequest = false;

        $(document).on("editable-refreshed", function(event) {
           debug("[TargetedContentManager] Editable refreshed after edit " + event["path"]);
            // request the location name again since it may have been changed
            var path = event["path"],
                url = path + ".json";

            if (_isEditMode()) {
                var editables = Granite.author.store.find(path);
                if (editables.length > 0) {
                    // give it some space so the overlay has time to reposition.
                    setTimeout( function() {
                        _applyOverlayStyling(editables[0]);
                    }, 200);
                }
                // remove children
                $.each(editables, function(idx, editable){
                    if (CQ.TargetedContentManager.isTargetComponent(editable.type)) {
                        _removeChildren(editable);
                    }
                });
            }

            if (_isTargetMode()) {
                $.ajax(url)
                    .done(function (response) {
                        for (var l in instance.editables) {
                            if (instance.editables.hasOwnProperty(l)) {
                                var editable = instance.editables[l];
                                if (editable.path === path) {
                                    delete instance.editables[l];
                                    var editableKey = response[LOCATION_NAME_PARAM] ? response[LOCATION_NAME_PARAM] : editable.path;
                                    instance.editables[editableKey] = editable;
                                }
                                instance.loadOffers(editable, instance.selectedExperience);
                            }
                        }
                    })
                    .fail(function (response) {
                        console.error("Error refreshing targeted content: ", response);
                    });
            }
        });

        var _getJsonPageProperty = function(rootJson, propName, defaultValue) {
            var propValue = defaultValue;

            if (rootJson["jcr:content"] && rootJson["jcr:content"][propName]) {
                propValue = rootJson["jcr:content"][propName];
            }

            return propValue;
        };

        var _updateExperienceAudiences = function(activity) {
            $.ajax(activity + noCache(".2.json"))
                .done(function(data, jqXHR) {
                    var resultJson = data;

                    if (instance.currentActivity != activity) {
                        // not the data of the currently selected activity, do nothing
                        return;
                    }

                    instance.currentActivityProperties.type = _getJsonPageProperty(resultJson, "campaignType", DEFAULT_ACTIVITY_TYPE);
                    instance.currentActivityProperties.engineType = _getJsonPageProperty(resultJson, "cq:targetEngine", "aem");

                    var cloudConfigs = resultJson["jcr:content"]["cq:cloudserviceconfigs"];

                    if (cloudConfigs) {
                        if (typeof cloudConfigs == "object" && cloudConfigs.length > 0) {
                            instance.currentActivityProperties.tntConfigPath = cloudConfigs[0];
                        } else {
                            instance.currentActivityProperties.tntConfigPath = cloudConfigs;
                        }
                    } else {
                        instance.currentActivityProperties.tntConfigPath = undefined;
                    }

                    // update visitor percentage
                    $.each(instance.experiences, function(index, experience){
                        var pageName = experience.path.replace(/.*\/(.*$)/i, "$1");
                        if (resultJson[pageName]
                            && resultJson[pageName]["jcr:content"]) {
                            var visitorPercentage = resultJson[pageName]["jcr:content"]["visitorPercentage"];
                            experience["visitorPercentage"] = visitorPercentage;

                            // check LC mixing marker for all experience pages
                            // if activity is a LC but the experience has no LC markers -> locally created and editable
                            var experienceMixins = resultJson[pageName]["jcr:content"]["jcr:mixinTypes"];
                            var hasLcMarker = false;
                            if (experienceMixins && experienceMixins.length > 0) {
                                $.each(experienceMixins, function(mixinIdx, mixin) {
                                    if (mixin == "cq:LiveRelationship") {
                                        hasLcMarker = true;
                                        return false;
                                    }
                                });
                            }
                            experience["msmIsLocal"] = hasLcMarker ? false : true;

                        } else {
                            experience["visitorPercentage"] = undefined;
                        }
                    });

                    var url = noCache(activity + "/jcr:content.segments.json");
                    $.ajax(url)
                        .done(function(data, jqXHR){
                            $.each(instance.experiences, function(index, experience){
                                var segmentData = data[experience.path];
                                if (segmentData) {
                                    var audienceName = segmentData["title"];
                                    audienceName = audienceName.replace(/-[0-9]{13}/gi, "");
                                    experience.audience = {
                                        path: segmentData["path"],
                                        name: audienceName,
                                    };
                                    experience["visitorPercentage"] = segmentData["visitorPercentage"];
                                }
                            });

                            instance.ui.buildExperienceTabs(instance.experiences);
                            instance.ui.selectExperience(0, instance.experiences[0]);
                            instance.switchExperience(DEFAULT_EXPERIENCE);
                        });
                });
        };

        /**
         * Backend functions that handles the selection of an activity (formerly known as campaign)
         * @param activity
         * @param callback
         */
        instance.onActivitySelected = function(activity, callback) {
            if (!activity) {
                debug("[TargetedContentManager] No activity selected");
                // no activity selected, nothing to do.
                return;
            } else {
                debug("[TargetedContentManager] Activity selected " + activity);
                this.currentActivity = activity;
                _loadExperiences(activity, callback);
            }
        };

        /**
         * Returns true if its safe to show offer actions. Offer actions should
         * not be shown during the target request or during offer loading
         * request.
         *
         * @return true if its safe to show offer actions, false otherwise
         */
        instance.showOfferActions = function () {
            return !instance.isLoadingOffers && !instance.isTargetRequest;
        };

        /**
         * Switches the active experience
         * @param experiencePath {String} the experience to switch to
         */
        instance.switchExperience = function(experiencePath, scrollIntoView, forceReload) {
            if (typeof experiencePath === "undefined") {
                return;
            }
            // avoid switching to the same experience
            if (experiencePath === instance.selectedExperience.path && !forceReload) {
                return;
            }

            debug("[TargetedContentManager] Switching to experience " + experiencePath);

            var experience;
            $.each(instance.experiences, function(i, o) {
                if (experiencePath === o.getPath()) {
                    experience = o;
                }
            });
            if (!experience) {
                return;
            }

            this.selectedExperience = experience;

            // ensure MsmAuthoringHelper is teared down, undecorates editable actions
            _tearDownMsmAuthoringHelper();

            // empty offers because we'll have new ones
            instance.offers = {};
            // iterate through editables and refresh target comps
            $.each(instance.editables, function(index, editable) {
                instance.loadOffers(editable, experience)
            });

            // we must find out the index of the experience in our array
            $.each(instance.experiences, function(i, e) {
                if (e.path === experiencePath) {
                    instance.ui.selectExperience(i, e, scrollIntoView);
                }
            });

        };

        /**
         * Converts an editable to a targeted content.
         * @param editable { Editable } the editable to be targeted
         * @param revert { Boolean } if <code>true</code> performs "un-target" (disable targeting) on the current editable
         * @param initialResourceType {String} the initial resource type of the component
         * @callback postTargetCallback { callback function }
         */
        instance.targetComponent = function(editable, revert, initialResourceType, postTargetCallback) {

            // if the targeted editable has children, use the resource type of the child
            // if no children, must be the default, use the received initialResourceType param
            var useResourceType = editable && editable.getChildren().length > 0 ?
                editable.getChildren()[0].type : initialResourceType;

            var url   = editable.path + (revert ? ".untarget" : ".target") + ".json",
                opMsg = revert
                        ? Granite.I18n.getMessage("Component is no longer targeted")
                        : Granite.I18n.getMessage("Component is now targeted"),
                opMsgError = Granite.I18n.getMessage("An error occurred");

            var createAllOffers = function(editable) {
                var promises = [];
                $.each(instance.experiences, function(idx, experience) {
                    var experienceName = getExperienceName(experience);
                    if (experienceName !== DEFAULT_EXPERIENCE) {
                        promises.push(instance.createOffer(editable, null, experience["path"]));
                    }
                });
                return promises;
            };

            // Temporary fix for CQ-84824
            // Reloading just the component in a responsive grid loses the "aem-GridColumn*" classes
            // which damages the overlay.
            // Since we have no way of refreshing the responsive grid (at least not now)
            // we'll just re-apply the original classes once the new editable is in place
            // This is *extremely ugly* and hacky, but it should do until the issue is fixed by the UI team

            var classes = "";
            if (editable.dom) {
                classes = $(editable.dom)
                    .attr("class")
                    .split(" ")
                    .filter(function(e) {
                        return e.startsWith("aem-GridColumn");
                    });
            }
            // end temporary fix

            var doTargetRequest = function(location) {
                var type = revert
                               ? useResourceType
                               : ns.TargetingConstants.TARGET_COMPONENT_RTYPE;

                instance.isTargetRequest = true;

                $.post(url, { "resourceType": type, "location": location || "", "_charset_": "utf-8" })
                    .done(function(data,status,xhr){
                        if (!data.success) {
                            instance.ui.showOperationResult(opMsgError, true, data.error || Granite.I18n.getMessage("Unknown"));
                            return;
                        }
                        editable.type=type;
                        if (revert) {
                            debug("[TargetedContentManager] Untargeting editable at ", editable.path);
                            // forget the editable before reverting
                            // otherwise we'll have problems after refresh
                            forgetEditable(editable);
                            // remove the editable's children from the store,
                            // because they are not needed anymore
                            var children = editable.getChildren();
                            if (children && children.length > 0) {
                                Granite.author.store.remove(children[0]);
                            }
                        }
                        debug("[TargetedContentManager] Refreshing editable at ", editable.path);
                        Granite.author.target.TargetingActions.REFRESH.execute(editable)
                            .done(function() {
                                if (!revert) {
                                    // set the no-offer overlay
                                    // editable.overlay.setTargeted();
                                    // add the targeted element to the list
                                    instance.rememberEditable(editable)
                                            .done(function() {
                                                // CQ-4306473: do not create default offers for Screens
                                                if (/^\/content\/screens\//.test(editable.path)) {
                                                    instance.isTargetRequest = false;
                                                    return;
                                                }
                                                $.when.apply($, createAllOffers(editable))
                                                .always(function() {
                                                    debug("[TargetedContentManager] All offers created");
                                                    instance.isTargetRequest = false;
                                                });
                                            });

                                    // load offers from it
                                    instance.loadOffers(editable, instance.selectedExperience);
                                    // re-enable the toolbar since opening the dialog disables it
                                    Granite.author.EditorFrame.editableToolbar.enable();
                                } else {
                                    // recreate the overlay, otherwise we get errors
                                    Granite.author.overlayManager.recreate(editable);
                                }
                                // Temporary fix for CQ-84824
                                // apply the classes
                                if (editable.dom) {
                                    $(editable.dom).addClass(classes.join(" "));
                                }
                                // end temporary fix
                            });

                        instance.ui.showOperationResult(opMsg, false);
                    })
                    .fail(function(xhr,status,error) {
                        instance.isTargetRequest = false;
                        instance.ui.showOperationResult(opsMsgError, true, xhr.statusText);
                    })
                    .always(function() {
                        if(typeof(postTargetCallback) === "function") {
                            postTargetCallback();
                        }
                    });
            }

            if (!revert) {
                if (instance.ui.forceLocation === true) {
                    debug("[TargetedContentManager] Enforcing location");
                    var dlgUrl = "/libs/cq/personalization/touch-ui/content/v2/commons/targeteddialog.html" + editable.path;
                        dlgUrl = Granite.HTTP.externalize(dlgUrl);

                    var dlg = new Granite.author.ui.Dialog({
                        getConfig: function() {
                            return {
                                src: dlgUrl,
                                loadingMode: 'auto',
                                layout: 'auto'
                            }
                        }
                    });
                    Granite.author.DialogFrame.openDialog(dlg);

                    // register submit handler
                    $(document).on("click", "form.cq-dialog .cq-dialog-submit", function(e) {
                        e.preventDefault();
                        e.stopPropagation();

                        // validate form
                        var $form = $(e.target).closest("form");
                        $.each($("input, textarea, select", $form), function(k,v) {
                            var el = $(v);
                            el.checkValidity();
                            el.updateErrorUI();
                        });
                        if ($.validator.isValid($form)) {
                            var location = $form ? $("input[name='location']", $form).val() : "";
                            doTargetRequest.call(this, location);
                            Granite.author.DialogFrame.closeDialog();
                        }
                    });
                } else {
                    var location = ns.TargetedDialogHelper.generateUUID();
                    doTargetRequest.call(this, location);
                }
            } else {
                doTargetRequest.call(this);
            }

        };

        /**
         * Opens a dialog for converting a component to experience fragment and calls targetComponent() on success
         * @param editable { Editable } the editable to be targeted
         * @param revert { Boolean } if <code>true</code> performs "un-target" (disable targeting) on the current editable
         * @param initialResourceType {String} the initial resource type of the component
         */
        instance.convertToXfAndTargetComponent = function(editable, revert, initialResourceType) {
            CQ.XF.convertToXf();
            var originalOnSuccess = Granite.author.DialogFrame.currentDialog.onSuccess;
            //override original onSuccess() and call it after targeting is completed
            Granite.author.DialogFrame.currentDialog.onSuccess = function () {
                instance.targetComponent(editable, revert, initialResourceType, originalOnSuccess);
            }
        }

        /**
         * Adds an experience to this components' experience list. Also, it automatically creates offers in the campaign for the new experience.                                                                                     `
         * @param {Object} an Experience object.
         *
         * @return {Array} an array of Promise objects for the "create offer" operations.
         */
        instance.addExperience = function(addedExperience) {
            instance.experiences.push(addedExperience);
            var promises = [];
            // create the default offer for each editable in the array
            $.each(instance.editables, function(location, editable) {
                promises.push(instance.createOffer(editable, null, addedExperience["path"]));
            });
            return promises;
        };

        /**
         * Deletes the experience
         * @param path { String } the path of the experience page
         * @param callback { Function } callback to be executed after the deletion had taken place
         * @param scope
         */
        instance.deleteExperience = function(path, callback, scope) {
            $.post(COMMAND_SERVLET, {"path": path, "cmd": CMD_DELETE_OP})
                .done(function(data, jqXHR) {
                    var indexToRemove = -1;
                    $.each(instance.experiences, function(index, experience) {
                        if (experience[ns.ExperienceFactory.props.PATH] === path) {
                            indexToRemove = index;
                        }
                    });
                    if (indexToRemove > -1) {
                        instance.experiences.splice(indexToRemove, 1);
                    }
                    if (callback && typeof callback == "function") {
                        callback(instance.experiences, scope);
                    }
                });
        };

        /**
         * Determines the URL of an offer from an experience
         * @param editable { Editable } the editable we want the offer for
         * @param experience { Experience } the experience
         * @returns { String } the offer path. This is one of the following:
         * <ul><li><code> &lt;editable path&gt;.default if the experience is the default</li>
         * <li>the offer path from the offers l ist</li>
         * <li><code>null</code> if we have no offer for that editable path</li>
         * </ul>
         */
        instance.getOfferUrl = function(editable, experience) {
            var offerPath = null;
            var experienceName = getExperienceName(experience);

            if (experienceName === DEFAULT_EXPERIENCE) {
                offerPath = editable.path + "." + DEFAULT_COMPONENT + ".html";
            } else if (instance.offers[editable.path]) {

                var path = instance.offers[editable.path];
                // if the offer is from the offer library
                // then the element is <proxy_path|real_offer_path>
                // so we need to split by the |
                if (path.indexOf("|") !== -1) {
                    offerPath = path.split("|")[1] + "/" + OFFER_INNER_PATH + ".html";
                }  else {
                    offerPath = instance.offers[editable.path] + "/" + OFFER_INNER_PATH + ".html";
                }
            }

            return offerPath;
        }

        /**
         * Loads the offers for an editable and refresh that editable to the offer corresponding to the experience
         * @param editable
         * @param currentExperience
         */
        instance.loadOffers = function(editable, currentExperience) {

            debug("[TargetedContentManager] Loading offers for " + editable.path);

            if (instance.currentActivity === "") {
                return;
            }

            //1. retrieve the teasers available for this editable
            var teasersUrl = editable.path + ".teasers.json" + instance.currentActivity,
                editableName = getElementName(editable.path),
                currentExperienceName = getExperienceName(currentExperience);

            instance.isLoadingOffers = true;

            $.ajax(teasersUrl)
                .done(teasersUrl, function(teasers, jqXHR) {
                    //iterate throught the teasers and see if we have any
                    // for this experience
                    var refreshUrl, // the url from which we'll refresh the content
                        createEditables = false,
                        contentPolicyDelegatePath;

                    Granite.author.selection.deselectAll();
                    destroyChildren(editable);
                    if (teasers[currentExperienceName]) {
                        //found an offer!
                        instance.offers[editable.path] = teasers[currentExperienceName];
                        refreshUrl = instance.getOfferUrl(editable, currentExperience);
                        contentPolicyDelegatePath = getContentPolicyDelegatePath(teasers);
                        refreshUrl += (refreshUrl.indexOf("?") < 0 ? "?" : "&") + "contentPolicyDelegatePath=" + contentPolicyDelegatePath;

                        if (currentExperienceName !== DEFAULT_EXPERIENCE) {
                            if (teasers[currentExperienceName].indexOf("|") === -1) {
                                createEditables = true;
                            }
                        } else {
                            createEditables = true;
                        }
                    } else {
                        refreshUrl = editable.path + ".default.html";
                    }
                    loadContent(editable, refreshUrl, createEditables);
                    setTimeout(function(){
                        if (teasers[currentExperienceName]) {
                            if (currentExperienceName !== DEFAULT_EXPERIENCE) {
                                if (editable.overlay && teasers[currentExperienceName].indexOf("|") !== -1) {
                                    editable.overlay.setLockedOffer(true);
                                } else {
                                    var showCustomOffer = (!Granite.Toggles.isEnabled(CQ.TargetingConstants.FEATURE_TOGGLE_ENABLE_XF_OFFERS))
                                        || (!instance.hasExperienceFragment(editable));
                                    if(showCustomOffer) {
                                        editable.overlay.setLockedOffer(false);
                                    }
                                }
                            } else {
                                if (editable.overlay) {
                                    editable.overlay.toggleOverlayIcon(false);
                                }
                            }
                            if (editable.overlay) {
                                editable.overlay.setEmptyOverlay(false);
                            }
                        } else {
                            // offer not found
                            if (editable.overlay && editable.overlay.toggleOverlayIcon) {
                                editable.overlay.toggleOverlayIcon(false);
                            }

                            if (editable.overlay && editable.overlay.setEmptyOverlay) {
                                editable.overlay.setEmptyOverlay(true);
                            }
                        }
                    }, 200);
                })
                .always(function(data,status,xhr){
                    instance.isLoadingOffers = false;
                });

        };

        //todo optimize, is not cool to search for it every time.
        instance.getTargetParent = function(editable) {

            var targetEditable = editable;
            while (targetEditable && !CQ.TargetedContentManager.isTargetComponent(targetEditable.type)) {
                targetEditable = targetEditable.getParent();
            }

            return targetEditable;
        };

        /**
         * Adds an offer to the current editable for the selected experience
         * @param editable { Editable }
         */
        instance.createOffer = function(editable, location, selectedExperience) {
            var self = this;
            var selectedExperience = (typeof selectedExperience !== "undefined") ? selectedExperience : instance.selectedExperience[ns.ExperienceFactory.props.PATH];

            // search for the location in the inner obj
            if (typeof location === "undefined" || location === null) {
                $.each(instance.editables, function (k, e) {
                    if (e.path === editable.path) {
                        location = k;
                    }
                });
            }

            var params = {
                "experiencePath":selectedExperience,
                "jcr:content/location": location,
            };

            $.post(editable.path + ".createoffer.json", params)
                .done(function(response) {
                    // we switch to the current experience so to trigger refreshing and all
                    instance.switchExperience(instance.selectedExperience[ns.ExperienceFactory.props.PATH], undefined, true);
                })
                .fail(function(response) {
                    instance.ui.showOperationResult("Adding the offer failed", 1, response.statusText);
                });
        };

        /**
         * Deletes the current offer associated with an editable for the current experience
         * @param editable { Editable }
         */
        instance.deleteOffer = function(editable) {

            var path = instance.offers[editable.path];
            if (path.indexOf("|") !== -1) {
                path = path.split("|")[0];
            }
            if (typeof path === "undefined"
                    || path === null) {
                return;
            }
            var params = {
               "path": path,
               "cmd": CMD_DELETE_OP
            };

            $.post(COMMAND_SERVLET, params)
                .done(function(response) {
                    // null the offer in the offers cache
                    instance.offers[editable.path] = null;
                    instance.ui.showOperationResult(Granite.I18n.get("The offer was deleted successfully"), 0);
                    instance.loadOffers(editable, instance.selectedExperience);
                })
                .fail(function(response) {
                    instance.ui.showOperationResult("An error occured while deleting the offer", 1, response.statusText);
                })

        };

        /**
         * Returns <code>true</code> if the DEFAULT experience is selected by the editor.
         * This is useful for rendering the buttons of the toolbar
         * @returns {boolean}
         */
        instance.isDefaultExperienceSelected = function() {
            var experienceName = getExperienceName(instance.selectedExperience);
            return (experienceName === DEFAULT_EXPERIENCE);
        };

        /**
         * Checks if the editable has an offer associated in the offers cache
         * @param editable {Editable}
         * @returns {boolean} <code>true</code> if the editable has an offer for the current experience, <code>false</code> otherwise
         */
        instance.hasOffer = function(editable) {
            var refEditable;
            if (this.isTargetedContainerComponent(editable.type)) {
                refEditable = editable;
            } else {
                refEditable = instance.getTargetParent(editable);
            }
            var hasOffer = instance.offers.hasOwnProperty(refEditable.path)
                && instance.offers[refEditable.path] !== null;

            return hasOffer;
        };

        /**
         * Checks if specified type matches a supported target component type.
         * Current supported types include
         * - CQ.TargetingConstants.TARGET_COMPONENT_RTYPE
         * - CQ.TargetingConstants.TARGET_RESPONSIVEGRID_COMPONENT_RTYPE
         *
         * @param {string} type Resource Type
         */
        instance.isTargetComponent = function(type) {
            return (type === CQ.TargetingConstants.TARGET_COMPONENT_RTYPE
                        || type === CQ.TargetingConstants.TARGET_RESPONSIVEGRID_COMPONENT_RTYPE);
        };

        /**
         * Checks if specified type matches a supported targeted container type.
         * Current supported types include
         * - CQ.TargetingConstants.TARGET_PARSYS_RTYPE
         * - CQ.TargetingConstants.TARGET_RESPONSIVEGRID_RTYPE
         *
         * @param {string} type Resource Type
         */
        instance.isTargetedContainerComponent = function(type) {
            return (type === CQ.TargetingConstants.TARGET_PARSYS_RTYPE
                        || type === CQ.TargetingConstants.TARGET_RESPONSIVEGRID_RTYPE);
        };

        /**
         * Checks if specified type matches a supported parsys type.
         * Current supported types include
         * - CQ.TargetingConstants.PARSYS_RT
         * - CQ.TargetingConstants.PARSYS_NEW_RT
         * - CQ.TargetingConstants.RESPONSIVEGRID_RT
         * - CQ.TargetingConstants.RESPONSIVEGRID_NEW_RT
         *
         * @param {string} type Resource Type
         */
        instance.isParSys = function(type) {
            return (type === CQ.TargetingConstants.PARSYS_RT
                        || type === CQ.TargetingConstants.PARSYS_NEW_RT
                        || type === CQ.TargetingConstants.RESPONSIVEGRID_RT
                        || type === CQ.TargetingConstants.RESPONSIVEGRID_NEW_RT);
        };

        /**
         * Checks if an editable is in a targeted parsys.
         * @param editable
         */
        instance.isInParsys = function(editable) {
            if (this.isTargetComponent(editable.type)
                    || this.isTargetedContainerComponent(editable.type)) {
                return false;
            }
            var parentEditable = editable.getParent();

            // checking if the editable is within another container component added into the target parsys
            // that is the target parsys might not necessarily be the immediate parent but rather
            // an ancestor
            while (parentEditable) {
                if (this.isTargetedContainerComponent(parentEditable.type)) {
                    break;
                }
                parentEditable = parentEditable.getParent();
            }

            return (parentEditable && this.isTargetedContainerComponent(parentEditable.type));
        };

        /**
         * Resets everything (used for cleanup)
         */
        instance.reset = function() {
            debug("[TargetedContentManager][reset] Starting reset...");
            // reset the client context
            if (ns.TargetedContentManager.ClientContext) {
                var campaignStore = ns.TargetedContentManager.ClientContext.get("campaign");
                if (campaignStore) {
                    debug("[TargetedContentManager][reset] Removing ClientContext campaign update listener!");
                    campaignStore.setCampaign("");
                }
            }

            // refresh the editables
            if (instance.currentActivity !== "") {
                // refresh the editables to let the engine kick in
                // but only do this if we're not simulating already
                var targetedEditables = typeof instance.editables !== "undefined" ?
                    Object.keys(instance.editables).length : 0;
                debug("[TargetedContentManager][reset] Resetting " + targetedEditables + " editables...");
                if (targetedEditables > 0) {
                    $.each(instance.editables, function(i, e) {
                        var editableRefreshPromise = Granite.author.target.TargetingActions.REFRESH.execute(e);
                        editableRefreshPromise.done(function() {
                            targetedEditables--;
                            if (targetedEditables == 0) {
                                debug("[TargetedContentManager][reset] All editables were reset, triggering 'targeted-editables-reset' event!");
                                channel.trigger("targeted-editables-reset");
                            }
                        });
                    });
                } else {
                    debug("[TargetedContentManager][reset] No targeted editables to reset, triggering 'targeted-editables-reset' event!");
                    channel.trigger("targeted-editables-reset");
                }
            } else {
                debug("[TargetedContentManager][reset] Not simulating, triggering 'targeted-editables-reset' event!");
                channel.trigger("targeted-editables-reset");
            }

            // reinitialize the objects
            instance.offers = {};
            instance.currentActivity = "";
            instance.selectedExperience = { };
            instance.experiences = [];
            debug("[TargetedContentManager][reset] Reset done.");
        }

        /**
         * Retrieves the location name for the given editable
         * @param {Editable} editable
         */
        instance.getEditableLocationName = function(editable) {
            // search for the location in the inner obj
            var location = "";
            $.each(instance.editables, function(k, e) {
                if (e.path === editable.path) {
                    location = k;
                }
            });
            return location;
        }

        /**
         * Checks if this editable has a "locked" offer (i.e. from the offer library)
         * @param editable
         * @return {Boolean} false if the offer is inline (in the campaign tree) or true if it's proxied.
         */
        instance.hasLockedOffer = function(editable) {
            if (instance.offers && instance.offers[editable.path]) {
                if (instance.offers[editable.path].indexOf("|") !== -1) {
                    return true;
                }
            }

            return false;
        }

        instance.convertInlineOffer = function(editable) {
            var offerPath = instance.offers[editable.path],
                offers = offerPath.split("|"),
                url= offers[0]+"/jcr:content.fromreusable.json";

            $.post(url, { source: offers[1] })
                .done(function(data, status, xhr){
                    instance.loadOffers(editable, instance.selectedExperience);
                })
                .fail(function(data){
                    instance.ui.showOperationResult("Error converting to inline offer", 1, data["message"]);
                });
        }

        instance.editOfferNewTab = function(editable) {
            var offerPath = instance.offers[editable.path],
                offers = offerPath.split("|"),
                urlToOpen = Granite.HTTP.externalize("/editor.html"+offers[1]+".html");

            window.open(urlToOpen);
        }

        instance.getCurrentBrand = function() {
            if (instance.currentBrand === "") {
                return instance.ui.getCurrentBrand();
            }

            return instance.currentBrand;
        }

        instance.isSimulation = function() {
             return (instance.currentActivity === "")
        }

        instance.targetedContentMoved = function() {
            debug("[TargetedContentManager] Targeted component moved: " + this.path);
            var editable = this;
            _removeChildren(editable);
            setTimeout(function() {
                _applyOverlayStyling(editable)
            },100);
        }

        instance.hasExperienceFragment = function(editable) {
            var result = false;
            if (instance.isTargetComponent(editable.type)) {
                var children = editable.getChildren();
                if(children.length > 0) {
                    result = instance.isExperienceFragment(children[0].path, children[0].type);
                } else {
                    // Get default experience
                    var defaultExperiencePath = editable.path + "/default";
                    var defaultExperienceType = Granite.author.ContentFrame.getEditableConfigNode(defaultExperiencePath).data('config').type;
                    result = instance.isExperienceFragment(defaultExperiencePath, defaultExperienceType);
                }
            } else {
                result = instance.isExperienceFragment(editable.path, editable.type);
            }
            return result;
        }

        instance.isExperienceFragment = function(editablePath, editableType) {
            if(editableType === CQ.TargetingConstants.RT_EDITOR_EXPERIENCE_FRAGMENT) {
                return true;
            }
            return Granite.author.ContentFrame.getEditableNode(editablePath).children()
                .hasClass(CQ.TargetingConstants.BEM_EXPERIENCE_FRAGMENT_CLASS);
        };

        /**
         * Checks if the path is in experience fragments root
         * @param path
         * @return {Boolean} true if the path is in experience-fragments root, false otherwise.
         */
        instance.isExperienceFragmentPage = function(path) {
            return !!path && typeof path === 'string' && path.startsWith(CQ.TargetingConstants.EXPERIENCE_FRAGMENTS_ROOT);
        };

        return instance;
    };


    ns.TargetedContentManager = targetedContentManager(ns);


}(CQ, jQuery(document), this));

/**
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
(function ($, ns, channel, window, undefined) {

    var ACTION_SAVE_OFFER = "SAVE_OFFER";
    var ACTION_CHOOSE_OFFER = "CHOOSE_OFFER";

    var DO_NOT_CONVERT = ["screens/core",
        "cq/experience-fragments/editor/components/experiencefragment",
        "cq/experience-fragments/editor/components/buildingblock",
        "wcm/foundation/components/responsivegrid/new"];

    var TXT_CONVERT_XF_AND_TARGET = Granite.I18n.get('Use Experience Fragment'),
        TXT_RECOMMENDED = Granite.I18n.get('(Recommended)'),
        TXT_TARGET_OFFER = Granite.I18n.get('Use Offer Template')

    /**
     * Checks if page is a LiveCopy and specified {@code editable} has its
     * inheritance cancelled. If page is not a LiveCopy the method will return
     * {@code true}. If page is a LiveCopy the method will return {@code true}
     * if the editable's inheritance is cancelled or it was created manually.
     *
     * @param {Object}
     *                editable
     */
    var _isLiveCopyCancelled = function (editable) {
        if (MSM && MSM.MSMCommons && MSM.MSMCommons.isLiveCopyPage(ns)) {
            var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
            var editableToCheck = targetEditable || editable;
            return MSM.MSMCommons.isInheritanceCancelled(editableToCheck)
                       || MSM.MSMCommons.isManuallyCreated(editableToCheck);
        }
        return true;
    };

    /**
     * Checks if the specified {@code editable} is placed on the current page content
     * @param (Object} editable
     * @private
     */
    var _isPageOwnedContent = function (editable) {
        var currentPagePath = ns.pageInfo.status.path;
        var editablePath = editable.path;

        return editablePath.startsWith(currentPagePath);
    };

    // Following function is copied from
    // https://git.corp.adobe.com/CQ/wcm/blob/3ccbe6d/content/jcr_root/libs/wcm/msm/content/touch-ui/authoring/editor/js/msmEditorHook.js#L209
    var _renderInheritanceToggleCondition = function(editable, actionName) {
        if (!_isPageOwnedContent(editable)) {
            // this inheritance toggle may only be applied to the content owned by the current path
            return false;
        }

        if (ns.MsmAuthoringHelper.isLiveCopy(editable) && ns.pageInfoHelper.canModify()) {
            var addMSMAction = ns.MsmAuthoringHelper.isInheritanceCancelled(editable) ? "MSM_REENABLE_INHERITANCE" : "MSM_CANCEL_INHERITANCE";

            // hook in a handler for the "beforedelete" and cancel the default delete functionality
            var defaultBeforeDeleteFunc = editable.config.editConfig.listeners["beforedelete"];
            editable.config.editConfig.listeners["beforedelete"] = function () {
                // only delete the paragraph from the backend, but don't remove the editable
                ns.persistence.deleteParagraph(editable).done(function () {
                    editable.refresh(false).then(function() {
                        ns.overlayManager.recreate(editable);
                        if (ns.layerManager.getCurrentLayer() === "msm") {
                            $(editable.overlay.dom[0]).addClass("is-bordered");
                        }
                    });
                });

                // restore old "beforedelete" handler
                editable.config.editConfig.listeners["beforedelete"] = defaultBeforeDeleteFunc;

                // cancel the normal delete operation
                return false;
            };

            return addMSMAction == actionName;
        }

        return false;
    };

    // Following function is copied with (commented) modification from
    // https://git.corp.adobe.com/CQ/wcm/blob/3ccbe6d/content/jcr_root/libs/wcm/msm/content/touch-ui/authoring/editor/js/msmEditorHook.js#L36
    var _sendInheritanceToggleXHR = function(editable, target, cancelInheritance, callback) {

        // ensure we cancel inheritance for the target component container
        var parent = CQ.TargetedContentManager.getTargetParent(editable);
        if (parent !== undefined) {
            editable = parent;
        }

        var params = {};
        params[ MSM.MSMCommons.Constants.PARAM_STATUS + "/" + MSM.MSMCommons.Constants.PARAM_IS_CANCELLED ] = cancelInheritance;
        // deepCancel = true if component is not container and false if component is container
        params[ MSM.MSMCommons.Constants.PARAM_STATUS + "/" + MSM.MSMCommons.Constants.PARAM_IS_CANCELLED_FOR_CHILDREN ] = !editable.config.isContainer;

        $.ajax({
            type: "POST",
            url: editable.path + ".msm.conf",
            data: params
        }).done(function( data, textStatus, jqXHR ) {
            if (!_g.HTTP.isOkStatus(jqXHR.status)) {
                return;
            }

            ns.edit.actions.doRefresh(editable).then(function() {
                ns.overlayManager.recreate(editable);
            }).then(function() {
                // Targeting Layer specific; reload offers for editable otherwise children/droptarget are not rendered properly
                CQ.TargetedContentManager.loadOffers(editable, CQ.TargetedContentManager.selectedExperience);
            });

            if (callback) {
                callback.call(this);
            }
        });
    };

    // Following function is copied without modification from
    // https://git.corp.adobe.com/CQ/wcm/blob/3ccbe6d/content/jcr_root/libs/wcm/msm/content/touch-ui/authoring/editor/js/msmEditorHook.js#L83
    var _showConfirmationModal = function(editable, target) {
        var cancelInheritance = !ns.MsmAuthoringHelper.isInheritanceCancelled(editable);
        var modalHeader = cancelInheritance ?
            Granite.I18n.get("Cancel inheritance") :
            Granite.I18n.get("Revert inheritance");
        var modalMessage = cancelInheritance ?
            Granite.I18n.get("Do you really want to cancel the inheritance?") :
            Granite.I18n.get("Do you really want to revert the inheritance?");

        var $message = $(document.createElement("div"));
        $(document.createElement("p"))
            .text(modalMessage)
            .appendTo($message);

        if (!cancelInheritance) {
            MSM.MSMCommons.buildSyncAfterRevertOption(false).appendTo($message);
        }

        var modalConfirmationHandler = function() {
            if (!cancelInheritance && MSM.MSMCommons.checkDoSyncPageAfterRevert()) {
                var blueprintPath = ns.MsmAuthoringHelper.getBlueprintPath(editable);
                var livecopyPath = ns.MsmAuthoringHelper.getLiveCopyPath(editable);
                if (blueprintPath && livecopyPath) {
                    _sendInheritanceToggleXHR(editable, target, cancelInheritance, function() {
                        MSM.MSMCommons.syncPage(blueprintPath, livecopyPath, false);
                    });
                } else {
                    ns.ui.alert(Granite.I18n.get("Error"), Granite.I18n.get("An error occurred while" +
                        " synchronizing the Live Copy."), "error");
                }
            } else {
                _sendInheritanceToggleXHR(editable, target, cancelInheritance)
            }
        };

        var promptConfig = {
            title:modalHeader,
            message: $message.html(),
            type:ns.ui.helpers.PROMPT_TYPES["NOTICE"],
            actions:[{
                id:"OK",
                text:Granite.I18n.get("Yes"),
                primary:true
            },{
                id:"CANCEL",
                text:Granite.I18n.get("No"),
                primary:false
            }],
            callback: function(actionId){
                if ("OK" === actionId) {
                    modalConfirmationHandler()
                }
            }
        };

        ns.ui.helpers.prompt(promptConfig);
    };


    /**
     * A set of toolbar actions grouped by editable type.
     * This is useful for rendering different set of toolbar actions according to the type of the editable. This way the actions conditions are much clearer.
     * @type {Object}
     */

    var selectParentAction = new ns.ui.ToolbarAction({
        name: "SELECT_PARENT",
        icon: "selectContainer",
        text: Granite.I18n.getMessage("Parent"),
        execute: function (editable, param, target) {
            target.addClass("is-active");
            ns.edit.actions.doSelectParent(editable, target);
            // do not close toolbar
            return false;
        },
        condition: function (editable) {
            return editable.hasAction("PARENT") && ns.editables.getSelectableParents(editable).length > 0;
        }
    });

    // actions for the target parsys
    // editable.type = cq/personalization/components/targetparsys
    var targetParsysActions = {
        "TARGET_COMPONENT_OPTIONS": new ns.ui.ToolbarAction({
            icon: "gear",
            text: Granite.I18n.getMessage("Target component settings"),
            execute: function (editable) {
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                ns.DialogFrame.openDialog(new ns.edit.Dialog(targetEditable));
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined");
            }
        }),
        "DELETE_OFFER": new ns.ui.ToolbarAction({
            icon: "closeCircle",
            text: Granite.I18n.getMessage("Remove offer from activity"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function () {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    CQ.TargetedContentManager.deleteOffer(targetEditable);
                });
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined"
                            && !CQ.TargetedContentManager.isDefaultExperienceSelected()
                            && CQ.TargetedContentManager.showOfferActions()
                            && CQ.TargetedContentManager.hasOffer(targetEditable));
            }
        }),
        "ADD_OFFER": new ns.ui.ToolbarAction({
            icon: "add",
            text: Granite.I18n.getMessage("Add offer"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    if (typeof targetEditable !== "undefined") {
                        CQ.TargetedContentManager.createOffer(targetEditable);
                    }
                });
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                // must have at least one activity selected
                if (CQ.TargetedContentManager.isSimulation()) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined"
                            && CQ.TargetedContentManager.showOfferActions()
                            && !CQ.TargetedContentManager.hasOffer(targetEditable));
            }
        }),
        "SAVE_OFFER": new ns.ui.ToolbarAction({
            icon: "upload",
            text: Granite.I18n.getMessage("Save offer to offer library"),
            execute: function (editable) {
                CQ.ui.TargetedContentManagerUi.doSaveToOfferLibrary(editable);
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                // render condition:
                // - we have an experience selected (other than default)
                // - we have more than one children (parsys has at least one, which is the /new)
                if (CQ.TargetedContentManager.isSimulation()) {
                    return false;
                }
                return (!CQ.TargetedContentManager.isDefaultExperienceSelected()
                            && CQ.TargetedContentManager.showOfferActions()
                            && editable.getChildren().length > 1
                            && renderConditionXF(ACTION_SAVE_OFFER, editable));
            }
        }),
        "SELECT_PARENT": selectParentAction
    }

    // actions for the target responsivegrid
    // editable.type = cq/personalization/components/targetresponsivegrid
    var targetResponsiveGridActions = $.extend({}, targetParsysActions);

    // actions for the target component
    // editable.type = cq/personalization/components/target
    var targetComponentActions = {
        "MSM_CANCEL_INHERITANCE": new ns.ui.ToolbarAction({
            icon: MSM.MSMCommons.Constants.ICON_LOCKED,
            text: Granite.I18n.getMessage("Cancel Inheritance"),
            execute: function(editable, param, target) {
                _showConfirmationModal(editable, target);
            },
            condition: function (editable) {
                return _renderInheritanceToggleCondition(editable, "MSM_CANCEL_INHERITANCE");
            }
        }),
        "MSM_REENABLE_INHERITANCE": new ns.ui.ToolbarAction({
            icon: MSM.MSMCommons.Constants.ICON_UNLOCKED,
            text: Granite.I18n.getMessage("Re-enable Inheritance"),
            execute: function(editable, param, target) {
                _showConfirmationModal(editable, target);
            },
            condition: function (editable) {
                return _renderInheritanceToggleCondition(editable, "MSM_REENABLE_INHERITANCE");
            }
        }),
        "DISABLE_TARGET": new ns.ui.ToolbarAction({
            icon: "exclude",
            text: Granite.I18n.getMessage("Disable targeting"),
            execute: function (editable) {
                var targetParent = CQ.TargetedContentManager.getTargetParent(editable);
                if (typeof targetParent !== "undefined") {
                    $.get(targetParent.path + "/default.json")
                        .done(function(data, jqXHR) {
                            CQ.TargetedContentManager.targetComponent(targetParent, true, data["sling:resourceType"]);
                        })
                        .fail(function(reason) {
                            CQ.TargetedContentManager.ui.showOperationResult("Failed to disable targeting", true, reason.statusText);
                        });
                }
            },
            condition: function (editable) {
                if (!ns.pageInfoHelper.canModify()) {
                    return false;
                }
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                var targetParent = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetParent !== "undefined"
                            || CQ.TargetedContentManager.isTargetComponent(editable["type"]))
            }
        }),
        "DELETE_OFFER": new ns.ui.ToolbarAction({
            icon: "closeCircle",
            text: Granite.I18n.getMessage("Remove offer from activity"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    CQ.TargetedContentManager.deleteOffer(targetEditable);
                });
            },
            condition: function (editable) {
                return (!CQ.TargetedContentManager.isDefaultExperienceSelected()
                            && CQ.TargetedContentManager.showOfferActions()
                            && CQ.TargetedContentManager.hasOffer(editable)
                            && editable.dom && (editable.dom.hasClass("target") || editable.dom.hasClass("targeted")));
            }
        }),
        "ADD_OFFER": new ns.ui.ToolbarAction({
            icon: "add",
            text: Granite.I18n.getMessage("Add offer"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    if (typeof targetEditable !== "undefined") {
                        CQ.TargetedContentManager.createOffer(targetEditable);
                    }
                });
            },
            condition: function (editable) {
                return (CQ.TargetedContentManager.currentActivity !== null
                            && CQ.TargetedContentManager.showOfferActions()
                            && !CQ.TargetedContentManager.hasOffer(editable)
                            && editable.dom && (editable.dom.hasClass("target") || editable.dom.hasClass("targeted")));
            }
        }),
        "CHOOSE_OFFER": new ns.ui.ToolbarAction({
            icon: "folder",
            text: Granite.I18n.getMessage("Choose from offer library"),
            execute: function (editable, whatever, element) {
                CQ.OfferPicker.loadOfferPicker(CQ.TargetedContentManager.getCurrentBrand(), editable, element);
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                return (CQ.TargetedContentManager.currentActivity !== null
                            && CQ.TargetedContentManager.showOfferActions()
                            && !CQ.TargetedContentManager.hasOffer(editable)
                            && editable.dom && (editable.dom.hasClass("target") || editable.dom.hasClass("targeted"))
                            && renderConditionXF(ACTION_CHOOSE_OFFER, editable));
            }
        }),
        "TARGET_COMPONENT_OPTIONS": new ns.ui.ToolbarAction({
            icon: "gear",
            text: Granite.I18n.getMessage("Target component settings"),
            execute: function (editable) {
                ns.DialogFrame.openDialog(new ns.edit.Dialog(editable));
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                return true;
            }
        }),
        "MAKE_INLINE_OFFER": new ns.ui.ToolbarAction({
            icon: "linkOff",
            text: Granite.I18n.getMessage("Convert to inline offer"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    CQ.TargetedContentManager.convertInlineOffer(editable);
                });
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                return CQ.TargetedContentManager.hasLockedOffer(editable);
            }
        }),
        "EDIT_IN_NEW_TAB": new ns.ui.ToolbarAction({
            icon:"edit",
            text: Granite.I18n.getMessage("Open in new tab for editing"),
            execute: function(editable){
                // ensure inheritance is broken if the target activity is a LC
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    CQ.TargetedContentManager.editOfferNewTab(editable);
                });
            },
            condition: function(editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // require current page LC cancel for editing the content on the current page
                    return false;
                }
                return CQ.TargetedContentManager.hasLockedOffer(editable);
            }
        }),
        "SELECT_PARENT": selectParentAction
    };

    // actions for any editable, except for the two above
    var defaultEditableActions = {
        "MSM_CANCEL_INHERITANCE": new ns.ui.ToolbarAction({
            icon: MSM.MSMCommons.Constants.ICON_LOCKED,
            text: Granite.I18n.getMessage("Cancel Inheritance"),
            execute: function(editable, param, target) {
                _showConfirmationModal(editable, target);
            },
            condition: function (editable) {
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                return _renderInheritanceToggleCondition(editable, "MSM_CANCEL_INHERITANCE");
            }
        }),
        "MSM_REENABLE_INHERITANCE": new ns.ui.ToolbarAction({
            icon: MSM.MSMCommons.Constants.ICON_UNLOCKED,
            text: Granite.I18n.getMessage("Re-enable Inheritance"),
            execute: function(editable, param, target) {
                _showConfirmationModal(editable, target);
            },
            condition: function (editable) {
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                return _renderInheritanceToggleCondition(editable, "MSM_REENABLE_INHERITANCE");
            }
        }),
        "INSERT": new ns.ui.ToolbarAction ({
            name: "INSERT",
            icon: "add",
            text: Granite.I18n.get("Insert component"),
            execute: function openInsertDialog(editable) {
                ns.edit.ToolbarActions.INSERT.execute.call(this, editable);
            },
            condition: function (editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // require current page LC cancel for editing the content on the current page
                    return false;
                }
                return (ns.edit.ToolbarActions.INSERT.condition(editable)
                            && CQ.TargetedContentManager.isInParsys(editable));
            },
            isNonMulti: true
        }),
        "TARGET": new ns.ui.ToolbarAction({
            icon: "targeted",
            text: Granite.I18n.getMessage("Target"),
            execute: function (editable, param, target) {
                if (false === canConvertToXF(editable) || CQ.TargetedContentManager.isExperienceFragmentPage(editable.path)) {
                    CQ.TargetedContentManager.targetComponent(editable, false);
                    return true;
                }
                displayTargetPopoverAndBindEvents(editable);
                //return false ensures editable toolbar is not closed
                return false;
            },
            condition: function (editable) {
                if (!ns.pageInfoHelper.canModify()) {
                    return false;
                }
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                var allowLegacyOffers = ns.pageInfo.allowLegacyOffers;
                if (!((typeof allowLegacyOffers === 'boolean' && allowLegacyOffers)
                    || CQ.TargetedContentManager.hasExperienceFragment(editable)
                    || CQ.TargetedContentManager.isExperienceFragmentPage(editable.path))) {
                    return false;
                }
                return (!editable.config.editConfig["disableTargeting"]
                            && CQ.TargetedContentManager.currentActivity !== null
                            && !CQ.TargetedContentManager.isParSys(editable["type"])
                            && editable.config.editConfig["actions"] && editable.config.editConfig["actions"].length > 0
                            && !CQ.TargetedContentManager.getTargetParent(editable));
            }
        }),
        "DISABLE_TARGET": new ns.ui.ToolbarAction({
            icon: "exclude",
            text: Granite.I18n.getMessage("Disable targeting"),
            execute: function (editable, param, target) {
                var targetParent = CQ.TargetedContentManager.getTargetParent(editable);
                if (typeof targetParent !== "undefined") {
                    CQ.TargetedContentManager.targetComponent(targetParent, true);
                }
            },
            condition: function (editable) {
                if (!ns.pageInfoHelper.canModify()) {
                    return false;
                }
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                var targetParent = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetParent !== "undefined"
                            || CQ.TargetedContentManager.isTargetComponent(editable["type"]))
            }
        }),
        "DELETE_OFFER": new ns.ui.ToolbarAction({
            icon: "closeCircle",
            text: Granite.I18n.getMessage("Remove offer from activity"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    CQ.TargetedContentManager.deleteOffer(targetEditable);
                });
            },
            condition: function (editable) {
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                return (typeof CQ.TargetedContentManager.getTargetParent(editable) != "undefined"
                            && CQ.TargetedContentManager.showOfferActions()
                            && !CQ.TargetedContentManager.hasLockedOffer(editable)
                            && !CQ.TargetedContentManager.isDefaultExperienceSelected());
            }
        }),
        "SAVE_OFFER": new ns.ui.ToolbarAction({
            icon: "upload",
            text: Granite.I18n.getMessage("Save offer to offer library"),
            execute: function (editable) {
                CQ.ui.TargetedContentManagerUi.doSaveToOfferLibrary(editable);
            },
            condition: function (editable) {
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined"
                            && !CQ.TargetedContentManager.isDefaultExperienceSelected()
                            && CQ.TargetedContentManager.showOfferActions()
                            && CQ.TargetedContentManager.hasOffer(editable)
                            && renderConditionXF(ACTION_SAVE_OFFER, editable));
            }
        }),
        "ADD_OFFER": new ns.ui.ToolbarAction({
            icon: "add",
            text: Granite.I18n.getMessage("Add offer"),
            execute: function (editable) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                    if (typeof targetEditable !== "undefined") {
                        CQ.TargetedContentManager.createOffer(targetEditable);
                    }
                });
            },
            condition: function (editable) {
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                // must have at least one activity selected
                if (CQ.TargetedContentManager.currentActivity === null) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined"
                            && CQ.TargetedContentManager.showOfferActions()
                            && !CQ.TargetedContentManager.hasOffer(targetEditable));
            }
        }),
        "EDIT": new ns.ui.ToolbarAction({
            icon: "edit",
            text: Granite.I18n.get("Edit"),
            execute: function (editable, param, target) {
                // go through the MSM-target extension to handle the case where the activity is a LC
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    ns.edit.actions.doInPlaceEdit(editable);
                });

                if (editable.config.editConfig.inplaceEditingConfig.editorType === "hybrid") {
                    return false;
                }
            },
            condition: function (editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // LC canceling only required to edit page owned content
                    return false;
                }
                return ns.pageInfoHelper.canModify() && editable.hasAction("EDIT") && editable.canInPlaceEdit();
            },
            isNonMulti: true
        }),
        "CONFIGURE": new ns.ui.ToolbarAction({
            icon:"wrench",
            text: Granite.I18n.get("Configure"),
            execute: function (editable, param, target) {
                // ensure inheritance is broken if the target activity is a LC
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    ns.edit.actions.doConfigure(editable);
                });
            },
            condition: function (editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // require current page LC cancel for configuring the content on the current page
                    return false;
                }
                return ns.pageInfoHelper.canModify() && editable.hasAction("CONFIGURE") && !!editable.config.dialog;
            },
            isNonMulti: true
        }),
        "DELETE": new ns.ui.ToolbarAction({
            icon: "delete",
            text: Granite.I18n.getMessage("Delete"),
            execute: function (editable, param, target) {
                TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function() {
                    ns.selection.deselectAll();
                    ns.edit.actions.doDelete([editable]);
                });
            },
            condition: function (editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // require current page LC cancel for configuring the content on the current page
                    return false;
                }
                return (CQ.TargetedContentManager.isInParsys(editable)
                            && !CQ.TargetedContentManager.isParSys(editable["type"]));
            }
        }),
        "TARGET_COMPONENT_OPTIONS": new ns.ui.ToolbarAction({
            icon: "gear",
            text: Granite.I18n.getMessage("Target component settings"),
            execute: function (editable) {
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                ns.DialogFrame.openDialog(new ns.edit.Dialog(targetEditable));
            },
            condition: function (editable) {
                if (!_isLiveCopyCancelled(editable)) {
                    return false;
                }
                if (CQ.TargetedContentManager.isInParsys(editable)) {
                    return false;
                }
                var targetEditable = CQ.TargetedContentManager.getTargetParent(editable);
                return (typeof targetEditable !== "undefined");
            }
        }),
        // This action is copied from [0] with modifications, due to current design of personalization repo
        // [0] - https://git.corp.adobe.com/CQ/experience-fragments/blob/master/content/jcr_root/libs/cq/experience-fragments/editor/clientlibs/experiencefragments/js/editor/actions/edit.EditableActions.XFCONVERT.js
        "XFCONVERT" : new ns.ui.ToolbarAction({
            name: "XFCONVERT",
            icon: "filingCabinet",
            text: Granite.I18n.get("Convert to experience fragment variation"),
            isNonMulti: true,
            execute: function () {
                CQ.XF.convertToXf();
            },
            condition: function (editable) {
                return canConvertToXF(editable);
            }
        }),
        "SELECT_PARENT": selectParentAction,
        "LAYOUT": new ns.ui.ToolbarAction({
            name: "LAYOUT",
            icon: "switch",
            order: "last",
            text: Granite.I18n.get("Layout"),
            execute: function (editable) {
                ns.edit.ToolbarActions.LAYOUT.execute.call(this, editable);
            },
            condition: function (editable) {
                if (_isPageOwnedContent(editable)
                        && !_isLiveCopyCancelled(editable)) {
                    // require current page LC cancel for editing the content on the current page
                    return false;
                }
                return (ns.edit.ToolbarActions.LAYOUT.condition.call(this, editable)
                            && CQ.TargetedContentManager.isInParsys(editable));
            },
            render: function (dom) {
                return ns.edit.ToolbarActions.LAYOUT.render.call(this, dom);
            },
            isNonMulti: true
        })
    };

    var renderConditionXF = function(actionName, editable) {
        if (Granite.Toggles.isEnabled(CQ.TargetingConstants.FEATURE_TOGGLE_ENABLE_XF_OFFERS) && CQ.TargetedContentManager.hasExperienceFragment(editable)
            && (actionName === ACTION_SAVE_OFFER || actionName === ACTION_CHOOSE_OFFER)) {
            return false;
        }
        return true;
    }

    var displayTargetPopoverAndBindEvents = function (editable) {
        var popover = new Coral.Popover().set({
          content: {
              innerHTML: ''
          },
          target: '#EditableToolbar',
          open: true
        });
        popover.on("coral-overlay:close", function() {
            $(popover).remove();
        });
        var $buttonList = $('<coral-buttonlist></coral-buttonlist>');
        addListItemsToTargetPopoverButtonList($buttonList, editable);
        $buttonList.appendTo(popover.content);
        $(popover).appendTo(document.body);
    }

    var addListItemsToTargetPopoverButtonList = function ($buttonList, editable) {
        var listItemsConfig = targetPopoverListItemsConfig(editable)
        Object.keys(listItemsConfig).forEach(function(configKey) {
            var itemConfig = listItemsConfig[configKey];
            var item = new Coral.ButtonList.Item().set({
               content: {
                   innerHTML: itemConfig.displayText
               },
               properties: {
                   actionFunc: itemConfig.actionFunc,
                   args: itemConfig.args
               }
            });
            $buttonList.append(item);
            item.on("click", function (event) {
                var actionFunc = event.currentTarget.properties.actionFunc;
                if (actionFunc) {
                    var args = event.currentTarget.properties.args;
                    actionFunc.apply(null, args);
                }
                var $target = $(event.target);
                event.stopPropagation();
                $target.closest("coral-popover").remove();
                Granite.author.EditorFrame.editableToolbar.close();
            });
        });
    }

    var targetPopoverListItemsConfig = function(editable) {
        return {
            item1: {
                displayText: TXT_CONVERT_XF_AND_TARGET + '<br>' + TXT_RECOMMENDED,
                actionFunc: CQ.TargetedContentManager.convertToXfAndTargetComponent,
                args: [editable, false]
            },
            item2: {
                displayText: TXT_TARGET_OFFER,
                actionFunc: CQ.TargetedContentManager.targetComponent,
                args: [editable, false]
            }
        };
    }

    var canConvertToXF = function (editable) {
        if(!Granite.Toggles.isEnabled(CQ.TargetingConstants.FEATURE_TOGGLE_ENABLE_XF_OFFERS)
           || !CQ.TargetedContentManager.isDefaultExperienceSelected()
           || CQ.TargetedContentManager.hasExperienceFragment(editable)) {
            return false;
        }

        var hasBuildingBlocks = false, isInBuildingBlock = false, fromTemplate = editable.isStructure();
        var currentEditable = editable;
        while (currentEditable.getParent()) {
            if (currentEditable.getParent().type == DO_NOT_CONVERT[2]) {
                isInBuildingBlock = true;
                break;
            }
            currentEditable = currentEditable.getParent();
        }

        var setHasBuildingBlockChildren = function (editable) {
            editable.getChildren().forEach(function (child) {
                if (child.type == "cq/experience-fragments/editor/components/buildingblock") {
                    hasBuildingBlocks = true;
                } else {
                    setHasBuildingBlockChildren(child);
                }
            });
        };

        setHasBuildingBlockChildren(editable);

        var isRestricted = DO_NOT_CONVERT.filter(function(type){
            return editable.type.indexOf(type) != -1;
        });

        return isRestricted.length == 0 && !hasBuildingBlocks && !isInBuildingBlock && !fromTemplate;
    }

    ns.TargetingActions = {};

    ns.TargetingActions[CQ.TargetingConstants.TARGET_PARSYS_RTYPE] = targetParsysActions;
    ns.TargetingActions[CQ.TargetingConstants.TARGET_RESPONSIVEGRID_RTYPE] = targetResponsiveGridActions;
    ns.TargetingActions[CQ.TargetingConstants.TARGET_COMPONENT_RTYPE] = targetComponentActions;
    ns.TargetingActions[CQ.TargetingConstants.TARGET_RESPONSIVEGRID_COMPONENT_RTYPE] = targetComponentActions;
    ns.TargetingActions["default"] = defaultEditableActions;

}(jQuery, Granite.author, jQuery(document), this));

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * The toolbar implementation for the Target mode
 */
(function($, ns, channel, window, undefined) {

    var actions = {
        // dummy object.
        // actions are injected upon rendering,
        // according to the type of the editable
    };

    ns.TargetingToolbar = function() {
        ns.TargetingToolbar.super_.constructor.call(this, arguments);
        this.isDisabled = false;
    };
    ns.util.inherits(ns.TargetingToolbar, ns.ui.Toolbar);

    ns.TargetingToolbar.prototype.init = function() {
        return  ns.TargetingToolbar.super_.init.call(this, {
            actions: actions
        });
    };

    /**
     * Renders the toolbar for an editable. This function decides which actions to add to the toolbar based on the type of editable passed as parameter
     * @param editable
     * @returns {ns.TargetingToolbar}
     */
    ns.TargetingToolbar.prototype.render = function(editable) {

        this.dom.empty();

        if (CQ.TargetedContentManager.isTargetedContainerComponent(editable.type)
                || CQ.TargetedContentManager.isTargetComponent(editable.type)) {
            this.config.actions = ns.TargetingActions[editable.type];
        } else {
            this.config.actions = ns.TargetingActions["default"];
        }

        var self = this;

        $.each(this.config.actions, function(actionId, actionObject) {
            ns.TargetingToolbar.super_.appendButton.call(self, editable, actionId, actionObject);
        });

        return this;
    };

    ns.TargetingToolbar.prototype.destroy = function() {
        ns.TargetingToolbar.super_.destroy.apply(this, arguments);
    };

    ns.TargetingToolbar.prototype.registerAction = function() {
        ns.TargetingToolbar.super_.registerAction.apply(this, arguments);
    };

    ns.TargetingToolbar.prototype.checkActionCondition = function(actionName, editable) {
        var actionObj = this.config.actions[actionName] || $.grep(editable.config.editConfig.actions, function(item) {
            return item && item.name === action;
        })[0];

        return actionObj
            && actionObj.condition
            && actionObj.condition(editable)
    };

    ns.TargetingToolbar.prototype.position = function(editable) {
        return ns.TargetingToolbar.super_.position.apply(this, arguments);
    }

}(jQuery, Granite.author, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/**
 * The overlay implementation for the target mode. This script is responsible for the editables overlay rendering
 */
(function($, ns, channel, window, undefined) {


    var debugMode = window.location.href.indexOf("?debug-target-mode=true") >= 0
        || window.location.href.indexOf("&debug-target-mode=true") >= 0;

    function _debug(args) {
        if (debugMode) {
            console.log(args);
        }
    }

    var overlayClass = 'cq-Overlay',
        overlayComponentClass = 'cq-Overlay--component',
        overlayContainerClass = 'cq-Overlay--container',
        overlayPlaceholderClass = 'cq-Overlay--placeholder',
        overlayParsysNewPlaceholder = 'cq-Overlay--placeholder--targetparsys',
        overlayDropTargetClass = 'cq-droptarget',
        overlayDraggableClass = 'cq-draggable',
        overlayTargetedClass = "targeted",
        dropTargetClass = 'cq-droptarget',
        subDropTargetClass = 'cq-subdroptarget cq-Overlay-subdroptarget';

    var CUSTOM_OFFER_TEXT = Granite.I18n.get("Custom offer"),
        LOCKED_OFFER_TEXT = Granite.I18n.get("Library offer"),
        ADD_OFFER_TEXT = Granite.I18n.get("Add offer");


    /*
     * Creates a new overlay icon and returns it as a jQuery object.
     */
    function _getOverlayIcon($refDom)  {
        var $icon = $refDom.find(".targeting-icon-overlay");
        if ($icon.size() === 0) {
            $icon = $("<div></div>");
            $icon.addClass("targeting-icon-overlay");
        } else {
            $icon.empty();
        }
        return $icon;
    }

    /*
     * Constructs a "locked" icon overlay. This signals that the offer displayed in the component cannot be edited
     * @param $refDom
     * @returns {*}
     */
    function getLockedIconOverlay($refDom) {
        var $icon = _getOverlayIcon($refDom);

        var icon = new Coral.Icon().set({
            icon: 'folder'
        });

        $icon.append(icon)
            .append($("<span>").html(LOCKED_OFFER_TEXT));
        $refDom.append($icon);

        return $icon;
    }

    /*
     * Constructs a "custom" icon overlay. This signals that the offer displayed in the component can be edited
     * @param $refDom
     * @returns {*}
     */
    function getCustomOfferOverlay($refDom) {
        var $icon = _getOverlayIcon($refDom);

        var icon = new Coral.Icon().set({
            icon: 'linkOff'
        });

        $icon.append(icon)
            .append($("<span>").html(CUSTOM_OFFER_TEXT));
        $refDom.append($icon);

        return $icon;
    }

    ns.TargetingOverlay = function(editable, container) {
        ns.TargetingOverlay.super_.constructor.call(this, editable, container);
    };

    ns.util.inherits(ns.TargetingOverlay, ns.ui.Overlay);

    /**
     * Returns a definition object based on the given {@link Granite.author.Editable} and used when rendering the Overlay
     *
     * @function Granite.author.ui.Overlay#prepareRendering
     *
     * @param {Granite.author.Editable} editable - The {@link Granite.author.Editable} instance for which to render an overlay
     * @returns {{disabled: boolean, container: boolean, orderable: boolean, draggable: boolean, dropTarget: boolean, placeholder: (false|String)}} - The definition object required by the {@link Granite.author.ui.Overlay#render} function
     */
    ns.TargetingOverlay.prototype.prepareRendering = function (editable) {
        // if there are no actions the overlay is disabled
        var disabled = !editable.hasActionsAvailable();
        var orderable = editable.config.editConfig && editable.config.editConfig.orderable;

        var def = {
            disabled: disabled,
            container: editable.config.isContainer,
            orderable: orderable,
            draggable: orderable,
            dropTarget: !disabled && editable.config.isDropTarget,
            placeholder: editable.hasPlaceholder()
        };

        return def;
    };

    /**
     * Renders the overlay for an editable.
     * @param editable
     * @param container
     * @returns {*|HTMLElement}
     */
    ns.TargetingOverlay.prototype.render = function(editable, container) {
        _debug("[TargetingOverlay] Rendering overlay for " + editable.path);
        var placeholder;
        var cssClass = overlayClass + ' ' + overlayComponentClass;
        var attr = {
            "data-type": editable.getTypeName(),
            "data-path": editable.path,
            "tabindex": 0
        };
        var isTarget = CQ.TargetedContentManager.isTargetComponent(editable.type);

        var renderDef = this.prepareRendering(editable);

        cssClass = renderDef.container ? cssClass + ' ' + overlayContainerClass : cssClass;
        cssClass = renderDef.orderable ? cssClass + ' ' + overlayDraggableClass : cssClass;
        cssClass = renderDef.disabled ? cssClass + ' is-disabled' : cssClass;
        attr.draggable = renderDef.draggable;

        cssClass = renderDef.dropTarget ? cssClass + ' ' + overlayDropTargetClass : cssClass;

        // targeted components get a special class, but only if they don't have a parsys.
        cssClass = isTarget ? cssClass + " " + overlayTargetedClass : cssClass;

        // render the placeholder (if any)
        placeholder = renderDef.placeholder;
        if (placeholder) {
            // if is for a targeted component then we need a different text here.
            cssClass += ' ' + overlayPlaceholderClass;
            if (editable.getParent()
                    && CQ.TargetedContentManager.isTargetedContainerComponent(editable.getParent().type)) {
                placeholder += " (targeted)";
                cssClass += ' ' + overlayParsysNewPlaceholder;
            }
            attr['data-text'] = placeholder;
        }

        attr["class"] = cssClass;

        var dom = $("<div></div>", attr);

        this.renderName(editable, dom);
        this.renderDropTargets(editable, dom);
        this.renderLayoutHandles(editable, dom);

        return dom;
    };

    /**
     * Renders the drop-target for an editable
     * @param editable
     * @param container
     */
    ns.TargetingOverlay.prototype.renderDropTargets = function(editable, container) {

        // only render drop targets if it's a targeted component
        var targetComponent = CQ.TargetedContentManager.getTargetParent(editable);
        if (targetComponent === null) {
            return;
        }

        var dropTarget = editable.getDropTarget();

        if (dropTarget) {
            $.each(dropTarget, function(i, target) {
                target.overlay = $('<div></div>', {
                    'class': dropTargetClass + ' ' + subDropTargetClass,
                    'draggable': true,
                    'data-asset-accept': JSON.stringify(target.accept),
                    'data-asset-groups': JSON.stringify(target.groups),
                    'data-asset-id': target.id,
                    'data-path': editable.path
                }).appendTo(container);
            });
        }
    };

    /**
     * Adds the handles to resize the overlay
     *
     * @function Granite.author.edit.Overlay#renderLayoutHandles
     *
     * @param {Granite.author.Editable}         editable    - Associated {@link Granite.author.Editable}
     * @param {HTMLElement}                     container   - Target container of the overlay
     */
    ns.TargetingOverlay.prototype.renderLayoutHandles = function (editable, container) {
        var parent = ns.editables.getParent(editable);

        if (parent && ns.responsive.isResponsiveGrid(parent)) {

            // the responsive grid drop zones are not resizable
            if (!editable.isNewSection()) {
                var handleLeft = $('<div></div>', {
                    'class': 'editor-ResponsiveGrid-overlay-resizeHandle editor-ResponsiveGrid-overlay-resizeHandle--left',
                    'data-edge': 'left'
                }), handleRight = $('<div></div>', {
                    'class': 'editor-ResponsiveGrid-overlay-resizeHandle editor-ResponsiveGrid-overlay-resizeHandle--right',
                    'data-edge': 'right'
                });
            }

            container.append(handleLeft).append(handleRight);
        }
    };

    ns.TargetingOverlay.prototype.position = function(editable, parent) {

        var estate = editable.getArea();


        if (estate) { // estate is set

            if (this.currentPos && // compare to old position
                this.currentPos.top === estate.top &&
                this.currentPos.left === estate.left &&
                this.currentPos.width === estate.width &&
                this.currentPos.height === estate.height &&
                this.currentPos.parent.top === (parent && parent.overlay && parent.overlay.currentPos ? parent.overlay.currentPos.top : 0) &&
                this.currentPos.parent.left === (parent && parent.overlay && parent.overlay.currentPos ? parent.overlay.currentPos.left : 0)) {

                // abort if position didn't change -> decreases FOUT
                return;
            }

            var width = estate.width;
            if (parent && CQ.TargetedContentManager.isTargetedContainerComponent(parent.type)) {
                //console.log("Positioning " + editable.path);
                width = estate.width - 4;
            }

            this.dom.css({
                // the parent influences the position
                position: 'absolute',
                top: parent && parent.overlay && parent.overlay.currentPos ? estate.top - parent.overlay.currentPos.top : estate.top,
                left: parent && parent.overlay && parent.overlay.currentPos ? estate.left - parent.overlay.currentPos.left : estate.left,
                width: width,
                height: estate.height
            });

            this.currentPos = estate;
            this.currentPos.parent = {
                top: parent && parent.overlay && parent.overlay.currentPos ? parent.overlay.currentPos.top : 0,
                left: parent && parent.overlay && parent.overlay.currentPos ? parent.overlay.currentPos.left : 0
            };
        }

        this.positionDropTargets(editable, this);
        return this.dom;
    };

    ns.TargetingOverlay.prototype.positionDropTargets = function(editable, parent) {
        var self = this,
            dropTarget = editable.getDropTarget();

        if (dropTarget) {
            $.each(dropTarget, function(i, target) {
                if (!target.dom) {
                    return;
                }

                var offset = target.dom.offset();

                offset.width = this.dom.outerWidth();
                offset.height = this.dom.outerHeight();

                target.overlay.css({
                    top: offset.top - parent.currentPos.top,
                    left: offset.left - parent.currentPos.left,
                    width: offset.width > parent.currentPos.width ? parent.currentPos.width : offset.width,
                    height: offset.height > parent.currentPos.height ? parent.currentPos.height : offset.height
                });
            });

            this.dropTargets = dropTarget;
        }
    };

    ns.TargetingOverlay.prototype.remove = function() {
        // remove drop targets first
        if (this.dropTargets) {
            $.each(this.dropTargets, function(i, target) {
                if (target.overlay) {
                    target.overlay.remove();
                }
            });
        }

        ns.TargetingOverlay.super_.remove.apply(this, arguments);
    };

    /**
     * Renders the "no offer" overlay
     * @param empty {Boolean} true to render the overlay, false to remove.
     */
    ns.TargetingOverlay.prototype.setEmptyOverlay = function(empty) {
        this.dom.toggleClass("no-offer", empty);
        if (empty) {
            $(this.dom).attr("empty-content",ADD_OFFER_TEXT)
        }
    };

    /**
     * Renders the "locked offer" overlay
     * @param lock {Boolean} true to render the overlay, false to remove.
     */
    ns.TargetingOverlay.prototype.setLockedOffer = function(lock) {
        var $thisDom = $(this.dom),
            $icon;

        if (lock) {
            $icon = getLockedIconOverlay($thisDom);
        } else {
            $icon = getCustomOfferOverlay($thisDom);
        }

        $icon.show();
    };

    /**
     * Toggles the icon for this overlay
     * @param show
     */
    ns.TargetingOverlay.prototype.toggleOverlayIcon = function(show) {
        var $icon = _getOverlayIcon($(this.dom));
        if (show) {
            $icon.show();
        } else {
            $icon.hide();
        }
    };

    /**
     * Sets the "targeted" class for an overlay.
     */
    ns.TargetingOverlay.prototype.setTargeted = function() {
        this.dom.toggleClass("targeted");
    };

    ns.TargetingOverlay.prototype.removeDropTarget = function() {
        this.dom.removeClass(overlayDropTargetClass);
        $(this.dom).find("> .cq-Overlay-subdroptarget").remove();
    };

}(jQuery, Granite.author, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
;
/*
 * The layer implementation for the Target mode. This class object contains the implementation of the layer
 * specific function - set-up, tear-down, event handling, editable store loading
 */
(function ($, ns, channel, window, undefined) {
    "use strict";

    var debugMode = window.location.href.indexOf("?debug-target-mode=true") >= 0
        || window.location.href.indexOf("&debug-target-mode=true") >= 0;

    function setUpSidePanel() {
        ns.ui.SidePanel.showContent("js-SidePanel-content--edit");
        ns.ui.SidePanel.restore();
    }

    function _debug(args) {
        if (debugMode) {
            console.log(args);
        }
    }

    /**
     * @const Default configuration
     */
    ns.LAYER_CONFIG = {
        name: "Targeting",
        iconClass: "targeted",
        title: Granite.I18n.get("Targeting", "title of authoring layer"),
        toolbarConstructor: ns.TargetingToolbar,
        overlayConstructor: ns.TargetingOverlay,
        sidePanel: {
            setUp: setUpSidePanel
        },
        interactions: ns.edit.Interactions
    };

    /**
     * Binds event listeners to event. If a new listener has to be bound it has to happen here.
     */
    var bindEventListeners = function () {

        return this;
    };

    /**
     * Unbinds the event listeners from the events. All the listeners that are bound must be unbound, otherwise bad things can happen
     * @returns {ns.TargetingLayer}
     */
    var unbindEventListeners = function () {

        return this;
    };

    /**
     * the drag'n'drop behavior needs to be different in Target mode so we're overriding the drop controller
     * @private
     */
    var _overrideComponentController = function () {
        var componentController = ns.dropController.get(ns.Component.prototype.getTypeName());
        componentController.handleDrop = function (event) {

            var components = ns.components.find($(event.origin).attr('data-path')),
                editableNeighbor = event.currentDropTarget.targetEditable,
                insertBehavior = event.currentDropTarget.insertBehavior;

            var targetEditable = editableNeighbor;
            if (CQ.TargetedContentManager.isTargetComponent(editableNeighbor.type)) {
                var children = editableNeighbor.getChildren();
                $.each(children, function (i, e) {
                    if (e.type === "foundation/components/parsys/new") {
                        targetEditable = e;
                        insertBehavior = "before";
                    }
                });
            }
            if (components.length > 0) {
                ns.edit.actions.doInsert(components[0], insertBehavior, targetEditable);
            }
        };
    };

    var oldImageHandleDrop = undefined;
    var oldImageIsInsertAllowed = undefined;
    var _overrideImageDropController = function() {
        var assetController = ns.dropController.get("Images");

        // override the isInsertAllowed
        // non-targeted image components only allow drop when the default experience is selected
        assetController.isInsertAllowed = function (event) {
            var target = $(event.target);
            var editablePath = target.data("path");

            if (oldImageIsInsertAllowed) {
                var isTargetedComponent = false;

                $.each(ns.editables, function (index, editable) {
                    if (editable.path === editablePath) {
                        var targetParent = CQ.TargetedContentManager.getTargetParent(editable);
                        isTargetedComponent = !!targetParent;
                        return false;
                    }
                });

                var allowCheck = isTargetedComponent || CQ.TargetedContentManager.isDefaultExperienceSelected();

                if (!allowCheck) {
                    return false;
                }

                return oldImageIsInsertAllowed.call(assetController, event);
            }

            return false;
        };

        // override handler to intercept inheritance toggle if required
        assetController.handleDrop = function (event) {
            TargetingUI.MultiSiteTargeting.ensureInheritanceBroken(function () {
                if (oldImageHandleDrop) {
                    oldImageHandleDrop.call(assetController, event);
                }
            });
        };
    };

    /*
     * retrieves the parent editable
     * if the editable is inside a target component then
     * the parent is not looked up by path,
     * but by DOM
     */
    var _overrideStoreGetParent = function (scope) {

        ns.editables.getParent = function (inspectable, all) {

            if (CQ.TargetedContentManager.isTargetComponent(inspectable.type)
                    || inspectable.type === CQ.TargetingConstants.TEASER_RT) {
                return scope.oldGetParent.apply(this, arguments);
            }

            var foundParent = scope.oldGetParent.apply(this, arguments);
            if (!foundParent || (Array.isArray(foundParent) && foundParent.length == 0 )) {

                var $editable = $(inspectable.dom);
                if ($editable) {
                    // let's find a <cq> parent for this
                    var parent;
                    if (inspectable.type === CQ.TargetingConstants.TARGET_PARSYS_RTYPE
                            || inspectable.type === CQ.TargetingConstants.TARGET_RESPONSIVEGRID_RTYPE) {
                        parent = $editable.parents(".target").get(0);
                    } else {
                        parent = $editable.parents(".targetparsys").get(0);
                        if (!parent) {
                            parent = $editable.parents(".target").get(0);
                        }
                    }

                    if (parent) {
                        var parentEditablePath = $(parent).children("cq");
                        var storeEditables = this.find({path: parentEditablePath.attr("data-path")});
                        return all ? storeEditables : storeEditables[0];
                    }
                }
            }

            return foundParent;
        }
    };


    /*
     * retrieves the children of the inspectable object
     * if the inspectable is a target component then the children
     * are retrieved using the DOM rather then the store's getChildren feature
     */
    var _overrideStoreGetChildren = function (scope) {
        ns.editables.getChildren = function (inspectable) {
            if (!CQ.TargetedContentManager.isTargetComponent(inspectable.type)) {
                return scope.oldGetChildren.apply(this, arguments);
            }
            var innerEditables = inspectable && inspectable.dom ? inspectable.dom.find("cq") : undefined,
                kids = [],
                store = this;

            if (innerEditables && innerEditables.length > 0) {
                $.each(innerEditables, function (i, e) {
                    var dataPath = $(e).attr("data-path");
                    if (dataPath !== inspectable.path) {
                        var kidEditable = store.find({path: $(e).attr("data-path")});
                        if (kidEditable && kidEditable.length > 0) {
                            kids.push(kidEditable[0]);
                        }
                    }
                });
            }
            return kids;
        }
    };

    var dropControllerEnabled = false;

    var enableDropController = function(ns) {
        if (!dropControllerEnabled) {
            ns.dropController.enable();
            dropControllerEnabled = true;
        }
    };

    var disableDropController = function(ns) {
        ns.dropController.disable();
        dropControllerEnabled = false;
    }

    // build the layer
    ns.TargetingLayer = ns.util.extendClass(ns.Layer, {

        constructor: function TargetingLayer() {
            var config;

            if (arguments[0] === undefined || typeof arguments[0] === "object") {
                config = arguments[0];

            } else {
                // Legacy: params not grouped in a config object
                config = {
                    name: arguments[0],
                    iconClass: arguments[1],
                    overlayConstructor: arguments[2],
                    toolbarConstructor: arguments[3],
                    title: arguments[4]
                };
            }

            // Merge default config and passed config
            var actualConfig = $.extend({}, ns.LAYER_CONFIG, config);

            // Call super constructor
            ns.TargetingLayer.super_.constructor.call(this, actualConfig);
        },

        isAvailable: function () {
            _debug("[Targeting Layer] Determining if Target mode is available...");
            var canEdit = true,
                canTarget = true,
                hasClientContext = true,
                hasContextHub = true;

            if (ns.page && ns.pageInfo) {
                if (ns.pageInfo.status && ns.pageInfo.status.isLocked) {
                    // not available if the page is locked
                    canEdit = ns.ContentFrame && (ns.ContentFrame.contentWindow.CQ.shared.User.data.userID === ns.pageInfo.status.lockOwner);
                    _debug("[Targeting Layer] User has edit privileges..." + canEdit);
                }
                if (ns.pageInfo.isTargetable) {
                    // not available if the page is not target enabled
                    // this is excluded via the PageInfoProvider
                    canTarget = (ns.pageInfo.isTargetable == "true");
                    _debug("[Targeting Layer] Page is targetable as per page info..." + canTarget)
                }
            }

            //not available if we don't have a ClientContext OR ContextHub
            var cc = CQ.TargetedContentManager.ClientContext;
            hasClientContext = (cc !== null && typeof cc !== "undefined");
            _debug("[Targeting Layer] Client context available (optional)..." + hasClientContext);
            var ch = CQ.TargetedContentManager.ContextHub;
            hasContextHub = (ch !== null && typeof ch !== "undefined");
            _debug("[Targeting Layer] ContextHub available (mandatory)..." + hasContextHub);

            // make it available in scaffolding mode
            var layerName = ns.preferences.cookie.get("cq-editor-layer");
            var isScaffolding = typeof layerName !== "undefined" && layerName === "Scaffolding";

            return canEdit && canTarget && (hasClientContext || hasContextHub || isScaffolding);
        },

        // aditional setup tasks. This is called by the super-layer (Layer.js)
        // after the boilerplate tasks

        setUp: function () {
            var that = this;
            disableDropController(ns);
            // unbind the editor events since we're not allowed to edit anything unless we have the targeting wizard running
            ns.selection.unbindEvents(this.interactions);

            if (!ns.TargetedContentEventingManager.isSetupAllowed()) {
                _debug("[TargetingLayer][setUp] Set up not allowed, waiting for 'targeting-layer-setup-allowed' event");
                channel.one("targeting-layer-setup-allowed", function () {
                    that.setUp();
                });
                return;
            } else {
                _debug("[TargetingLayer][setUp] Set up is allowed");
            }
            ns.TargetedContentEventingManager.setUpStart();

            _debug("[TargetingLayer][setUp] Starting set up");
            $("#TargetEditorContent").show();

            // decorate the store's getParent and getChildren
            // to suit targeting needs
            this.oldGetParent = ns.editables.getParent;
            this.oldGetChildren = ns.editables.getChildren;
            this.oldHandleDrop = ns.dropController.get(ns.Component.prototype.getTypeName()).handleDrop;
            oldImageHandleDrop = ns.dropController.get("Images").handleDrop;
            oldImageIsInsertAllowed = ns.dropController.get("Images").isInsertAllowed;

            _overrideStoreGetParent(that);
            _overrideStoreGetChildren(that);
            _overrideComponentController();
            _overrideImageDropController();

            // remember the targeted editables
            var targetedEditables = 0;

            // destroy the overlays because some editables would still have the old ones instead of the TargetingOverlay
            ns.overlayManager.teardown();
            $.each(ns.editables, function (index, editable) {
                if (CQ.TargetedContentManager.isTargetComponent(editable.type)) {
                    editable.overlay = null;
                    CQ.TargetedContentManager.rememberEditable(editable);
                    targetedEditables++;
                }
            });
            // setup the overlays again for the TargetingOverlay to kick in
            ns.overlayManager.setup();

            // if there are any targeted editables wait for them to be initialized
            if (targetedEditables > 0) {
                channel.on("targeted-editable-loaded", function (e) {
                    targetedEditables--;
                    if (targetedEditables == 0) {
                        // trigger 'targeted-editables-initialized' after all targeted editables are initialized
                        _debug("[TargetingLayer][setUp] All targeted editables initialized, triggering 'targeted-editables-initialized' event");
                        channel.trigger("targeted-editables-initialized");
                    }
                });
            } else {
                // no targeted editables, trigger the event directly
                _debug("[TargetingLayer][setUp] All targeted editables initialized, triggering 'targeted-editables-initialized' event");
                channel.trigger("targeted-editables-initialized");
            }

            // editing features should only be enabled when the targeting wizard is started
            channel.off("targeting-ui-experience-rail-shown.layer-setup").on("targeting-ui-experience-rail-shown.layer-setup", function (event) {
                ns.selection.bindEvents(that.interactions);
                enableDropController(ns);
            });

            //...and deactivated when we exit the wizard
            channel.off("targeting-ui-experience-rail-hidden.layer-teardown").on("targeting-ui-experience-rail-hidden.layer-teardown", function (event) {
                ns.selection.unbindEvents(that.interactions);
                disableDropController(ns);
            });

            _debug("[TargetingLayer][setUp] Triggering 'targeting-layer-on' event");
            channel.trigger("targeting-layer-on");

            _debug("[TargetingLayer][setUp] Set up complete!");
        },

        // additional tearDown tasks. This is called by the super-layer
        tearDown: function () {
            var that = this;
            _debug("[TargetingLayer][tearDown] Starting tear down...");
            if (!ns.TargetedContentEventingManager.isTearDownAllowed()) {
                _debug("[TargetingLayer][tearDown] Tear down not allowed, waiting for 'targeting-layer-teardown-allowed' event");
                channel.one("targeting-layer-teardown-allowed", function () {
                    that.tearDown();
                });

                return;
            } else {
                _debug("[TargetingLayer][tearDown] Tear down is allowed");
            }
            ns.TargetedContentEventingManager.tearDownStart();

            $("#TargetEditorContent").show();

            _debug("[TargetingLayer][tearDown] Triggering 'targeting-layer-off' event");
            channel.trigger("targeting-layer-off");

            // reset overriden functions
            ns.editables.getParent = this.oldGetParent;
            ns.editables.getChildren = this.oldGetChildren;
            ns.dropController.get(ns.Component.prototype.getTypeName()).handleDrop = this.oldHandleDrop;
            ns.dropController.get("Images").handleDrop = oldImageHandleDrop;
            ns.dropController.get("Images").isInsertAllowed = oldImageIsInsertAllowed;
            enableDropController(ns);
            // Unbind events on interactions with inspectables
            _debug("[TargetingLayer][tearDown] Tear down complete, triggering 'targeting-layer-teardown-complete' event!");
            channel.trigger("targeting-layer-teardown-complete");
        }

    });

    _debug("[TargetingLayer] Script loaded");


    // register at the manager
    ns.layerManager.registerLayer(new ns.TargetingLayer());

}(jQuery, Granite.author, jQuery(document), this));

 

/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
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
;(function ($, ns, channel, window) {
    "use strict";

    /**
     * Represents the REFRESH action that could be performed on an {@link Granite.author.Editable}
     *
     * @memberOf Granite.author.edit.EditableActions
     * @type Granite.author.ui.EditableAction
     * @alias REFRESH
     */
    ns.target.TargetingActions.REFRESH = new ns.ui.EditableAction({

        /**
         * Refreshes the editable (dom/config) with a new version from the server (and recreate its children)
         * This function also updates the Markup according to the specification in the component config
         *
         * @function Granite.author.edit.EditableActions.REFRESH#execute
         * @param {Granite.author.Editable} editable - {@link Granite.author.Editable} that we would like to refresh
         * @param {Object} [config] - Configuration object that describes how the editable will be read from the server
         * @returns {$.Promise} - Will be either resolved or rejected depending on the success of the operation
         */
        execute: function doRefresh(editable, config) {
            function process (editable) {
                var deferred = $.Deferred(),
                    curComponent;

                // Fetch new DOM from server
                ns.persistence.readParagraph(editable, config).done(function (dom) {

                    curComponent = ns.components.find({ resourceType: editable.type });
                    dom = ns.editableHelper.updateDom(curComponent[0], dom, editable);

                    // Replace DOM (first delete the old one)
                    ns.ContentFrame.executeCommand(editable.path, 'replace', dom).done(function () {
                        var newDom = ns.ContentFrame.getEditableNode(editable.path);
                        var newEditables = ns.ContentFrame.getEditables(newDom); // Find + create editables (and config)

                        // Remove "editable" from the "newEditables"
                        var newChildren = newEditables.filter(function (newEditable) {
                            return newEditable.path !== editable.path;
                        });

                        // Update DOM property, and recreate the overlay (will automatically destroy children overlays)
                        editable.dom = newDom;

                        // Update config property (TODO: try to remove, but can't rely on _originalConfig)
                        editable.updateConfig(ns.configParser(ns.ContentFrame.getEditableConfigNode(editable.path).data('config')));

                        // Unstore current children,
                        // and store new children
                        ns.editables.remove(ns.editables.getChildren(editable));
                        ns.editables.add(newChildren, {
                            editableNeighbor: editable // neighbor means parent here
                        });

                        // Recreate overlay (recursive)
                        ns.overlayManager.recreate(editable);

                        return deferred.resolve();
                    });
                });
                return deferred.promise(editable);
            }

            // Once the main editable has been processed, proceed with overlay refresh
            return ns.editableHelper.overlayCompleteRefresh(process(editable));
        }
    });

}(jQuery, Granite.author, jQuery(document), this));


/*******************************************************************************
 * ADOBE CONFIDENTIAL
 *  __________________
 *  Copyright 2014 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 *  NOTICE:  All information contained herein is, and remains
 *  the property of Adobe Systems Incorporated and its suppliers,
 *  if any.  The intellectual and technical concepts contained
 *  herein are proprietary to Adobe Systems Incorporated and its
 *  suppliers and are protected by trade secret or copyright law.
 *  Dissemination of this information or reproduction of this material
 *  is strictly forbidden unless prior written permission is obtained
 *  from Adobe Systems Incorporated.
 ******************************************************************************/

/**
 *
 */
;
(function ($, ns, channel, window, undefined) {

    "use strict"

    function createOffer(editable, offerPath, location, experienceUrl) {
        var params = {
            "location": location,
            "parentPath": experienceUrl,
            "offerPath": offerPath
        };


        $.post("/libs/cq/personalization/touch-ui/content/targeteditor", params)
            .success(function (res) {
                channel.trigger($.Event("cq-reusableoffer-dropped", { "editable": editable }));
            })
            .fail(function (res) {
                console.error('Fail to add the offer -> ', res.responseText);
            });
    }

    channel.on("offerpicker-offer-chosen", function(event) {

        var editable = event.currentEditable,
            targetParent = ns.TargetedContentManager.getTargetParent(editable),
            experienceUrl = ns.TargetedContentManager.selectedExperience[ns.ExperienceFactory.props.PATH];

        if (!targetParent) {
            return;
        }

        var sourceOffer = event.offerPath,
            location = ns.TargetedContentManager.getEditableLocationName(targetParent);

        createOffer(targetParent, sourceOffer, location, experienceUrl);
    });

}(jQuery, window.CQ, jQuery(document), this));
/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */
/**
 * Controller implementation for the "Offers" filter from the asset finder
 */
;(function($, ns, channel){

    "use strict"

    var OFFER_PICKER_PATH = "/mnt/overlay/cq/personalization/touch-ui/content/commons/offerpicker/picker.html";

    var offerPicker = function($,ns,channel) {

        var instance = {
            currentEditable: null
        };

        function handleSelections(control, state, selections) {
            if (selections && selections.length > 0) {
                selections.forEach(function(element){
                    //emit an event with the data that's changed
                    channel.trigger($.Event("offerpicker-offer-chosen",{offerPath: element.value, currentEditable: instance.currentEditable}));
                })
            }
        }

        function show(control, state) {
            state.api.attach(this);

            state.api.pick(control[0], []).then(function(selections) {
                state.api.detach();
                state.open = false;
                state.el = null;

                handleSelections(control, state, selections);
            }, function() {
                cancel(control, state);
            });

            if ("focus" in state.api) {
                state.api.focus(last);
            } else {
                state.el.focus();
            }

            state.open = true;
        }

        function cancel(control, state) {
            state.api.detach();
            state.open = false;
            state.el = null;
        }

        function getState(control) {
            var KEY_STATE = "personalization-offer-picker-control.internal.state";

            var state = control.data(KEY_STATE);

            if (!state) {
                state = {
                    el : null,
                    open : false,
                    loading : false
                };
                control.data(KEY_STATE, state);
            }

            return state;
        }

        function loadOfferPicker(offerLibraryPath, element) {
            var control = $(element);
            var state = getState(control);

            if (state.loading) {
                return;
            }

            if (state.el) {
                if (state.open) {
                    state.api.cancel();
                    cancel(control, state);
                } else {
                    show(control, state);
                }
            } else {
                var src = OFFER_PICKER_PATH + "?root=" + offerLibraryPath + "&filter=&selectionCount=single";

                state.loading = true;

                $.ajax({
                    url: src,
                    cache: false
                }).then(function(html) {
                    return $(window).adaptTo("foundation-util-htmlparser").parse(html);
                }).then(function(fragment) {
                    return $(fragment).children()[0];
                }).then(function(pickerEl) {
                    state.loading = false;
                    state.el = pickerEl;
                    state.api = $(pickerEl).adaptTo("foundation-picker");

                    show(control, state);
                }, function() {
                    state.loading = false;
                });
            }

        }

        /**
         * Loads the offer picker.
         * 
         * @param brandPath Path to brand
         * @param editable Editable instance
         * @param element  Caller element
         */
        instance.loadOfferPicker = function(brandPath, editable, element) {
            if (!brandPath || typeof brandPath === 'undefined') {
                return
            }
            var currentPagePath = editable.path.replace(/^(.*?)\/jcr:content.*$/, "$1");
            // search for an offer library in the brand
            $.get(brandPath + "/jcr:content.offerlibrary.json", {currentPagePath: currentPagePath})
                .done(function(data, status, xhr){
                    if (data["path"] !== "") {
                        instance.currentEditable = editable;
                        loadOfferPicker(data["path"], editable, element);
                    } else {
                        var error = "Error opening the offer picker",
                            msg = "There's no offer library defined under brand " + brandPath + ". Define an offer library using the Personalization console.";
                        ns.ui.TargetedContentManagerUi.showOperationResult(error, true, msg);
                    }
                })
                .fail(function(response) {
                    var error = "Error opening the offer picker",
                        msg = "Server error (" + response + ")";
                    ns.ui.TargetedContentManagerUi.showOperationResult(error, true, msg);
                });
        }

        return instance;
    }

    ns.OfferPicker = offerPicker($,ns,channel);

}(jQuery, window.CQ, jQuery(document)));
