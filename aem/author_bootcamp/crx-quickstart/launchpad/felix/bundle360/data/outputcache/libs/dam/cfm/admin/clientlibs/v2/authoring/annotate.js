/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2018 Adobe Systems Incorporated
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

(function($, ns, window) {
    "use strict";

    ns.Annotate = ns.Annotate || {};
    var annotate = ns.Annotate;
    var channel = $(window.document);
    var $rteContainers = null;
    var selectionPopover = null;
    var editPopover = null;

    function addAnnotationClickListener($rteContainers) {

        $rteContainers
            .off("click.rte-annotation", ".rte-annotation")
            .on("click.rte-annotation", ".rte-annotation", function(e) {

                var $annotation = $(e.target);
                // skip event bubbling to handle click only once in case of nested annotation elements
                e.stopPropagation();
                // skip event handling in case of active text selection
                if (window.getSelection() && window.getSelection().toString().length > 0) {
                    return false;
                }
                var annotationKeys = [];
                if ($annotation.data("annotation")) {
                    annotationKeys.push($annotation.data("annotation"));
                }
                // collect possible parent annotation DOM elements
                $annotation
                    .parentsUntil(".cfm-multieditor-richtext-editor", ".rte-annotation")
                    .each(function(index, elem) {
                        if ($(elem).data("annotation")) {
                            annotationKeys.push($(elem).data("annotation"));
                        }
                    });
                ns.Annotate.Requests.getAnnotationCollection().done(function(annotationCollection) {
                    // sanity check for retrieved JCR content and collected keys
                    for(var i = annotationKeys.length - 1; i >= 0; i -= 1) {
                        var key = annotationKeys[i];
                        if (!annotationCollection.hasOwnProperty(key)) {
                            annotationKeys.splice(i, 1);
                            removeAnnotationElem(key);
                        }
                    }
                    if (annotationKeys.length === 1) {
                        if (selectionPopover) {
                            selectionPopover.hide();
                        }
                        createEditPopover(annotationKeys[0], annotationCollection, $annotation.get(0));
                    }
                    else if (annotationKeys.length > 1) {
                        if (editPopover) {
                            editPopover.hide();
                        }
                        createSelectionPopover(annotationKeys, annotationCollection, $annotation.get(0));
                    }
                    else {
                        return false;
                    }
                });
            });
    }

    function createEditPopover(annotationKey, annotationCollection, targetEl) {

        var popover = $("#rte-annotation-popover-edit")[0];

        if(!popover) {
            popover = new Coral.Popover().set({
                id: "rte-annotation-popover-edit",
                alignAt: Coral.Overlay.align.CENTER_BOTTOM,
                alignMy: Coral.Overlay.align.CENTER_TOP,
                header: {
                    innerHTML: Granite.I18n.get("Edit Annotation")
                },
                content: {
                    innerHTML: [
                        '<div class="rte-annotation-popover-edit-content u-coral-margin">',
                            '<textarea is="coral-textarea" class="rte-annotation-edit-textarea" rows="5" placeholder="' + Granite.I18n.get("Edit comment") + '"></textarea>',
                            '<div class="rte-annotation-popover-edit-toolbar">',
                                '<div class="rte-annotation-popover-edit-userinfo"></div>',
                                '<button is="coral-button" class="rte-annotation-edit-btn-delete" icon="delete" variant="quiet" title="' + Granite.I18n.get("Delete annotation") + '"></button>',
                            '</div>',
                        '</div>'
                    ].join("")
                }
            });
            $("body").append(popover);
        }

        editPopover = popover;
        editPopover.set("target", targetEl);
        editPopover.set("interaction", "on");

        Coral.commons.ready(editPopover, function() {
            editPopover.show();
            var annotation = annotationCollection[annotationKey];

            var $textarea = $(editPopover).find(".rte-annotation-edit-textarea");
            $textarea.val(annotation.annotationData.texts[0]);

            $textarea.addClass("supportmetaphors");
            $textarea.attr("data-userpickerurl", "/mnt/overlay/dam/gui/content/commons/metaphors/userpicker");

            var $userInfo = $(editPopover).find(" .rte-annotation-popover-edit-userinfo");
            $userInfo.text("");
            var userId = annotation["jcr:lastModifiedBy"];
            var date = annotation["jcr:lastModified"];
            addModifiedInfo($userInfo, userId, date);

            $(editPopover).find(".rte-annotation-edit-btn-delete")
                .off()
                .on("click", function(e) {
                    editPopover.hide();
                    ns.Annotate.Requests.deleteAnnotation(annotationKey)
                        .done(function() {
                            removeAnnotationElem(annotationKey);
                            ns.Annotate.updateTimeline();
                        });
                });

            editPopover
                .off("coral-overlay:beforeclose")
                .on("coral-overlay:beforeclose", function() {
                    var editedText = $textarea.val();
                    if (editedText !== annotation.annotationData.texts[0]) {
                        annotation.annotationData.texts[0] = editedText;
                        ns.Annotate.Requests.updateAnnotation(annotationKey, annotation)
                            .done(function() {
                                ns.Annotate.updateTimeline();
                            });
                    }
                    editPopover.set("interaction", "off");
                });
        });
    }

    function createSelectionPopover(annotationKeys, annotationCollection, targetEl) {

        var popover = $("#rte-annotation-popover-select")[0];
        if (!popover) {
            popover = new Coral.Popover().set({
                id: "rte-annotation-popover-select",
                alignAt: Coral.Overlay.align.CENTER_BOTTOM,
                alignMy: Coral.Overlay.align.CENTER_TOP,
                header: {
                    innerHTML: Granite.I18n.get("Select Annotation")
                },
                content: {
                    innerHTML: [
                        '<div class="rte-annotation-popover-select-content u-coral-margin">',
                            '<coral-buttonlist></coral-buttonlist>',
                        '</div>'
                    ].join("")
                }
            });
            $("body").append(popover);
        }

        selectionPopover = popover;
        selectionPopover.set("target", targetEl);
        selectionPopover.set("interaction", "on");

        Coral.commons.ready(selectionPopover, function() {
            selectionPopover.show();
            var btnList = $(selectionPopover).find('coral-buttonlist').get(0);
            btnList.items.clear();
            annotationKeys.forEach(function(key) {
                var annotation = annotationCollection[key];
                var btn = new Coral.ButtonList.Item();
                btn.icon = "annotate";
                btn.content.innerHTML = annotation.annotationData.texts[0];
                $(btn).addClass("rte-annotation-select-item");
                $(btn).data("annotation", key);
                btnList.items.add(btn);
            });

            $(selectionPopover)
                .find('.rte-annotation-select-item')
                .off()
                .on("click", function(e) {
                    var $btn = $(e.currentTarget);
                    createEditPopover($btn.data("annotation"), annotationCollection, targetEl);
                    selectionPopover.hide();
                });
            selectionPopover
                .off("coral-overlay:beforeclose")
                .on("coral-overlay:beforeclose", function() {
                    selectionPopover.set("interaction", "off");
                });
        });
    }

    function checkRichtextSanity(annotationCollection) {
        var $annotations = $rteContainers.find(".rte-annotation");
        $annotations.each(function(index, elem) {
            var $annotation = $(elem);
            var annotationKey = $annotation.data("annotation");
            if (!annotationKey || !annotationCollection.hasOwnProperty(annotationKey)) {
                removeAnnotationElem(annotationKey);
            }
        });
    }

    function removeAnnotationElem(annotationKey) {
        var $annotation = $rteContainers.find(".rte-annotation[data-annotation='" + annotationKey + "']");
        $annotation.contents().unwrap();
    }

    function updateAnnotations() {
        ns.Annotate.Requests.getAnnotationCollection().done(function(annotationCollection) {
            checkRichtextSanity(annotationCollection);
        });
    }

    function addModifiedInfo($target, userId, date) {

        if (date) {
            var d = new Date(date);
            if (!isNaN(d.getTime())) {
                var now = moment();
                var diff = moment(d).diff(now);
                if (diff > 0) {
                    now.add(diff, 'milliseconds');
                }
                moment.locale(Granite.I18n.getLocale());
                var dateStr = moment(d).from(now);
                var titleStr = moment(d).format('MMMM Do YYYY, h:mm a');
            }
        }

        var applyModifiedInfo = function(authorStr, dateStr, titleStr) {
            $target.text(Granite.I18n.get("{0} by {1}", [dateStr, authorStr], "example: {5 days ago} by {Alison Parker}"));
            $target.attr("title", titleStr);
        };

        ns.Annotate.Requests.getUserNameById(userId)
            .done(function(userName) {
                applyModifiedInfo(userName, dateStr, titleStr);
            })
            .fail(function() {
                applyModifiedInfo(userId, dateStr, titleStr);
            });
    };

    // if timeline items refresh, also refresh annotations in the richtexts
    // this is needed to refresh the rte if the user deletes an annotation from the timeline in cf editor
    channel.on("cq-common-admin-timeline-change.cq-common-admin-timeline-events", function() {
        updateAnnotations();
    });

    annotate.initialize = function() {
        $rteContainers = $(".cfm-multieditor-richtext-editor");
        addAnnotationClickListener($rteContainers);
    };

    annotate.updateTimeline = function() {
        var $timeline = $(".cq-common-admin-timeline");
        $timeline.trigger("cq-common-admin-timeline-change.cq-common-admin-timeline-items", {paths: [ns.state.fragment.path], avoidRefresh: false});
    };

})($, window.Dam.CFM, window);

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

(function($, ns, window) {
    "use strict";

    ns.Annotate = ns.Annotate || {};
    ns.Annotate.Requests = {};

    var requests = ns.Annotate.Requests;
    var channel = $(window.document);

    // constants required for the post to CreateAnnotationServlet
    var RT_ANNOTATION = "granite/comments/components/comment";
    var IMG_DATA_TRANSPARENT_PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    var AUTHORIZABLE_SERVLET_QUERY_TEMPLATE = '/libs/granite/security/search/authorizables.json?query={"condition":[{"named":"#NAME#"}]}';

    function parseAnnotationCollection(annotationCollection) {
        var sanitizedCollection = {};
        if (annotationCollection) {
            for (var prop in annotationCollection) {
                if (annotationCollection.hasOwnProperty(prop) && annotationCollection[prop].hasOwnProperty("annotationData")) {
                    annotationCollection[prop].annotationData = JSON.parse(annotationCollection[prop].annotationData);
                    sanitizedCollection[prop] = annotationCollection[prop];
                }
            }
        }
        return sanitizedCollection;
    };

    requests.createAnnotation = function(text) {

        if(text === "undefined") {
            return;
        }

        var deferred = $.Deferred();
        var variation = ns.state.fragment.variation || "master";
        var element = ns.state.currentMultiEditor.getElement();

        ns.editor.Core.notifyModification();

        ns.RequestManager.schedule({
            request: {
                url: encodeURI(ns.state.fragment.path) + ".json.annotation",
                method: "POST",
                data: {
                    _charset_: "utf-8",
                    text: text,
                    data: JSON.stringify({
                        texts: [text],
                        variation: variation,
                        element: element
                    }),
                    // CreateAnnoationServlet expects a valid image for the annotation
                    imageData: IMG_DATA_TRANSPARENT_PIXEL,
                    imagePath: "",
                    // required by dam-core's CreateAnnotationServlet (though it is ignored by the implementation)
                    resourceType: RT_ANNOTATION
                }
            },
            type: ns.RequestManager.REQ_SEQUENTIAL,
            condition: ns.RequestManager.COND_EDIT_SESSION,
            ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
            handlers: {
                success: function(response) {
                    var data = response.data;
                    data.annotationNodeName = data.path.substring(data.path.lastIndexOf('/') + 1)
                    deferred.resolve(data);
                },
                fail: function(response) {
                    var ui = $(window).adaptTo("foundation-ui");
                    if(ui && response.textStatus === "error") {
                        var title = Granite.I18n.get("Error");
                        var msg = Granite.I18n.get("Annotation could not be saved.");
                        ui.prompt(title, msg, "error", [{
                            text: Granite.I18n.get("Close"),
                            primary: true
                        }]);
                    }
                    deferred.reject(response);
                }
            }
        });

        return deferred.promise();
    };

    requests.updateAnnotation = function(annotationKey, annotation) {
        var deferred = $.Deferred();
        ns.editor.Core.notifyModification();
        ns.RequestManager.schedule({
            request: {
                url: encodeURI(ns.state.fragment.path) + "/_jcr_content/comments/" + annotationKey,
                method: "POST",
                data: {
                    _charset_: "utf-8",
                    "./jcr:lastModified": "",
                    "./jcr:lastModifiedBy": "",
                    "./jcr:description": annotation.annotationData.texts[0],
                    "./annotationData": JSON.stringify(annotation.annotationData)
                }
            },
            type: ns.RequestManager.REQ_SEQUENTIAL,
            condition: ns.RequestManager.COND_EDITSESSION,
            ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
            handlers: {
                success: function(response) {
                    deferred.resolve(response.data);
                },
                fail: function() {
                    deferred.reject();
                }
            }
        });
        return deferred.promise();
    };

    requests.deleteAnnotation = function(annotationKey) {
        var deferred = $.Deferred();
        ns.editor.Core.notifyModification();
        ns.RequestManager.schedule({
            request: {
                url: encodeURI(ns.state.fragment.path) + "/_jcr_content/comments/" + annotationKey,
                method: "POST",
                data: {
                    _charset_: "utf-8",
                    collectionItemId: ns.state.fragment.path,
                    ":operation": "delete"
                }
            },
            type: ns.RequestManager.REQ_SEQUENTIAL,
            condition: ns.RequestManager.COND_EDITSESSION,
            ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
            handlers: {
                success: function(response) {
                    deferred.resolve(response);
                    ns.Annotate.updateTimeline();
                },
                fail: function() {
                    var ui = $(window).adaptTo("foundation-ui");
                    ui.alert(Granite.I18n.get("Error"), Granite.I18n.get("Could not delete annotation"), "error");
                    deferred.reject();
                }
            }
        });
        return deferred.promise();

    };

    requests.getAnnotationCollection = function() {
        var deferred = $.Deferred();
        ns.RequestManager.schedule({
            request: {
                url: encodeURI(ns.state.fragment.path) + "/_jcr_content/comments.infinity.json",
                method: "GET",
                dataType: "json",
                cache: false
            },
            type: ns.RequestManager.REQ_SEQUENTIAL,
            condition: ns.RequestManager.COND_NONE,
            ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
            handlers: {
                success: function(response) {
                    var data = parseAnnotationCollection(response.data);
                    deferred.resolve(data);
                },
                fail: function(reponse) {
                    deferred.reject();
                }
            }
        });
        return deferred.promise();
    };

    requests.getUserNameById = function(userId) {
        var deferred = $.Deferred();
        ns.RequestManager.schedule({
            request: {
                url: AUTHORIZABLE_SERVLET_QUERY_TEMPLATE.replace("#NAME#", userId),
                method: "GET",
                dataType: "html"
            },
            type: ns.RequestManager.REQ_SEQUENTIAL,
            condition: ns.RequestManager.COND_NONE,
            ui: ns.RequestManager.UI_NONE,
            handlers: {
                success: function(response) {
                    var dataJson = $.parseJSON(response.data);
                    var userData = null;
                    var userString = "";
                    var success = false;
                    if(dataJson.hasOwnProperty("authorizables") && dataJson.authorizables.length) {
                        userData = dataJson.authorizables[0];
                        if(userData.hasOwnProperty("name")) {
                            userString = userData.name;
                            success = true;
                        }
                    }
                    if(success) {
                        deferred.resolve(userString);
                    }
                    else {
                        deferred.reject();
                    }
                },
                fail: function() {
                    deferred.reject();
                }
            }
        });
        return deferred.promise();
    };

})($, window.Dam.CFM, window);

