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

/* data provider for: 'currently-selected-strategy' */

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.currently-selected-strategy';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine) {
            var form = $(Granite.author.DialogFrame.currentFloatingDialog);
            var contextHubTab = form.find('[data-showhidetargetvalue="cq_contexthub"]');
            var strategyChooser = contextHubTab.find('select[name="./strategyName"]');

            /* does the dialog contains strategy chooser for ContextHub's engine? */
            if (strategyChooser.length) {
                strategyChooser = strategyChooser.closest('.coral-Select');
                var select = strategyChooser.data('select');
                var previouslySelected = contextHubTab.find(rel);

                if (select) {
                    /* add registered strategies to the list */
                    $.each(ContextHub.SegmentEngine.PageInteraction.StrategyManager.getAllStrategies(), function(id, strategy) {
                        select.addOption({ value: id, display: strategy.displayName });
                    });

                    /* select option */
                    select.setValue(previouslySelected.val());

                    /* can be removed once GRANITE-9739 is resolved */
                    previouslySelected.remove();
                }
            }
        }
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.segment-reference-autocomplete';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (!(window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine)) {
            return;
        }

        /* update all elements using this rel */
        $(rel).each(function(idx, element) {
            /* get autocomplete api */
            var autocomplete = $(element).data('autocomplete');

            /* was api found? */
            if (autocomplete) {
                /* add all registered segments to the list */
                $.each(ContextHub.SegmentEngine.SegmentManager.getAllSegments(), function(segmentPath) {
                    autocomplete.addOption({ value: segmentPath, display: segmentPath });
                });
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.script-reference-autocomplete';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (!(window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine)) {
            return;
        }

        /* get list of registered scripts */
        var registeredScripts = ContextHub.SegmentEngine.ScriptManager.getAllScripts();

        /* update all elements using this rel */
        $(rel).each(function(idx, element) {
            var autocomplete = $(element).data('autocomplete');

            /* was api found? */
            if (autocomplete) {
                /* add all registered scripts to the list */
                $.each(registeredScripts, function(scriptName) {
                    autocomplete.addOption({ value: scriptName, display: scriptName });
                });
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.property-reference-autocomplete';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (!(window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine)) {
            return;
        }

        /* find all properties currently used by the stores (todo: CH-263) */
        var allProperties = [];

        $.each(ContextHub.getAllStores(), function(idx, store) {
            var storeKeys = store.getKeys();

            for (var x = 0; x < storeKeys.length; x++) {
                allProperties.push(store.name + storeKeys[x]);
            }
        });

        /* update all elements using this rel */
        $(rel).each(function(idx, element) {
            /* get autocomplete api */
            var autocomplete = $(element).data('autocomplete');

            /* was api found? */
            if (autocomplete) {
                for (var x = 0; x < allProperties.length; x++) {
                    var key = allProperties[x];

                    autocomplete.addOption({ value: key, display: key });
                }
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.comparison-data-type-autocomplete';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (!(window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine)) {
            return;
        }

        /* find all data types that are supported */
        var hash = {};

        $.each(ContextHub.SegmentEngine.OperatorManager.getAllOperators(), function(idx, operator) {
            var chunks = operator.operatorName.split(/\./);

            /* skip operator name */
            chunks.shift();

            /* get data type name */
            var dataType = chunks.shift();

            if (dataType) {
                hash[dataType] = true;
            }
        });

        /* create a list of data types and sort it */
        var allDataTypes = [];

        $.each(hash, function(dataType) {
            allDataTypes.push(dataType);
        });

        allDataTypes.sort();

        /* update all elements using this rel */
        $(rel).each(function(idx, element) {
            /* get autocomplete api */
            var autocomplete = $(element).data('autocomplete');

            /* was api found? */
            if (autocomplete) {
                /* add "auto detect" - default option */
                autocomplete.addOption({ value: '', display: '(auto detect)' });

                /* add all supported data types */
                for (var x = 0; x < allDataTypes.length; x++) {
                    var key = allDataTypes[x];

                    autocomplete.addOption({ value: key, display: key });
                }
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* data provider relation */
    var rel = '.comparison-operator-autocomplete';

    /* call our handler once a dialog gets opened */
    $(document).on('dialog-ready', function() {
        /* is authoring and ContextHub loaded? */
        if (!(window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine)) {
            return;
        }

        /* operators which we don't want to use for comparator */
        var skipOperators = {
            and: true,
            or: true
        };

        /* check if a white list was provided */
        var whitelist = null;
        var operatorFilter = $(rel).closest('form').find('#operator-filter').data('whitelist');

        if (operatorFilter) {
            whitelist = {};

            $.each(operatorFilter.split(/ /), function(idx, operatorName) {
                whitelist[operatorName] = true;
            });
        }

        /* get all comparison operators */
        var hash = {};

        $.each(ContextHub.SegmentEngine.OperatorManager.getAllOperators(), function(idx, operator) {
            var chunks = operator.operatorName.split(/\./);

            /* get operator name */
            var operatorName = chunks.shift();

            /* add operator (filter out unwanted operators if whitelist was provided) */
            if (operatorName && !skipOperators[operatorName] && (!whitelist || whitelist[operatorName])) {
                hash[operatorName] = true;
            }
        });

        /* create a list of operators and sort it */
        var allOperators = [];

        $.each(hash, function(dataType) {
            allOperators.push(dataType);
        });

        allOperators.sort();

        /* update all elements using this rel */
        $(rel).each(function(idx, element) {
            /* get autocomplete api */
            var autocomplete = $(element).data('autocomplete');

            /* was api found? */
            if (autocomplete) {
                /* add all supported operators */
                for (var x = 0; x < allOperators.length; x++) {
                    var name = allOperators[x];

                    autocomplete.addOption({ value: name, display: name });
                }
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* event names taken from /libs/cq/gui/components/authoring/clientlibs/editor/js/persistence/persistence.js */
    var updateEvents = [
        'cq-persistence-after-create',
        'cq-persistence-after-move',
        'cq-persistence-after-copy',
        'cq-persistence-after-update',
        'cq-persistence-after-delete',
        'dialog-success'
    ];
    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* element containing html representation of segment condition */
    var segmentSelector = '.segment-condition';

    /* fetch segment definition */
    var fetchSegmentDefinition = function(fetchAll) {
        /* is authoring and ContextHub loaded? */
        if (window.Granite && Granite.author && window.ContextHub && ContextHub.SegmentEngine) {
            /* get a segment definition element and segment path */
            var definition = $(segmentSelector, window.Granite.author.ContentFrame.getDocument());
            var segmentPath = definition.data('segment-path');
            /* get container path if we want to fetch definitions of all segments in given group */
            if (fetchAll === true) {
                var containerPath = segmentPath.split("/settings/wcm/segments")[0];
                segmentPath = containerPath + "/settings/wcm/segments";
            }

            if (typeof segmentPath !== 'undefined') {
                segmentPath += '.segment.js';

                /* download latest segment definition and register it */
                $.ajax({ url: _g.XSS.getXSSValue(segmentPath), dataType: 'script' });
            }
        }
    };

    /* wait for ContextHub and call callback */
    var waitForContextHub = function(callback) {
        if (typeof window.ContextHub !== 'undefined') {
            callback();
        } else {
            requestAnimationFrame(waitForContextHub.bind(null, callback));
        }
    };


    /* content modification watcher */
    var modificationWatcher = function() {
        /* fetch the segment definition every time the content is updated */
        $(document).on(updateEvents.join(' '), fetchSegmentDefinition);

        /* do the initial fetch (request definition of all segments in given container) */
        waitForContextHub(fetchSegmentDefinition.bind(null, true));
    };

    /* attach content modification watcher only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, modificationWatcher);

}(jQuery, window));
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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* element containing html representation of segment condition */
    var segmentSelector = '.segment-condition';

    /* segment path data attribute name */
    var segmentPathAttribute = 'segment-path';

    /* segment resolution attribute placeholder name */
    var segmentResolution = 'segment-resolution-status';

    /* css class indicating that trait is resolved */
    var traitResolvedClass = 'trait-resolved';

    /* css class indicating that segment is resolved */
    var segmentResolvedClass = 'segment-resolved';

    /* trait selector (skip containers and component placeholders) */
    var traitNode = '.section:not(.operator-and, .operator-or, .new) > .indent';

    /* highlights resolved traits of a condition */
    var highlightCondition = function() {
        /* get a segment definition element and segment path */
        var definition = $(segmentSelector, window.Granite.author.ContentFrame.getDocument());
        var segmentPath = definition.data(segmentPathAttribute);
        var traits = definition.find(traitNode);
        var segment = ContextHub.SegmentEngine.SegmentManager.getSegment(segmentPath);

        /* get a segment object */
        if (segment) {
            /* get condition nodes */
            var conditionNodes = segment.getCondition().traverse(null, function(node) {
                /* skip containers (and, or) */
                return !/^(and|or)$/.test((node || {}).operatorName);
            });

            /* traverse the condition */
            $.each(conditionNodes, function(idx, node) {
                var element = $(this.traits[idx]);
                var isNodeResolved = false;

                /* test only if node is an object (it can be 'false' if parent operator have no arguments) */
                if (node && (typeof node.isResolved === 'function')) {
                    isNodeResolved = node.isResolved();
                }

                /* add/remove css class depending if a given node is resolved */
                element.toggleClass(traitResolvedClass, isNodeResolved);
            }.bind({ traits: traits }));

            /* is segment resolved? */
            var isSegmentResolved = segment.isResolved();
            var status = isSegmentResolved
                ? Granite.I18n.get('Data loaded in the ContextHub resolve the current segment.')
                : Granite.I18n.get('Data loaded in the ContextHub do not resolve the current segment.');

            definition
                .toggleClass(segmentResolvedClass, isSegmentResolved)
                .attr(segmentResolution, status);
        } else {
            /* segment definition was not found, so de-highlight whole condition */
            traits.removeClass(traitResolvedClass);
        }
    };

    /* initializes segment's condition highlighter */
    var initializeHighlighter = function() {
        /* when segment condition should get highlighted */
        var segmentUpdateEvents = [
            ContextHub.Constants.EVENT_SEGMENT_REGISTERED,
            ContextHub.Constants.EVENT_SEGMENT_UPDATED
        ];

        /* authoring related events */
        var authoringUpdateEvents = [
            'cq-persistence-after-create',
            'cq-persistence-after-move',
            'cq-persistence-after-update',
            'cq-persistence-after-delete',
            'dialog-success'
        ];

        /* attach handler */
        ContextHub.eventing.on(segmentUpdateEvents, highlightCondition, 'segment-condition-highlighter', true);

        /* run highlighter also when authoring trigger its update events */
        $(window.document).on(authoringUpdateEvents.join(' '), function() {
            /* todo: temporarily highlight function have to be called with a delay due to CQ-72062 */
            window.setTimeout(highlightCondition, 100);
        });
    };

    /* checks if ContextHub is ready (we can't use events here as ContextHub is loaded in a different iframe) */
    var watcher = function() {
        var isReady = typeof window.ContextHub !== 'undefined';

        /* initialize highlighter or retry in 256 ms */
        if (isReady) {
            initializeHighlighter();
        } else {
            window.setTimeout(watcher, 256);
        }
    };

    /* attach segment condition highlighter only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, function() {
        if (window.Granite && Granite.author) {
            watcher();
        }
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* event announcing that a given authoring layer was activated */
    var layerActivated = 'cq-layer-activated';

    /* event announcing that side-panel was showed/hidden */
    var sidePanelResized = 'cq-sidepanel-resized';

    /* makes ContextHub's UI always visible */
    var displayContainer = function() {
        ContextHub.UI.Properties.set('HIDE_CONTAINER_DRAWER', true);
        ContextHub.UI.Properties.set('VISIBLE', true);
        ContextHub.UI.Container.toggle({ state: true });
    };

    var openSidepanel = function() {
        if(!Granite.author.SidePanel.isOpened()) {
            Granite.author.SidePanel.open();
        }
    };

    /* changes size of the container when side-panel gets showed/hidden */
    var containerResizeHandler = function() {
        ContextHub.UIFrame.css('left', Granite.author.SidePanel.getWidth() || 0);
    };

    /* checks if ContextHub is ready (we can't use events here as ContextHub is loaded in a different iframe) */
    var watcher = function() {
        var isReady = typeof window.ContextHub !== 'undefined';

        /* display container or retry in 256 ms */
        if (isReady) {
            displayContainer();

            /* attach side-panel resize handler */
            openSidepanel();
            $(window.document).on(sidePanelResized, containerResizeHandler);
            containerResizeHandler();
        } else {
            window.setTimeout(watcher, 256);
        }
    };

    /* call only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, function() {
        /* do not hide ContextHub's UI after switching authoring layers */
        $(window).off(layerActivated);

        /* wait for ContextHub's UI to load and make it visible in any authoring layer */
        watcher();
    });

}(jQuery, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2017 Adobe Systems Incorporated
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

(function($, window) {
    'use strict';
    /* event announcing change of authoring layer */
    var layerActivated = 'editor-frame-mode-changed';

    /* update teasers when authoring mode changes */
    $(window.document).on(layerActivated, function() {
        if (window.ContextHub && ContextHub.SegmentEngine) {
            ContextHub.SegmentEngine.PageInteraction.TeaserManager.refreshAllTeasers();
        }
    });

    $(window.document).on('targeting-layer-off', function() {
        if (window.ContextHub && ContextHub.SegmentEngine) {
            ContextHub.SegmentEngine.PageInteraction.Cache.clearAllItems();
        }
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* side-panel tabList selector */
    var tabListSelector = '#SidePanel coral-tablist';

    /* allowed tabs */
    var allowedTabs = [Granite.I18n.get('Components')];

    /* hide unwanted tabs from side-panel on segment editor pages */
    $(window.document).one(segmentEditorLoaded, function() {
        var tabList = $(tabListSelector)[0];

        Coral.commons.ready(tabList, function() {
            var items = tabList.items.getAll();

            for (var i = 0; i < items.length; i++) {
                var element = items[i];

                /* hide unnecessary tabs */
                if (allowedTabs.indexOf(element.getAttribute('title')) === -1) {
                    element.hidden = true;
                } else {
                    element.selected = true;
                }
            }
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* event announcing that a given authoring layer was activated */
    var layerActivated = 'cq-layer-activated';

    /* attach repositioning handler only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, function() {
        /* reposition overlays after switching to a different authoring layer */
        $(window.document).on(layerActivated, function() {
            /* it have to be called with a small delay */
            window.setTimeout(function() {
                Granite.author.overlayManager.reposition();
            }, 32);
        });
    });

}(jQuery, window));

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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* segment condition container selector */
    var segmentCondition = 'segment-condition';

    /* overlays conditions of authoring actions */
    var overlayEditActions = function() {
        var deleteAction = Granite.author.edit.Actions.DELETE;
        var originalDelete = deleteAction.condition;

        /* disable 'delete' action if editable is a root of the segment condition */
        deleteAction.condition = function(editable) {
            var isConditionRoot = $(editable.dom).parent().hasClass(segmentCondition);

            return isConditionRoot ? false : originalDelete.call(this, editable);
        };
    };

    /* overlay edit actions only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, function() {
        overlayEditActions();
    });

}(jQuery, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2016 Adobe Systems Incorporated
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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* menu options selector */
    var popoverId = '#pageinfo-popover';
    var menuOptions = popoverId + ' [is=coral-button]';
    var popoverData = popoverId + ' .editor-PageInfo';

    var segmentPropertiesURITemplate = '/mnt/overlay/cq/contexthub/components/edit-properties.html{+item}';

    /* white-listed options */
    var allowedOptions = [
        '.properties-activator',
        '.editor-shell-onboarding-trigger'
    ];

    /* overlays conditions of authoring actions */
    function overlayPageInfoMenu() {
        $(menuOptions).not(allowedOptions.join(', ')).hide();
        $(popoverData).removeAttr('id');
    }

    function setActionPath(selector, path) {
        var propertiesActivator = document.querySelector(selector);
        propertiesActivator.setAttribute('data-path', path);
    }

    function adjustPageInfoActions() {
        var path = Granite.URITemplate.expand(segmentPropertiesURITemplate, {
            item: Granite.author.pageInfo.status.path
        });

        setActionPath('.properties-activator', path);
    }

    /* overlay page information menu only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, function() {
        if (Granite.author && Granite.author.pageInfo) {
            overlayPageInfoMenu();
            adjustPageInfoActions();
        } else {
            $(document).one('cq-page-info-loaded', function() {
                overlayPageInfoMenu();
                adjustPageInfoActions();
            });
        }
    });

}(jQuery, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2016 Adobe Systems Incorporated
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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* editor panel selector */
    var headerSelector = '.editor-GlobalBar.editor-panel-header .header-main';

    /* annotation button selector */
    var annotationButton = '.js-editor-GlobalBar-badge';

    /* targeting mode selector */
    var targetingLayer = '#selectlayer-popover .js-editor-LayerSwitcherTrigger[data-layer="Targeting"]';

    /* design mode selector */
    var designLayer = '#selectlayer-popover .js-editor-LayerSwitcherTrigger[data-layer="Design"]';

    /* remove unwanted buttons from editor panel only on segment editor pages */
    $(window.document).one(segmentEditorLoaded, function() {
        var header = $(headerSelector);

        /* hide annotation button */
        header.find(annotationButton).hide();

        /* wait until content frame is loaded */
        $(window.document).on('click', '[href="#selectlayer-popover"]', function() {
            /* hide targeting layer */
            header.find(targetingLayer).hide();
            /* hide design layer */
            header.find(designLayer).hide();
        });
    });

}(jQuery, window));

/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2016 Adobe Systems Incorporated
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

(function($, window) {
    'use strict';

    /* event announcing that segment editor was loaded */
    var segmentEditorLoaded = 'contexthub-segment-editor-loaded';

    /* page properties tweak */
    var pagePropertiesTweak = function() {
        /* call our handler once a dialog gets opened */
        $(document).on('dialog-ready', function() {
            /* hide unwanted tabs */
            $('.cq-dialog a:contains("Cloud Services")').hide();
        });
    };

    /* tweak page properties dialog only on the segment editor page */
    $(window.document).one(segmentEditorLoaded, pagePropertiesTweak);

}(jQuery, window));

