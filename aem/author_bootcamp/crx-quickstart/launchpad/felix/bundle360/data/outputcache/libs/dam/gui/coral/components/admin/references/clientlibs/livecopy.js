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
(function($, ns) {
    "use strict";

    ns.ready(function() {
        /**
         * Listen to click on "Edit live copy" button
         */
        ns.$root
            .off("click", ".detail .live-copy-edit")
            .on("click", ".detail .live-copy-edit", function(e) {
                e.stopImmediatePropagation();
                var $section = $(this).closest("section");
                if ($section.data("path")) {
                    var uriTemplate = "/mnt/overlay/dam/gui/content/assets/editlivecopywizard.html{+item}";
                    var url = Granite.URITemplate.expand(uriTemplate, {
                        item: $section.data("path")
                    });
                    location.href = Granite.HTTP.externalize(url);
                }
            });
    });
}(jQuery, Granite.References));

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
(function($, ns) {
    "use strict";

    ns.ready(function() {
        /**
         * Listen to click on "Rollout" button
         */
        ns.$root.on("click", ".detail .live-copy-rollout", function() {
            var $dialog = $(".cq-sites-references-rollout-dialog");
            if ($dialog.length === 0) {
                return;
            }
            var $collection = $(".cq-damadmin-admin-childpages.foundation-collection");
            var $selectedItem = $collection.find(".foundation-selections-item");
            var $metadata = getSelectedAssetMetadata($selectedItem);
            var itemType = $metadata.data("foundationCollectionMetaType");
            var $rolloutScope = $dialog.find(".cq-sites-references-rollout-dialog-scope");
            if ($rolloutScope.length > 0) {
                var $rolloutTypeInputs = $rolloutScope.find("[name='rollout-type']");
                $rolloutTypeInputs.each(function(index, elem) {
                    if ($(elem).is("coral-radio") && index === 0) {
                        elem.checked = true;
                    }
                });
                if (itemType === "asset") {
                    $rolloutScope.attr("hidden", "");
                } else {
                    $rolloutScope.removeAttr("hidden");
                }
            }
        });
    });

    function getSelectedAssetMetadata($asset) {
        return $(".foundation-collection-assets-meta", $asset.closest(".foundation-collection-item"));
    }
}(jQuery, Granite.References));

