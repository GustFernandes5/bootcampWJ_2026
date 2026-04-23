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
 * Selection handling of annotation timeline events for DAM.
 */

(function(document, $) {
    "use strict";

    var SORT_ASC = "asc";
    var SORT_DESC = "desc";
    var defaultSort = SORT_DESC;

    var $timeline = null;
    var $events = null;
    var $sortingBtn = null;

    var eventsSelector = ".cq-common-admin-timeline-events";
    var cookieName = "cq-dam-timeline-events-sorting";
    var timelineNS = "cq-common-admin-timeline";
    var eventName = "cq-common-admin-timeline-change";
    var itemsNs = "cq-common-admin-timeline-items";
    var eventsNs = "cq-common-admin-timeline-events";

    var cookie = {
        get: function(name) {
            return $.cookie(name);
        },
        set: function(name, value) {
            $.cookie(name, value, {
                path: Granite.HTTP.externalize("/"),
                expires: 7
            });
        }
    };

    $(document)
        .on("foundation-selections-change",
            ".cq-damadmin-admin-childpages, .cq-damadmin-admin-childcollections, .cq-damadmin-admin-searchpages",
            function(e) {
                var selectedAssets = $(".foundation-selections-item");
                handleSelectionStatus(selectedAssets);
            });

    $(document).on("foundation-contentloaded." + timelineNS, function(e) {
        $timeline = $(".cq-common-admin-timeline");
        $events = $(".cq-common-admin-timeline-events");
        $sortingBtn = $(".cq-common-admin-timeline-sorting-btn").hide();

        var pathname = location.pathname;
        if (pathname.indexOf("/assetdetails.html") > -1) {
            $sortingBtn.show();
            $(eventsSelector).one("foundation-contentloaded.foundation", function(e) {
                initialize();
                triggerTimelineUpdate();
            });
        } else if (pathname.indexOf("/annotate.html") > -1) {
            $sortingBtn.show();
            initialize();
        } else {
            var selectedAssets = $(".cq-damadmin-admin-childpages.foundation-collection")
                .find(".foundation-selections-item");
            handleSelectionStatus(selectedAssets);
            initialize();
        }
    });

    function handleSelectionStatus(selectedAssets) {
        if (selectedAssets.length === 1) {
            $sortingBtn.show();
        } else {
            $sortingBtn.hide();
        }
    }

    function initialize() {
        if ($sortingBtn.data("isInitialized")) {
            return false;
        }
        var prevSort = getCookieSortingValue();
        applySortingToEvents(prevSort);
        $sortingBtn.attr("sortable-direction", prevSort);
        $sortingBtn.attr("aria-label", prevSort === SORT_ASC ? Granite.I18n.get("Date - sort ascending")
            : Granite.I18n.get("Date - sort descending"));
        $sortingBtn.off("click").on("click", function(e) {
            var currentValue = ($(this).attr("sortable-direction") === SORT_ASC) ? SORT_DESC : SORT_ASC;
            var ariaLabel = ($(this).attr("sortable-direction") === SORT_ASC)
                ? Granite.I18n.get("Date - sort descending") : Granite.I18n.get("Date - sort ascending");
            $sortingBtn.attr("sortable-direction", currentValue);
            $sortingBtn.attr("aria-label", ariaLabel);
            applySortingToEvents(currentValue);
            triggerTimelineUpdate();
            cookie.set(cookieName, currentValue);
        });

        $sortingBtn.data("isInitialized", true);
    }

    function getCookieSortingValue() {
        var sort = cookie.get(cookieName);
        if (sort !== SORT_ASC && sort !== SORT_DESC) {
            sort = defaultSort;
        }
        return sort;
    }

    function applySortingToEvents(value) {
        $events.data("sort", value);
    }

    function triggerTimelineUpdate() {
        $timeline.trigger(eventName + "." + itemsNs + "." + eventsNs);
    }
})(document, Granite.$);
