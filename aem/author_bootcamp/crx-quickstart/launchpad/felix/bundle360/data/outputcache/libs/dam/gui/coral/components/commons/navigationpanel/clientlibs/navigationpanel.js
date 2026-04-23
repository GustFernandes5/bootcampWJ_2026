/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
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
(function(document, Granite, $) {
    "use strict";
    var navigationAction = ".cq-damadmin-navigation-link-action";
    var navigationPanelLSKey = "assetsNavigationPanelOpen";
    var railActiveCookieName = "railActiveCookie";

    $(document).on("coral-cyclebutton:change", ".granite-toggleable-control", function(e) {
        var selectedEl = e.originalEvent.detail.selection;
        if (selectedEl.dataset.graniteToggleableControlTarget ===
            ".shell-collectionpage-rail-panel[data-shell-collectionpage-rail-panel='navigation']") {
            // Persist the state
            window.localStorage.setItem(navigationPanelLSKey, true);
            $.cookie(railActiveCookieName, true, { path: Granite.HTTP.externalize("/") });
        } else {
            // Clear the state
            window.localStorage.setItem(navigationPanelLSKey, false);
            $.cookie(railActiveCookieName, false, { path: Granite.HTTP.externalize("/") });
        }
    });

    $(document).on("foundation-contentloaded", function(e) {
        if (window.localStorage.getItem(navigationPanelLSKey) === "true") {
            // Open navigation rail if exist
            $("coral-cyclebutton.granite-toggleable-control coral-cyclebutton-item").each(function() {
                var currentCycleButtonItem = this;
                if (currentCycleButtonItem.dataset &&
                    currentCycleButtonItem.dataset.graniteToggleableControlTarget &&
                    currentCycleButtonItem.dataset.graniteToggleableControlTarget ===
                    ".shell-collectionpage-rail-panel[data-shell-collectionpage-rail-panel='navigation']") {
                    Coral.commons.ready(currentCycleButtonItem, function() {
                        currentCycleButtonItem.selected = true;
                    });
                    return;
                }
            });
        }
    });

    $(document).on("click", navigationAction + ".is-selected", function(e) {
        var navigateTo = e.target.parentElement.dataset.href;
        if (navigateTo && Granite.UI.Foundation.Utils.XSS.validUrlWithPrefix(navigateTo, "/mnt/")) {
            window.location = Granite.HTTP.externalize(navigateTo);
        }
    });

    $(document).on("coral-tablist:change" + navigationAction, function(e) {
        var navigateTo = e.target.selectedItem.dataset.href;
        if (navigateTo && Granite.UI.Foundation.Utils.XSS.validUrlWithPrefix(navigateTo, "/mnt/")) {
            window.location = Granite.HTTP.externalize(navigateTo);
        }
    });
})(document, Granite, Granite.$);
