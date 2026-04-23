/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2014 Adobe Systems Incorporated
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

/* eslint no-unused-vars: 0 */

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.module.contexthub.device - renderer.device.js');

(function($) {
    'use strict';

    /**
     * Device Emulator renderer.
     *
     * @extends ContextHub.UI.BaseModuleRenderer
     * @constructor
     */
    var DeviceEmulatorRenderer = function() {};

    /* inherit from ContextHub.UI.BaseModuleRenderer */
    ContextHub.Utils.inheritance.inherit(DeviceEmulatorRenderer, ContextHub.UI.BaseModuleRenderer);

    /* renderer default config */
    DeviceEmulatorRenderer.prototype.defaultConfig = {
        /* module icon */
        icon: 'coral-Icon--deviceMobile',

        /* module title */
        title: 'Device',

        /* module can be clicked (temporary disabled - GRANITE-7939) */
        clickable: false,

        /* store mappings */
        storeMapping: {
            emulator: 'emulators'
        },

        /* module template */
        template:
            '<p>{{i18n "Device"}}</p>' +
            '<p>{{emulator.currentDevice.title}}',

        /* where popover items are stored */
        listReference: '/emulators/devices',

        /* type of the list */
        listType: 'checkmark'
    };

    /**
     * Overrides default list post processing method.
     *
     * @param {Object} context - context
     * @returns {Object} - post processed context
     */
    DeviceEmulatorRenderer.prototype.postProcessListContext = function(context) {
        var deviceId = ContextHub.get('emulators/currentDeviceId');

        /* select current device - so checkmark will appear next to the item in the popover */
        $.each(context.list, function(idx, item) {
            item.selected = item.id === deviceId;
        });

        return context;
    };

    /**
     * Enables/disables screen orientation module.
     *
     * @param {Boolean} status - if true, screen orientation module will be enabled
     */
    var enableDisableScreenOrientation = function(status) {
        /*
        var screenOrientation = ContextHub.UI.getModulesByType('contexthub.screen-orientation').shift();

        if (screenOrientation) {
            screenOrientation.config = $.extend(true, screenOrientation.config, { clickable: !!status });
        }
        */
    };

    /**
     * Called when popover's item is clicked.
     *
     * @param {Object} module - module
     * @param {Number} position - item position on the list
     */
    DeviceEmulatorRenderer.prototype.onListItemClicked = function(module, position) {
        var item = module.config.list[position];
        var deviceId = item.id;
        var emulators = ContextHub.getStore('emulators');

        if (emulators) {
            /* emulate device */
            var details = emulators.emulateDevice(deviceId);

            /* enable/disable screen orientation module depending on device's canRotate attribute */
            enableDisableScreenOrientation(details.canRotate);
        }
    };

    /* once dom is ready, enable/disable screen orientation module basing on currently emulated device */
    $(function() {
        ContextHub.eventing.once('emulating-device', function() {
            enableDisableScreenOrientation(ContextHub.get('emulators/currentDevice/canRotate'));
            ContextHub.UI.Container.render();
        }, null, true);
    });

    /* register module renderer */
    ContextHub.UI.ModuleRenderer('contexthub.device', new DeviceEmulatorRenderer());

}(ContextHubJQ));
