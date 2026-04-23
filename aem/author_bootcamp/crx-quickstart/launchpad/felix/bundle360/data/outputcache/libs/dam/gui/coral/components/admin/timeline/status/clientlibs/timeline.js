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

(function(window, document, Granite, $) {
    "use strict";

    var sectionSelector = "section.cq-common-admin-timeline-header";
    var statusLoadedEventName = "cq-common-admin-timeline-header-status-loaded";
    var timelineResizeEventName = "cq-common-admin-timeline-resize";

    $(document)
        .on("foundation-selections-change",
            ".cq-damadmin-admin-childpages, .cq-damadmin-admin-childcollections, .cq-damadmin-admin-searchpages",
            function(e) {
                var selectedAssets = $(".foundation-selections-item");
                _getStatus(selectedAssets);
            });

    $(document).on("foundation-contentloaded", function(e) {
        var pathname = location.pathname;
        if (pathname.indexOf("/assetdetails.html") > -1 || pathname.indexOf("/annotate.html") > -1) {
            addStatus($(".foundation-content-path").data("foundation-content-path"));
        } else {
            var selectedAssets = $(".cq-damadmin-admin-childpages.foundation-collection")
                .find(".foundation-selections-item");
            _getStatus(selectedAssets);
        }
    });

    function _getStatus(selectedAssets) {
        var meta = $(".foundation-collection-assets-meta", selectedAssets);
        if (selectedAssets.length !== 1 || meta.data("timeline") !== true) {
            $(sectionSelector).hide();
            return;
        } else {
            if (selectedAssets.length === 1) {
                // check if its a Folder or an Asset
                if (meta.data("foundation-collection-meta-folder")) {
                    return;
                } // return if its a folder;
                addStatus(meta.data("foundation-collection-meta-path"));
            }
        }
    }

    function addStatus(path) {
        if (path !== undefined) {
            var url = "/mnt/overlay/dam/gui/coral/content/commons/sidepanels/timeline/items/status.html";
            $.ajax({
                url: url,
                data: {
                    "item": path
                },
                cache: false
            }).done(function(resp) {
                $(sectionSelector).show();
                if ($(sectionSelector).length === 0) {
                    if ($(".cq-common-admin-timeline-alerts").length) {
                        $(resp).insertAfter(".cq-common-admin-timeline-alerts");
                    } else {
                        $(".cq-common-admin-timeline").prepend(resp);
                    }
                } else {
                    $(sectionSelector).replaceWith(resp);
                }
                $(".cq-common-admin-timeline").trigger(statusLoadedEventName);
                $(".cq-common-admin-timeline").trigger(timelineResizeEventName);
            });
        }
    }
})(window, document, Granite, Granite.$);
