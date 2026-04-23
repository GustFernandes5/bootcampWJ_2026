/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 * 
 *  Copyright 2017 Adobe
 *  All Rights Reserved.
 * 
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any. The intellectual
 * and technical concepts contained herein are proprietary to Adobe
 * and its suppliers and are protected by all applicable intellectual
 * property laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 *************************************************************************/
 
(function ($, window) {
    "use strict";
    window.Dam = window.Dam || {};
    Dam.CFM = Dam.CFM || {};
    
    CUI.rte.cfm = CUI.rte.cfm || {};

})($, window);

/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 * 
 *  Copyright 2017 Adobe
 *  All Rights Reserved.
 * 
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any. The intellectual
 * and technical concepts contained herein are proprietary to Adobe
 * and its suppliers and are protected by all applicable intellectual
 * property laws, including trade secret and copyright laws.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 *************************************************************************/
 
// temporary patches (mostly RTE, because of the cumbersome release process)

CUI.rte.genhtml.ConverterChain.prototype.initialize = function(config, rules) {
    var com = CUI.rte.Common;
    this._chain = [ ];
    if (config.hasOwnProperty("converters")) {
        var converters = config.converters;
        converters = com.toArray(converters);
        if (converters && CUI.rte.Utils.isArray(converters)) {
            for (var c = 0; c < converters.length; c++) {
                var converterDef = converters[c];
                if (converterDef.hasOwnProperty("type")) {
                    var type = converterDef.type;
                    var converter = CUI.rte.genhtml.ConverterRegistry.create(type);
                    converter.configure(converterDef, rules);
                    this._chain.push(converter);
                }
            }
        }
        delete config.converters;
    }
};


CUI.rte.genhtml.Converter.AbstractConverter.prototype.configure = function(config, rules) {
    this.rules = rules;
    this.detectors = [ ];
    this.name = (config.hasOwnProperty("name")
            ? config.name
            : "c_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000));
    if (config.hasOwnProperty("detectors")) {
        var detectors = config.detectors;
        detectors = CUI.rte.Common.toArray(detectors);
        if (detectors && CUI.rte.Utils.isArray(detectors)) {
            for (var d = 0; d < detectors.length; d++) {
                var detectorDef = detectors[d];
                if (detectorDef.hasOwnProperty("type")) {
                    var type = detectorDef.type;
                    var detector = CUI.rte.genhtml.DetectorRegistry.create(type);
                    detector.configure(detectorDef || { });
                    this.detectors.push(detector);
                }
            }
        }
    }
};

CUI.rte.Common.getLastChild = function(node, isRecCall) {
    if (!node) {
        return null;
    }

    var com = CUI.rte.Common;
    if (node.nodeType == 3) {
        return node;
    }
    var childCnt = node.childNodes.length;
    if (childCnt == 0) {
        return (isRecCall ? node : null);
    }
    return com.getLastChild(node.childNodes[childCnt - 1], true);
};

/*************************************************************************
*
* ADOBE CONFIDENTIAL
* ___________________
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
**************************************************************************/

// TODO - move to Coral Ui once tested & ready

CUI.rte.genhtml.ElementDetector = new Class({

    toString: "ElementDetector",

    extend: CUI.rte.genhtml.Detector,

    tagDef: null,


    configure: function(config) {
        this.tagDef = { };
        if (config.hasOwnProperty("tagName")) {
            this.tagDef.tagName = config.tagName;
        }
        if (config.hasOwnProperty("attribsDefined")) {
            this.tagDef.attribsDefined = config.attribsDefined;
        }
        if (config.hasOwnProperty("attribsUndefined")) {
            this.tagDef.attribsUndefined = config.attribsUndefined;
        }
        if (config.hasOwnProperty("attribValues")) {
            this.tagDef.attribValues = config.attribValues;
        }
        if (config.hasOwnProperty("empty")) {
            this.tagDef.empty = !!config.empty;
        }
    },

    accepts: function(domNode) {
        return CUI.rte.Common.matchesTagDef(domNode, this.tagDef);
    }

});

// register detector
CUI.rte.genhtml.DetectorRegistry.register("element", CUI.rte.genhtml.ElementDetector);
/*************************************************************************
*
* ADOBE CONFIDENTIAL
* ___________________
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
**************************************************************************/

(function($) {

    /**
     * @class CUI.rte.cfm.VideoConverter
     * @private
     */
    CUI.rte.cfm.VideoConverter = new Class({

        toString: "VideoConverter",

        extend: CUI.rte.genhtml.Converter.AbstractConverter,

        keepEmptyContainers: false,

        thumbnailWidth: -1,

        thumbnailHeight: -1,

        thumbnailMaxWidth: undefined,

        configure: function (config) {
            this.inherited(arguments);
            this.keepEmptyContainers = !!config.keepEmptyContainers;
            this.thumbnailWidth =
                (config.hasOwnProperty("thumbnailWidth") ? config.thumbnailWidth : -1);
            this.thumbnailHeight =
                (config.hasOwnProperty("thumbnailHeight") ? config.thumbnailHeight : -1);
            this.thumbnailMaxWidth = (config.hasOwnProperty("thumbnailMaxWidth")
                ? config.thumbnailMaxWidth : undefined);
        },

        serialize: function (context, placeholderNode) {
            var com = CUI.rte.Common;
            var pylAttrib = CUI.rte.genhtml.RawConverter.PAYLOAD_ATTRIB;

            var payload = com.getAttribute(placeholderNode, pylAttrib, true);
            payload = (payload != null ? payload : "");
            var payloadDiv = context.createElement("div");
            payloadDiv.innerHTML = payload;

            var replacement = [];
            for (var c = 0; c < payloadDiv.childNodes.length; c++) {
                replacement.push(payloadDiv.childNodes[c]);
            }
            return {
                "replacement": replacement,
                "keepEmptyContainers": this.keepEmptyContainers
            };
        },

        deserialize: function (context, domNode) {
            var com = CUI.rte.Common;
            var pylAttrib = CUI.rte.genhtml.RawConverter.PAYLOAD_ATTRIB;

            var payload = "";
            if (domNode) {
                payload = com.getOuterHTML(context, domNode);
            }

            var placeholder = this._createPlaceholderImage(context);
            com.setAttribute(placeholder,
                    "src", Granite.HTTP.externalize(CUI.rte.Theme.BLANK_IMAGE));
            com.setAttribute(placeholder, "width", 8);
            com.setAttribute(placeholder, "height", 8);
            com.setAttribute(placeholder, pylAttrib, payload);

            var video = context.createElement("video");
            com.setAttribute(video,
                    "src", Granite.HTTP.externalize(com.getAttribute(domNode, "src")));
            var canvas = context.createElement("canvas");
            var ctx = canvas.getContext("2d");

            // deferred loading handling - to avoid the immediate start of editing because
            // of the changes done by the handler
            var counter = context.getState("DAM.CFM.deferred");
            counter = (counter ? counter : 0) + 1;
            context.setState("DAM.CFM.deferred", counter);
            context.setState("DAM.CFM.dirtyHTMLState", true);

            function completeVideo() {
                var counter = context.getState("DAM.CFM.deferred");
                counter = (counter ? counter : 0) - 1;
                context.setState("DAM.CFM.deferred", counter);
            }

            var replacement = placeholder;
            var handler = function (width, height, vWidth, vHeight) {
                ctx.drawImage(video, 0, 0, vWidth, vHeight);
                placeholder.src = canvas.toDataURL();
                completeVideo();
            };

            if (CUI.rte.Common.ua.isIE11 || CUI.rte.Common.ua.isEdge) {

                // IE & Edge need very special care here ... unfortunately including some
                // flickering; basically, all the elements need to be part of the DOM in the
                // visible part of the page to be able to create the snapshot
                var loadDiv = context.createElement("div");
                replacement = loadDiv;
                com.setAttribute(loadDiv, "style", "visibility: hidden");

                // IE requires the video/canvas tags to be part of the actual DOM
                loadDiv.appendChild(video);
                loadDiv.appendChild(canvas);

                handler = function (width, height, vWidth, vHeight) {
                    window.setTimeout(function () {
                        var ctx = canvas.getContext("2d");
                        ctx.drawImage(video, 0, 0, vWidth, vHeight);
                        window.setTimeout(function () {
                            placeholder.src = canvas.toDataURL();
                            var parent = loadDiv.parentNode;
                            parent.insertBefore(placeholder, loadDiv);
                            parent.removeChild(loadDiv);
                            completeVideo();
                        }, 1);
                    }, 1);
                }
            }

            var self = this;
            $(video).on("loadeddata", function () {
                var vWidth = video.videoWidth;
                var vHeight = video.videoHeight;
                var width = vWidth;
                var height = vHeight;
                var aspect = vWidth / vHeight;
                if (self.thumbnailWidth > 0) {
                    width = self.thumbnailWidth;
                    height = Math.round(width / aspect);
                } else if (self.thumbnailHeight > 0) {
                    height = self.thumbnailHeight;
                    width = Math.round(height * aspect);
                } else {
                    var maxWidth = -1;
                    if (typeof(self.thumbnailMaxWidth) == "function") {
                        maxWidth = self.thumbnailMaxWidth();
                    } else if (self.thumbnailMaxWidth > 0) {
                        maxWidth = self.thumbnailMaxWidth;
                    }
                    if ((maxWidth > 0) && (width > maxWidth)) {
                        width = maxWidth;
                        height = Math.round(width / aspect);
                    }
                }
                com.setAttribute(canvas, "width", vWidth);
                com.setAttribute(canvas, "height", vHeight);
                com.setAttribute(placeholder, "width", width);
                com.setAttribute(placeholder, "height", height);
                handler(width, height, vWidth, vHeight);
            });

            return {
                "replacement": replacement
            };
        }

    });

    // register converter
    CUI.rte.genhtml.ConverterRegistry.register("video", CUI.rte.cfm.VideoConverter);

})(window.jQuery);
/*************************************************************************
*
* ADOBE CONFIDENTIAL
* ___________________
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
**************************************************************************/

(function($) {

    var REF_ATTRIB = "data-assetref";

    /**
     * @class CUI.rte.cfm.ImageThumbnailConverter
     * @private
     */
    CUI.rte.cfm.ImageThumbnailConverter = new Class({

        toString: "ImageThumbnailConverter",

        extend: CUI.rte.genhtml.Converter.AbstractConverter,

        keepEmptyContainers: false,

        thumbnailWidth: -1,

        thumbnailHeight: -1,

        thumbnailMaxWidth: undefined,

        configure: function (config) {
            this.inherited(arguments);
            this.keepEmptyContainers = !!config.keepEmptyContainers;
            this.thumbnailWidth =
                (config.hasOwnProperty("thumbnailWidth") ? config.thumbnailWidth : -1);
            this.thumbnailHeight =
                (config.hasOwnProperty("thumbnailHeight") ? config.thumbnailHeight : -1);
            this.thumbnailMaxWidth = (config.hasOwnProperty("thumbnailMaxWidth")
                ? config.thumbnailMaxWidth : undefined);
        },

        serialize: function (context, placeholderNode) {
            var com = CUI.rte.Common;
            var pylAttrib = CUI.rte.genhtml.RawConverter.PAYLOAD_ATTRIB;

            var payload = com.getAttribute(placeholderNode, pylAttrib, true);
            payload = (payload != null ? payload : "");
            var payloadDiv = context.createElement("div");
            payloadDiv.innerHTML = payload;

            var assetRef = com.getAttribute(placeholderNode, REF_ATTRIB);
            var replacement = [];
            for (var c = 0; c < payloadDiv.childNodes.length; c++) {
                var dom = payloadDiv.childNodes[c];
                if (dom.nodeType == 1) {
                    com.setAttribute(dom, REF_ATTRIB, assetRef);
                }
                replacement.push(dom);
            }
            return {
                "replacement": replacement,
                "keepEmptyContainers": this.keepEmptyContainers
            };
        },

        deserialize: function (context, domNode) {
            var com = CUI.rte.Common;
            var pylAttrib = CUI.rte.genhtml.RawConverter.PAYLOAD_ATTRIB;

            var payload = "";
            if (domNode) {
                payload = com.getOuterHTML(context, domNode);
            }

            var assetRef = com.getAttribute(domNode, REF_ATTRIB, true);
            if (!assetRef) {
                var src = com.getAttribute(domNode, "src");

                /* skip img tag (by replacing it with empty text node) if it doesn't have 'src' attribute */
                if (src === null) {
                    return { replacement: context.createTextNode('') };
                }

                var filePos = src.lastIndexOf("/");
                if (filePos > 0) {
                    src = src.substring(filePos + 1);
                }
                var extPos = src.lastIndexOf(".");
                if (extPos > 0) {
                    src = src.substring(0, extPos);
                }
                // asset ref does not require to be URI encoded (but the src is & should be)
                assetRef = decodeURIComponent(src) + "-" + new Date().getTime();
            }

            var placeholder = this._createPlaceholderImage(context);
            com.setAttribute(placeholder,
                    "src", Granite.HTTP.externalize(com.getAttribute(domNode, "src")));
            com.setAttribute(placeholder, pylAttrib, payload);
            com.setAttribute(placeholder, "style", "visibility: hidden;");
            com.setAttribute(placeholder, REF_ATTRIB, assetRef);

            // deferred loading handling - to avoid the immediate start of editing because
            // of the changes done by the handler
            var counter = context.getState("DAM.CFM.deferred");
            counter = (counter ? counter : 0) + 1;
            context.setState("DAM.CFM.deferred", counter);
            context.setState("DAM.CFM.dirtyHTMLState", true);

            var self = this;
            $(placeholder).on("load", function(e) {
                // determine correct width
                var iWidth = placeholder.naturalWidth;
                var iHeight = placeholder.naturalHeight;
                var width = iWidth;
                var height = iHeight;
                var aspect = iWidth / iHeight;
                if (self.thumbnailWidth > 0) {
                    width = self.thumbnailWidth;
                    height = Math.round(width / aspect);
                } else if (self.thumbnailHeight > 0) {
                    height = self.thumbnailHeight;
                    width = Math.round(height * aspect);
                } else {
                    var maxWidth = -1;
                    if (typeof(self.thumbnailMaxWidth) == "function") {
                        maxWidth = self.thumbnailMaxWidth();
                    } else if (self.thumbnailMaxWidth > 0) {
                        maxWidth = self.thumbnailMaxWidth;
                    }
                    if ((maxWidth > 0) && (width > maxWidth)) {
                        width = maxWidth;
                        height = Math.round(width / aspect);
                    }
                }

                // adjust width/height
                com.setAttribute(placeholder, "width", width);
                com.setAttribute(placeholder, "height", height);
                com.removeAttribute(placeholder, "style");

                // handle deferred loading
                var counter = context.getState("DAM.CFM.deferred");
                counter = (counter ? counter : 0) - 1;
                context.setState("DAM.CFM.deferred", counter);
            });

            return {
                "replacement": placeholder
            };
        }

    });

    // register converter
    CUI.rte.genhtml.ConverterRegistry.register("imagethumb", CUI.rte.cfm.ImageThumbnailConverter);

})(window.jQuery);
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

    var ns = window.Dam.CFM;
    var CUI = window.CUI;
    var channel = $(window.document);

    CUI.rte.commands.InsertProcessed = new Class({

        toString: "InsertProcessed",

        extend: CUI.rte.commands.Command,

        isCommand: function(cmdStr) {
            return (cmdStr.toLowerCase() == "insertprocessed");
        },

        getProcessingOptions: function() {
            var cmd = CUI.rte.commands.Command;
            return cmd.PO_NONE;
        },

        execute: function(execDef) {
            var sel = CUI.rte.Selection;
            var dpr = CUI.rte.DomProcessor;
            var com = CUI.rte.Common;

            var context = execDef.editContext;
            var editorKernel = execDef.component;
            var hrls = editorKernel.htmlRules;

            var wrapper = context.createElement("div");
            hrls.serializer.deserialize(context, execDef.value, wrapper, hrls.docType);
            hrls.genericHtml.deserialize(context, wrapper);
            CUI.rte.WhitespaceProcessor.process(context, wrapper);
            editorKernel.preProcessor.preprocess(editorKernel, wrapper);

            var selection = sel.createProcessingSelection(context);

            // If createProcessingSelection returns null,
            // it is probably because the editable div has not been focused yet.
            // We set the cursor to the end of the editable content.
            if (selection === null) {
                var editorEl = context.root;
                editorEl.focus();

                var range = document.createRange();
                range.selectNodeContents(editorEl);
                range.collapse(false);

                var currentSelection = context.win.getSelection();
                currentSelection.removeAllRanges();
                currentSelection.addRange(range);

                selection = sel.createProcessingSelection(context);
            }

            if (selection.endNode) {
                document.execCommand("delete");
                selection = sel.createProcessingSelection(context);
            }

            var node = selection.startNode;
            var offset = selection.startOffset;
            // console.log(node, offset);

            var insertRef = undefined;
            var parent = node.parentNode;
            if (node.nodeType === 3) {
                // insert in a text node
                var textLen = node.nodeValue.length;
                if (offset === 0) {
                    insertRef = node;
                } else if (offset === textLen) {
                    insertRef = node.nextSibling;
                } else {
                    var split = dpr.splitTextNode(context, node, offset);
                    insertRef = split[1];
                }
            }

            else if (node.nodeType == 1) {
                if (com.isOneCharacterNode(node)) {
                    // inserting before/after a image, anchor, etc.
                    if (offset == null) {
                        insertRef = node;
                    } else {
                        insertRef = node.nextSibling;
                    }
                } else {
                    // inserting within a parent structure
                    insertRef = node.childNodes[offset];
                }
            }

            while (wrapper.childNodes.length > 0) {
                var child = wrapper.childNodes[0];
                wrapper.removeChild(child);
                if (insertRef) {
                    parent.insertBefore(child, insertRef);
                } else {
                    parent.appendChild(child);
                }
            }
        },

        queryState: function(selectionDef, cmd) {
            return false;
        }

    });

    // register command
    CUI.rte.commands.CommandRegistry.register("insertprocessed", CUI.rte.commands.InsertProcessed);
}(jQuery, window));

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

(function($, window) {

    CUI.rte.commands.InsertAnnotation = new Class({

        toString: "InsertAnnotation",

        extend: CUI.rte.commands.Command,

        isCommand: function(cmdStr) {
            return (cmdStr.toLowerCase() == "insertannotation");
        },

        getProcessingOptions: function() {
            var cmd = CUI.rte.commands.Command;
            return cmd.PO_BOOKMARK | cmd.PO_SELECTION | cmd.PO_NODELIST;
        },

        execute: function(execDef) {
            var classes = execDef.value.classes;
            var name = execDef.value.name;

            var nodeList = execDef.nodeList;
            if (nodeList) {
                nodeList.surround(execDef.editContext, "span", {
                    "className": classes,
                    "data-annotation": name 
                });
            }
        },

        queryState: function(selectionDef, cmd) {
            return false;
        }

    });

}(jQuery, window));


// register command
CUI.rte.commands.CommandRegistry.register("insertannotation",
        CUI.rte.commands.InsertAnnotation);
/*************************************************************************
 *
 * ADOBE CONFIDENTIAL
 * ___________________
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
 **************************************************************************/
/* global Class: true */
/* jshint strict: false */
(function ($, CUI) {

    function addInColumnContainer(frag, html, cssModifierSuffix) {
        var container = $("<div>").addClass("rte-dialog-columnContainer");

        var column = $("<div>").addClass("rte-dialog-column").appendTo(container);
        if (cssModifierSuffix) {
            column.addClass("rte-dialog-column--" + cssModifierSuffix);
        }

        column.html(html);

        frag.appendChild(container[0]);
    }

    function createDialogContent(elements, config) {
        var frag = document.createDocumentFragment();

        addInColumnContainer(frag,
            '<textarea is="coral-textarea" name="text" value="" ' +
            ' placeholder="' + Granite.I18n.get("Add Annotation") + '"></textarea>');

        addInColumnContainer(frag,
            '<button is="coral-button" variant="secondary" icon="close" iconsize="S" data-type="cancel"' +
            ' title="' + Granite.I18n.get("Cancel") + '"></button>' + ' ' +
            '<button is="coral-button" variant="primary" icon="annotate" iconsize="S" data-type="apply"' +
            ' title="' + Granite.I18n.get("Apply") + '"></button>',
            'rightAligned');

        return frag;
    }

    //'use strict';
    CUI.rte.ui.cui.AnnotationDialog = new Class({

        extend: CUI.rte.ui.cui.AbstractBaseDialog,

        toString: 'AnnotationDialog',

        applyFn: null,

        $textArea: null,

        $applyButton: null,

        getDataType: function () {
            return 'annotation';
        },

        initialize: function (config) {
            var self = this;
            this.applyFn = config.execute;

            this.$textArea = this.$dialog.find("textarea");
            this.$applyButton = this.$dialog.find("button[data-type='apply']");

            this.$textArea.off().on("change keyup", this.updateButtonState.bind(this));

            this.$textArea.addClass("supportmetaphors");
            this.$textArea.attr("data-userpickerurl", "/mnt/overlay/dam/gui/content/commons/metaphors/userpicker");

            this.resetValues();
        },

        construct: function() {
            window["Coral"]["templates"]["RichTextEditor"]["dlg_" + this.getDataType()] = createDialogContent;
        },

        getText: function () {
            var text = this.$textArea.val();
            if (text.length == 0) {
                return null;
            }
            return text;
        },

        updateButtonState: function() {
            if (this.getText()) {
                this.$applyButton.removeAttr("disabled");
            } 
            else {
                this.$applyButton.attr("disabled", "disabled");
            }
        },

        resetValues: function () {
            this.$textArea.val("").trigger("change");
        },

        apply: function () {
            this.applyFn(this.getText());
            this.inherited(arguments);
        },

        onShow: function () {
            if (!CUI.rte.Common.ua.isTouch) {
                var self = this;
                window.setTimeout(function () {
                    self.$textArea.focus();
                }, 100);
            }
        }
    });

})(window.jQuery, window.CUI);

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

    var $assetPicker;

    var SUPPORTED_TYPES = [
        {
            "type": "image",
            "mimeTypeDetector": function(mimeType) {
                if (CUI.rte.Common.strStartsWith(mimeType, "image/")) {
                    return true;
                }
                return false;
            },
            createHTML: function(path) {
                return "<img src=\"" + encodeURI(path) + "\">";
            }
        }, {
            "type": "video",
            "mimeTypeDetector": function(mimeType) {
                if (CUI.rte.Common.strStartsWith(mimeType, "video/")) {
                    return true;
                }
                return false;
            },
            createHTML: function(path) {
                return "<video src=\"" + path + "\" controls=\"controls\"></video>";
            }
        }
    ];

    function getMetaData(data) {
        var metaData = undefined;
        if (data.hasOwnProperty("jcr:content")) {
            metaData = data["jcr:content"]["metadata"];
        }
        return metaData;
    }

    function getAssetTypeFromMimeType(mimeType) {
        if (!mimeType) {
            return undefined;
        }
        for (var t = 0; t < SUPPORTED_TYPES.length; t++) {
            var type = SUPPORTED_TYPES[t];
            if (type.mimeTypeDetector(mimeType)) {
                return type;
            }
        }
        return undefined;
    }

    function getData(path, callback) {
        $.ajax(path + ".2.json", {
            success: function(data) {
                var assetData = undefined;
                if (data) {
                    if (data["jcr:primaryType"] === "dam:Asset") {
                        var metaData = getMetaData(data);
                        if (metaData) {
                            var mimeType = metaData["dam:MIMEtype"]
                                    || metaData["dc:format"];
                            var assetType = getAssetTypeFromMimeType(mimeType);
                            if (assetType) {
                                assetData = {
                                    "type": assetType,
                                    "path": path,
                                    "metaData": metaData
                                };
                            }
                        }
                    }
                }
                if (callback) {
                    callback(assetData);
                }
            },
            error: function() {
                if (callback) {
                    callback(undefined);
                }
            }
        });
    }

    /* asset picker close handler */
    function closeAssetPicker(event) {
        /* rely on originalEvent as jquery keeps data there when capturing post-message event */
        if ((event.origin !== location.origin) || !$assetPicker) {
            return;
        }
        var callback = $assetPicker._callback;
        var selection = JSON.parse(event.data);

        if (selection.config) {
            var config = selection.config;

            /* call callback to insert new asset */
            if ((config.action === 'close') || (config.action === 'done')) {
                var assetPath = (selection.data) ? selection.data[0].path : null;

                if (assetPath && callback) {
                    callback(assetPath);
                }

                /* close modal */
                var modal = $assetPicker.data('modal');
                modal.hide();
                modal.$element.remove();
                $assetPicker = undefined;

            }
        }
    }

    CUI.rte.plugins.AssetsPlugin = new Class({

        toString: "AssetsPlugin",

        extend: CUI.rte.plugins.Plugin,

        assetUI: null,

        config: undefined,

        _callback: undefined,

        _showAssetPicker: function(callback) {

            // TODO remove Coral 2 dependency + iframe
            var pickerUrl = "/aem/assetpicker?mode=single&viewmode=search&assettype=images";
            var $iframe = $('<iframe>');
            var $modal = $('<div>').addClass('cfm-asset-picker coral-Modal');

            /* create modal with asset picker */
            $iframe.attr('src', Granite.HTTP.externalize(pickerUrl)).appendTo($modal);

            $modal.appendTo('body').modal({
                type: 'default',
                buttons: [],
                visible: true
            });

            $modal._callback = callback;
            $assetPicker = $modal;
            $modal.nextAll(".coral-Modal-backdrop").addClass("cfm-coral2-backdrop");
        },

        insertAsset: function(context) {
            var self = this;
            self.bookmark = CUI.rte.Selection.createRangeBookmark(context);
            self._showAssetPicker(function(path) {
                // retrieve metadata and determine a) if we can insert and b) what type
                // of asset we are inserting
                getData(path, function(assetToInsert) {
                    CUI.rte.Selection.selectRangeBookmark(context, self.bookmark);
                    self.bookmark = undefined;
                    // create HTML and insert it
                    if (assetToInsert) {
                        var bookmark = CUI.rte.Selection.createSelectionBookmark(context);
                        var assetPath = assetToInsert.path;
                        var type = assetToInsert.type;
                        var html = type.createHTML(assetPath);
                        context.setState("DAM.CFM.skipDirtyCheck", true);
                        self.editorKernel.execCmd("insertprocessed", html);
                        bookmark.startPos++;
                        CUI.rte.Selection.selectBookmark(context, bookmark);
                    } else {
                        // TODO error handling?
                    }
                });
            });
        },

        getFeatures: function () {
            return ["insertasset"];
        },

        notifyPluginConfig: function (pluginConfig) {
            var defaults = { };
            CUI.rte.Utils.applyDefaults(pluginConfig, defaults);
            this.config = pluginConfig;
        },

        initializeUI: function (tbGenerator) {
            var plg = CUI.rte.plugins;
            var self = this;
            if (this.isFeatureEnabled("insertasset")) {
                this.assetUI = new tbGenerator.createElement("insertasset", this, false,
                    this.getTooltip("insertasset"));
                tbGenerator.addElement("insertasset", plg.Plugin.SORT_MAX + 100,
                    this.assetUI, 100);
                if (tbGenerator.registerIcon) {
                    tbGenerator.registerIcon("assets#insertasset", "asset");
                }
                /* attach handler */
                 window.addEventListener("message", closeAssetPicker, false);
            }
        },

        execute: function (pluginCommand, value, envOptions) {
            var context = envOptions.editContext;
            if (pluginCommand == "insertasset") {
                this.insertAsset(context);
            }
        },

        updateState: function (selectionDef) {
            // TODO ?
        }

    });

    // register plugin
    CUI.rte.plugins.PluginRegistry.register("assets", CUI.rte.plugins.AssetsPlugin);

}(jQuery, window));
/*
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2020 Adobe Systems Incorporated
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

    var $cfPicker;
    var modelPaths;

    function fragmentData(data, modelPath) {
        var fragmentContentNode = undefined;
        if (data.hasOwnProperty("jcr:content")) {
            fragmentContentNode = data["jcr:content"];
            var contentFragment = fragmentContentNode["contentFragment"]
            if (contentFragment) {
                return {
                    "modelTitle": fragmentContentNode["jcr:title"],
                    "path": modelPath

                };
            }

        }
        return undefined;
    }

    function getData(path, callback) {
        $.ajax(path + ".2.json", {
            success: function(data) {
                var assetData = undefined;
                if (data) {
                    if (data["jcr:primaryType"] === "dam:Asset") {
                        assetData = fragmentData(data, path);
                    }
                }
                if (callback) {
                    callback(assetData);
                }
            },
            error: function() {
                if (callback) {
                    callback(undefined);
                }
            }
        });
    }

    /* asset picker close handler */
    function closeCfmPicker(event) {

        /* rely on originalEvent as jquery keeps data there when capturing post-message event */
        if ((event.origin !== location.origin) || !$cfPicker) {
            return;
        }
        var callback = $cfPicker._callback;
        var selection = JSON.parse(event.data);

        if (selection.config) {
            var config = selection.config;

            /* call callback to insert new asset */
            if ((config.action === 'close') || (config.action === 'done')) {
                var assetPath = (selection.data) ? selection.data[0].path : null;

                if (assetPath && callback) {
                    callback(assetPath);
                }

                /* close modal */
                var modal = $cfPicker.data('modal');
                modal.hide();
                modal.$element.remove();
                $cfPicker = undefined;
            }
        }
    }

    CUI.rte.plugins.ContentFragmentPlugin = new Class({

        toString: "ContentFragmentPlugin",

        extend: CUI.rte.plugins.Plugin,

        assetUI: null,

        config: undefined,

        _callback: undefined,

        _showAssetPicker: function(callback) {
            var pickerUrl = "/aem/assetpicker?mode=single&fragmentType=" + modelPaths;
            var $iframe = $('<iframe>');
            var $modal = $('<div>').addClass('cfm-asset-picker coral-Modal');

            /* create modal with asset picker */
            $iframe.attr('src', Granite.HTTP.externalize(pickerUrl)).appendTo($modal);
            $modal.appendTo('body').modal({
                type: 'default',
                buttons: [],
                visible: true
            });

            $modal._callback = callback;
            $cfPicker = $modal;
            $modal.nextAll(".coral-Modal-backdrop").addClass("cfm-coral2-backdrop");
        },

        insertContentFragment: function(context) {
            var self = this;
            self.bookmark = CUI.rte.Selection.createRangeBookmark(context);

            self._showAssetPicker(function(path) {
                // retrieve metadata and determine a) if we can insert and b) what type
                // of asset we are inserting
                getData(path, function(assetToInsert) {
                    CUI.rte.Selection.selectRangeBookmark(context, self.bookmark);
                    self.bookmark = undefined;
                    // create HTML and insert it
                    if (assetToInsert) {
                        var selectionText = context.win.getSelection().toString();
                        var modelPath = assetToInsert.path;
                        if (selectionText) {
                            var selectionDef = self.editorKernel.analyzeSelection();
                            self.editorKernel.relayCmd('modifylink', {
                                'url': encodeURI(modelPath),
                                'css': '',
                                'target': '',
                                'trimLinkSelection': true,
                                'attributes': []
                            });
                            self.savedRange = CUI.rte.Selection.saveNativeSelection(context);
                        } else {
                            var bookmark = CUI.rte.Selection.createSelectionBookmark(context);
                            var title = assetToInsert.modelTitle;
                            var html = "<a href=\"" + encodeURI(modelPath) + "\">" + title + "</a>";
                            context.setState("DAM.CFM.skipDirtyCheck", true);
                            self.editorKernel.execCmd("insertprocessed", html);
                            bookmark.startPos++;
                            CUI.rte.Selection.selectBookmark(context, bookmark);
                        }
                    }
                });
            });
        },

        getFeatures: function() {
            return ["insertcontentfragment"];
        },

        notifyPluginConfig: function(pluginConfig) {
            var defaults = {};
            CUI.rte.Utils.applyDefaults(pluginConfig, defaults);
            this.config = pluginConfig;
        },
        initializeUI: function (tbGenerator, envOptions) {
            var rteElement  = envOptions.$editable.context.getElementsByClassName("cfm-multieditor-richtext-editor")[0];
            var displayCf = rteElement.dataset.displayCfPlugin;
            var plg = CUI.rte.plugins;
            var self = this;
            if (this.isFeatureEnabled("insertcontentfragment") && displayCf == 'true') {
                this.assetUI = new tbGenerator.createElement("insertcontentfragment", this, false,
                    this.getTooltip("insertcontentfragment"));
                tbGenerator.addElement("insertcontentfragment", plg.Plugin.SORT_MAX + 100,
                    this.assetUI, 100);
                if (tbGenerator.registerIcon) {
                    tbGenerator.registerIcon("contentfragment#insertcontentfragment", "documentFragment");
                }
                /* attach handler */
                window.addEventListener("message", closeCfmPicker, false);
            }
        },

        execute: function(pluginCommand, value, envOptions) {
            var context = envOptions.editContext;
            if (pluginCommand == "insertcontentfragment") {
                if (context) {
                    modelPaths = context.root.dataset.rteModels;
                }

                // this.modifyLink(envOptions.editContext);
                this.insertContentFragment(context);
            }
        }
    });

    // register plugin
    CUI.rte.plugins.PluginRegistry.register("contentfragment", CUI.rte.plugins.ContentFragmentPlugin);

}(jQuery, window));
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

/**
 * This class yields annotation functionality in the cfm framework
 */
(function($, ns, window) {
    'use strict';

    // css class must match with com.adobe.cq.dam.cfm.impl.Defs.ANNOTATION_CSS so java code can identify annotations
    var ANNOTATION_CLASS = "rte-annotation";

    CUI.rte.plugins.CfmAnnotatePlugin = new Class({

        toString: "CfmAnnotatePlugin",

        extend: CUI.rte.plugins.Plugin,

        annotateUI: null,

        config: undefined,

        annotationDialog: undefined,

        showAnnotationDialog: function(context) {
            var com = CUI.rte.Common;
            var dm = this.editorKernel.getDialogManager();
            if (dm.isShown(this.annotationDialog) && dm.toggleVisibility(this.annotationDialog)) {
                dm.hide(this.annotationDialog);
                return;
            }
            if (!this.annotationDialog || dm.mustRecreate(this.annotationDialog)) {
                var self = this;
                var dialogConfig = {
                    parameters: {
                        command: this.pluginId + "#annotate"
                    },
                    execute: function(annotationText) {
                        CUI.rte.Selection.restoreNativeSelection(context, self.savedRange);
                        ns.Annotate.Requests.createAnnotation(annotationText)
                            .done(function(data) {
                                self.onAnnotationCreated(data.annotationNodeName);
                            });
                    }
                };

                // we can't use DialogManager.create cause it only supports a fixed set of IDs,
                // instead we create and attach the dialog ourselfes
                var $container = CUI.rte.UIUtils.getUIContainer($(context.root));
                this.annotationDialog = new CUI.rte.ui.cui.AnnotationDialog();
                // make sure to set "enforceCreation" parameter so that the existing popover content
                // in DOM is not re-used. This is important because otherwise #attach will add
                // *additional* on-click listeners to the same button when the full-screen RTE
                // is opened more than once in the same session
                this.annotationDialog.attach(dialogConfig, $container, this.editorKernel, true);
            } else {
                this.annotationDialog.resetValues();
            }

            dm.prepareShow(this.annotationDialog);
            this.savedRange = CUI.rte.Selection.saveNativeSelection(context);
            dm.show(this.annotationDialog);
        },

        onUpdateState: function(e) {
            if (e.origin == "command" && e.cmd == "insertannotation") {
                this.onAnnotationInserted(e);
            }
        },

        onAnnotationCreated: function(annotationNodeName) {

            this.editorKernel.relayCmd("insertannotation", {
                name : annotationNodeName,
                classes : ANNOTATION_CLASS
            });
            ns.Annotate.updateTimeline();
        },

        onAnnotationInserted: function(e) {
            e.editContext.win.getSelection().removeAllRanges();
            ns.Annotate.updateTimeline();
        },

        getFeatures: function () {
            return ["annotate"];
        },

        isHeadless: function (command, value) {
          // must be overridden by plugins that use a dialog/mask/whatever to gather further
          // user input before executing the specified command
          return false;
        },

        notifyPluginConfig: function (pluginConfig) {
            var defaults = { };
            CUI.rte.Utils.applyDefaults(pluginConfig, defaults);
            this.config = pluginConfig;
        },

        initializeUI: function (tbGenerator) {

            if (this.isFeatureEnabled("annotate")) {

                this.annotateUI = new tbGenerator.createElement("annotate", this, false, this.getTooltip("annotate"));
                tbGenerator.addElement("annotate", CUI.rte.plugins.Plugin.SORT_MAX + 100, this.annotateUI, 100);
                if (tbGenerator.registerIcon) {
                    tbGenerator.registerIcon("cfmAnnotate#annotate", "annotate");
                }

                this.editorKernel.addUIListener("updatestate", this.onUpdateState, this);
                ns.Annotate.initialize();
            }
        },

        execute: function (pluginCommand, value, envOptions) {
            var context = envOptions.editContext;
            if (pluginCommand == "annotate") {
                this.showAnnotationDialog(context);
            }
        },

        updateState: function (selectionDef) {
            this.annotateUI.setDisabled(!selectionDef.isSelection);
        }

    });

    // register plugin
    CUI.rte.plugins.PluginRegistry.register("cfmAnnotate", CUI.rte.plugins.CfmAnnotatePlugin);

}(jQuery, window.Dam.CFM, window));
