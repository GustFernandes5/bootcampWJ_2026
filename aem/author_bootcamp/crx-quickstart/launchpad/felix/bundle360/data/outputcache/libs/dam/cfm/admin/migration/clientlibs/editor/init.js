/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2016 Adobe Systems Incorporated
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
;(function ($, ns, channel, window) {
    "use strict";

    // Overlay - ContentFrame

    ns.ContentFrame.load = function() {
        this.iframe.trigger('load');
    };

    ns.ContentFrame.showPlaceholder = function(condition) {
        // nop
    };


    // Overlay - LayerManager

    var LAYER_NAMESPACE = 'cq-editor-layer';

    ns.LayerManager.setCurrentLayer = function() {
        this._currentLayer = this._layers[layerName];
        ns.preferences.cookie.set(LAYER_NAMESPACE, layerName);
    };


    // Overlay - SidePanel

    var CSS_SIDEPANEL_CLOSED = "sidepanel-closed";
    var CSS_SIDEPANEL_OPENED = "sidepanel-opened";
    var CSS_SIDEPANEL_RESIZER = "sidepanel-resizer";
    var USER_PREF_COOKIE_KEY = "cq-cfm-editor-sidepanel";

    ns.ui.SidePanel.open = function(keepRestorable) {
        if (this.$el.hasClass(CSS_SIDEPANEL_OPENED)) {
            return;
        }

        this._cleanInlineCss(); // css position, width are set inline via JS
        this._triggerToggle();

        this.$el.removeClass(CSS_SIDEPANEL_CLOSED);
        this.$el.addClass(CSS_SIDEPANEL_OPENED);

        this._setUserPrefCookie("open");

        // set the status to be restored e.g. after a mode switch
        if (keepRestorable === false) {
            this._openOnRestore = true;
        }

        var $resizer = this.$el.find("." + CSS_SIDEPANEL_RESIZER);
        if ($resizer.length !== 0) {
            $resizer.remove();
        }

        this._triggerTabSwitched();
        this._triggerResized();
    };

    ns.ui.SidePanel._setUserPrefCookie = function(value) {
        $.cookie(USER_PREF_COOKIE_KEY, value, {
            path: Granite.HTTP.externalize("/"),
            expires: 7
        });
    };

    ns.ui.SidePanel._getUserPrefCookie = function() {
        var prefValue = $.cookie(USER_PREF_COOKIE_KEY);
        // must be opened by default
        if (!prefValue) {
            prefValue = "open"
        }
        return prefValue;
    };


    // Initialization

    // initialization will set title to empty (as it will try to get it from empty content
    // frame), so we need to save it here and reset it after initialization
    var $title = channel.find("head > title");
    var title = $title.text();

    ns.init({
        name: "cfm",
        tourUrl: "",
        loaders: [ ],
        layers: [ ],
        dropControllers: [ ],
        preventUrlRefresh: true
    }, true);

    $title.text(title);

}(jQuery, Granite.author, jQuery(document), this));