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

    var assetMetaSel = ".foundation-collection-assets-meta";
    var collectionMetaSel = "foundation-collection-meta-type";

    $(document).on("foundation-contentloaded", function(e) {
        _resetReferencePanel(e);
    });

    $(document).on("foundation-selections-change", function(e) {
        _resetReferencePanel(e);
    });

    // Refer https://jira.corp.adobe.com/browse/CQ-73730
    // Refer https://jira.corp.adobe.com/browse/CQ-78584
    function _resetReferencePanel(event) {
        var items = $(".cq-damadmin-admin-childpages.foundation-collection")
            .find(".foundation-collection-item.foundation-selections-item");

        if (items.length === 1 &&
            ((items.find(assetMetaSel).data(collectionMetaSel) === "directory") ||
                (items.data("item-type") === "directory"))) {
            $(document).find(".cq-rail-references li").hide();
            $(document).find(".cq-rail-references li.asset-copies").show();
            $(document).find(".cq-rail-references li.source").show();
        } else {
            $(document).find(".cq-rail-references li").show();
        }

        // references header in references rail.
        $(".references .expirystatus").each(function() {
            var $this = $(this);
            var header = $(".granite-references-item--header", $this);
            header.empty();
            var selectedItems = $(".foundation-selections-item");
            var selections = selectedItems.length;
            if (selections === 1) {
                var isAssetExpired = $(".expirystatus", selectedItems).data("isAssetExpired");
                var isSubAssetExpired = $(".expirystatus", selectedItems).data("isSubAssetExpired");
                var textInBold = "<strong>" + Granite.I18n.get("EXPIRED") + "</strong>";
                if (isAssetExpired) {
                    $this.show();
                    $this.css("display", "list-item");
                    header.append(Granite.I18n.get("Asset is {0}", textInBold));
                } else if (isSubAssetExpired) {
                    $this.show();
                    $this.css("display", "list-item");
                    header.append(Granite.I18n.get("Asset has {0} sub-assets", textInBold));
                } else {
                    $this.hide();
                    $this.find("section.granite-references-item").attr("aria-hidden", "true");
                }
            } else {
                $this.hide();
            }
        });
    }
})(document, Granite, Granite.$);
