/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

ContextHub.console.log(ContextHub.Shared.timestamp(), '[loading] contexthub.store.contexthub.surferinfo - store.surferinfo.js');

(function($, window) {
    'use strict';

    var data;

    var addAttribute = function(key, value) {
        var result = {};
        result[key] = value;
        data = $.extend(true, data, result);

        return result;
    };

    var getPixelsPerInch = function() {
        var oneInch = $('<div>').css({
            width: '1in',
            visibility: 'hidden',
            position: 'absolute',
            top: 0,
            left: 0
        });

        oneInch.appendTo($('body'));
        var ppi = oneInch.innerWidth();
        oneInch.detach();

        return ppi;
    };

    var getOrientation = function(win) {
        var mode;
        var direction;
        var angle = win.orientation;

        if (typeof angle === 'undefined') {
            mode = (win.screen.width > win.screen.height) ? 'landscape' : 'portrait';
            direction = 'normal';
        } else {
            if (angle === -90 || angle === 90) {
                mode = 'landscape';
                direction = (angle === 90) ? 'left' : 'right';
            } else {
                mode = 'portrait';
                direction = (angle === 0) ? 'normal' : 'upside-down';
            }
        }

        return { mode: mode, direction: direction };
    };

    var getBrowserInfo = function() {
        var result;
        var browsersOrder = ['Opera', 'Chromium', 'Chrome', 'Safari', 'Edge', 'Trident', 'MSIE', 'Firefox', 'AppleWebKit'];
        var userAgent = window.navigator.userAgent;
        var match = userAgent.match(new RegExp('( |^)(' + browsersOrder.join('|') + ')(\/| )[0-9\.]*', 'ig'));

        if (match) {
            match = $.map(match, function(item) {
                item = $.trim(item).split(/[\/ ]/);

                return {
                    version: item.pop(),
                    family: item.pop()
                };
            });

            match = match.sort(function(a, b) {
                if (a.family === b.family) {
                    return (a.version < b.version) ? -1 : 1;
                }

                return ($.inArray(a.family, browsersOrder) < $.inArray(b.family, browsersOrder)) ? -1 : 1;
            });

            result = match.shift();

            if (result.family === 'Trident') {
                result.family = 'MSIE';
                result.version = {
                    '7.0': '11',
                    '6.0': '10',
                    '5.0': '9',
                    '4.0': '8'
                }[result.version];
            }
        } else {
            result = {
                version: 'Unresolved',
                family: 'Unresolved'
            };
        }

        return $.extend(result, { userAgent: userAgent });
    };

    // eslint-disable-next-line complexity
    var getDeviceInfo = function() {
        var type = null;
        var version;
        var model;
        var userAgent = window.navigator.userAgent;

        /* category */
        var mobile = userAgent.match(/mobile|touch/i);
        var tablet = userAgent.match(/tablet/i);

        /* device */
        var iphone = userAgent.match(/iphone/i);
        var ipod = userAgent.match(/ipod/i);
        var ipad = userAgent.match(/ipad/i);
        var htc = userAgent.match(/htc/i);
        var blackberry = userAgent.match(new RegExp('(BlackBerry)([^/]*)/([0-9\.]*)', 'i'));
        var gt = userAgent.match(/GT-([^ ]*)/);

        /* type */
        var ios = userAgent.match(/ipad|ipod|iphone/i);
        var android = userAgent.match(/android/i);
        var windows = userAgent.match(/windows/i);
        var firefoxos = userAgent.match(/(mobile|tablet);/i) && userAgent.match(/; rv:/i);

        var androidPhone = android && mobile;
        var androidTablet = android && tablet;
        var windowsPhone = windows && mobile;
        var windowsTablet = windows && tablet;
        var blackberryPhone = blackberry && mobile;
        var blackberryTablet = blackberry && tablet;
        var firefoxPhone = firefoxos && mobile;
        var firefoxTablet = firefoxos && tablet;

        var isMobile = iphone || ipod || androidPhone || windowsPhone || blackberryPhone || firefoxPhone;
        var isTablet = ipad || androidTablet || windowsTablet || blackberryTablet || firefoxTablet;

        var category = 'Desktop';

        if (isMobile) {
            category = 'Mobile';
        } else if (isTablet) {
            category = 'Tablet';
        }

        if (ios) {
            type = 'iOS';
            model = ios.shift();
            version = (userAgent.match('OS ([0-9_]*)') || ['']).pop().replace(/_/g, '.');
        }

        if (!type && windows) {
            type = 'windows';
        }

        if (!type && htc) {
            type = 'Android';
            model = htc.shift();
            version = (userAgent.match('HTC[_ \/]([^ _;\-]*)') || ['']).pop();
        }

        if (!type && blackberry && blackberry.length === 4) {
            type = 'Blackberry';
            model = blackberry.slice(1, 3).join(' ');
            version = blackberry.pop();
        }

        if (!type && gt) {
            var models = {
                'I90': 'Galaxy S',
                'I91': 'Galaxy S II',
                'I93': 'Galaxy S III',
                'I95': 'Galaxy S IV',
                'N70': 'Note',
                'N71': 'Note II',
                'P31': 'Tab',
                'P51': 'Tab II'
            };

            var id = gt.pop();
            type = 'Android';
            model = 'Samsung ' + (models[id.slice(0, 3)] || 'GT-' + id);
            version = (userAgent.match('Android ([0-9\.]*)') || [id]).pop();
        }

        /* general android devices */
        if (!type && android) {
            type = 'Android';
            model = 'Unresolved';
            version = (userAgent.match('Android ([0-9\.]*)') || ['']).pop();
        }

        /* default */
        if (!type) {
            type = 'Desktop';
            model = 'PC';
            version = '';
        }

        return { category: category, type: type, model: model, version: version };
    };

    // eslint-disable-next-line complexity
    var getOsInfo = function() {
        var os = null;
        var version;
        var userAgent = window.navigator.userAgent;

        /* mac */
        var mac = userAgent.match(/Mac OS X|Macintosh/);

        if (mac) {
            os = 'Mac OS X';
            version = (userAgent.match(/(Mac OS X|CPU OS) ([0-9_]*)/) || ['']).pop().replace(/_/g, '.');
            version = (userAgent.match(/iPod|iPad|iPhone/) ? 'iOS ' : '') + version;
        }

        /* windows */
        if (!os && userAgent.indexOf('Windows') !== -1) {
            os = 'Windows';
            version = null;

            var agentVersion = userAgent.match(/Windows (.+?);/).pop();
            // see http://msdn.microsoft.com/library/ms537503.aspx#PltToken
            var versionMap = {
                'NT 10.0': '10',
                'NT 6.3': '8.1',
                'NT 6.2': '8',
                'NT 6.1': '7',
                'NT 6.0': 'Vista',
                'NT 5.2': 'XP x64', // x64 edition, also server 2003, but we don't support that
                'NT 5.1': 'XP',
                'NT 5.01': '2000 SP1',
                'NT 5.0': '2000',
                'NT 4.0': 'NT 4.0',
                '98': '98',
                'NT 95': '95',
                'NT CE': 'CE'
            };
            version = versionMap[agentVersion];
            if (version === '98' && userAgent.indexOf('Win 9x 4.90') !== -1) {
                version = 'ME';
            }
        }

        /* linux */
        if (!os && userAgent.match(/Linux/)) {
            os = 'Linux';
            version = null;
        }

        /* general android system */
        if (!os && userAgent.match(/Android/)) {
            os = 'Android';
            version = (userAgent.match('Android ([0-9\.]*)') || ['']).pop();
        }

        return { name: (os || 'Unresolved'), version: (version || 'Unresolved') };
    };

    function SurferInfoStore(name, config) {
        this.init(name, config);
        this.config = $.extend({}, this.config, config);

        this.readData();
    }

    ContextHub.Utils.inheritance.inherit(SurferInfoStore, ContextHub.Store.PersistedStore);

    SurferInfoStore.prototype.readData = function() {
        data = {};
        /* screen / window information */
        var display = this.getItem('display');
        var devicePixelRatio = window.devicePixelRatio || 1;

        if (!display) {
            var colorDepth = window.screen.colorDepth;

            display = addAttribute('display', {
                resolution: {
                    width: window.screen.width * devicePixelRatio,
                    height: window.screen.height * devicePixelRatio
                },

                devicePixelRatio: devicePixelRatio,
                colorDepth: colorDepth,
                nrOfColors: Math.pow(2, colorDepth),
                pixelsPerInch: getPixelsPerInch(),
                orientation: getOrientation(window)
            }).display.resolution;
        }

        /* browser window information */
        if (!this.getItem('window')) {
            var browserWindow = addAttribute('window', {
                dimension: {
                    width: $(window).innerWidth() * devicePixelRatio,
                    height: $(window).innerHeight() * devicePixelRatio
                }
            }).window.dimension;
            addAttribute('window', {
                percentageUsage: Math.floor(((browserWindow.width * browserWindow.height) / (display.width * display.height)) * 100) / 100
            });
        }

        /* browser name, version, user agent */
        if (!this.getItem('browser')) {
            addAttribute('browser', getBrowserInfo());
        }

        /* device type: desktop, ipod, ipad, iphone, smart phone, tablet */
        var device = getDeviceInfo();
        if (!this.getItem('device')) {
            addAttribute('device', device);
        }

        /* is mobile (not 'desktop') */
        if (!this.getItem('isMobile')) {
            addAttribute('isMobile', device.type !== 'desktop');
        }

        /* operating system */
        if (!this.getItem('os')) {
            addAttribute('os', getOsInfo());
        }

        /* date and time */
        var today = new Date();
        data.year = today.getFullYear();
        data.month = today.getMonth() + 1;
        data.day = today.getDate();
        data.hour = today.getHours();
        data.minutes = today.getMinutes();

        this.addAllItems(data, { defer: 0 });
    };

    SurferInfoStore.prototype.reset = function(keepRemainingData) {
        this.uber('reset', keepRemainingData);
        this.readData();
    };

    ContextHub.Utils.storeCandidates.registerStoreCandidate(SurferInfoStore, 'contexthub.surferinfo', 0);

}(ContextHubJQ, this));
