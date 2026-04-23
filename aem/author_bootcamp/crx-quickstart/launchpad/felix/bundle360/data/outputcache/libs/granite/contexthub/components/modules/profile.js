/*
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by all applicable intellectual property
 * laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 */

(function($) {
    'use strict';

    var LAZY_LOADING_LIMIT = 40;
    var LAZY_LOADING_TRIGGER_PX = 30;
    var authorizables = [];
    var isLoading = false;
    var allUsersLoaded = false;

    var GraniteHelpers = $.extend(true, {
        HTTP: {
            externalize: function(url) { return url; }
        }
    }, window.top.window.Granite);

    var useAnonymousAvatar = function() {
        var image = $(this);

        /* make sure that image which failed to load is in the list item - we don't want to replace other images */
        if (image.parent().hasClass('coral-SelectList-item')) {
            image.replaceWith('<i class="coral-SelectList-item-icon coral-Icon coral-Icon--user coral-Icon--sizeS"></i>');
        }
    };

    var buildQuery = function(max, offset) {
        var provider = '/libs/granite/security/search/authorizables.json';

        var query = {
            selector: 'user',
            condition: [
                [
                    { exists: 'profile/@email' },
                    { named: 'anonymous' }
                ]
            ],
            order: {
                property: 'profile/@givenName',
                direction: 'asc'
            }
        };

        var props = [
            'image',
            'jcr:primaryType'
        ];

        var parameters = {
            query: JSON.stringify(query),
            props: props.join(','),
            max: max || -1,
            offset: offset || 0
        };

        return provider + '?' + (new URLSearchParams(parameters).toString());
    };

    var lazyLoadUsers = function(module) {
        if (isLoading || allUsersLoaded) {
            return;
        }

        isLoading = true;
        var url = GraniteHelpers.HTTP.externalize(buildQuery(LAZY_LOADING_LIMIT, authorizables.length));

        $.getJSON(url, function(data) {
            var users = [];
            var anonymous = null;

            $.each(data.authorizables, function(i, user) {
                var principal = user.authorizableId_xss || '';
                var avatar = (user.picturePath) ? GraniteHelpers.HTTP.externalize(user.picturePath + '/primary/image') : null;
                var userName = (user.name_xss || '').split(/ /);

                if (userName.length <= 1) {
                    userName.push('')
                }

                var record = {
                    title: userName.join(' '),
                    image: avatar,
                    icon: 'coral-Icon--user',
                    data: {
                        id: user.id,
                        principal: principal,
                        path: user.home || ''
                    }
                };

                /* skip system users and: author, admin */
                var isUser = user['jcr:primaryType'] === 'rep:User';
                var isPrivateUser = (principal === 'author') || (principal === 'admin');

                if (!isUser || isPrivateUser) {
                    return true;
                }

                /* add anonymous user later to make sure it's on the top of the list */
                if (principal === 'anonymous') {
                    anonymous = record;
                } else {
                    users.push(record);
                }
            });

            users = $.makeArray($(users).sort(function(a, b) {
                return (a.title === b.title) ? 0 : ((a.title < b.title) ? -1 : 1);
            }));

            if (anonymous) {
                users.unshift(anonymous);
            }

            authorizables = [].concat.call(authorizables, users);

            if (authorizables.length >= data.total) {
                allUsersLoaded = true;
            }

            if (module) {
                this.uber('render', module);
            }

            isLoading = false;
        }.bind(this));
    };

    var ProfileRenderer = function() {
        lazyLoadUsers.call(this);
    };

    ContextHub.Utils.inheritance.inherit(ProfileRenderer, ContextHub.UI.BaseModuleRenderer);

    ProfileRenderer.prototype.defaultConfig = {
        icon: 'coral-Icon--user',
        title: 'Profile',
        clickable: true,
        editable: {
            key: '/profile',
            disabled: [
                '/profile/authorizableId'
            ],
            hidden: [
                '/profile/avatar',
                '/profile/path'
            ]
        },
        storeMapping: {
            p: 'profile'
        },
        template: '<p class="contexthub-module-line1">{{i18n "Persona"}}</p>' +
        '<p class="contexthub-module-line2">{{p.displayName}}</p>',
        listType: 'checkmark',
        imageErrorHandler: useAnonymousAvatar
    };

    ProfileRenderer.prototype.render = function(module) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);
        if (config.storeMapping && config.storeMapping.p) {
            var store = ContextHub.getStore(config.storeMapping.p);
            if (store) {
                config.image = GraniteHelpers.HTTP.externalize(store.getItem('avatar'));

                /* don't use default avatar for anonymous user */
                if ((config.image || '').indexOf('avatar.png') !== -1) {
                    delete config.image;
                }
            } else {
                delete config.image;
            }
        } else {
            delete config.image;
        }

        module.config = config;
        return this.uber('render', module);
    };

    ProfileRenderer.prototype.getPopoverContent = function(module, popoverVariant) {
        var config = $.extend(true, {}, this.defaultConfig, module.config);

        /* presentation mode */
        if (!popoverVariant || popoverVariant === 'default') {
            var list = authorizables;

            if (list && config.skipUsers) {
                list = $.grep(list, function(user, i) {
                    return config.skipUsers.indexOf(user.data.principal) === -1;
                });
            }

            if (list && config.storeMapping && config.storeMapping.p) {
                var store = ContextHub.getStore(config.storeMapping.p);

                if (store) {
                    var path = store.getItem('path');

                    if (path) {
                        $.each(list, function(i, user) {
                            user.selected = path.indexOf(user.data.path) === 0;
                        });
                    }
                }
            }

            config.listType = 'checkmark';
            config.list = list;
        }

        /* edition mode */
        if (popoverVariant === 'module-editing') {
            list = this.prepareGenericList(config.editable.key, config);

            config.listType = 'input';
            config.list = list;
        }

        module.config = config;

        /* load more users when scroll reaches bottom of the list */
        var contentContainer = this.uber('getPopoverContent', module);

        contentContainer[0].addEventListener('scroll', function(event) {
            var element = event.target;

            if ((element.scrollHeight - element.scrollTop - LAZY_LOADING_TRIGGER_PX) <= element.clientHeight) {
                lazyLoadUsers.call(this, module);
            }
        }.bind(this));

        return contentContainer;
    };

    ProfileRenderer.prototype.onListItemClicked = function(module, position, data, event) {
        if (data.path) {
            var config = $.extend(true, {}, this.defaultConfig, module);
            if (config.storeMapping && config.storeMapping.p) {
                var store = ContextHub.getStore(config.storeMapping.p);
                if (store) {
                    var isClientContextStore = typeof store.config.mappingConfig !== 'undefined';
                    var profile = isClientContextStore ? data.principal : data.path;

                    store.loadProfile(profile);
                }
            }
        }
    };

    ContextHub.UI.ModuleRenderer('granite.profile', new ProfileRenderer());

}(ContextHubJQ));
