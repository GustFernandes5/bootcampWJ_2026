/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2020 Adobe
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe and its
 * suppliers and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 */
(function(document, _g, $, Promise, Exception) {
    "use strict";
    window.Dam = window.Dam || {};

    var _URL = Granite.HTTP.externalize("/libs/dam/remoteassets/content/allreferences");
    var _KEY_LOCAL_REFS = "local-references";
    var _KEY_REMOTE_REFS = "remote-references";
    var _KEY_ACTIVATIONS = "activations";
    var _PARAM_PATHS = "paths";
    var _PARAM_SOURCE_PARENT_PATH = "sourceParentPath";
    var _PARAM_EXCEPT_PATH = "exceptPath";
    var _PARAM_REF_MODE = "refMode";

    /**
    * Provides references for given assets.
    */
    Dam.AssetReferences = Dam.AssetReferences || {};

    /**
    * Status of remote reference fetch.
    */
    Dam.AssetReferences.REMOTE_REFS_STATUS = {
        SUCCESS: "success",
        FAILED: "failed",
        PENDING: "pending"
    };

    /**
     * all : get remote references, local references and activations.
     * local : get only local references and activations.
     * remote : get only remote references.
     */
    Dam.AssetReferences.REF_MODE = {
        ALL: "all",
        LOCAL: "local",
        REMOTE: "remote"
    };

    /**
    *  returns a Promise<References>
    *  where References = {
    *      remoteRefs : {
    *          status : <PENDING or FAILED or SUCCESS>
    *          count : <remote  reference's count, only when status is SUCCESS>
    *      },
    *      localRefs :  [<A list of references>],
    *      activations : {
    *          found: <true if there are activations in the given paths, false otherwise>
    *      }
    *  }
    */
    Dam.AssetReferences.fetchFromPaths = function(paths, refMode) {
        var data = {};
        data[_PARAM_PATHS] = paths;
        data[_PARAM_REF_MODE] = refMode || Dam.AssetReferences.REF_MODE.ALL;
        return _fetch(data);
    };

    Dam.AssetReferences.fetchFromSourceParent = function(sourceParentPath, exceptPath, refMode) {
        var data = {};
        data[_PARAM_SOURCE_PARENT_PATH] = sourceParentPath;
        if (exceptPath) {
            data[_PARAM_EXCEPT_PATH] = exceptPath;
        }
        data[_PARAM_REF_MODE] = refMode || Dam.AssetReferences.REF_MODE.ALL;
        return _fetch(data);
    };

    function _fetch(data) {
        var spinner = $(window).adaptTo("foundation-ui");
        return new Promise(function(resolve, reject) {
            spinner.wait();
            // fetch references
            _fetchReferences(data).then(
                function(refJson) {
                    spinner.clearWait();
                    resolve({
                        remoteRefs: refJson[_KEY_REMOTE_REFS],
                        localRefs: refJson[_KEY_LOCAL_REFS],
                        activations: refJson[_KEY_ACTIVATIONS]
                    });
                },
                function() {
                    spinner.clearWait();
                    reject();
                }
            );
        });
    }

    // returns a Promise
    function _fetchReferences(data) {
        return new Promise(function(resolve, reject) {
            $.ajax(_URL, {
                "data": data,
                "cache": false,
                "dataType": "json",
                "method": "POST",
                "beforeSend": function() {
                    $(".coral-Popover").popover("hide");
                },
                "complete": function(xhr, status) {
                    if (status === "success") {
                        var json;
                        try {
                            json = $.parseJSON(xhr.responseText);
                        } catch (exception) {
                            reject();
                        }
                        if (_validateReferenceData(data[_PARAM_REF_MODE], json)) {
                            resolve(json);
                            return;
                        } else {
                            reject();
                        }
                    } else {
                        reject();
                        return;
                    }
                }
            });
        });
    }

    // validate the json contains expected references
    function _validateReferenceData(refMode, json) {
        if (refMode === Dam.AssetReferences.REF_MODE.LOCAL) {
            return (json[_KEY_LOCAL_REFS] && json[_KEY_ACTIVATIONS]);
        } else if (refMode === Dam.AssetReferences.REF_MODE.REMOTE) {
            return (json[_KEY_REMOTE_REFS]);
        } else {
            return (json[_KEY_REMOTE_REFS] && json[_KEY_LOCAL_REFS] && json[_KEY_ACTIVATIONS]);
        }
    }
})(document, _g, Granite.$, window.Promise, window.Exception);
