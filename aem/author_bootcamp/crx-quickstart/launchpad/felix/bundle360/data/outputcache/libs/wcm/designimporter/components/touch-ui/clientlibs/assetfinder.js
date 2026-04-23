;
(function ($, ns, channel, window, undefined) {

    var self = {},
        name = 'Design Packages';

    // make the loadAssets function more flexible
    self.searchRoot = '/content/dam';

    var searchPath = self.searchRoot,
        servlet = '/bin/wcm/contentfinder/asset/view.html',
        itemResourceType = 'wcm/designimporter/components/asset';

    /**
     *
     * @param query {String} search query
     * @param lowerLimit {Number} lower bound for paging
     * @param upperLimit {Number} upper bound for paging
     * @returns {jQuery.Promise}
     */
    self.loadAssets = function (query, lowerLimit, upperLimit) {
        var param = {
            '_dc': new Date().getTime(),  // cache killer
            'query': query.concat("order:\"-jcr:content/jcr:lastModified\" "), // sort by jcr:content/jcr:lastModified property
            'mimeType': 'application/zip,application/x-zip,application/x-zip-compressed',
            'itemResourceType': itemResourceType, // single item rendering (cards)
            'limit': lowerLimit + ".." + upperLimit,
            '_charset_': 'utf-8'
        };

        return $.ajax({
            type: 'GET',
            dataType: 'html',
            url: Granite.HTTP.externalize(servlet) + searchPath,
            data: param
        });
    };

    self.setServlet = function (servlet) {
        servlet = servlet;
    };

    self.setSearchPath = function (spath) {
        searchPath = spath;
    };

    self.setItemResourceType = function (rt) {
        itemResourceType = rt;
    };

    self.resetSearchPath = function () {
        searchPath = self.searchRoot;
    };

    ns.ui.assetFinder.register(name, self);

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
(function ($, ns, channel, window, undefined) {

    var name = 'Design Packages';

    function DesignPackageDragAndDrop() {
        this.constructor.super_.constructor.apply(this, arguments);
    }

    ns.util.inherits(DesignPackageDragAndDrop, ns.ui.assetFinder.AssetDragAndDrop);

    DesignPackageDragAndDrop.prototype.handleDrop = function (event) {
        // trigger custom event
        channel.trigger('cq-designimporter-drop');
        // import design package
        var editable = event.currentDropTarget.targetEditable;
        ns.wcm.DesignImporter.importDesignPackage(editable.path, event.path);
    };

    DesignPackageDragAndDrop.prototype.handleDragEnter = function (event) {
        // trigger custom event
        channel.trigger('cq-designimporter-dragenter');
    };

    DesignPackageDragAndDrop.prototype.handleDragLeave = function (event) {
        // trigger custom event
        channel.trigger('cq-designimporter-dragleave');
    };

    // register the controller at the dispatcher
    ns.ui.dropController.register(name, new DesignPackageDragAndDrop());

}(jQuery, Granite.author, jQuery(document), this));

