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

/**
 * Handle version creation in the toolbar.
 */

(function(document, $) {
    "use strict";

    var ns = "cq-common-admin-timeline-toolbar-actions-version";

    // for assets action bar version create dialog
    $(document).on("click." + ns, ".cq-damadmin-createversiondialog-submit", function(e) {
        e.preventDefault();
        var paths = [];
        $(".cq-damadmin-admin-childpages.foundation-collection .foundation-collection-item.is-selected")
            .each(function() {
                paths.push($(this).data("foundation-collection-item-id"));
            });
        $(".cq-damadmin-admin-childcollections.foundation-collection .foundation-collection-item.is-selected")
            .each(function() {
                paths.push($(this).data("foundation-collection-item-id"));
            });
        $("#granite-omnisearch-result.foundation-collection .foundation-collection-item.is-selected")
            .each(function() {
                paths.push($(this).data("foundation-collection-item-id"));
            });
        var form = $(".cq-damadmin-createversiondialog-form");
        // submitDialog is in cq/gui/components/coral/common/admin/timeline/events/version/clientlibs/version.js
        submitDialog(".cq-damadmin-createversiondialog", paths, form); // eslint-disable-line no-undef
    });
})(document, Granite.$);
