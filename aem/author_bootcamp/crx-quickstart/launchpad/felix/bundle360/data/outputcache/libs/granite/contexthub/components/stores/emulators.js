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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.granite.emulators - store.emulators.js');

(function($) {
    'use strict';

    /* default device emulators */
    var emulators = [
        {
            id: 'ipad',
            title: 'iPad',
            type: 'tablet',
            platform: 'iOS',
            platformVersion: '5.1.1',
            width: 768,
            height: 1024,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 1
        },
        {
            id: 'ipad-2',
            title: 'iPad 2',
            type: 'tablet',
            platform: 'iOS',
            platformVersion: '8.1.3',
            width: 768,
            height: 1024,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 1
        },
        {
            id: 'ipad-3',
            title: 'iPad 3 / 4 / Air',
            type: 'tablet',
            platform: 'iOS',
            platformVersion: '8.1.3',
            width: 1536,
            height: 2048,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 2
        },
        {
            id: 'iphone-4',
            title: 'iPhone 4',
            type: 'mobile',
            platform: 'iOS',
            platformVersion: '7.1.2',
            width: 640,
            height: 960,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 2
        },
        {
            id: 'iphone-5',
            title: 'iPhone 5',
            type: 'mobile',
            platform: 'iOS',
            platformVersion: '8.1.3',
            width: 640,
            height: 1136,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 2
        },
        {
            id: 'iphone-6',
            title: 'iPhone 6',
            type: 'mobile',
            platform: 'iOS',
            platformVersion: '8.1.3',
            width: 750,
            height: 1334,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 2
        },
        {
            id: 'iphone-6-plus',
            title: 'iPhone 6 Plus',
            type: 'mobile',
            platform: 'iOS',
            platformVersion: '8.1.3',
            width: 1080,
            height: 1920,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 3
        },
        {
            id: 'galaxy-s4',
            title: 'Samsung Galaxy S4',
            type: 'mobile',
            platform: 'Android',
            platformVersion: '4.4.2 KitKat',
            width: 1080,
            height: 1920,
            canRotate: true,
            orientation: 'Portrait',
            'device-pixel-ratio': 3
        }
    ];

    /* default config */
    var defaultConfig = {
        /* user should override this to provide a different list of emulators */
        defaultEmulators: emulators
    };

    /**
     * Device emulators constructor.
     *
     * @extends ContextHub.Store.PersistedStore
     * @constructor
     * @param name
     * @param config
     */
    var DeviceEmulators = function(name, config) {
        this.config = $.extend(true, {}, defaultConfig, config);

        /* set initial values */
        var devices = this.getSupportedEmulators();

        $.extend(true, this.config, {
            initialValues: {
                devices: devices,
                currentDeviceId: devices[0].id,
                orientations: [
                    {
                        id: 'landscape',
                        title: 'Landscape'
                    },
                    {
                        id: 'portrait',
                        title: 'Portrait'
                    }
                ]
            }
        });

        /* initialize */
        this.init(name, this.config);

        /* create instance of media emulator */
        this.mediaEmulator = null;

        if (window.Granite && Granite.author && Granite.author.MediaEmulator) {
            this.mediaEmulator = new Granite.author.MediaEmulator(window.document);
        }

        /* emulate currently selected device */
        this.emulateDevice(this.getItem('currentDeviceId') || 'native');
    };

    /* inherit from ContextHub.Store.PersistedStore */
    ContextHub.Utils.inheritance.inherit(DeviceEmulators, ContextHub.Store.PersistedStore);

    /**
     * Detects current device specification.
     *
     * @return {Object} - specification
     */
    DeviceEmulators.prototype.detectNativeDevice = function() {
        var screenWidth = window.innerWidth || document.documentElement.clientWidth;
        var screenHeight = window.innerHeight || document.documentElement.clientHeight;
        var orientation = (screenWidth > screenHeight) ? 'Landscape' : 'Portrait';
        var platform = ContextHub.get('surferinfo/os/name') || '';
        var platformVersion = ContextHub.get('surferinfo/os/version') || '';

        return {
            id: 'native',
            title: 'Native',
            type: 'screen',
            width: screenWidth,
            height: screenHeight,
            orientation: orientation,
            platform: platform,
            platformVersion: platformVersion,
            canRotate: !(/mac os x|windows/i).test(platform)
        };
    };

    /**
     * Returns list of supported emulators.
     *
     * @returns {Object}
     */
    DeviceEmulators.prototype.getSupportedEmulators = function() {
        return $.merge([ this.detectNativeDevice() ], this.config.defaultEmulators);
    };

    /**
     * Emulates device basing on provided device details. If deviceId is not provided, current settings will be reapplied.
     *
     * @param {String} [deviceId] - device id
     * @returns {Object|null} - device details
     */
    DeviceEmulators.prototype.emulateDevice = function(deviceId) {
        var details = deviceId ? this.getDeviceById(deviceId) : ContextHub.get('emulators/currentDevice');

        if (details && this.mediaEmulator) {
            /* store information in the storage */
            this.setItem('currentDeviceId', details.id);
            this.setItem('currentDevice', details);

            if (deviceId === 'native') {
                /* restore original styles */
                this.mediaEmulator.restore();
            } else {
                /* emulate device */
                this.mediaEmulator.applyDevice(details);
            }

            this.eventing.trigger('emulating-device:' + details.id, { device: details });
        }

        return details;
    };

    /**
     * Returns details of a device with specific id.
     *
     * @param {String} deviceId - device id
     * @returns {Object|null} - device details
     */
    DeviceEmulators.prototype.getDeviceById = function(deviceId) {
        var result = null;
        var devices = this.getItem('devices') || [];

        $.each(devices, function(idx, details) {
            if (details.id === deviceId) {
                result = details;
            }

            return result === null;
        });

        return result;
    };

    DeviceEmulators.prototype.reset = function() {
        this.uber('reset');

        /* load default emulator */
        var deviceId = this.getItem('currentDeviceId');
        this.emulateDevice(deviceId);
    };

    /* register store candidate */
    ContextHub.Utils.storeCandidates.registerStoreCandidate(DeviceEmulators, 'granite.emulators', 0);

}(ContextHubJQ));
