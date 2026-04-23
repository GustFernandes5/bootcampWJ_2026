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
;(function ($, ns, channel, window, undefined) {

    ns.wcm = ns.wcm || {};
    ns.wcm.DesignImporter = ns.wcm.DesignImporter || {};

    /**
     * Checks if the specified file is a zip file.
     *
     * @param file The file object
     */
    ns.wcm.DesignImporter.isZipFile = function (file) {
        return $.inArray(file.type, ["application/zip", "application/x-zip-compressed"]) >= 0;
    };

    /**
     * Imports a design package for the specified importer.
     *
     * @param importerPath The path to an importer component
     * @param file A design package zip file or file path
     */
    ns.wcm.DesignImporter.importDesignPackage = function (importerPath, file) {
        var formData = new FormData();
        if (typeof file === 'object') {
            formData.append("designpackage/file", file);
            formData.append("designpackage/file@TypeHint", "nt:file");
        } else {
            formData.append("./designPackageReference", file);
        }
        // send post request
        var url = Granite.HTTP.externalize(importerPath);
        $.ajax({
            url: url,
            type: "POST",
            success: function () {
                window.location.reload();
            },
            error: function () {
                ns.ui.helpers.notify(Granite.I18n.get('An error occurred while importing the design package'));
            },
            data: formData,
            cache: false,
            contentType: false,
            processData: false
        });
    };

    /**
     * Prompts the user with a modal to confirm clearing the design.
     *
     * @param callback A callback that gets called after the user confirms
     */
    ns.wcm.DesignImporter.confirmClear = function (callback) {
        var promptConfig = {
            title: Granite.I18n.get("Clear"),
            message: Granite.I18n.get("Do you really want to clear the imported design?"),
            type: ns.ui.helpers.PROMPT_TYPES["NOTICE"],
            actions: [{
                id: "cancel",
                text: Granite.I18n.get("Cancel"),
                primary: false
            }, {
                id: "clear",
                text: Granite.I18n.get("Clear"),
                primary: true
            }],
            callback: function (actionId) {
                if ("clear" === actionId) {
                    callback();
                }
            }
        };
        ns.ui.helpers.prompt(promptConfig);
    };

    /**
     * Clears the canvas of an importer component.
     *
     * @param importerPath The path to an importer component
     * @returns A promise
     */
    ns.wcm.DesignImporter.clearCanvas = function (importerPath, retainNodes) {
        var url = '/bin/designimporter/commands/clear';
        var data = {
            path: importerPath,
            retainAuthorNodes: !!retainNodes
        };
        return $.post(url, data).promise();
    };

    /**
     * Downloads the design package at the specified path.
     *
     * @param designpackagePath A path to a design package
     */
    ns.wcm.DesignImporter.downloadDesignPackage = function (designpackagePath) {
        if (!designpackagePath) {
            return;
        }
        window.location = Granite.HTTP.externalize(designpackagePath);
    };

}(jQuery, Granite.author, jQuery(document), this));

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
;(function ($, ns, channel, window, undefined) {

    channel.on("cq-editor-loaded", function () {

        /* drag and drop of native files */

        // the drop targets are overlay drop targets that accept design package assets
        var droptargetSelector = '.cq-droptarget[data-asset-id="designpackage"]';
        // standard css class for hover effect
        var overClass = 'cq-dragover';

        channel.on('dragenter', droptargetSelector, function (event) {
            event.preventDefault();
            channel.trigger('cq-designimporter-dragenter');
        });

        channel.on('dragover', droptargetSelector, function (event) {
            event.preventDefault();
            $(event.currentTarget).addClass(overClass);
        });

        channel.on('dragleave', droptargetSelector, function (event) {
            event.preventDefault();
            $(event.currentTarget).removeClass(overClass);
            channel.trigger('cq-designimporter-dragleave');
        });

        channel.on('drop', droptargetSelector, function (event) {
            event.preventDefault();
            event.stopPropagation();
            $(event.currentTarget).removeClass(overClass);
            channel.trigger('cq-designimporter-drop');

            // check file type
            var file = event.originalEvent.dataTransfer.files[0];
            if (!ns.wcm.DesignImporter.isZipFile(file)) {
                ns.ui.helpers.notify(Granite.I18n.getVar('Dropped file is not a zip file'));
                return;
            }
            // import design package
            ns.wcm.DesignImporter.importDesignPackage($(event.currentTarget).data('path'), file);
        });

    });

}(jQuery, Granite.author, jQuery(document), this));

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
;(function ($, ns, channel, window, undefined) {

    /* actions that are available from the page info popover */

    channel.on('coral-fileupload:fileadded', '.cq-designimporter-actions-upload', function (event) {
        var file = event.originalEvent.detail.item._originalFile;
        if (!ns.wcm.DesignImporter.isZipFile(file)) {
            ns.ui.helpers.notify(Granite.I18n.getVar('Selected file is not a zip file'));
            return;
        }
        // import design package
        ns.wcm.DesignImporter.importDesignPackage(ns.pageInfo.designimporter.importerPath, file);
    });

    channel.on('coral-fileupload:filemimetyperejected', '.cq-designimporter-actions-upload', function () {
        ns.ui.helpers.notify(Granite.I18n.getVar('Selected file is not a zip file'));
    });

    channel.on('click', ".cq-designimporter-actions-clear", function () {
        ns.wcm.DesignImporter.confirmClear(function () {
            ns.wcm.DesignImporter.clearCanvas(ns.pageInfo.designimporter.importerPath).done(function () {
                window.location.reload();
            });
        });
    });

    channel.on('click', ".cq-designimporter-actions-download", function () {
        ns.wcm.DesignImporter.downloadDesignPackage(ns.pageInfo.designimporter.designpackagePath);
    });


    channel.on("cq-layer-activated", function (event) {

        if (event.layer === "Edit") {

            /* register custom toolbar actions */

            ns.EditorFrame.editableToolbar.registerAction('designimporter-clear', {
                icon: 'revert',
                text: Granite.I18n.getMessage("Clear"),
                handler: function (editable) {
                    var $div = editable.dom.find('div[data-importer-path]');
                    if (!$div.length) {
                        return;
                    }
                    ns.wcm.DesignImporter.confirmClear(function () {
                        ns.wcm.DesignImporter.clearCanvas($div.data('importer-path')).done(function () {
                            editable.refresh();
                        });
                    });
                },
                condition: function (editable) {
                    // only show for importer components..
                    if (editable.type != 'wcm/designimporter/components/importerEx') {
                        return false;
                    }
                    // ..and if an importer path is present
                    var $div = editable.dom.find('div[data-importer-path]');
                    return !!($div.length && $div.data('importer-path'));
                }
            });

            ns.EditorFrame.editableToolbar.registerAction('designimporter-download', {
                icon: 'download',
                text: Granite.I18n.getMessage("Download zip"),
                handler: function (editable) {
                    var $div = editable.dom.find('div[data-designpackage-path]');
                    if (!$div.length) {
                        return;
                    }
                    ns.wcm.DesignImporter.downloadDesignPackage($div.data('designpackage-path'));
                },
                condition: function (editable) {
                    // only show for importer components..
                    if (editable.type != 'wcm/designimporter/components/importerEx') {
                        return false;
                    }
                    // ..and if a design package path is present
                    var $div = editable.dom.find('div[data-designpackage-path]');
                    return !!($div.length && $div.data('designpackage-path'));
                }
            });

        }

    });

}(jQuery, Granite.author, jQuery(document), this));

