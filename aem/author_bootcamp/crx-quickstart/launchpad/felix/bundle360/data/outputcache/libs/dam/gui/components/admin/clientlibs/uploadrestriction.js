/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2022 Adobe Systems Incorporated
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

    var fileUploadSelector = "dam-chunkfileupload.cq-damadmin-admin-assets-upload";
    var assetsConfigurationsPath = "/mnt/overlay/settings/dam/assetsconfigurations.json";
    var uploadRestrictionToggle = "FT_ASSETS-5952";

    $(document).on("foundation-contentloaded", function() {
        if (Granite.Toggles.isEnabled(uploadRestrictionToggle)) {
            $.getJSON(Granite.HTTP.externalize(assetsConfigurationsPath),
                { config: 'com.adobe.cq.assetcompute.impl.restrictions.UploadRestrictionsServiceImpl' },
                function (data, status) {
                    if (status === 'success') {
                        $(fileUploadSelector).each(function () {
                            $(this).attr('accept', data.allowedMimeTypes)
                        });
                    }
                }
            );
        }
    });

}(document, Granite, Granite.$));