/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2017 Adobe Systems Incorporated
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

(function(document, $) {
    "use strict";

    var foundationCollectionSrcRel = ".cq-damadmin-admin-childpages.foundation-collection";
    var foundationCollectionItemRel = ".foundation-collection .foundation-collection-item";
    var columnPreviewAssetDetailsButtonRel = ".dam-asset-column-preview";

    $(document).on("click", columnPreviewAssetDetailsButtonRel, function(e) {
        initLayoutData();
    });

    $(document).on("foundation-contentloaded", function(e) {
        initLayoutData();
    });

    function initLayoutData() {
        if (window.sessionStorage) {
            clearSessionStorageItems();

            var src = $(foundationCollectionSrcRel).data("foundationCollectionSrc");
            if (src) {
                sessionStorage.setItem(FOUNDATION_COLLECTION_SRC_KEY, src);
            }

            var collectionId = $(foundationCollectionSrcRel).data("foundationCollectionId");
            if (collectionId) {
                sessionStorage.setItem(FOUNDATION_COLLECTION_ID_KEY, collectionId);
            }

            var layoutId = $(foundationCollectionSrcRel).data("foundationLayout").layoutId;
            if (layoutId) {
                sessionStorage.setItem(FOUNDATION_LAYOUT_LAYOUT_ID_KEY, layoutId);
            }
            $(document).on("click", foundationCollectionItemRel, function(event) {
                setSortParams();
            });
        }
    }

    function setSortParams() {
        var sortableDir = Coral.Table.Column.sortableDirection;
        var columns = $(foundationCollectionSrcRel).get(0).querySelectorAll('col[is="coral-table-column"]');
        var colSortName;
        var colSortDir;

        for (var i = 1; i < columns.length; i++) {
            var cur = columns[i];
            if (cur.sortableDirection && cur.sortableDirection !== sortableDir.DEFAULT) {
                colSortName = cur.dataset.foundationLayoutTableColumnName;
                colSortDir = cur.sortableDirection;
                break;
            }
        }
        colSortDir = (function(raw) {
            switch (raw) {
                case "ascending": return "asc";
                case "descending": return "desc";
                case "default": return null;
            }
        })(colSortDir);

        if (colSortName) {
            sessionStorage.setItem(FOUNDATION_LAYOUT_SORT_NAME_KEY, colSortName);
        }
        if (colSortDir) {
            sessionStorage.setItem(FOUNDATION_LAYOUT_SORT_DIRECTION_KEY, colSortDir);
        }
    }

    function clearSessionStorageItems() {
        sessionStorage.removeItem(FOUNDATION_LAYOUT_SORT_NAME_KEY);
        sessionStorage.removeItem(FOUNDATION_LAYOUT_SORT_DIRECTION_KEY);
        sessionStorage.removeItem(FOUNDATION_COLLECTION_SRC_KEY);
        sessionStorage.removeItem(FOUNDATION_COLLECTION_ID_KEY);
        sessionStorage.removeItem(FOUNDATION_LAYOUT_LAYOUT_ID_KEY);
    }
})(document, Granite.$);
