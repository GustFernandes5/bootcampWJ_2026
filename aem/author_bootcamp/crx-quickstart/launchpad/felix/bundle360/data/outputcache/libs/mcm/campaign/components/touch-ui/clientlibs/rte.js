/*************************************************************************
 *
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2015 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 **************************************************************************/

;(function($) {

    /**
     * @class CUI.rte.plugins.ACMetadataPlugin
     * @extends CUI.rte.plugins.Plugin
     * <p>This class implements a plugin for inserting Adobe Campaign metadata variables</p>
     * <p>The plugin ID is "<b>personalizationplugin</b>".</p>
     * <p><b>Features</b></p>
     * <ul>
     *   <li><b>insertvariable</b> - adds a button to insert an Adobe Campaign variable</li>
     * </ul>
     */
    CUI.rte.plugins.ACMetadataPlugin = new Class({

        toString: "ACMetadataPlugin",

        extend: CUI.rte.plugins.Plugin,

        PLUGIN_ID: 'personalizationplugin',
        CMD_INSERT_VARIABLE: 'insertvariable',

        button: null,
        isInitialized: false,
        savedRange: null,

        getFeatures: function() {
            return [this.CMD_INSERT_VARIABLE];
        },

        initializeUI: function(tbGenerator) {
            if (this.isFeatureEnabled(this.CMD_INSERT_VARIABLE)) {
                // add button to rte toolbar
                this.button = tbGenerator.createElement(this.CMD_INSERT_VARIABLE, this, false, this.getTooltip(this.CMD_INSERT_VARIABLE));
                tbGenerator.addElement(this.PLUGIN_ID, CUI.rte.plugins.Plugin.SORT_LINKS + 1, this.button, 10);
                tbGenerator.registerIcon(this.PLUGIN_ID + "#" + this.CMD_INSERT_VARIABLE, "adobeCampaign");
            }
        },

        updateState: function () {
            // initialize metadata picker on the first call
            if (this.isFeatureEnabled(this.CMD_INSERT_VARIABLE) && !this.isInitialized) {
                this.isInitialized = true;
                var $button = this.button.$ui;
                new CUI.ACMetadataPicker({element: $button});

                // insert selected variable into rte
                $button.on('selected', function (e, selectedItem) {
                    this.editorKernel.focus();
                    CUI.rte.Selection.selectRangeBookmark(this.editorKernel.getEditContext(), this.savedRange);
                    var value = CUI.rte.Utils.htmlEncode(selectedItem.value);
                    this.editorKernel.relayCmd('inserthtml', value);
                }.bind(this));

                // unlock the editor when the picker modal is closed
                $button.on('selected canceled', function () {
                    // need to do it in a timeout, since this listener is called before
                    // the rte reacts on the click / escape etc
                    setTimeout(function () {
                        this.editorKernel.unlock();
                    }.bind(this), 50);
                }.bind(this));
            }
        },

        execute: function (cmd, value, env) {
            // save the range and lock the editor
            this.savedRange = CUI.rte.Selection.createRangeBookmark(this.editorKernel.getEditContext());
            this.editorKernel.lock();
        },

        isHeadless: function(cmd, value) {
            return false;
        },

    });

    //register plugin
    CUI.rte.plugins.PluginRegistry.register("personalizationplugin", CUI.rte.plugins.ACMetadataPlugin);

})(window.jQuery);
