/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2013 Adobe Systems Incorporated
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
;(function(ns, CQ, $){

    // CQ-13654 - [Touch UI] Create "Editables" for content that's loaded asynchronously
    // custom hook to refresh the target parsys.
    //ns.store.onTypeReady("cq/personalization/components/target", function (editable) {
    ns.store.onTypeReady(CQ.TargetingConstants.TARGET_COMPONENT_RTYPE, function (editable) {

        function createEditable ($configNode) {
            var editable = ns.edit.createEditable($configNode);
            if (editable.type !== CQ.TargetingConstants.TARGET_PARSYS_END_RTYPE) {
                ns.store.add(editable);
                ns.overlayManager.create(editable);
            }
        }

        var refreshTargetParsys = function(editable) {
            // check if editable dom is null
            // this can happen if we switch modes to quickly
            if (editable && editable.dom) {
                var $configNodes = editable.dom.find(".targetparsys").find("cq");
                // reverse the order so that we create the parent before its children
                $($configNodes.get().reverse()).each(function (i, $configNode) {
                    createEditable($configNode);
                });
            }
        }

        // CQ-4239420 - When adding a target component in a page, the parsys disappears
        CQ.TargetedContentManager.rememberEditable(editable);

        // define a handler that would be executed before a children refresh
        editable.beforeChildrenRefresh = function () {
            var dfd = $.Deferred();

            if (editable.dom) {
                editable.dom[0].addEventListener('target-dom-loaded', function(e) {
                    refreshTargetParsys(editable);
                    dfd.reject(); // shortcuts the default refresh method
                }, false);
            }
            return dfd;
        };

        if (ns.layerManager.getCurrentLayer() === "Preview") {
            // don't do anything in preview mode
            return;
        }

        // wait for the targetparsys to be async loaded
        if (editable.dom) {
            editable.dom[0].addEventListener('target-dom-loaded', function(e) {
                refreshTargetParsys(editable);
            }, false);
        }
    });

})(Granite.author, CQ, jQuery);