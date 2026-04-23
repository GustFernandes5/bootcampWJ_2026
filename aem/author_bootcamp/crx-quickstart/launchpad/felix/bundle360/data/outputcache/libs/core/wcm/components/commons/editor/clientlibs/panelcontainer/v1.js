/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
(function() {
    "use strict";

    window.CQ = window.CQ || {};
    window.CQ.CoreComponents = window.CQ.CoreComponents || {};
    window.CQ.CoreComponents.panelcontainer = window.CQ.CoreComponents.panelcontainer || {};
    window.CQ.CoreComponents.panelcontainer.v1 = {};

})();

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global CQ */
(function($, ns, channel) {
    "use strict";

    var GET_DATA_SUFFIX = ".model.json";
    var DATA_ITEMS_KEY = ":items";
    var POST_SUFFIX = ".container.html";
    var MESSAGE_ID = "cmp.panelcontainer";
    var NAVIGATE_DELAY = 200;

    /**
     * @typedef {Object} PanelContainerConfig Represents a Panel Container configuration object
     * @property {String} path The path to the Panel Container component represented
     * @property {PanelContainerType} [panelContainerType] The Panel Container Type definition
     * @property {HTMLElement} [el] The HTMLElement in the Granite.author.ContentFrame related to this panel container
     */

    /**
     * @class CQ.CoreComponents.panelcontainer.v1.PanelContainer
     * @classdesc A Panel Container relates to a component concept whereby child items (panels) are hidden/shown. This Class provides
     * operations that allow editing functionality, including the ability to navigate to panels for editing,
     * fetching panel items, determining the active panel and persisting updates (deletion and reordering) to the server.
     * @param {PanelContainerConfig} config The Panel Container configuration object
     */
    CQ.CoreComponents.panelcontainer.v1.PanelContainer = ns.util.createClass({

        /**
         * The Panel Container Configuration Object
         *
         * @member {PanelContainerConfig} CQ.CoreComponents.panelcontainer.v1.PanelContainer#_config
         */
        _config: {},

        /**
         * The data Object retrieved from an endpoint for this Panel Container that represents its properties
         * and child items
         *
         * @member {Object} CQ.CoreComponents.panelcontainer.v1.PanelContainer#_data
         */
        _data: {},

        constructor: function PanelContainer(config) {
            this._config = config;
            this.getItems();
        },

        /**
         * Navigates to the panel at the provided index. Posts a message to the
         * [Content Frame]{@link Granite.author.ContentFrame} and lets the related UI widget handle the operation.
         *
         * @param {Number} index Index of the panel to navigate to
         * @fires CQ.CoreComponents.panelcontainer.v1.PanelContainer#cmp-panelcontainer-navigated
         */
        navigate: function(index) {
            if (this._config.panelContainerType) {
                // assign a path-based ID data attribute to the panel container HTMLElement
                // for correct forwarding of operations in the content frame message subscription.
                this._config.el.dataset["cmpPanelcontainerId"] = this._config.path;

                var data = {
                    id: this._config.path,
                    type: this._config.panelContainerType.name,
                    operation: "navigate",
                    index: index
                };

                CQ.CoreComponents.MESSAGE_CHANNEL = CQ.CoreComponents.MESSAGE_CHANNEL || new ns.MessageChannel("cqauthor", ns.ContentFrame.contentWindow);
                // timeout of -1 as we do not expect a response
                CQ.CoreComponents.MESSAGE_CHANNEL.postMessage(MESSAGE_ID, data, -1);

                setTimeout(function() {
                    channel.trigger({
                        type: "cmp-panelcontainer-navigated",
                        id: data.id,
                        index: data.index
                    });
                }, NAVIGATE_DELAY);
            }
        },

        /**
         * Gets the index of the currently active panel
         *
         * @returns {Number} The index of the active panel item
         */
        getActiveIndex: function() {
            var that = this;
            var activeIndex = 0;
            if (that._config.el && that._config.panelContainerType) {
                var itemsSelectorWrapper = that._config.panelContainerType.itemSelectorWrapper ? that._config.panelContainerType.itemSelectorWrapper + " > " : "";
                var items = $(this._config.el).find("> " + itemsSelectorWrapper + that._config.panelContainerType.itemSelector);
                items.each(function(index) {
                    var activeItemSelector = that._config.panelContainerType.itemActiveSelector;
                    if (that._config.el.id) {
                        activeItemSelector = "#" + that._config.el.id + " " + activeItemSelector;
                    }
                    if ($(this).is(activeItemSelector)) {
                        activeIndex = index;
                        return false;
                    }
                });
            }
            return activeIndex;
        },

        /**
         * Gets the items data for this panel container
         *
         * @returns {Promise.<Array.<*>>} A promise for handling completion, with items as resolved values
         */
        getItems: function() {
            var that = this;
            var deferred = $.Deferred();

            if (that._data[DATA_ITEMS_KEY]) {
                // data is already cached, don't re-fetch
                deferred.resolve(that._data[DATA_ITEMS_KEY]);
            }

            $.ajax({
                url: that._config.path + GET_DATA_SUFFIX
            }).done(function(data) {
                if (data) {
                    that._data = data;
                }
                var items = (that._data[DATA_ITEMS_KEY]) ? that._data[DATA_ITEMS_KEY] : {};
                deferred.resolve(items);
            }).fail(function() {
                deferred.resolve([]);
            });

            return deferred.promise();
        },

        /**
         * Returns the path to the component represented by this panel container
         *
         * @returns {String} The path of this panel container
         */
        getPath: function() {
            return this._config.path;
        },

        /**
         * Sets the HTMLElement for this Panel Container, useful for updating a Panel Container
         * following a component refresh
         *
         * @param {HTMLElement} element The updated HTMLElement for this panel container
         */
        setElement: function(element) {
            this._config.el = element;
        },

        /**
         * Persists item updates to an endpoint, returns a Promise for handling
         *
         * @param {Array} [ordered] IDs of the items in order
         * @param {Array} [deleted] IDs of the deleted items
         * @returns {Promise} The promise for completion handling
         */
        update: function(ordered, deleted) {
            var url = this._config.path + POST_SUFFIX;

            return $.ajax({
                type: "POST",
                url: url,
                data: {
                    "itemOrder": ordered.join()
                }
            });
        }

        /**
         * Triggered when the Panel Container has navigated.
         *
         * @event CQ.CoreComponents.panelcontainer.v1.PanelContainer#cmp-panelcontainer-navigated
         * @param {Object} event Event object.
         * @param {String} event.id The Panel Container ID (path)
         * @param {Number} event.index Index of the Panel Container item that is navigated to
         */
    });

}(jQuery, Granite.author, jQuery(document)));

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global Map, CQ */
(function() {
    "use strict";

    var registry = new Map();

    /**
     * @typedef {Object} PanelContainerTypeConfig Represents a Panel Container Type configuration object
     * @property {String} name Name of the Panel Container Type
     * @property {String} selector Selector for identifying components representing this type. Lookup is made against the wrapper element or its children.
     * @property {String} itemSelector Selector for child items of components representing this type
     * @property {String} itemActiveSelector Selector for the active child item of components representing this type
     */

    /**
     * Panel Container Registry
     *
     * @namespace
     * @alias CQ.CoreComponents.panelcontainer.v1.registry
     * @type {{}}
     */
    CQ.CoreComponents.panelcontainer.v1.registry = {

        /**
         * Registers a Panel Container Type definition by name to the registry
         *
         * @param {PanelContainerTypeConfig} panelContainerType The panel container type definition
         */
        register: function(panelContainerType) {
            if (panelContainerType !== null && typeof panelContainerType === "object" && panelContainerType.name) {
                registry.set(panelContainerType.name, panelContainerType);
            }
        },

        /**
         * Returns a panel container definition by name from the registry
         *
         * @param {String} name The panel container name
         * @returns {Object} The found panel container definition, undefined otherwise
         */
        get: function(name) {
            return registry.get(name);
        },

        /**
         * Returns all registered panel container definitions
         *
         * @returns {Array} An Array of registered panel container definitions
         */
        getAll: function() {
            var values = [];
            registry.forEach(function(value, key, map) {
                values.push(value);
            });
            return values;
        }
    };

})();

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global CQ */
(function(ns) {
    "use strict";

    /**
     * Panel Container Utilities
     *
     * @namespace
     * @alias CQ.CoreComponents.panelcontainer.v1.utils
     * @type {{}}
     */
    CQ.CoreComponents.panelcontainer.v1.utils = {

        /**
         * Checks whether an [Editable]{@link Granite.author.Editable} is a Panel Container
         *
         * @param {Granite.author.Editable} editable The [Editable]{@link Granite.author.Editable} to check
         * @returns {Boolean} True if the Editable is a Panel Container, false otherwise
         */
        isPanelContainer: function(editable) {
            var panelContainerType = getPanelContainerType(editable);
            return (panelContainerType !== undefined);
        },

        /**
         * Returns the Panel Container definition associated with an [Editable]{@link Granite.author.Editable}
         *
         * @param {Granite.author.Editable} editable The Panel Container [Editable]{@link Granite.author.Editable}
         * @returns {Object} The Panel Container Type definition, undefined if none is associated
         */
        getPanelContainerType: function(editable) {
            return getPanelContainerType(editable);
        },

        /**
         * Returns the Panel Container HTML element associated with an [Editable]{@link Granite.author.Editable}
         *
         * @param {Granite.author.Editable} editable The Panel Container [Editable]{@link Granite.author.Editable}
         * @returns {HTMLElement} The HTML Element match for the Panel Container, undefined if none is associated
         */
        getPanelContainerHTMLElement: function(editable) {
            var container = getPanelContainerType(editable);
            var element;

            if (container) {
                element = editable.dom.filter(container.selector)[0] || editable.dom.find(container.selector)[0];
            }

            return element;
        },

        /**
         * Returns Panel Container [Editable]{@link Granite.author.Editable}'s child items
         *
         * @param {Granite.author.Editable} editable The Panel Container {@link Granite.author.Editable}
         * @returns {Array<Granite.author.editable>} The Panel Container child editables
         */
        getPanelContainerItems: function(editable) {
            var children = [];
            var container = getPanelContainerType(editable);
            if (container) {
                if (editable.isContainer()) {
                    children = editable.getChildren().filter(isDisplayable);
                }
            }
            return children;
        }
    };

    /**
     * Returns the Panel Container definition associated with an [Editable]{@link Granite.author.Editable}
     *
     * @param {Granite.author.Editable} editable The Panel Container [Editable]{@link Granite.author.Editable}
     * @returns {Object} The Panel Container Type definition, undefined if none is associated
     */
    function getPanelContainerType(editable) {
        var panelContainerType;
        var panelContainerTypes = CQ.CoreComponents.panelcontainer.v1.registry.getAll();

        if (editable && editable.dom) {
            for (var i = 0; i < panelContainerTypes.length; i++) {
                var container = panelContainerTypes[i];
                var selector = container.wrapperSelector || container.selector;

                var match = $(editable.dom[0]).is(selector);

                // look for a match at the editable DOM wrapper, if none is found, try its children.
                if (!match) {
                    var children = editable.dom[0].children;
                    for (var j = 0; j < children.length; j++) {
                        var child = children[j];
                        match = $(child).is(selector);
                        if (match) {
                            break;
                        }
                    }
                }
                if (match) {
                    panelContainerType = container;
                    break;
                }
            }
        }

        return panelContainerType;
    }

    /**
     * Test whether an [Editable]{@link Granite.author.Editable} is displayable in the panel popover.
     * Ignore [Inspectables]{@link Granite.author.Inspectable} and Placeholders.
     *
     * @param {Granite.author.Editable} editable The [Editable]{@link Granite.author.Editable} to test
     * @returns {Boolean} Whether the [Editable]{@link Granite.author.Editable} is displayed in the panel popover, or not
     */
    function isDisplayable(editable) {
        return (editable instanceof ns.Editable &&
        (editable.isContainer() || (editable.hasActionsAvailable() && !editable.isNewSection())));
    }

})(Granite.author);

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global CQ */
(function($, ns) {
    "use strict";

    /**
     * Handles an afterChildInsert listener for a Panel Container component.
     * Refreshes the component and navigates to the correct active item.
     *
     * @param {Granite.author.Editable} childEditable The inserted child [Editable]{@link Granite.author.Editable}
     */
    CQ.CoreComponents.panelcontainer.v1.AFTER_CHILD_INSERT = function(childEditable) {
        var editable = ns.editables.getParent(childEditable);
        var path = childEditable.path;
        var panelContainer;
        var isSelected = editable.overlay.isSelected();

        var panelContainerType = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerType(editable);
        if (panelContainerType) {
            panelContainer = new CQ.CoreComponents.panelcontainer.v1.PanelContainer({
                path: editable.path,
                panelContainerType: panelContainerType,
                el: CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable)
            });
        }

        ns.edit.EditableActions.REFRESH.execute(editable).done(function() {
            var index = 0;

            if (isSelected) {
                editable.overlay.setSelected(true);
            }

            var children = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerItems(editable);

            for (var i = 0; i < children.length; i++) {
                if (children[i].path === path) {
                    index = i;
                    break;
                }
            }

            // update the Panel Container element following refresh
            var element = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable);
            panelContainer.setElement(element);

            panelContainer.navigate(index);
        });
    };

    /**
     * Handles an afterChildDelete listener for a Panel Container component.
     * Refreshes the component and navigates to the correct active item.
     *
     * @param {Granite.author.Editable} childEditable The deleted child [Editable]{@link Granite.author.Editable}
     */
    CQ.CoreComponents.panelcontainer.v1.AFTER_CHILD_DELETE = function(childEditable) {
        var editable = ns.editables.getParent(childEditable);
        var panelContainer;

        var panelContainerType = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerType(editable);
        if (panelContainerType) {
            panelContainer = new CQ.CoreComponents.panelcontainer.v1.PanelContainer({
                path: editable.path,
                panelContainerType: panelContainerType,
                el: CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable)
            });
        }

        var index = panelContainer.getActiveIndex() - 1;

        ns.edit.EditableActions.REFRESH.execute(editable).done(function() {
            if (!(index < 0)) {
                // update the Panel Container element following refresh
                var element = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable);
                panelContainer.setElement(element);

                panelContainer.navigate(index);
            }
        });
    };

    /**
     * Handles an afterChildMove listener for a Panel Container component.
     * Refreshes the component and navigates to the correct active item.
     */
    CQ.CoreComponents.panelcontainer.v1.AFTER_CHILD_MOVE = function() {
        var editable = this;
        var panelContainer;

        var panelContainerType = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerType(editable);
        if (panelContainerType) {
            panelContainer = new CQ.CoreComponents.panelcontainer.v1.PanelContainer({
                path: editable.path,
                panelContainerType: panelContainerType,
                el: CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable)
            });
        }

        var index = panelContainer.getActiveIndex() - 1;

        ns.edit.EditableActions.REFRESH.execute(editable).done(function() {
            if (!(index < 0)) {
                // update the Panel Container element following refresh
                var element = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable);
                panelContainer.setElement(element);

                panelContainer.navigate(index);
            }
        });
    };

}(jQuery, Granite.author));

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2018 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global CQ */
(function($, ns, channel) {
    "use strict";

    var selectors = {
        contentTree: ".editor-ContentTree coral-tree"
    };

    /**
     * Handling to ensure the {@link Granite.author.ui.ContentTree} selection logic functions
     * with Panel Containers.
     */

    /**
     * Disable/enable {@link Granite.author.ui.Overlay}s for Panel Container items on navigate.
     * The overlays of the non-active Panel Container items are disabled.
     * Necessary for preventing the default Content Tree selection logic from triggering a click on
     * overlays that aren't visible in the Content Frame.
     *
     * @param {jQuery.Event} event The panel navigation event Object
     */
    channel.on("cmp-panelcontainer-navigated", function(event) {
        var editables = ns.editables.find(event.id);
        if (editables.length) {
            updatePanelContainerOverlayState(editables[0]);
        }
    });

    /**
     * Ensure Panel Container child Editable overlay disabled states are updated
     * when the Editor is loaded.
     *
     * @param {jQuery.Event} event The editor loaded event Object
     */
    channel.on("cq-editor-loaded", function(event) {
        var editables = ns.editables;

        for (var i = 0; i < editables.length; i++) {
            var editable = editables[i];

            if (CQ.CoreComponents.panelcontainer.v1.utils.isPanelContainer(editable)) {
                updatePanelContainerOverlayState(editable);
            }
        }
    });

    /**
     * Bind content tree change events to replace the default selection logic of the
     * {@link Granite.author.ui.ContentTree} for Panel Container items.
     *
     * @param {jQuery.Event} event The sidepanel tab switched event Object
     */
    channel.on("cq-sidepanel-tab-switched", function(event) {
        Coral.commons.nextFrame(function() {
            var $contentTree = $(selectors.contentTree);

            if ($contentTree.length) {
                var contentTree = $contentTree[0];

                contentTree.off("coral-tree:change.panelcontainer").on("coral-tree:change.panelcontainer", function() {
                    var selectedItem = contentTree.selectedItem;

                    if (selectedItem) {
                        var editable = ns.editables.find(selectedItem.value)[0];
                        var editableParent = editable.getParent();
                        var panelContainer;
                        var panelContainerType = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerType(editableParent);
                        if (panelContainerType) {
                            panelContainer = new CQ.CoreComponents.panelcontainer.v1.PanelContainer({
                                path: editableParent.path,
                                panelContainerType: panelContainerType,
                                el: CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editableParent)
                            });

                            var index = Array.prototype.indexOf.call(selectedItem.parentElement.children, selectedItem);

                            channel.one("cmp-panelcontainer-navigated", function() {
                                editable.overlay.dom.focus();
                                ns.selection.deselectAll();
                                ns.selection.deactivateCurrent();
                                ns.selection.select(editable);
                                ns.selection.activate(editable);

                                var active = ns.selection.getCurrentActive();

                                // If an editable has received the focus
                                if (active) {
                                    channel.trigger($.Event("cq-interaction-focus", {
                                        editable: active
                                    }));
                                }
                            });

                            panelContainer.navigate(index);
                        }
                    }
                });
            }
        });
    });

    /**
     * Toggles Panel Container items' overlay disabled state based on the current active index
     *
     * @param {Granite.author.Editable} editable The Panel Container {@link Granite.author.Editable}
     */
    function updatePanelContainerOverlayState(editable) {
        var panelContainerType = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerType(editable);
        var panelContainer;

        if (panelContainerType) {
            panelContainer = new CQ.CoreComponents.panelcontainer.v1.PanelContainer({
                path: editable.path,
                panelContainerType: panelContainerType,
                el: CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerHTMLElement(editable)
            });
        }

        var activeIndex = panelContainer.getActiveIndex();
        var items = CQ.CoreComponents.panelcontainer.v1.utils.getPanelContainerItems(editable);

        for (var i = 0; i < items.length; i++) {
            if (items[i].overlay) {
                items[i].overlay.setDisabled((activeIndex !== i));
            }
        }
    }

}(jQuery, Granite.author, jQuery(document)));

