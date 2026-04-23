/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 ******************************************************************************/

(function ($, ns, channel, window, undefined) {

    var self = {};

    var NAME = "Experience Fragments",
        SEARCH_ROOT = "/content/experience-fragments",
        ASSET_VIEW_SERVLET = "/bin/wcm/contentfinder/experiencefragments/view.html",
        ITEM_RT = "cq/experience-fragments/components/xfpage/editor/card";

    var searchPath = "/content/experience-fragments";

    self.searchRoot = SEARCH_ROOT;

    self.loadAssets = function (query, lowerLimit, upperLimit) {

        var currentEditedPath, currentEditedPage = $("iframe#ContentFrame").attr("src");
        if (currentEditedPage) {
            currentEditedPath = currentEditedPage.replace(".html", "")
        }
        var param = {
            "_dc": new Date().getTime(),
            "query": query,
            "excludedPath": currentEditedPath,
            "itemResourceType": ITEM_RT,
            "limit": lowerLimit + ".." + upperLimit,
            "_charset_": "uft-8"
        };

        return $.ajax({
            type: "GET",
            dataType: "html",
            url: Granite.HTTP.externalize(ASSET_VIEW_SERVLET) + searchPath,
            data: param
        });
    };

    self.setSearchPath = function (path) {
        if (path) {
            searchPath = path.replace(/\/$/, ""); // Strip trailing slash
        }
    };

    self.setItemResourceType = function (resourceType) {
        ITEM_RT = resourceType;
    };

    self.resetSearchPath = function () {
        searchPath = this.searchRoot;
    };


    ns.ui.assetFinder.register(NAME, self);


})(jQuery, Granite.author, jQuery(document), this);
/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 ******************************************************************************/

;
(function ($, ns, channel, window, undefined) {

    var isDebugEnabled = window.location.href.indexOf("debug-xf=1") != -1;

    var windowUI = $(window).adaptTo("foundation-ui");

    function _debug(msg) {
        if (isDebugEnabled) {
            console.log(msg);
        }
    }

    // This name must match the /etc/designs/.../jcr:content/(page_resource_type)/par/cq:authoring/assetToComponentMapping/experiencefragment/type property
    var XF_CONTROLLER_NAME = "experiencefragment";
    var BB_CONTROLLER_NAME = "buildingblock";

    // Alias everything
    var assetDnd = ns.ui.assetFinder.AssetDragAndDrop,
        dropController = ns.ui.dropController;

    // DnD controller builder
    var buildController = function (name, onDrop) {
        var DragAndDrop = ns.util.extendClass(assetDnd, {
            constructor: function () {
                assetDnd.constructor.apply(this, arguments);
            }
        });
        DragAndDrop.prototype.getTypeName = function () {
            return name;
        };

        if (onDrop) {
            DragAndDrop.prototype.handleDrop = onDrop;

        }
        return new DragAndDrop();
    };

    // Register the XF controller at the dispatcher
    dropController.register(XF_CONTROLLER_NAME, buildController(XF_CONTROLLER_NAME));

    // Register the BB controller at the dispatcher
    dropController.register(BB_CONTROLLER_NAME, buildController(BB_CONTROLLER_NAME, function (event) {
        var isInBuildingBlock = false, targetEditable = event.currentDropTarget.targetEditable;
        while (targetEditable.getParent()) {
            if (targetEditable.getParent().type == "cq/experience-fragments/editor/components/buildingblock") {
                isInBuildingBlock = true;
                break;
            }
            targetEditable = targetEditable.getParent();
        }
        if (isInBuildingBlock) {
            // A building block cannot be added inside a building block.
            windowUI.notify("", Granite.I18n.get("Building blocks cannot be added to building blocks."), "notice");
            return;
        }

        ns.ui.assetFinder.AssetDragAndDrop.prototype.handleDrop(event);
    }));

}(jQuery, Granite.author, jQuery(document), this));
/*******************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 * Copyright 2016 Adobe Systems Incorporated
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe Systems Incorporated and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe Systems Incorporated and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe Systems Incorporated.
 ******************************************************************************/

(function ($, ns, channel, window, undefined) {

    var RT_BUILDING_BLOCK = "cq/experience-fragments/editor/components/buildingblock";

    /**
     * Returns true if the building block is a master.
     * @param editable
     * @returns {boolean}
     */
    var isMasterBuildingBlock = function (editable) {
        return editable.type == RT_BUILDING_BLOCK && editable.dom && !!editable.dom.find(".xf-master-building-block").length;
    };

    /**
     * Set the editable buttons to LAYOUT button only
     * @param children
     */
    var setReferenceBlockLayout = function (children) {
        children.forEach(function (child) {
            child.config.editConfig.actions = ["LAYOUT"];
            child.config.editConfig.droptarget = [];
            child.config.editConfig.orderable = false;
            if (child.getChildren()) {
                setReferenceBlockLayout(child.getChildren());
            }
        });
    };


    /**
     * Adds listeners on master building blocks.
     * @param masterBlock
     */
    var addListenersToMasterBlock = function (masterBlock) {
        var refreshReferences = function (references) {
            references.forEach(function (reference) {
                reference.refresh();
            });
        };
        var references = ns.editables.filter(function (editable) {
            var attrName = "data-master-building-block-path";
            return editable.type == RT_BUILDING_BLOCK && editable.dom &&
                editable.dom.find("[" + attrName + "]").attr(attrName) == masterBlock.path;
        });
        var updateReferencesListener = function () {
            refreshReferences(references);
        };
        if (!!references.length) {
            var addChangeListeners = function (block) {
                block.afterChildEdit = updateReferencesListener;
                block.afterChildDelete = updateReferencesListener;
                block.afterChildInsert = function () {
                    block.refresh();
                    updateReferencesListener();
                }
                var children = block.getChildren();
                if (children) {
                    children.forEach(function (child) {
                        addChangeListeners(child);
                    });
                }
            };
            addChangeListeners(masterBlock);
        }
    };

    /**
     * Updates building blocks functionality.
     */
    var updateBuildingBlocks = function () {
        // Find all blocks
        var buildingBlocks = Granite.author.editables.filter(function (item) {
            return item.type == RT_BUILDING_BLOCK;
        });
        buildingBlocks.forEach(function (buildingBlock) {
            // Disable placeholder if an empty container is present
            if (buildingBlock.dom && !buildingBlock.dom.find(".cq-dd-buildingblock.cq-placeholder").length) {
                buildingBlock.hasPlaceholder = function () {
                    return false;
                }
            }
            if (!isMasterBuildingBlock(buildingBlock)) {
                setReferenceBlockLayout(buildingBlock.getChildren());
            } else {
                addListenersToMasterBlock(buildingBlock);
            }
        });
    };

    channel.on("cq-editables-updated", updateBuildingBlocks);
    channel.on("cq-contentframe-layout-change", function () {
        var masterBlocks = Granite.author.editables.filter(function (editable) {
            return isMasterBuildingBlock(editable);
        });
        masterBlocks.forEach(function (masterBlock) {
            // Add custom class on overlay to emphasize master.
            masterBlock.overlay && masterBlock.overlay.dom.addClass("cq-xf-building-block-master");
        });
    });
}(jQuery, Granite.author, jQuery(document), this));
