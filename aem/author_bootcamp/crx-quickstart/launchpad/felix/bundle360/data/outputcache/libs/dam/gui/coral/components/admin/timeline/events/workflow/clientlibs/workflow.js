/* * ADOBE CONFIDENTIAL
 *
 * Copyright 2014 Adobe Systems Incorporated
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
 *
 */
(function(document, $) {
    "use strict";

    var selectionLength;
    var selector = ".cq-common-admin-timeline-toolbar-actions-workflow";
    var workflowDialog = ".cq-common-admin-timeline-toolbar-actions-workflow-dialog";
    var ns = "cq-common-admin-timeline-toolbar-actions-workflow";
    var eventName = "cq-common-admin-timeline-change";
    var timelineSelector = ".cq-common-admin-timeline";
    var timelineNs = "cq-common-admin-timeline";

    // workflow layer: listener of the select workflow field: handle "mandatory"
    $(document).off("change", selector + "-select").on("change", selector + "-select", function(e) {
        if (e.selected === "") {
            disable();
        } else {
            $(selector + "-ok").removeAttr("disabled");
            $(selector + "-action-ok").removeAttr("disabled");
        }
    });

    // workflow layer: listener of form submit event
    $(document).off("submit", selector + "-form").on("submit", selector + "-form", function(e) {
        e.preventDefault();
        submitWorkflowForm();
    });

    // workflow layer: listener of the start button
    $(document).off("click." + ns, selector + "-ok").on("click." + ns, selector + "-ok", function(e) {
        var button = $(selector + "-ok");
        var form = button.closest("form");
        submitWorkflowForm(button, form);
    });

    $(document).on("click." + ns, selector + "-action-ok", function(e) {
        var button = $(selector + "-action-ok");
        var form = button.parent().siblings().find("form");
        submitWorkflowForm(button, form);
    });

    function submitWorkflowForm(button, form) {
        // hide the workflow dialog if action is initiated from lister page.
        if ($(workflowDialog)) {
            $(workflowDialog).hide();
        }

        if (button.hasClass("disabled")) {
            // mandatory select workflow field empty
            return;
        }

        var paths = [];
        if ($(timelineSelector).data("paths")) {
            paths = $(timelineSelector).data("paths");
        }

        // when workflow is started from create button in action bar on assets page.
        if (paths.length === 0) {
            $(".cq-damadmin-admin-childpages.foundation-collection .foundation-collection-item.is-selected")
                .each(function() {
                    paths.push($(this).data("foundation-collection-item-id"));
                });
        }

        // when workflow is started from create button in action bar on collections page.
        if (paths.length === 0) {
            $(".cq-damadmin-admin-childcollections.foundation-collection .foundation-collection-item.is-selected")
                .each(function() {
                    paths.push($(this).data("foundation-collection-item-id"));
                });
        }

        // when workflow is started from create button in action bar on omnisearch.
        if (paths.length === 0) {
            $("#granite-omnisearch-result.foundation-collection .foundation-collection-item.is-selected")
                .each(function() {
                    paths.push($(this).data("foundation-collection-item-id"));
                });
        }

        var data = form.serializeArray();

        selectionLength = paths.length;
        var count = 0;
        var maxLimit = $("#aem-assets-rail-timeline").data("multipleworkflowlimit") ||
            $(".cq-dam-omnisearch-workflow").data("multipleworkflowlimit");
        var workflowName = form.find("coral-select-item[selected]").text();
        var multiResourceSupport = form.find("coral-select-item[selected]").data("multiresourcesupport");
        for (var i = 0; i < paths.length; i++) {
            if (!paths[i]) {
                continue;
            }
            var type = $(".foundation-collection-assets-meta[data-foundation-collection-meta-path=\"" +
                    paths[i] + "\"]").data("foundation-collection-meta-type");

            // when timeline is opened through assetdetails or annotation page.
            if (!type) {
                type = $(".foundation-content-path").data("foundation-content-type");
            }

            if (!multiResourceSupport && (type === "collection" || type === "directory")) {
                var name;
                var url;

                if (type === "collection") {
                    name = "collectionPath";
                    url = "/mnt/overlay/dam/gui/content/collections/collectionassets.html?collectionPath=" + paths[i];
                    // for collection there will be single path only so
                    // collection name used to track completion of workflows
                    data.push({
                        name: name,
                        value: paths[i]
                    });
                    if (!maxLimit) {
                        maxLimit = $("#aem-asset-collections-rail-timeline").data("multipleworkflowlimit") ||
                            $(".cq-dam-omnisearch-workflow").data("multipleworkflowlimit");
                    }
                } else {
                    name = "folderPath";
                    type = "folder";
                    url = "/mnt/overlay/dam/gui/content/assets/folderassets.html?folderPath=" + paths[i];
                }
                url = url + "&_charset_=utf-8";

                $.ajax({
                    url: Granite.HTTP.externalize(url),
                    async: false,
                    type: "GET",
                    success: function(html) {
                        var assets = $(html).text();
                        if (assets.charAt(assets.length - 1) === ";") {
                            assets = assets.substring(0, assets.length - 1);
                        }
                        var assetArr = assets.split(";");
                        if (!(assetArr) || (assetArr && assetArr[0] === "")) {
                            return;
                        }
                        for (var j = 0; j < assetArr.length; j++) {
                            data.push({
                                name: "payload",
                                value: assetArr[j]
                            });
                            count++;
                        }
                    }
                });
            } else {
                data.push({
                    name: "payload",
                    value: paths[i]
                });
                count++;
            }
        }
        var dialog;
        if ($("#workflowLargeAssetsWarning").length === 0) {
            dialog = new Coral.Dialog().set({
                id: "workflowLargeAssetsWarning",
                variant: "warning",
                header: {
                    innerHTML: Granite.I18n.get("Warning")
                }
            });
            $(document.body).append(dialog);
        } else {
            dialog = $("#workflowLargeAssetsWarning")[0];
        }
        var close = new Coral.Button().set({
            label: {
                innerHTML: Granite.I18n.get("Close")
            }
        });
        close.addEventListener("click", function() {
            $(this).closest("coral-dialog")[0].hide();
        });
        var proceed = new Coral.Button().set({
            id: "workflowWarningDialogProceed",
            label: {
                innerHTML: Granite.I18n.get("Proceed")
            }
        });
        proceed.addEventListener("click", function() {
            $.ajax({
                url: form.attr("action"),
                type: form.attr("method") || "post",
                data: data,
                success: function() {
                    // reset select workflow field but only when workflow is triggered through timeline.
                    if ($(selector + "-select").length > 0) {
                        $(selector + "-select")[0].reset();
                        disable();
                        form.find("input[type=text]").val("");
                    }
                    startWorkflowCallback(true);
                    // show timeline after workflow creation
                    var timelineToggle = "#shell-collectionpage-rail-toggle" +
                            '[data-granite-toggleable-control-target*="timeline"]';
                    var timelinePanelTrigger = $(timelineToggle);
                    if (timelinePanelTrigger.length > 0 && type === "asset") {
                        timelinePanelTrigger[0].selected = true;
                    }
                },
                error: function() {
                    startWorkflowCallback(false);
                }
            });
            $(this).closest("coral-dialog")[0].hide();
        });

        var buttons;
        var content;

        if (count === 0) {
            buttons = [ close ];
            if (type === "folder") {
                content = Granite.I18n.get("You are trying to trigger a workflow on an empty folder.");
            } else if (type === "collection") {
                content = Granite.I18n.get("You are trying to trigger a workflow on an empty collection.");
            } else {
                content = Granite.I18n.get("You are trying to trigger a workflow on an empty {0}.", type);
            }
        } else if (count <= maxLimit) {
            buttons = [ close, proceed ];

            switch (type) {
                case "directory":
                    content = Granite.I18n.get("You are going to trigger {0} workflow on {1} folder(s). Please confirm to proceed.", [ workflowName, count ]); // eslint-disable-line max-len
                    break;
                case "collection":
                    content = Granite.I18n.get("You are going to trigger {0} workflow on {1} collection(s). Please confirm to proceed.", [ workflowName, count ]); // eslint-disable-line max-len
                    break;
                default:
                    content = Granite.I18n.get("You are going to trigger {0} workflow on {1} asset(s). Please confirm to proceed.", [ workflowName, count ]); // eslint-disable-line max-len
            }
        } else {
            buttons = [ close ];
            content = Granite.I18n.get("Maximum number of assets that can be selected for multiple workflow launch is : {0}. You have selected {1} assets across your selection(s). Please reduce the selected count accordingly.", [ maxLimit, count ]); // eslint-disable-line max-len
        }
        dialog.content.innerText = content;
        dialog.footer.innerHTML = "";
        buttons.forEach(function(button) {
            $(dialog.footer).append(button);
        });
        dialog.show();
    }

    function disable() {
        $(selector + "-select-button").addClass("is-invalid");
        $(selector + "-ok").attr("disabled", "disabled");
        $(selector + "-action-ok").attr("disabled", "disabled");
    }

    function startWorkflowCallback(status) {
        // todo: handle errors
        if (selectionLength > 1) {
            if (status) {
                var message = Granite.I18n.get("Workflows started for multiple items");
                var ui = $(window).adaptTo("foundation-ui");
                ui.notify(null, message, "success");
            }
            // hideActionButton is defined in cq/gui/components/coral/common/admin/timeline/clientlibs/timeline.js
            hideActionButton(); // eslint-disable-line no-undef
        } else {
            // single selection: refresh events and alerts
            $(timelineSelector).trigger(eventName + "." + timelineNs, {
                refresh: true
            });
        }
    }
})(document, Granite.$);
