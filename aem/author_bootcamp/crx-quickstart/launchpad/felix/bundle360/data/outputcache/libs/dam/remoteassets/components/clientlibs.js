/*
 ADOBE CONFIDENTIAL

 Copyright 2018 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function() {
    "use strict";

    /**
     * Namespace used for remote dam functionality
     * @namespace
     */
    var remotedam = {};

    /**
     * Namespace for UI objects
     *
     * @namespace
     */
    remotedam.ui = remotedam.ui || {};
    window.remotedam = remotedam;
})();



/*
 ADOBE CONFIDENTIAL

 Copyright 2018 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, remotedam) {
    "use strict";
    /**
     * This Config object contains configuration for Remote Dam.
     */
    remotedam.config = (function() {
        var self = {};
        var KEY_CONF_REMOTE_ORIGIN = "remoteOrigin";
        var KEY_CONF_REMOTE_DAM_MOUNT_POINT = "remoteDamMountPoint";
        var KEY_CONF_ASSET_FETCH_TIMEOUT = "remoteAssetFetchTimeout";
        var KEY_CONF_SHOULD_TRANSFORM_REMOTE_ENDPOINT = "shouldTransform";
        var KEY_REMOTE_ASSET_SEARCH_INDEX_TAG = "remoteAssetSearchIndexTag";

        var remoteOrigin = "";
        var searchPath = "/content/dam";
        var mountPath = "/content/dam";
        var assetFetchTimeOut = 5000; // defaulting to 5 seconds.
        var searchSrc = "/libs/dam/remoteassets/content/query.json";
        var localSyncSrc = "/libs/dam/remoteassets/fetch.html";
        var loginLandingPage = "/libs/dam/remoteassets/content/landing.html";
        var initialized = false;
        var shouldTransform = false;
        var remoteSearchIndexTag = "";

        /**
         * Use this to initialize remote dam configuration object.
         * Config should be initialized only after Remote Tab is active/visible.
         *
         * @param {Object} $confMeta - jQuery Object for meta element containing remote configuration.
         * expects element like - <meta data-remote-origin="${remoteconf.remoteOrigin}">
         */
        self.init = function($confMeta) {
            var confJson = $confMeta.data("remoteConf");
            if ($confMeta.length > 0) {
                remoteOrigin = confJson[KEY_CONF_REMOTE_ORIGIN];
                mountPath = confJson[KEY_CONF_REMOTE_DAM_MOUNT_POINT];
                assetFetchTimeOut = confJson[KEY_CONF_ASSET_FETCH_TIMEOUT];
                shouldTransform = confJson[KEY_CONF_SHOULD_TRANSFORM_REMOTE_ENDPOINT];
                remoteSearchIndexTag = confJson[KEY_REMOTE_ASSET_SEARCH_INDEX_TAG];
            }
            if (remoteOrigin === undefined || remoteOrigin === "") {
                throw new Error("Remote DAM configuration not found.");
            }
            initialized = true;
        };

        /**
         * Use this to get remote dam origin. e.g. http://remote-dam:4502
         * @return {string} - Remote Dam origin address.
         */
        self.getRemoteOrigin = function() {
            if (initialized === true) {
                if (shouldTransform) {
                    var urlSubLevels = remoteOrigin.split(".");
                    if (urlSubLevels[1] === "int") {
                        urlSubLevels[1] = "corp";
                    }
                    return urlSubLevels.join(".");
                } else {
                    return remoteOrigin;
                }
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get remote dam search src url.
         * @return {string} - Remote Dam origin address.
         */
        self.getRemoteSearchSrc = function() {
            if (initialized === true) {
                return searchSrc;
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get remote dam search path.
         * @return {string} - Remote Dam origin address.
         */
        self.getRemoteSearchPath = function() {
            if (initialized === true) {
                return searchPath;
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get remote dam mount point on local dam.
         * @return {string} - Mount path of remote assets in local dam in "/content/dam". e.g. "/remotedam".
         */
        self.getRemoteMountPath = function() {
            if (initialized === true) {
                return mountPath;
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get local end point to sync assets b/w remote and local dam..
         * @return {string} - a local end point.
         */
        self.getLocalSyncSrc = function() {
            if (initialized === true) {
                return localSyncSrc;
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get the path indicating the login landing page on remote dam instance.
         * @return {string} - a path indicating the login landing page on remote dam instance.
         */
        self.getLoginLandingPage = function() {
            if (initialized === true) {
                return loginLandingPage;
            } else {
                throw new Error("Remote DAM configuration is not initialized.");
            }
        };

        /**
         * Use this to get the timeout for the remote asset fetch request
         * initiated from site authoring UI.
         * @return {Number} - timeout in milliseconds
         */
        self.getAssetFetchTimeOut = function() {
            if (initialized === true) {
                return assetFetchTimeOut;
            } else {
                throw new Error("Remote DAM configuration is not initialized");
            }
        };

        /**
         * Use this to fetch (optional) index-tag request parameter in the Remote Asset Search request
         * @return {String} - index tag
         */
        self.getRemoteSearchIndexTag = function() {
            if (initialized === true) {
                return remoteSearchIndexTag;
            } else {
                throw new Error("Remote DAM configuration is not initialized");
            }
        };

        return self;
    })();
}(document, remotedam));

/*
 ADOBE CONFIDENTIAL

 Copyright 2018 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, remotedam) {
    "use strict";
    /**
     * This Authorization object provides functionality for user authorization in Remote Dam.
     */
    remotedam.ui.authorization = (function(){
        var self = {};

        var loginWindowProps = {
            "toolbar": "no",
            "location": "yes",
            "directories": "no",
            "status": "no",
            "menubar": "no",
            "scrollbar": "yes",
            "resizable": "yes",
            "copyhistory": "no",
            "width": "600",
            "height": "600"
        };
        /**
         * This should be called once auth is passed.
         * @type {{handleAuthCompleted: handleAuthCompleted}}
         */
        var handler;

        /** Expected auth handler
         * handler = {
         *    handleAuthCompleted: function() {}
         *  }
         */

        /**
         * Use this to start Authorization for Remote Dam.
         * @param remoteOrigin {String} - Remote Dam origin. e.g. http://remote-dam:4502.
         * @param remoteLandingPage {String} - Remote Dam Landing Page for successful login.
         * @param authHandler {Object} - an Object to handle auth completion.
         */
        self.start = function(remoteOrigin, remoteLandingPage, authHandler) {
            handler = authHandler;
            loginWindowProps.top = (window.innerHeight - loginWindowProps.height) / 2;
            loginWindowProps.left = (window.innerWidth - loginWindowProps.width) / 2;
            var loginWindow = window.open(remoteOrigin +
                    remoteLandingPage, "_blank", objectToCommaString(loginWindowProps));
            function handleLoginMessage(e) {
                if ((e.origin === remoteOrigin) && (e.data === "remotedamloggedin")) { // login success
                    loginWindow.close();
                    // finally call handler auth completed
                    handler.handleAuthCompleted();
                }
            }
            window.removeEventListener("message", handleLoginMessage, false);
            window.addEventListener("message", handleLoginMessage, false);
        };

        /**
         * Use this to detect user logout/unAuth from a Remote Dam request.
         * It should be called once request is done. e.g. in xhr.done() or xhr.fail() .
         * @param jqXhr - The jQuery Ajax object
         * @return {Boolean}  - True if request was authorized by Remote Dam, False otherwise.
         */
        self.detectUnAuthorization = function(jqXhr, response) {
            if (jqXhr.status === 401 || jqXhr.status === 0) {
                return false;
            } else if (jqXhr.status === 200) {
                if (jqXhr.getResponseHeader("Content-Type") !== "application/json") {
                    // legitimately auth'd response will have JSON content-type
                    return false;
                } else if (!(response instanceof Array)) {
                    // legitimately auth'd response will be JSON Array
                    return false;
                } else if (response.length !== 0 && !response[0].renditionsSources) {
                    // legitimately auth'd response JSON Array of non-zero length
                    // will have renditions
                    return false;
                }
                // if a non-auth'd response given an empty JSON array
                // we won't be able to disambiguate it from an auth'd response
                // with no results. we'd have to err on the side of caution
                // on this one and consider the response auth'd
                // hence fall-through
            }
            return true;
        };

        return self;
    })();

    function objectToCommaString(obj) {
        var strArr = [];
        for (var key in obj) {
            if (obj.hasOwnProperty(key)) {
                strArr.push(key + "=" + obj[key]);
            }
        }
        return strArr.join(",");
    }
}(document, remotedam));

/*
 ADOBE CONFIDENTIAL

 Copyright 2018 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $, remotedam, remoteConfig) {
    "use strict";

    /**
     * This Module is responsible for parsing json search result to html object
     */
    remotedam.ui.resultParser = (function() {
        var self = {};


        function formatSize(bytes) {
            var oneKB = 1024;
            var oneMB = 1048576;
            var oneGB = 1073741824;
            if (bytes < oneKB) {
                return Granite.I18n.get("{0} Bytes", bytes);
            } else if (bytes < oneMB) {
                return Granite.I18n.get("{0} KB", parseFloat((bytes / oneKB).toFixed(3)));
            } else if (bytes < oneGB) {
                return Granite.I18n.get("{0} MB", parseFloat((bytes / oneMB).toFixed(3)));
            } else {
                return Granite.I18n.get("{0} GB", parseFloat((bytes / oneGB).toFixed(3)));
            }
        }

        function getOriginalSizeAndResolution(renditionSources, showResolution) {
            for (var rendition in renditionSources) {
                if (renditionSources[rendition]["path"].endsWith("original")) {
                    var resolution = rendition.split("_")[1].replace(".", " x ");
                    var size = formatSize(renditionSources[rendition]["size"]);
                    if (showResolution === true) {
                        return resolution + " | " + size;
                    } else {
                        return size;
                    }
                }
            }
            return "";
        }

        /* Returns size of the original rendition in bytes */
        function getOriginalRenditionSize(renditionSources){
            for (var rendition in renditionSources) {
                if (renditionSources[rendition]["path"].endsWith("original")) {
                    var size = renditionSources[rendition]["size"];
                    return size;
                }
            }
            return "";
        }

        /**
         * Adjust the remote asset path on local dam mount point.
         * @param remotePath : path of asset on remore dam. e.g. /content/dam/abc/def
         * @return {string} : path of remote asset on local dam after sync. e.g. /content/dam/remote/abc/def
         */
        function getMountedPath(remotePath) {
            return remoteConfig.getRemoteMountPath() + remotePath.substr("/content/dam".length, remotePath.length);
        }

        /**
         * Use this to get Coral-Card elements from json result
         * @param {String} jsonStr - Response returned by Remote Dam
         *
         * @return {Array Object} - an Array of Coral-Card elements
         */
        self.createCards = function(jsonStr, cardConfig) {
            var cards = [];
            var json = JSON.parse(jsonStr);
            json.forEach(function(item) {
                var card = new Coral.Card();
                card.classList.add("editor-Card-asset");
                card.classList.add("card-asset");
                card.classList.add("cq-draggable");
                card.classList.add("u-coral-openHand");
                $(card).attr("data-remote-path", item["data"]["path"]);
                $(card).attr("data-path", getMountedPath(item["data"]["path"]));
                $(card).attr("data-asset-group", "media");
                $(card).attr("data-asset-mimetype", item["data"]["asset-mimetype"]);
                $(card).attr("data-type", cardConfig.getAssetDataType());
                $(card).attr("data-original-size", getOriginalRenditionSize(item["renditionsSources"]));
                card.draggable = true;
                var thumbnail = item["data"]["path"] + ".thumb.319.319.png";
                if (item["renditionsSources"]["rend_319.319"]) {
                    thumbnail = remoteConfig.getRemoteOrigin() + item["renditionsSources"]["rend_319.319"]["path"];
                }
                card.asset.append($("<img>").attr("class", "cq-dd-image")
                    .attr("src", thumbnail)
                    .attr("alt", item["description"])[0]);
                if (item["isNew"]) {
                    var cardInfo = new Coral.Card.Info();
                    var newTag = new Coral.Tag().set({
                        label: {
                            textContent: Granite.I18n.get("New")
                        }
                    });
                    newTag.setAttribute("color", "blue");
                    cardInfo.append(newTag);
                    card.append(cardInfo);
                }
                var cardTitle = new Coral.Card.Title();
                $(cardTitle).attr("title", item["title"]);
                $(cardTitle).text(item["title"]);
                card.content.append(cardTitle);
                var propertyList = new Coral.Card.PropertyList();
                propertyList.append(new Coral.Card.Property().set({
                    innerText: getOriginalSizeAndResolution(item["renditionsSources"], cardConfig.showResolution())
                }));
                card.content.append(propertyList);
                cards.push(card);
            });
            return cards;
        };

        return self;
    })();

    /**
     * Commons code to render a asset card to show on Remote Search Panel.
     * Use Below Configuration object to customize it for asset type.
     */
    remotedam.ui.resultParser.CardConfig = function(){
        /**
         * Use this configuration to hide/show Asset resolution on CArd.
         * @return {boolean} - should asset resolution be shown on card. Default is {true}.
         */
        this.showResolution = function() {
            return true;
        };

        /**
         * This must be implemented by Asset Type Controller(e.g. ImageController, DocumentController).
         */
        this.getAssetDataType = function(){
            return "Remote-Assets";
        };
    };


}(document, Granite.$,  remotedam, remotedam.config));

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2018 Adobe Systems Incorporated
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
(function($, Granite, ns, remotedam, remoteConfig) {
    "use strict";
    var ASYNC_JOBS_STATUS_PAGE = "/mnt/overlay/granite/async/content/asyncjobs.html";

    remotedam.ui.dragDropController = (function(){

        var self = {};

        /**
         * @return string - context of drop. e.g. Here it is the page where the asset is being dropped.
         */
        function getContext() {
            var uri = document.location.pathname;
            return uri.substring(uri.indexOf(".html") + 5, uri.length);
        }

        /**
         * Sync remote asset to local dam.
         * @param remotePath = path of asset at remore dam.
         * @param syncHandler = an object contains handler's for success and failure.
         *
         * syncHandler = {
         *     onSuccess = function(){},
         *     onFailure - fucntion(){}
         * }
         */
        function syncRemoteAsset(remotePath, originalRendSize, syncHandler) {

            $.ajax({
                type: "POST",
                dataType: "json",
                timeout: remoteConfig.getAssetFetchTimeOut(),
                url: Granite.HTTP.externalize(remoteConfig.getLocalSyncSrc()),
                data: {
                    context: getContext(),
                    assetpath: remotePath,
                    originalRenditionSize: originalRendSize
                }
            }).done(function(jsonResponse) {
                if (jsonResponse["status"] === "OK") {
                    syncHandler.onSuccess(jsonResponse);
                } else {
                    syncHandler.onFailure(jsonResponse);
                }
            }).fail(function() {
                syncHandler.onFailure();
            });
        }


        function showSyncError() {
            var $dialog = $("#remoteSyncErrDialog");
            if ($dialog.length === 0) {
                var dialog = new Coral.Dialog().set({
                    id: "remoteSyncErrDialog",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: Granite.I18n.get("Remote asset sync failed.")
                    },
                    variant: "error",
                    closable: "on"
                });

                $dialog = $(dialog);

                var okButton = new Coral.Button().set({
                    variant: "primary"
                });

                okButton.on("click", function() {
                    dialog.hide();
                });

                okButton.label.textContent = Granite.I18n.get("OK");
                $("coral-dialog-footer", $dialog).append(okButton);
                $("body").append($dialog);
            }
            $dialog[0].show();
        }

        function showAsyncOrigFetchDialog(){
            var $dialog = $("#remoteAsyncFetchDialog");
            var msg = Granite.I18n.get("While you continue authoring the page, this asset will be fetched in the background. Queued and failed fetches can be seen at Async Jobs Status page "); // eslint-disable-line max-len
            var asyncUILink = $("<a>").attr("href", ASYNC_JOBS_STATUS_PAGE)
                .text(Granite.I18n.get("here."))
                .attr("target", "_blank");
            msg = $("<span>").text(msg).append(asyncUILink);

            if ($dialog.length === 0) {
                var dialog = new Coral.Dialog().set({
                    id: "remoteAsyncFetchDialog",
                    header: {
                        innerHTML: Granite.I18n.get("Info")
                    },
                    content: {
                        innerHTML: msg.html()
                    },
                    variant: "info",
                    closable: "on"
                });
                $dialog = $(dialog);

                var okButton = new Coral.Button().set({
                    variant: "primary"
                });

                okButton.on("click", function() {
                    dialog.hide();
                });

                okButton.label.textContent = Granite.I18n.get("OK");
                dialog.footer.appendChild(okButton);
                $("body").append($dialog);
            }
            $dialog[0].show();
        }

        /**
         * This should be called once editor is loaded.
         * This requires Granite.author
         */
        self.init = function(){
            var name = "Remote-Assets";

            function RemoteAssetDragAndDrop() {
                this.constructor.super_.constructor.apply(this, arguments);
            }

            ns.util.inherits(RemoteAssetDragAndDrop, ns.ui.assetFinder.AssetDragAndDrop);

            RemoteAssetDragAndDrop.prototype.prepareProperties = function(event, dropTarget) {
                var properties = RemoteAssetDragAndDrop.super_.prepareProperties.apply(this, arguments);

                var imgNode = dropTarget.name.substring(0, dropTarget.name.lastIndexOf("/"));
                properties[imgNode + "/jcr:lastModified"] = null;
                properties[imgNode + "/jcr:lastModifiedBy"] = null;

                // reset file
                properties[imgNode + "/fileName"] = null;
                properties[imgNode + "/file@Delete"] = "true";

                return properties;
            };

            /**
             * This method tries to fetch remote asset to local before drop handling.
             */
            RemoteAssetDragAndDrop.prototype.handleDrop = function(event, dropTarget) {

                var args = arguments;
                var context = this;
                var syncHandler = {};
                syncHandler.onSuccess = function(jsonResponse) {
                    // continue drop, call super method for handing drop
                    RemoteAssetDragAndDrop.super_.handleDrop.apply(context, args);
                    ns.ui.helpers.clearWait();
                    if (jsonResponse.origFetchAsync) {
                        // show async status dialog.
                        showAsyncOrigFetchDialog();
                    }
                };

                syncHandler.onFailure = function(jsonResponse) {

                    ns.ui.helpers.clearWait();
                    showSyncError();

                };

                ns.ui.helpers.wait();

                // Fetch image to local
                syncRemoteAsset($(event.dragTarget).data("remote-path"),
                    $(event.dragTarget).data("original-size"),
                    syncHandler);
            };

            // register the controller at the dispatcher
            ns.ui.dropController.register(name, new RemoteAssetDragAndDrop());
        };

        return self;

    })();
}(Granite.$, Granite, Granite.author, remotedam, remotedam.config));

/*
 ADOBE CONFIDENTIAL

 Copyright 2018 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, Granite, $, channel, ns, authorization, resultParser, remoteConfig) {
    "use strict";

    remotedam.ui.remoteTab = (function() {
        var self = {};
        var INDEX_TAG_PARAM = "indexTag";

        self.SIDE_PANEL_SELECTOR  = "#SidePanel";
        /**
         * Selector of Remote Asset Finder Tab.
         * @type {string}
         */
        self.SELECTOR = self.SIDE_PANEL_SELECTOR + " .sidepanel-tab-remote-assets";

        /**
         * Selector for Remote Dam configuration meta element
         * @type {string}
         */
        self.SELECTOR_CONFIGMETA = self.SELECTOR + " .remotedam-config-container";


        /**
         *
         */
        self.SELECTER_ASSET_TYPE = self.SELECTOR + " coral-select.remote-assetfilter.type";

        /**
         * Selector for Remote Dam Fulltext Search input field
          * @type {string}
          */
        self.FULLTEXT_SEARCH_SELECTOR = self.SELECTOR + " #remoteassetsearch";

        /**
         * Selector for Remote Dam Filter panel filter-detail.
         * @type {string}
         */
        self.FILTER_DETAIL_SELECTOR = self.SELECTOR + " #remote-assetfinder-filter-detail";


        /**
         * Status of Remote Asset Finder Tab.
         * {Volatile} This should not be cached.
         * @return {Boolean} - returns True if side panel is opened and remote asset tab is selected
         */
        self.isActive = function() {
            var $remoteTabContent = $(self.SELECTOR);

            return $(self.SIDE_PANEL_SELECTOR).hasClass("sidepanel-opened") &&
                ($remoteTabContent.parents(".js-SidePanel-content").is(":visible")) &&
                ($remoteTabContent.length > 0) &&
                ($("coral-tab:selected").attr("aria-controls") ===
                $remoteTabContent.parents("coral-panel").attr("id"));
        };

        var pageSize = 20; // amount of data to be loaded on scroll
        var defaultLimit = 20; // amount of data to be loaded on initial load
        var startLimit = 0; // show results beginning from start limit
        var endLimit = defaultLimit; // show results til end limit
        var MASONRY_LAYOUT_SETTINGS = {
            layout: "variable",
            columnWidth: 140,
            spacing: 15
        };


        var eventTypeLoad = "loadAssets";
        var isAllDataLoaded = false;// check if all data got loaded, needed for scrolling
        var offscrollTimer = null; // timer for scrolling
        var assetsLoaded = false;
        var spinnerVisible = false;

        var FULLTEXT_SEARCH_SELECTOR = self.SELECTOR + " #remoteassetsearch";
        var RESULT_SPINNER_SELECTOR = self.SELECTOR + " .resultspinner";
        var RESULT_EMPTYRESULT_SELECTOR = self.SELECTOR + " .emptyresult";
        var RESULT_ERRORMSG_SELECTOR = self.SELECTOR + " .errormsg";
        var CONTENT_PANEL_SELECTOR = self.SELECTOR + " .remoteasset-content-panel";
        var LOGIN_BUTTON_SELECTOR = CONTENT_PANEL_SELECTOR + " .remote-login-button";

        var controllersMap = {};

        self.authHandler = {};

        self.authHandler.handleAuthCompleted = function() {
            hideLoginButton();
            clearResult();
            startAssetsLoad(false);
        };

        /**
         * Sample Controller for asset types.
         */
        self.Controller = function(){
            this.type = "Default";
            /**
             * A Controller should show it's filters in this call.
             */
            this.setUpFilterPanel = function() {
                throw new Error("Not implemented");
            };

            /**
             * A Controller should reset it's filters in this call.
             */
            this.resetFilterPanel = function() {
                throw new Error("Not implemented");
            };

            /**
             * A Controller should add search parameters specific to the asset type;
             * @param params - search parameters map.
             */
            this.addFilterParams = function(params) {
                // default no-op
            };

            /**
             * A Controller should return configuration for Asset Card specific to asset type..
             */
            this.getCardConfig = function() {
                throw new Error("Not implemented");
            };
        };


        /**
         * registers a controller for a asset-type.
         * @param name {String} - Name of asset type
         * @param controller {Object} - An object with defined action handler functions.
         */
        self.register = function(name, controller) {
            controllersMap[name] = controller;
        };

        /**
         * Controller should call this when the filter content changes.
         * This should trigger loading assets as per new filters.
         */
        self.handleFilterChange = function() {
            clearResult();
            startAssetsLoad(false);
        };

        function showLoginButton() {
            var loginButton = $(LOGIN_BUTTON_SELECTOR);
            if (loginButton.length === 0) {
                loginButton = new Coral.Button().set({
                    variant: "default",
                    label: {
                        innerText: Granite.I18n.get("Log in to Connected Assets")
                    }
                });
                loginButton = $(loginButton);
                loginButton.addClass("remote-login-button");
                $(CONTENT_PANEL_SELECTOR).append(loginButton);
                loginButton.on("click", function() {
                    authorization.start(remoteConfig.getRemoteOrigin(),
                        remoteConfig.getLoginLandingPage(), self.authHandler);
                });
            } else {
                loginButton.show();
            }
        }

        function hideLoginButton() {
            var loginButton = $(LOGIN_BUTTON_SELECTOR);
            if (loginButton.length > 0) {
                loginButton.hide();
            }
        }

        function showSpinner() {
            var $spinner = $(RESULT_SPINNER_SELECTOR);
            if ($spinner.length === 0) {
                // add spinner
                $spinner = $('<div class="resultspinner">')
                    .append('<coral-wait size="L"></coral-wait>');
                var $div = $('<div class="status"></div>');
                $div.text(Granite.I18n.get("Loading results"));
                $spinner.append($div);
                $(CONTENT_PANEL_SELECTOR).append($spinner);
            }
            spinnerVisible = true;

            // show spinner at the bottom of result set
            var $parent = $spinner.parent();

            $spinner = $spinner.detach();
            $parent.append($spinner);
            $spinner.show();

            // if the Mansory container is visible - scroll to the recently appended spinner
            var parentTop = $parent.position().top,
                parentBottom = parentTop + $parent.height(),
                h = $(window).height();

            if ((parentTop <= h) && (parentBottom >= 0)) {
                $spinner[0].scrollIntoView(false);
            }
        }

        function hideSpinner() {
            var $spinner = $(RESULT_SPINNER_SELECTOR);
            if ($spinner.length === 0) {
                return;
            }
            var noResultsFound = $(".editor-AssetFinder .emptyresult:visible").length;
            var masonryItems = $(self.SELECTOR + " coral-masonry");
            if (masonryItems.length) {
                masonryItems = masonryItems[0].querySelectorAll("coral-masonry-item");
            }
            var allItemsReady = Array.from(masonryItems).filter(function(el) {
                return window.getComputedStyle(el).opacity !== "1";
            }).length === 0;

            // hide spinner once container got updated
            if (noResultsFound || allItemsReady) {
                spinnerVisible = false;
                $spinner.hide();
                return;
            }

            // paging request is done, but elements are not yet added to the DOM
            window.requestAnimationFrame(hideSpinner);
        }


        function showEmptyResult() {
            $(RESULT_EMPTYRESULT_SELECTOR).show();
        }

        function hideEmptyResult() {
            $(RESULT_EMPTYRESULT_SELECTOR).hide();
        }

        function showErrorMsg() {
            $(RESULT_ERRORMSG_SELECTOR).show();
        }

        function hideErrorMsg() {
            $(RESULT_ERRORMSG_SELECTOR).hide();
        }

        function addResult(masonry) {
            $(CONTENT_PANEL_SELECTOR).append(masonry);
            assetsLoaded = true;
        }

        function clearResult() {
            $(self.SELECTOR + " coral-masonry").remove();
            assetsLoaded = false;
        }

        function clearAssetFinder() {
            // clear fulltext search
            $(FULLTEXT_SEARCH_SELECTOR).val("");
            clearResult();
            hideSpinner();
            hideErrorMsg();
            hideEmptyResult();
            hideLoginButton();
        }

        /**
         * This doesn't take care of clearing search filters.
         * For fresh asset load clearAssetFinder should be called before this.
         * @param append {Boolean}  - If true, the results will be appended
         * else previous results will be cleared and then result will be added.
         */
        function startAssetsLoad(append) {
            // append may be undefined
            append = !!append;

            if ((!append && !assetsLoaded) || append) {
                $(CONTENT_PANEL_SELECTOR).trigger({
                    type: eventTypeLoad,
                    append: append
                });
            }
        }

        /**
         * This should be called on user Un-Authorize detection
         */
        function handleUnauthorized() {
            clearAssetFinder();
            showLoginButton();
        }

        /**
         * This sync filter panel for asset type selected.
         */
        function syncFilterPanel(type) {
            // ask type controllers to reset Filter panel of all types.
            var controllers = Object.values(controllersMap);
            for (var idx in controllers) {
                controllers[idx].resetFilterPanel();
            }

            // ask type controller to setup Filter panel for current type.
            var controller = controllersMap[type];
            if (controller === undefined) {
                throw new Error("No controller for asset type: " + type);
            }
            controller.setUpFilterPanel();
        }

        /**
         * This should return config to create Asset Card for current asset type.
         */
        function getCardConfig() {
            var $typeSelect = $(self.SELECTER_ASSET_TYPE);
            var selectedType = $typeSelect.val();
            var controller = controllersMap[selectedType];
            return controller.getCardConfig();
        }

        /**
         * Add search params from selected filter.
         */
        function addFilterParams(commonParams) {
            var $typeSelect = $(self.SELECTER_ASSET_TYPE);
            var selectedType = $typeSelect.val();
            var controller = controllersMap[selectedType];
            controller.addFilterParams(commonParams);
        }

        /**
         * Add index tag, if present
         */
        function addIndexTag(commonParams) {
            var indexTag = remoteConfig.getRemoteSearchIndexTag();
            if (indexTag) {
                commonParams[INDEX_TAG_PARAM] = indexTag;
            }
        }

        /**
         * to reduce the calls on the contentfinder servlet, use debounce
         */
        function handleLoadAssets(event) {
            var appendData = event.append;
            if (!appendData) {
                // reset internal variables, search and filters
                _resetInternal();
            }
            _getAndShowResults(appendData);

            /**
             * reset the internal status parameters
             */
            function _resetInternal() {
                startLimit = 0;
                endLimit = defaultLimit;
            }

            /**
             * Load and display the data
             */
            function _getAndShowResults(appendData) {
                hideErrorMsg();
                hideEmptyResult();
                showSpinner();

                var fulltextSearch = "";
                var $elSearch = $(self.FULLTEXT_SEARCH_SELECTOR);
                if ($elSearch.length && $elSearch.val().length) {
                    fulltextSearch = $elSearch.val().trim();
                }

                var param = {
                    "_dc": new Date().getTime(),  // cache killer
                    "fullText": fulltextSearch,
                    "limit": startLimit + ".." + endLimit,
                    "_charset_": "utf-8"
                };
                // add asset type specific params
                addFilterParams(param);
                addIndexTag(param);

                $.ajax({
                    type: "GET",
                    dataType: "json",
                    url: remoteConfig.getRemoteOrigin() + remoteConfig.getRemoteSearchSrc(),
                    data: param,
                    xhrFields: {
                        withCredentials: true
                    }
                }).done(function(response, textStatus, jqXHR) {
                    var isAuthorized = authorization.detectUnAuthorization(jqXHR, response);
                    if (!isAuthorized) {
                        handleUnauthorized();
                    } else {
                        // results found

                        _insertCardsToMasonry(resultParser.createCards(JSON.stringify(response), getCardConfig())
                            , appendData);
                        // Update global pagination
                        startLimit = endLimit;
                        endLimit = endLimit + pageSize;
                    }
                }).fail(function(jqXHR, textStatus, error) {
                    var isAuthorized = authorization.detectUnAuthorization(jqXHR);
                    if (!isAuthorized) {
                        handleUnauthorized();
                    } else if (textStatus === "error") {
                        showErrorMsg();
                    } else {
                        showEmptyResult();
                    }
                }).always(function() {
                    hideSpinner();
                });

            }

            function _getMasonry(appendData) {
                var $masonry = $(self.SELECTOR).find("coral-masonry"), // get the current masonry element
                    // get the Coral.Masonry
                    masonry = $masonry[0];

                if (!appendData && masonry) {
                    // we have to create a new masonry, so remove the existing one
                    $masonry[0].remove();
                    masonry = undefined;
                }

                // first call of assetfinder: masonry got never defined
                if (!masonry) {
                    // create a masonry as it doesn't exist
                    masonry = new Coral.Masonry().set(MASONRY_LAYOUT_SETTINGS);

                    // update reference, as old masonry was earlier removed from DOM
                    self.masonry = masonry;

                    addResult(masonry);
                }
                return masonry;
            }

            function _insertCardsToMasonry(cards, appendData) {
                // set flag if all data has been loaded
                isAllDataLoaded = (cards.length < (endLimit - startLimit));

                // hide masonry default empty message
                $(self.SELECTOR).find(".foundation-layout-masonry-empty").toggle(true);

                // get the current masonry
                self.masonry = _getMasonry(appendData);

                if (cards.length) {
                    hideErrorMsg();
                    hideEmptyResult();
                    cards.forEach(function(card) {
                        var item = new Coral.Masonry.Item();
                        item.content.appendChild(card);
                        self.masonry.items.add(item);
                    });

                    // show custom empty message in case masonry is empty
                    $(self.SELECTOR).find(".editor-SidePanel-resultMessage").toggle(false);

                    // Cards not shown in IE11 because of the coral-masonry's <object>
                    if (ns.device.isIE11) {
                        $(self.masonry).find("object").css("display", "none");
                    }
                } else {
                    // no results
                    if (!startLimit && !cards.length) {
                        showEmptyResult();
                    }
                }
            }
        }

        function handleTabSwitch() {
            if (self.isActive()) {
                // Initialize  Remote Dam Configuration
                remoteConfig.init($(self.SELECTOR_CONFIGMETA));
                // sync filter panel for selected asset type.
                syncFilterPanel($(self.SELECTER_ASSET_TYPE).val());

                startAssetsLoad(false);
            }
        }

        function handleFulltextSearch() {
            var keycode = Granite.Util.getKeyCode(event);
            // on enter , clear previous results and issue new query
            if (keycode === 13) {
                clearResult();
                startAssetsLoad(false);
            }
        }

        function handleFulltextSearchClear() {
            clearResult();
            startAssetsLoad(false);
        }

        function handleTypeSelection() {
            syncFilterPanel(this.value);
            clearResult();
            startAssetsLoad(false);
        }

        /**
         * Handler for infinite scrolling
        */
        function handleScroll(event) {

            var elem = $(event.currentTarget),
                scrollTop = elem.scrollTop(),
                scrollHeight = elem.get(0).scrollHeight,
                clientHeight = elem.get(0).clientHeight;

            // while scrolling, disable all other events
            // ipad scroll issue: gives the wrong target object in the event (swipe origin instead of touch that stopped
            // the scroll. see #CQ5-32293
            $.toe.off();

            if (offscrollTimer) {
                clearTimeout(offscrollTimer);
            }

            offscrollTimer = setTimeout(function() {
                // restore events
                $.toe.on();

                offscrollTimer = null;
            }, 500);
            var margin = 5;
            if (!spinnerVisible && (scrollTop > 0) && (scrollTop + clientHeight + margin) >= scrollHeight) {
                if (!isAllDataLoaded) {
                    // load more data
                    startAssetsLoad(true);
                }
            }
        }


        function init() {

            // Initialize DragDrop controller
            remotedam.ui.dragDropController.init();

            channel.on("cq-sidepanel-tab-switched", handleTabSwitch);

            /**
             * Content panel - events handlers
             */

            // Load assets
            $(CONTENT_PANEL_SELECTOR).on(eventTypeLoad, $.debounce(125, false, handleLoadAssets));

            // Fulltext search
            $(FULLTEXT_SEARCH_SELECTOR).on("keyup", handleFulltextSearch);
            var $clear = $(FULLTEXT_SEARCH_SELECTOR).siblings("button");
            $clear.on("click", handleFulltextSearchClear);

            var $typeSelect = $(self.SELECTER_ASSET_TYPE);
            $typeSelect.on("change", handleTypeSelection);

            // Handle infinite scrolling
            $(CONTENT_PANEL_SELECTOR).on("scroll", handleScroll);
        }

        channel.one("cq-sidepanel-loaded", init);
        return self;
    })();
    // export this namespace
    // window.remotedam = remotedam;

})(document, Granite, Granite.$, Granite.$(document), Granite.author,
    remotedam.ui.authorization, remotedam.ui.resultParser, remotedam.config);

/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 * Copyright 2019 Adobe
 * All Rights Reserved.
 *
 * NOTICE: All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any. The intellectual
 * and technical concepts contained herein are proprietary to Adobe
 * and its suppliers and are protected by all applicable intellectual
 * property laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 **************************************************************************/

// Image controller
(function($, remoteTab, resultParser) {
    "use strict";

    var BaseController = remoteTab.Controller;

    function ImageController() {
    }

    ImageController.prototype = new BaseController();
    var imageController = new ImageController();

    imageController.type = "Images";
    imageController.setUpFilterPanel = function() {
        // no-op
    };

    imageController.resetFilterPanel = function() {
        // no-op
    };

    imageController.addFilterParams = function(params) {
        params["jcr:content/metadata/dc:format"] = "image%";
        params["omit_unpublished_dmassets"] = "true";
    };

    imageController.getCardConfig = function() {
        var DefaultCardConfig = resultParser.CardConfig;
        return new DefaultCardConfig();
    };

    remotedam.ui.remoteTab.register(imageController.type, imageController);
})(Granite.$, remotedam.ui.remoteTab, remotedam.ui.resultParser);

/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 * Copyright 2019 Adobe
 * All Rights Reserved.
 *
 * NOTICE: All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any. The intellectual
 * and technical concepts contained herein are proprietary to Adobe
 * and its suppliers and are protected by all applicable intellectual
 * property laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 **************************************************************************/

// Document controller
(function($, remoteTab, resultParser) {
    "use strict";

    var BaseController = remoteTab.Controller;
    var SEL_FILTER_TYPE_DOC = remoteTab.FILTER_DETAIL_SELECTOR + " .remote-assetfilter-documents";
    var SEL_DOCUMENTS_FILTER_FILETYPE = SEL_FILTER_TYPE_DOC + "[data-filtertype='fileType']";
    var SEL_DOCUMENTS_FILTER_FILETYPE_OPTIONS = SEL_DOCUMENTS_FILTER_FILETYPE + " coral-checkbox";

    function DocumentController() {
    }

    DocumentController.prototype = new BaseController();
    var documentController = new DocumentController();
    documentController.type = "Documents";

    documentController.setUpFilterPanel = function() {
        $(SEL_FILTER_TYPE_DOC).show();
        $(document).off("change", SEL_DOCUMENTS_FILTER_FILETYPE_OPTIONS, remoteTab.handleFilterChange)
            .on("change", SEL_DOCUMENTS_FILTER_FILETYPE_OPTIONS, remoteTab.handleFilterChange);
    };

    documentController.resetFilterPanel = function() {
        $(SEL_FILTER_TYPE_DOC).hide();
    };

    documentController.addFilterParams = function(params) {
        // add file type filter options
        params[getFilterPropPath(SEL_DOCUMENTS_FILTER_FILETYPE)] = getSelectedTypes();
    };

    documentController.getCardConfig = function() {

        var BaseCardConfig = resultParser.CardConfig;

        function DocumentCardConfig() {
        }
        DocumentCardConfig.prototype = new BaseCardConfig();

        var documentCardConfig = new DocumentCardConfig();
        documentCardConfig.showResolution = function() {
            return false;
        };
        return documentCardConfig;
    };

    /**
     * @param filterSelector - jQuery selector for filter type. e.g. fileType, publish status
     * @return {String} - path of property to filter.
     */
    function getFilterPropPath(filterSelector) {
        return $(filterSelector + " input.propertyPath").val();
    }

    /**
     * Call this to get document file types to for search.
     * @return {String} - a comma separated list of selected file types.
     * if no file type was selected then return all.
     */
    function getSelectedTypes(){
        var selectedTypes = [];
        var MIMETYPE_SEL_SELECTED = SEL_DOCUMENTS_FILTER_FILETYPE_OPTIONS + "[checked]";

        var $filterSelected = $(MIMETYPE_SEL_SELECTED);
        var $filters;
        if ($filterSelected.length) {
            // if any filetype is selected, fetch only that type files.
            $filters = $filterSelected;
        } else {
            // fetch all mimetypes
            $filters = $(SEL_DOCUMENTS_FILTER_FILETYPE_OPTIONS);
        }

        $filters.each(function() {
            try {
                var multiTypes = JSON.parse(this.value);
                multiTypes.forEach(function(value) {
                    selectedTypes.push(value);
                });
            } catch (exp) {
                selectedTypes.push(this.value);
            }
        });

        return selectedTypes.toString();
    }

    remotedam.ui.remoteTab.register(documentController.type, documentController);
})(Granite.$, remotedam.ui.remoteTab, remotedam.ui.resultParser);

