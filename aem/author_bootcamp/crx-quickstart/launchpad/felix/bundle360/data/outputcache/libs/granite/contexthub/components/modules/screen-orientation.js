/*
 * ADOBE CONFIDENTIAL
 * __________________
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
 */

ContextHub.console.log(ContextHub.Shared.timestamp(),
    '[loading] contexthub.module.contexthub.screen-orientation - renderer.screen-orientation.js');

(function($) {
    'use strict';

    /**
     * Screen Orientation Module.
     *
     * @extends ContextHub.UI.BaseModuleRenderer
     * @constructor
     */
    var ScreenOrientationRenderer = function() {};

    /* inherit from ContextHub.UI.BaseModuleRenderer */
    ContextHub.Utils.inheritance.inherit(ScreenOrientationRenderer, ContextHub.UI.BaseModuleRenderer);

    /* renderer default config */
    ScreenOrientationRenderer.prototype.defaultConfig = {
        /* module icon */
        icon: 'coral-Icon--rotateRight',

        /* module title */
        title: 'Screen Orientation',

        /* module can be clicked (temporary disabled - GRANITE-7939) */
        clickable: false,

        /* store mappings */
        storeMapping: {
            emulator: 'emulators'
        },

        /* module template */
        template:
            '<p>{{{ i18n "Screen Orientation" }}}</p>' +
            '<p>{{{ emulator.currentDevice.orientation }}}',

        /* where popover items are stored */
        listReference: '/emulators/orientations',

        /* type of the list */
        listType: 'checkmark'
    };

    /**
     * Overrides default list post processing method.
     *
     * @param {Object} context - context
     * @returns {Object} - post processed context
     */
    ScreenOrientationRenderer.prototype.postProcessListContext = function(context) {
        var orientation = ContextHub.get('emulators/currentDevice/orientation');

        /* select current device - so checkmark will appear next to the item in the popover */
        $.each(context.list, function(idx, item) {
            item.selected = item.title === orientation;
        });

        return context;
    };

    /**
     * Called when popover's item is clicked.
     *
     * @param {Object} module - module
     * @param {Number} position - item position on the list
     */
    ScreenOrientationRenderer.prototype.onListItemClicked = function(module, position) {
        var item = module.config.list[position];

        if (item) {
            var screenWidth = ContextHub.get('emulators/currentDevice/width');
            var screenHeight = ContextHub.get('emulators/currentDevice/height');

            /* set new title */
            ContextHub.set('emulators/currentDevice/orientation', item.title);

            /* rotate: width <-> height */
            ContextHub.set('emulators/currentDevice/width', screenHeight);
            ContextHub.set('emulators/currentDevice/height', screenWidth);

            /* apply changes */
            var emulators = ContextHub.getStore('emulators');

            if (emulators) {
                /* no arguments will reload current settings */
                emulators.emulateDevice();
            }
        }
    };

    /* register module renderer */
    ContextHub.UI.ModuleRenderer('contexthub.screen-orientation', new ScreenOrientationRenderer());

}(ContextHubJQ));
