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

/**
 * Selection handling of annotation timeline events for DAM.
 */

(function(document, $) {
    "use strict";

    var eventSelector = ".cq-common-admin-timeline-event";
    var balloonSelector = ".cq-common-admin-timeline-event-balloon";
    var previewSelector = ".cq-common-admin-timeline-event-action-preview";
    var deleteSelector = ".cq-common-admin-timeline-event-expanded";
    var timelineItemSelector = ".cq-common-admin-timeline-event.comment-section-container";
    var getCommentId;
    var expandedCommentId;

    $(document).on("keyup", timelineItemSelector, function(e) {
        if (checkIfAssetDetailsPage() || checkIfAnnotatePage()) {
            if (e.keyCode === 13 || e.keyCode === 32) {
                getCommentId = $(this).children("section").attr("id");
                if (expandedCommentId !== getCommentId) {
                    $(this).addClass("is-active");
                    $(this).children("section").attr("aria-expanded", "true");
                    expandedCommentId = getCommentId;
                } else {
                    expandedCommentId = "";
                }
            }
        }
    });

    // event: select on tap
    $(document).on("click", eventSelector, function(e) {
        if (checkIfAssetDetailsPage() || checkIfAnnotatePage()) {
            if ($("#image-preview").length === 1 && $("#image-preview").find(".s7videoplayer").length > 0) {
                var thissection = $(this);

                var suffix = $(".foundation-content-path").data("foundation-content-path");
                var s7annotationURL = "/mnt/overlay/dam/gui/content/s7dam/video/annotate.html" +
                    suffix;
                if (Granite.UI.Foundation.Utils.XSS.validUrlWithPrefix(s7annotationURL, "/mnt/")) {
                    var contentAPI = $(".foundation-content").adaptTo("foundation-content");
                    contentAPI.go(Granite.HTTP.externalize(s7annotationURL), true).done(function() {
                        $(document).trigger("click");
                    });
                }


                var timerId = setInterval(
                    function() {
                        // wait until content is loaded.
                        if ($(".asset-detail-views-video").length === 1 &&
                                    $("video")[0] &&
                                    $("video")[0].readyState === $("video")[0].HAVE_ENOUGH_DATA) {
                            clearInterval(timerId);
                            processVideoAnnotation(thissection);
                        }
                    }, 100);
            } else {
                // dont invoke for PDF asset types
                var p = $(".foundation-content-path").data("foundation-content-path");
                if (p.split(".").pop().toLowerCase() === "pdf") {
                    return;
                }
                processVideoAnnotation($(this));
            }
        }
    });

    function processVideoAnnotation(section) {
        $(section).find(deleteSelector).find("button").on("click", function() {
            $(document).trigger("DELETE_ANNOTATION");
        });

        var video;
        var isDAMPreview = $("#s7_videoview_div").length > 0;
        if ($(".asset-detail-views-video").length === 1) {
            video = $("video")[0];
            var time = $(section).closest("section").not(".cq-common-admin-timeline-state").data("time") === undefined
                ? $("section", $(section).closest("div").not(".cq-common-admin-timeline-state")).data("time")
                : $(section).closest("section").not(".cq-common-admin-timeline-state").data("time");
            video.pause();
            if (CUI.util.isTouch) {
                if (video.paused || video.currenttime === 0 || video.ended) {
                    video.play();
                    video.pause();
                }
            }

            if (time > -1) {
                video.currentTime = time;
                video.pause();
            }
        } else if (isDAMPreview) {
            time = $(section).closest("section").not(".cq-common-admin-timeline-state").data("time") === undefined
                ? $("section", $(section).closest("div").not(".cq-common-admin-timeline-state")).data("time")
                : $(section).closest("section").not(".cq-common-admin-timeline-state").data("time");
            // do the DAM video stuff here
            if (isDAMPreview) {
                video = $("#s7_videoview_div").data("s7video").getComponent("videoPlayer");
                if (video && time > -1) {
                    var convT = time * 1000;
                    if (parseInt(convT) <= parseInt(video.getDuration())) {
                        video.seek(convT);
                        video.pause();
                        var playPauseVideoControl = $(".cq-damadmin-admin-actions-playvideo-activator");
                        changeVideoIconPauseToPlay(playPauseVideoControl);
                    }
                }
            }
        }

        var annotationData = $(section)
            .closest("section").not(".cq-common-admin-timeline-state").data("annotation") === undefined
            ? $("section", $(section).closest("div").not(".cq-common-admin-timeline-state")).data("annotation")
            : $(section).closest("section").not(".cq-common-admin-timeline-state").data("annotation");
        var $img = $(".asset-detail-view").find("img");

        if ($img.length === 0) {
            // Annotation page
            $img = $("img.target");
        }

        var dataPath = $(section).data("path");
        if (dataPath !== undefined) {
            var subassetIndex = dataPath.indexOf("/subassets/");

            var jcrContentIndex = dataPath.indexOf("/jcr:content/comments");
            if (subassetIndex > 0 && jcrContentIndex > 0) {
                var navigatePath = dataPath.substring(0, jcrContentIndex);
                var pathName = decodeURIComponent(window.location.pathname);
                if (!pathName.endsWith(navigatePath)) {
                    if (checkIfAssetDetailsPage()) {
                        window.location.href = Granite.HTTP
                            .externalize("/assetdetails.html" +
                                navigatePath +
                                "?pageViewer=true&dataPath=" + dataPath);
                    } else {
                        window.location.href = Granite.HTTP
                            .externalize("/mnt/overlay/dam/gui/content/assets/annotate.html" +
                                navigatePath + "?dataPath=" + dataPath);
                    }
                    return;
                }
            }
        }

        if ($img.find("#asset-mainimage").length === 0 && $("#dam-aasetdetail-zoom-canvas").length > 0) {
            if (CUI.util.isTouch) {
                $(
                    ".foundation-content-current .asset-view .dam-zoom-buttons .coral-Icon--revert")
                    .trigger("tap", [ "hardReset" ]);
            } else {
                $(
                    ".foundation-content-current .asset-view .dam-zoom-buttons .coral-Icon--revert")
                    .trigger("click", [ "hardReset" ]);
            }
            $img = $(".asset-view").find("img");
        }

        if (annotationData && annotationData.length && annotationData !== "null" && $img !== undefined) {
            annotationData = annotationData.substring(annotationData.indexOf(",") + 1);
            var options = {};
            options.resizeWatch = true;
            options.canvasClass = "dam-canvas-class";
            var b;
            var vidDiv = (isDAMPreview) ? $("video")[0] : video;
            if (vidDiv) {
                b = $(vidDiv).annotation(options);
                $("canvas").css("display", "none");
            } else {
                if ($("#image-preview").length > 0) {
                    $("#image-preview").s7preview("hide");
                    $(".asset-detail-views-image").css({ "display": "block" });
                }
                $("canvas").css("display", "none");
                b = $img.annotation(options);
            }

            b.close();
            b.clear();
            b.open();
            b.fromJson(annotationData);
            b.show();

            if (!isDAMPreview) {
                $("canvas.dam-canvas-class").on("click", function(e) {
                    if ($("#image-preview").s7preview) {
                        $("#image-preview").s7preview("show");
                        $("#image-preview").s7preview();
                        // IE 11 does not support remove()
                        if ($.browser.msie || e.target.remove === undefined) {
                            e.target.removeNode();
                        } else {
                            e.target.remove();
                        }
                    }
                });
            }
        }
    }

    $(document).on("mouseover", eventSelector, function(e) {
        if (checkIfAssetDetailsPage()) {
            if (checkIfAnnotationFilter()) {
                $(balloonSelector).addClass("balloonClickable");
            } else {
                $(balloonSelector).removeClass("balloonClickable");
            }
        }
    });

    function changeVideoIconPauseToPlay(playPauseVideoControl) {
        var playIcon = playPauseVideoControl.children("coral-Icon");
        if (playIcon.hasClass("coral-Icon--pauseCircle")) {
            playIcon.removeClass("coral-Icon--pauseCircle");
            playIcon.addClass("coral-Icon--playCircle");
        }
    }

    $(document).on("click", previewSelector, function(e) {
        var $previewEl = $(e.target).closest(".cq-common-admin-timeline-event");
        var previewImagePath = $previewEl.data("preview");
        var previewImageAltText = $previewEl.data("alt");
        var baseURI = $previewEl.context.baseURI;
        var dialog;
        var content = new Image();
        if ($("#versionPreview").length === 0) {
            dialog = new Coral.Dialog().set({
                id: "versionPreview",
                closable: "on",
                header: {
                    innerText: Granite.I18n.get("Version Preview")
                }
            });
            $(document.body).append(dialog);
        } else {
            dialog = $("#versionPreview")[0];
        }
        var index = baseURI.lastIndexOf(".");
        var fileExt = baseURI.substring(index + 1);
        var isPdf = fileExt.toLowerCase() === "pdf";
        var form = $previewEl.find("form");
        if (!isPdf && form) {
            var formAction = form.attr("action");
            if (formAction) {
                isPdf = formAction.replace(".version.html", "").endsWith(".pdf");
            }
        }
        if (isPdf) {
            var rootFolderIndex = previewImagePath.lastIndexOf("/");
            var originalRenditionPath = previewImagePath.substring(0, rootFolderIndex) + "/original";
            showPdfViewerDialog(dialog, originalRenditionPath, previewImageAltText);
        } else {
            $(content).load(function() {
                dialog.content.innerHTML = content.outerHTML;
                dialog.show();
            }).attr("src", previewImagePath).attr("alt", previewImageAltText);
        }
    });

    function showPdfViewerDialog(dialog, filePath, fileName) {
        var body = '<div id="pdf-timeline-preview" style="width: 700px; height: 1000px; box-shadow: 1px 1px 10px 1px' +
            ' #dadada;"></div>\n';

        var mainScript = document.createElement("script");
        // avoid loading dc_core twice
        if (window.AdobeDC) {
            window.AdobeDC = undefined;
            window.adobe_dc_sdk = undefined; // eslint-disable-line camelcase
            window.adobe_dc_view_sdk = undefined; // eslint-disable-line camelcase
        }
        mainScript.setAttribute("src", "https://documentcloud.adobe.com/view-sdk/main.js");

        var pdfviewerScript = document.createElement("script");
        pdfviewerScript.setAttribute("src", "pdfviewer.js");
        pdfviewerScript.setAttribute("id", "pdf-timeline-script");
        pdfviewerScript.setAttribute("filePath", filePath);
        pdfviewerScript.setAttribute("fileName", fileName);

        dialog.content.innerHTML = body;
        dialog.content.appendChild(mainScript);
        dialog.content.appendChild(pdfviewerScript);
        dialog.show();
    }

    function checkIfAssetDetailsPage() {
        var loc = window.location.pathname;
        var assetdetailSelector = /\/assetdetails\.html\//i;

        return loc.match(assetdetailSelector);
    }

    function checkIfAnnotatePage() {
        var loc = window.location.pathname;


        var assetdetailSelector = /annotate.html/;

        return loc.match(assetdetailSelector);
    }

    function checkIfAnnotationFilter() {
        var timelineFilterSelector = ".cq-common-admin-timeline-filter";
        var selectedFilter = $(timelineFilterSelector).find("button").text();

        return (selectedFilter === Granite.I18n.get("Annotations"));
    }


    $(document).on("foundation-contentloaded", function() {
        var $timeline = $(".cq-common-admin-timeline");
        var timelineEvents = ".cq-common-admin-timeline-events";

        // hack to forcefully open the timeline rail on annotate page
        var cycleButtonItem = $("coral-cyclebutton-item[data-granite-toggleable-control-name='timeline']");
        if (checkIfAnnotatePage() && cycleButtonItem.hasClass("is-selected")) {
            cycleButtonItem.click();
        }
        $(timelineEvents, $timeline).on("foundation-contentloaded.foundation", function(e) {
            var currentURL = window.location.href;
            var dataPathParam = (new URL(currentURL)).searchParams.get("dataPath");
            if (dataPathParam) {
                var $section = $("section[data-path='" + dataPathParam + "']");
                if (!$section.hasClass("is-active")) {
                    $section.click();
                }
            }
        });

        // Navigate timeline toolbar actions using arrow keys
        $(document).keyup(function(e) {
            var timelineActionBtns =
                $(".cq-common-admin-timeline-toolbar-actions-button._coral-Button._coral-Button--primary");
            var currentFocusedElement = $(document.activeElement);

            if (timelineActionBtns.is(currentFocusedElement)) {
                var currentFocusedBtnIndex = timelineActionBtns.index(currentFocusedElement);

                if (e.keyCode === 40 || e.keyCode === 39) {
                    if (currentFocusedBtnIndex < timelineActionBtns.length - 1) {
                        timelineActionBtns.eq(currentFocusedBtnIndex + 1).focus();
                    }
                } else if (e.keyCode === 38 || e.keyCode === 37) {
                    if (currentFocusedBtnIndex > 0) {
                        timelineActionBtns.eq(currentFocusedBtnIndex - 1).focus();
                    }
                }
            }
        });

        // Prevent tabbing to comment input while timeline actions are visible
        var showTimelineBtns =
            document.getElementsByClassName("cq-common-admin-timeline-toolbar-actions-button")[2];
        var timelineBtnsContainer =
            // eslint-disable-next-line max-len
            document.getElementsByClassName("cq-common-admin-timeline-toolbar-actions cq-common-admin-timeline-toolbar-actions-main cq-common-admin-timeline-toggleable")[0];
        var commentInput =
            document.getElementById("cq-common-admin-timeline-toolbar-actions-comment-text");

        var observer = new MutationObserver(function(mutationsList) {
            for (var i = 0; i < mutationsList.length; i++) {
                var mutation = mutationsList[i];
                if (mutation.type === "attributes" && mutation.attributeName === "hidden") {
                    if (mutation.target.getAttribute("hidden") === "hidden") {
                        showTimelineBtns.setAttribute("tabindex", "0");
                        commentInput.setAttribute("tabindex", "0");
                    } else {
                        showTimelineBtns.setAttribute("tabindex", "-1");
                        commentInput.setAttribute("tabindex", "-1");
                    }
                }
            }
        });

        var observerOptions = { attributes: true, attributeFilter: [ "hidden" ] };
        observer.observe(timelineBtnsContainer, observerOptions);

        // Hide timeline actions buttons when tabbing to another element
        timelineBtnsContainer.addEventListener("focusout", function(e) {
            if (!timelineBtnsContainer.contains(e.relatedTarget)) {
                timelineBtnsContainer.setAttribute("hidden", "hidden");
            }
        });
    });
})(document, Granite.$);

/*
 * ADOBE CONFIDENTIAL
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
 */
/**
 * Compare a version with the current image using a swipe gesture
 */
(function(document, $) {
    "use strict";

    var eventSelector = ".cq-common-admin-timeline-event";
    var prevMarkup = "";
    var deletedFrameOriginalWidth = 0;
    var touch = "ontouchstart" in window;

    $(document).on("click", eventSelector, function(e) {
        var $previewEl = $(e.target).closest(".cq-common-admin-timeline-event");
        var assetMimeType = $previewEl.data("assetMimeType");
        // CQ-39468:No version compare for any 'non-image' type assets
        if (assetMimeType && assetMimeType.indexOf("image") !== 0) {
            return;
        }
        var previewImagePath = Granite.UI.Foundation.XSS.sanitizeHtml($previewEl.data("preview"));
        if (previewImagePath && $(e.target).prop("tagName") !== "INPUT") {
            // If an already opened version is clicked, then refresh the content.
            if ($previewEl.hasClass("version-compare-open")) {
                $previewEl.removeClass("version-compare-open");
                var contentAPI = $(".foundation-content").adaptTo("foundation-content");
                contentAPI.refresh();
                return;
            }

            // If another version is clicked when a version is
            // already open, then remove the added class from
            // the previous versions
            $(".version-compare-open").each(function() {
                $(this).removeClass("version-compare-open");
            });

            $previewEl.addClass("version-compare-open");
            if (prevMarkup.length > 0) {
                $(".asset-detail-view").html(prevMarkup);
                prevMarkup = "";
            }

            var currentVersionWidth = 500;
            var currentVersionHeight = 400;
            // Get the current version dimensions if present
            if ($previewEl.data("previewHeight") !== -1) {
                currentVersionHeight = $previewEl.data("previewHeight");
            }
            if ($previewEl.data("previewWidth") !== -1) {
                currentVersionWidth = $previewEl.data("previewWidth");
            }

            var originalWidth = 500;
            var originalHeight = 400;
            // Get the latest image dimensions if present
            var $original = $(".asset-detail-views-image");
            if ($original.data("orig-height")) {
                originalHeight = $original.data("orig-height");
            }
            if ($original.data("orig-width")) {
                originalWidth = $original.data("orig-width");
            }

            currentVersionHeight = originalHeight = Math.max(currentVersionHeight, originalHeight);
            currentVersionWidth = originalWidth = Math.max(currentVersionWidth, originalWidth);

            var containerWidth = 800;
            var containerHeight = 500;
            var $container = $(".asset-detail-view");
            // Get the container dimensions in order to fit both the images inside the container
            if ($container.css("height")) {
                containerHeight = parseInt($container.css("height"), 10);
            }
            if ($container.css("width")) {
                containerWidth = parseInt($container.css("width"), 10);
            }

            var n;
            var r;
            var i;
            var o;
            var parentDiv;
            var scaleFactor;
            var scaleFactorX;
            var scaleFactorY;

            parentDiv = {
                height: Math.max(currentVersionHeight, originalHeight),
                width: Math.max(currentVersionWidth, originalWidth)
            };

            n = Math.floor(parentDiv.width - currentVersionWidth) / 2;
            r = Math.floor(parentDiv.height - currentVersionHeight) / 2;
            i = Math.floor(parentDiv.width - originalWidth) / 2;
            o = Math.floor(parentDiv.height - originalHeight) / 2;

            scaleFactor = 1;
            scaleFactorX = 1;
            scaleFactorY = 1;

            if (parentDiv.width > containerWidth - 10) {
                scaleFactorX = (containerWidth - 10) / parentDiv.width;
            }

            if (parentDiv.height > containerHeight - 10) {
                scaleFactorY = (containerHeight - 10) / parentDiv.height;
            }

            scaleFactor = Math.min(scaleFactorX, scaleFactorY);

            var baseVersion = $(".asset-detail-views-image").attr("src");

            var versionCompareMarkup = "<div class=\"version-compare-outer-shell\">" +
                                        "<div class=\"swipe view asset-detail-views-image\"" +
                                        "style=\"display: block\">" +
                                        "<div class=\"swipe-frame\">" +
                                        "<span class=\"deleted-frame\"><img class=\"base asset\" src=\"" +
                                        baseVersion + "\"></span>" +
                                        "<span class=\"swipe-shell\"><span class=\"added-frame\">" +
                                        "<img class=\"current version\" src=\"" +
                                        previewImagePath + "\"></span></span>" +
                                        "<div class=\"swipe-bar\" style=\"left: 0px;\">" +
                                        "<div class=\"arrow-left\"></div></div></div></div>";


            prevMarkup = $(".asset-detail-view").html();
            $(".asset-detail-view").html(versionCompareMarkup);

            // bb CQ-4226179 adding to fix version compare for DM hybrid
            if ($("#image-preview").s7preview) {
                $("#image-preview").s7preview("hide");
                $(".asset-detail-view").show();
            }


            $(".current.version").css({
                width: currentVersionWidth * scaleFactor,
                height: currentVersionHeight * scaleFactor
            });

            $(".base.asset").css({
                width: originalWidth * scaleFactor,
                height: originalHeight * scaleFactor
            });

            $(".current.version").parent().css({
                margin: "0px " + n * scaleFactor + "px",
                width: currentVersionWidth * scaleFactor + 2,
                height: currentVersionHeight * scaleFactor + 2
            });

            deletedFrameOriginalWidth = originalWidth * scaleFactor + 2;
            $(".base.asset").parent().css({
                margin: "" + o * scaleFactor + "px " + i * scaleFactor + "px",
                width: originalWidth * scaleFactor + 2,
                height: originalHeight * scaleFactor + 2
            });

            $(".base.asset").parent().parent().css({
                width: parentDiv.width * scaleFactor + 2,
                height: parentDiv.height * scaleFactor + 2
            });

            $(".current.version").parent().parent().css({
                padding: "" + r * scaleFactor + "px 0 0 0",
                width: 0,
                height: parentDiv.height * scaleFactor - r * scaleFactor + 4
            });

            $(".swipe").css({
                width: parentDiv.width * scaleFactor + 2,
                height: parentDiv.height * scaleFactor + 4
            });

            $(".swipe-bar").css("left", parentDiv.width * scaleFactor + "px");
            $(".arrow-left").css("margin-top", parentDiv.height * scaleFactor / 2 + "px");
        }
    });

    $(document).on("mouseenter", ".swipe-bar", function(e) {
        $(".swipe-bar").css({ "background": "#3670C4" });
        $(".arrow-left").css({ "border-color": "#3670C4" });
    });

    $(document).on("mouseenter", ".arrow-left", function(e) {
        $(".swipe-bar").css({ "background": "#3670C4" });
        $(".arrow-left").css({ "border-color": "#3670C4" });
    });
    $(document).on("mouseleave", ".swipe-bar", function(e) {
        $(".swipe-bar").css({ "background": "#C8C8C8" });
        $(".arrow-left").css({ "border-color": "#C8C8C8" });
    });

    $(document).on("mouseleave", ".arrow-left", function(e) {
        $(".swipe-bar").css({ "background": "#C8C8C8" });
        $(".arrow-left").css({ "border-color": "#C8C8C8" });
    });

    $(document).on("mousedown touchstart", ".swipe-bar", function(e) {
        var swipeBarParent;
        var n;
        var swipeBar;

        e.preventDefault(); // To prevent selection of the image
        swipeBar = $(".swipe-bar");
        swipeBarParent = swipeBar.parent();
        n = swipeBarParent.width() - swipeBar.width();
        $("body").css({
            cursor: "pointer"
        });
        $(".swipe-bar").css({ "background": "#3670C4" });
        $(".arrow-left").css({ "border-color": "#3670C4" });

        $(document).on("mousemove.swipe touchmove.swipe", function(e) {
            var r;
            e.preventDefault();
            if (touch) {
                var originalClientX = e.originalEvent.touches[0].clientX;
                if (navigator.userAgent.toLowerCase().indexOf("firefox") > -1) {
                    originalClientX = e.originalEvent.clientX;
                }
                r = originalClientX - swipeBarParent.offset().left;
            } else {
                r = e.clientX - swipeBarParent.offset().left;
            }
            if (0 > r) {
                r = 0;
            }
            if (r > n) {
                r = n;
            }
            var deletedFrameAdjustedWidth = deletedFrameOriginalWidth;
            var deletedFrameMarginLeft = parseFloat($(".deleted-frame").css("margin-left"));
            if (r <= deletedFrameOriginalWidth + deletedFrameMarginLeft) {
                deletedFrameAdjustedWidth = Math.max(0, r - deletedFrameMarginLeft);
            }
            swipeBar.css({
                left: r
            }), $(".swipe-shell").css({
                width: $(".swipe-frame").width() - r
            }), $(".deleted-frame").css({
                width: deletedFrameAdjustedWidth
            });

            $(document).on("mouseup.swipe touchend.swipe", function() {
                $(".swipe-bar").css({ "background": "#C8C8C8" });
                $(".arrow-left").css({ "border-color": "#C8C8C8" });
                return $(document).off(".swipe"), $("body").css({
                    cursor: "auto"
                });
            });
        });
    });

    $(document).on("click", "#aem-assets-rail-timeline > div > button", function(e) {
        var contentAPI = $(".foundation-content").adaptTo("foundation-content");
        contentAPI.refresh();
    });

    $(document).on("foundation-contentloaded", function() {
        prevMarkup = "";
    });
})(document, Granite.$);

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

/**
 * Selection handling of annotation timeline events for DAM.
 */

(function(document, $) {
    "use strict";

    var $timeline;
    var $inputs = [];
    var $printAllInput = null;
    var selectionState = {};
    var selectAllSpanId = "select-all-" + Math.floor(1000 + Math.random() * 9000);

    var checkBoxOptions = [{
        targetContainer: ".cq-common-admin-timeline-header-approval-status:not([hidden])",
        targetClass: "cq-common-admin-timeline-header-approval-status-has-checkbox",
        checkBoxClass: "cq-common-admin-timeline-event-print-approval-status",
        checkBoxName: "printApproval"
    },
    {
        targetContainer: ".cq-common-admin-timeline-print-selection-all",
        targetClass: "",
        checkBoxClass: "cq-common-admin-timeline-event-print-all",
        checkBoxName: "printAll"
    },
    {
        targetContainer: ".cq-dam-admin-timeline-event-annotation",
        targetClass: "cq-common-admin-timeline-event-has-checkbox",
        checkBoxClass: "cq-common-admin-timeline-event-print-annotation",
        checkBoxName: "printAnnotation"
    }];


    $(document).on("foundation-contentloaded", function(e) {
        if (isPrintSelection()) {
            initialize();
        }
    });

    function initialize() {
        $timeline = $(".cq-common-admin-timeline");
        $timeline.data("printSelectionState", {});
        preventDefaultEventSelection();

        // prepare select all container
        if ($(".cq-common-admin-timeline-print-selection-all", $timeline).length === 0) {
            $("<section></section>")
                .addClass("cq-common-admin-timeline-print-selection-all")
                .html("<span id=" + selectAllSpanId + " class='text'>" + Granite.I18n.get("SELECT ALL") + "</span>")
                .insertBefore(".cq-common-admin-timeline-scrollarea");
        }

        $(".cq-common-admin-timeline-events", $timeline).on("foundation-contentloaded.foundation", function(e) {
            appendCheckBoxes();
            togglePrintAction();
        });

        $timeline.on("cq-common-admin-timeline-header-status-loaded", function(e) {
            if ($(".cq-common-admin-timeline-header-approval-status").length > 0) {
                appendCheckBoxes();
                togglePrintAction();
            }
        });
    }

    function preventDefaultEventSelection() {
        $(document)
            .on(
                "click",
                ".cq-common-admin-timeline-event",
                function(e) {
                    e.stopPropagation();
                });
    }

    function getCheckBoxHtml(className, name, value) {
        var checkBox = '<div class="cq-common-admin-timeline-print-checkbox ' + className + '">' +
                    '<label class="coral-Checkbox">' +
                    '<input class="coral-Checkbox-input cq-common-admin-timeline-print-checkbox-input"' +
                    'type="checkbox" name="' +
                    name + '" value="' + value + '">' +
                    '<span class="coral-Checkbox-checkmark"></span>' +
                    "</label>" +
                    "</div>";
        return checkBox;
    }

    function appendCheckBoxes() {
        $.each(checkBoxOptions, function(index, item) {
            $(item.targetContainer).each(function() {
                var $targetEl = $(this);
                var checkBoxValue = "";
                checkBoxValue = (!item.checkBoxName) ? $targetEl.data("path") : "true";
                var stateKey = (item.checkBoxName === "printAnnotation") ? $targetEl.data("path") : item.checkBoxName;
                var checkBoxHtml = getCheckBoxHtml(item.checkBoxClass, item.checkBoxName, checkBoxValue);
                var $checkBox = $(checkBoxHtml);
                var $input = $("input[type=checkBox]", $checkBox);
                $input.data("stateKey", stateKey);

                if (!$(".cq-common-admin-timeline-print-checkbox", $targetEl).length) {
                    $targetEl.addClass(item.targetClass);
                    $targetEl.prepend($checkBox);

                    // restore previous selection or autoselect if all selected
                    var isChecked = !!((selectionState[stateKey] || selectionState["printAll"]));
                    toggleInput($input, isChecked);

                    // input change listener
                    $input.off("change").on("change", function(e) {
                        var $input = $(this);
                        if ($input.attr("name") === "printAll") {
                            toggleAll();
                        } else {
                            if (!$input.prop("checked")) {
                                $printAllInput.prop("checked", false);
                                selectionState["printAll"] = false;
                            }
                        }
                        selectionState[stateKey] = $input.prop("checked");
                        $timeline.prop("data-printSelectionState", selectionState);
                    });
                }

                // add aria-labelledby to the checkbox label element
                if (item.checkBoxName === "printAll") {
                    var $labelPrintAll = $("label", $checkBox);
                    // aria-labelledby = the id of the section span element
                    $labelPrintAll.attr("aria-labelledby", selectAllSpanId);
                } else if (item.checkBoxName === "printAnnotation") {
                    var $labelPrintAnnotation = $("label", $checkBox);
                    // aria-labelledby = the aria-labelledby of the section element
                    $labelPrintAnnotation.attr("aria-labelledby", $targetEl.attr("aria-labelledby"));
                }
            });
        });

        $inputs = $(".cq-common-admin-timeline-print-checkbox input");
        $printAllInput = $inputs.filter('input[name="printAll"]');
    }

    function toggleInput($input, isChecked) {
        var stateKey = $input.data("stateKey") || "";
        $input.prop("checked", isChecked);
        selectionState[stateKey] = isChecked;
        // save state to element data to access it from print action dialog
        $timeline.prop("data-printSelectionState", selectionState);
    }

    function toggleAll() {
        $inputs.not($printAllInput).each(function() {
            toggleInput($(this), $printAllInput.prop("checked"));
        });
    }

    function togglePrintAction() {
        var hasSubAssets = $(".foundation-content-path").data("foundation-subasset");
        var hasAnnotations = ($('input[name="printAnnotation"]').length > 0);
        var hasApprovalStatus = ($('input[name="printApproval"]').length > 0);
        // print action has to be always present on Annotate DOM, set visibility by render conditions
        if (hasAnnotations || hasApprovalStatus || hasSubAssets) {
            $(".cq-damadmin-admin-rendition-print-activator").removeAttr("hidden");
        } else {
            $(".cq-damadmin-admin-rendition-print-activator").attr("hidden", true);
        }
    }

    function isPrintSelection() {
        var isPrintSelection = false;
        var loc = window.location.pathname;
        var isPrintActionAvailable = ($(".cq-damadmin-admin-rendition-print-activator").length > 0);
        var pageSelectors = [
            /\/assetdetails\.html/i,
            /\/annotate\.html/i
        ];
        if (isPrintActionAvailable) {
            for (var i = 0; i < pageSelectors.length; i++) {
                if (loc.match(pageSelectors[i])) {
                    isPrintSelection = true;
                    break;
                }
            }
        }
        return isPrintSelection;
    }
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */

/**
 * Listens to foundation slections change events (triggered for instance by the
 * card or list layout) and triggers the general timeline change event [0]
 * passing the selected paths.
 *
 * [0] cq-common-admin-timeline-change.cq-common-admin-timeline Most of the
 * timeline UI elements are controlled here
 * /libs/cq/gui/components/common/admin/timeline/clientlibs/timeline/js/listeners/events.change.js
 * This script is mainly to attend customizations needed for DAM
 */

(function(document, Granite, $) {
    "use strict";

    // Timeline Parent Div for left rail
    var timelineSelector = ".cq-common-admin-timeline";
    // Actions available for creating Version and starting Workflow
    var versionActionSelector = "cq-common-admin-timeline-toolbar-actions-version";
    // comment Text Box available on toolbar = Since toggle icon is part of
    // comment section , so disable it instead of hiding
    var commentBoxSelector = "cq-common-admin-timeline-toolbar-actions-comment";
    var actionsMainSelector = "cq-common-admin-timeline-toolbar-actions-main";
    var timelineNs = "cq-common-admin-timeline";
    var changeEventName = "cq-common-admin-timeline-change";

    function getCurrentUserId() {
        var currentUserId = "";
        var currentUserInfo;
        var CURRENT_USER_JSON_PATH = Granite.HTTP.externalize("/libs/granite/security/currentuser.json");
        var result = Granite.$.ajax({
            type: "GET",
            async: false,
            url: CURRENT_USER_JSON_PATH
        });
        if (result.status === 200) {
            currentUserInfo = JSON.parse(result.responseText);
            currentUserId = currentUserInfo.authorizableId;
        }
        return currentUserId;
    }

    var currentUserId = getCurrentUserId();
    var isAssetConsole = (window.location.pathname.indexOf("/assets.html") > -1);

    function updateTimeline(collection) {
        var $asset;
        var assetData = {};
        var type = "";
        var isFolder = false;
        var isCheckedOut = false;
        var isCheckedOutByCurrentUser = false;
        var isSubAsset = false;
        var isParentAssetCheckedOut = false;
        var isParentAssetCheckedOutByCurrentUser = false;
        var isLiveCopy = false;

        var canEdit = true;
        currentUserId = currentUserId !== "" ? currentUserId : getCurrentUserId();

        if (collection.is(".foundation-layout-card") && !collection.is(".mode-selection")) {
            return;
        }
        var paths = [];
        if ($(timelineSelector).data("paths")) {
            paths = $(timelineSelector).data("paths");
        }

        if (paths.length === 1) {
            $asset = $(".cq-damadmin-admin-childpages " +
                    ".foundation-collection-assets-meta[data-foundation-collection-meta-path=\"" +
                    paths[0] + "\"]");

            if ($asset.length === 0) {
                return;
            }

            assetData = $asset.data() || {};

            // check if its a Folder or an Asset
            type = assetData.foundationCollectionMetaType;
            isSubAsset = assetData.assetIsSubAsset;
            isCheckedOut = assetData.assetIsCheckedOut;
            isCheckedOutByCurrentUser = assetData.assetCheckedOutByCurrentUser;
            isParentAssetCheckedOut = assetData.parentAssetIsCheckedOut;
            isParentAssetCheckedOutByCurrentUser = assetData.parentAssetCheckedOutByCurrentUser;
            isLiveCopy = assetData.msmIsLivecopy;

            canEdit = !isLiveCopy && (isSubAsset ? (!isParentAssetCheckedOut || isParentAssetCheckedOutByCurrentUser)
                : (!isCheckedOut || isCheckedOutByCurrentUser));

            if (type === "directory") {
                $("[data-rel=\"" + actionsMainSelector + "\"]").removeAttr(
                    "hidden");
                $("[data-rel=\"" + versionActionSelector + "\"]").attr(
                    "hidden", true);
                $("[name=\"" + commentBoxSelector + "\"]").attr("disabled",
                    "true");
            } else if (!canEdit) {
                $("[data-rel=\"" + actionsMainSelector + "\"]").attr("hidden",
                    true);
                $("[name=\"" + commentBoxSelector + "\"]").attr("disabled",
                    "true");
            } else {
                $("[data-rel=\"" + actionsMainSelector + "\"]").removeAttr(
                    "hidden");
                if (type === "collection") {
                    $("[data-rel=\"" + versionActionSelector + "\"]").attr(
                        "hidden", true);
                } else {
                    $("[data-rel=\"" + versionActionSelector + "\"]")
                        .removeAttr("hidden");
                }
                $("[name=\"" + commentBoxSelector + "\"]").removeAttr(
                    "disabled");
            }
        } else if (paths.length > 1) {
            // if one Asset cannot be edited, then none can
            for (var i = 0; i < paths.length; i++) {
                $asset = $(".foundation-collection-assets-meta[data-foundation-collection-meta-path=\"" +
                        paths[i] + "\"]");
                assetData = $asset.data() || {};
                isFolder = assetData.foundationCollectionMetaFolder;
                isSubAsset = assetData.assetIsSubAsset;
                isCheckedOut = assetData.assetIsCheckedOut;
                isCheckedOutByCurrentUser = assetData.assetCheckedOutByCurrentUser;
                isParentAssetCheckedOut = assetData.parentAssetIsCheckedOut;
                isParentAssetCheckedOutByCurrentUser = assetData.parentAssetCheckedOutByCurrentUser;
                isLiveCopy = assetData.msmIsLivecopy;

                var isEditableAsset = isSubAsset ? (!isParentAssetCheckedOut || isParentAssetCheckedOutByCurrentUser)
                    : (!isCheckedOut || isCheckedOutByCurrentUser);

                if (isFolder || !isEditableAsset || isLiveCopy) {
                    canEdit = false;
                    break;
                }
            }
            if (!canEdit) {
                $("[data-rel=\"" + actionsMainSelector + "\"]").attr("hidden", true);
                $("[name=\"" + commentBoxSelector + "\"]").attr("disabled", "true");
            } else {
                $("[data-rel=\"" + actionsMainSelector + "\"]").removeAttr("hidden");
                $("[name=\"" + commentBoxSelector + "\"]").removeAttr("disabled");
            }
        }
    }

    $(document).on(changeEventName + "." + timelineNs, function(e) {
        var $collection = isAssetConsole
            ? $(".foundation-collection")
            : $(e.target);
        updateTimeline($collection);
    });
})(document, Granite, Granite.$);


/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2022 Adobe Systems Incorporated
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
/* global Granite, AdobeDC */
(function(document, $) {
    "use strict";
    var viewerConfig = {
        showAnnotationTools: false,
        showDownloadPDF: false,
        showPrintPDF: false,
        showPageControls: false,
        defaultViewMode: "FIT_WIDTH"
    };

    document.addEventListener("adobe_dc_view_sdk.ready", function() {
        var filePath = document.getElementById("pdf-timeline-script").getAttribute("filePath");
        var fileName = document.getElementById("pdf-timeline-script").getAttribute("fileName");
        var adobeDCView = new AdobeDC.View({
            clientId: "e4af3c3a0dc84729b8cfeeffe8868c85",
            divId: "pdf-timeline-preview"
        });
        adobeDCView.previewFile({
            content: { location: { url: filePath } },
            metaData: { fileName: fileName }
        }, viewerConfig);
    });
})(document, Granite.$);

