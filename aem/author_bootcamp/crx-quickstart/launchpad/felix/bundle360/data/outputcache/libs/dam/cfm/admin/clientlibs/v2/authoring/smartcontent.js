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

(function($, ns, window) {
    'use strict';

    ns.smartcontent = { };

    var SmartContent = ns.smartcontent;

    var com = CUI.rte.Common;
    var dpr = CUI.rte.DomProcessor;

    var channel = $(window.document);

    function toBookmark(context, def) {
        var startPos = com.getCharacterOffsetForNode(context, def.startNode);
        if (com.isOneCharacterNode(def.startNode)) {
            if (def.startOffset === 0 ) {
                startPos++;
            }
        } else if (def.startOffset) {
            startPos += def.startOffset;
        }
        var endPos = startPos;
        if (def.endNode) {
            endPos = com.getCharacterOffsetForNode(context, def.endNode);
            if (com.isOneCharacterNode(def.endNode)) {
                if (def.endOffset === 0) {
                    endPos++;
                }
            } else if (def.endOffset) {
                endPos += def.endOffset;
            }
        }
        return {
            startPos: startPos,
            endPos: endPos
        };
    }

    function fromBookmark(context, bookmark) {
        var startDef = com.getNodeAtPosition(context, bookmark.startPos);
        var endDef = com.getNodeAtPosition(context, bookmark.endPos);
        return {
            startNode: startDef.dom,
            startOffset: startDef.offset,
            endNode: endDef.dom,
            endOffset: endDef.offset
        }
    }

    function isEmpty(dom) {
        if (dom.nodeType == 3) {
            var text = dom.nodeValue;
            text = text.replace(/[\n\t\r \u00A0]/g, "");
            return (text.length == 0);
        }

        if (dom.nodeType != 1) {
            return true;
        }
        if (com.isOneCharacterNode(dom)) {
            return false;
        }

        var childCnt = dom.childNodes.length;
        for (var childIndex = 0; childIndex < childCnt; childIndex++) {
            if (!isEmpty(dom.childNodes[childIndex])) {
                return false;
            }
        }
        return true;
    }

    function exclude(ref, root) {
        var $toExclude = $(root).find("[class~='cfm-sc-sentence'][data-ref='" + ref + "']");
        var isExcluded = false;
        $toExclude.each(function() {
            isExcluded = _hightlightSentence($(this), true, false);
        });
        return isExcluded;
    }

    function _hightlightSentence($sentence, changeAction, isInverted) {
        if(!SmartContent.preview) {
            if ($sentence.attr("data-action") === "remove") {
                if (changeAction) {
                    $sentence.attr("data-action", "");
                }
                if (isInverted) {
                    $sentence.attr("title", SmartContent.MESSAGE_EXCLUDE);
                    $sentence.addClass(SmartContent.CLASS_NAME_EXCLUDE);
                } else {
                    $sentence.attr("title", SmartContent.MESSAGE_KEEP);
                    $sentence.removeClass(SmartContent.CLASS_NAME_EXCLUDE);
                }
                return false;
            } else {
                if (changeAction) {
                    $sentence.attr("data-action", "remove");
                }
                if (isInverted) {
                    $sentence.attr("title", SmartContent.MESSAGE_KEEP);
                    $sentence.removeClass(SmartContent.CLASS_NAME_EXCLUDE);
                } else {
                    $sentence.attr("title", SmartContent.MESSAGE_EXCLUDE);
                    $sentence.addClass(SmartContent.CLASS_NAME_EXCLUDE);
                }
                return true;
            }
        }
    }

    function mark(sentences, index, context) {
        var sentence = sentences[index];
        var delta = sentence.delta;
        var marker = SmartContent.diff.marker[delta.type];
        if (marker) {
            var sentenceDef = fromBookmark(context, sentence.bookmark);

            // create marker span
            var nodeList = dpr.createNodeList(context, sentenceDef);
            var attribs = {};
            for (var key in marker.attribs) {
                if (marker.attribs.hasOwnProperty(key)) {
                    var value = marker.attribs[key];
                    value = value.replace(/\$sentence\$/, index);
                    attribs[key] = value;
                }
            }
            var changed = $(context.root).find("[class~='cfm-sc-sentence'][data-ref='" + index + "']");
            if (changed.length === 0) {
                // Build marker since it doesn't exist yet
                changed = nodeList.surround(context, marker.tag, attribs);
            }
            $(changed[0])
                .on('mouseover', function (e) {
                    _hightlightSentence($(e.currentTarget), false, false);
                })
                .on('mouseout', function (e) {
                    _hightlightSentence($(e.currentTarget), false, true);
                })
                .one('click', function (e) {
                    var $target = $(e.currentTarget);
                    var ref = $target.data("ref");
                    var isExcluded = exclude(ref, context.root);
                    sentences[index].delta.type = isExcluded ? 'removed' : 'unchanged';
                    mark(sentences, index, context);
                    channel.trigger("cfm:sc:update", {
                        ref: ref
                    });
                });
        }
    }

    function determineEffectiveSentence(sentence, text) {
        var effectiveSentence = "";
        for (var i = 0; i < Math.min(sentence.length, text.length); i++) {
            var sentenceFrag = sentence.substring(0, i + 1);
            var textFrag = text.substring(text.length - i - 1);
            if (textFrag == sentenceFrag) {
                effectiveSentence = sentenceFrag;
            }
        }
        return effectiveSentence;
    }

    function normalizeTextNode(dom) {
        if (dom.nodeType !== 3) {
            return "";
        }
        var text = dom.nodeValue;
        text = text.replace(/\u00A0/gi, " ");
        return text;
    }

    SmartContent.CLASS_NAME_EXCLUDE = 'cfm-sc-sentence-deleted';
    SmartContent.CLASS_NAME_UNCHANGED = 'cfm-sc-sentence-unchanged';

    SmartContent.MESSAGE_EXCLUDE = Granite.I18n.get("Click on the sentence to exclude it from summarized content");
    SmartContent.MESSAGE_KEEP = Granite.I18n.get("Click on the sentence to keep it in summarized content");

    SmartContent.diff = {

        marker: {
            "unchanged": {
                "tag": "span",
                "attribs": {
                    "class": "cfm-sc-sentence " + SmartContent.CLASS_NAME_UNCHANGED,
                    "data-ref": "$sentence$"
                }
            },
            "removed": {
                "tag": "span",
                "attribs": {
                    "class": "cfm-sc-sentence " + SmartContent.CLASS_NAME_EXCLUDE,
                    "data-ref": "$sentence$",
                    "data-action": "remove"
                }
            }
        },

        apply: function($content) {
            // remove elements
            $content.find(".cfm-sc-sentence").each(function() {
                var $this = $(this);
                if ($this.attr("data-action") === "remove") {
                    $this.remove();
                } else {
                    dpr.removeWithoutChildren(this);
                }
            });

            // remove now-empty containers (if any)
            var toRemove = [ ];
            var toProcess = $content[0];
            var context = new CUI.rte.EditContext(null, window, window.document, toProcess);
            while (toProcess) {
                toProcess = com.getNextNode(context, toProcess);
                if (toProcess) {
                    if (com.isTag(toProcess, com.EDITBLOCK_TAGS)) {
                        if (isEmpty(toProcess)) {
                            toRemove.push(toProcess);
                        }
                    }
                }
            }
            for (var r = toRemove.length - 1; r >= 0; r--) {
                $(toRemove[r]).remove();
            }

            // collapse multiple spaces
            var html = $content.html();
            html = html.replace(/ {2,}/g, " ");

            return html;
        },

        calculateStats: function($content, useCopy) {
            if (useCopy) {
                $content = $content.clone();
            }
            $content.html(SmartContent.diff.apply($content));

            var extractor = new ns.HTMLExtractor();
            var plainText = extractor.extract($content);
            var stats = new ns.TextStats();
            return stats.calculate(plainText, {});
        },

        processDelta: function($content, data) {
            var deltas = data.deltas;
            var deltaProcessor = {
                index: 0,
                internalPos: 0,
                sentences: [ ],
                sentenceDef: undefined,
                internalNodePos: 0
            };
            var root = $content[0];
            var context = new CUI.rte.EditContext(null, window, window.document, root);

            // A single text node may contain multiple sentences, but a sentence can also
            // span multiple text nodes. To account for this, we're using two independent
            // loops - one over the text nodes, the other one over the sentences
            var toProcess = root;
            while (toProcess != null) {
                toProcess = com.getNextTextNode(context, toProcess);
                if (toProcess) {
                    var text = normalizeTextNode(toProcess);
                    if (text.trim().length > 0) {

                        var isNodeProcessed = false;
                        deltaProcessor.internalNodePos = 0;
                        while (!isNodeProcessed && deltaProcessor.index < deltas.length) {

                            // determine the sentence (or the fragment of the sentence)
                            // we are currently looking for
                            var delta = deltas[deltaProcessor.index];
                            var sentence = delta.content;
                            if (deltaProcessor.internalPos > 0) {
                                sentence = sentence.substring(deltaProcessor.internalPos);
                            }

                            // check if we can find our sentence (fragment) or at least
                            // the start of it
                            var isEndOfSentence = false;
                            var effectiveSentence = sentence;
                            var textPos =
                                    text.indexOf(sentence, deltaProcessor.internalNodePos);
                            if (textPos < 0) {
                                effectiveSentence =
                                    determineEffectiveSentence(sentence, text);
                                if (effectiveSentence) {
                                    textPos = text.indexOf(
                                        effectiveSentence, deltaProcessor.internalNodePos);
                                    deltaProcessor.internalPos += effectiveSentence.length;
                                }
                            } else {
                                isEndOfSentence = true;
                            }

                            // if we found something, add it to the sentence list so that
                            // we can mark it in the end; also we need to decide if the
                            // current sentence has been processed entirely or if there
                            // is a part of it in the next text node
                            if (textPos >= 0) {
                                var endPos = textPos + effectiveSentence.length;
                                deltaProcessor.internalNodePos = endPos;
                                if (!deltaProcessor.sentenceDef) {
                                    deltaProcessor.sentenceDef = {
                                        startNode: toProcess,
                                        startOffset: textPos
                                    };
                                }
                                if (isEndOfSentence) {
                                    deltaProcessor.sentenceDef.endNode = toProcess;
                                    deltaProcessor.sentenceDef.endOffset = endPos;
                                    deltaProcessor.index++;
                                    deltaProcessor.internalPos = 0;
                                    deltaProcessor.sentences.push({
                                        delta: delta,
                                        sentenceDef: deltaProcessor.sentenceDef,
                                        bookmark: toBookmark(
                                            context, deltaProcessor.sentenceDef)
                                    });
                                    deltaProcessor.sentenceDef = undefined;
                                }
                                if (endPos >= text.length) {
                                    isNodeProcessed = true;
                                }
                            } else {
                                // if we can't find anything of our sentence, let's try the
                                // next text node instead
                                isNodeProcessed = true;
                            }
                        }

                    }
                }
            }

            // we need to mark the latest change first, as otherwise the recorded
            // text offsets will not work
            var sentenceCnt = deltaProcessor.sentences.length;
            for (var s = sentenceCnt - 1; s >= 0; s--) {
                mark(deltaProcessor.sentences, s, context);
            }
        },

        adaptToDisplay: function(html) {
            var hpr = CUI.rte.HtmlProcessor;
            html = hpr.parseHtml(html, {
                onTagStart: function(tagName, attribs, includesClosingTag) {
                    if (tagName === "img") {
                        attribs.src.value = Granite.HTTP.externalize(attribs.src.value);
                    }
                    return hpr.createTag(tagName, attribs, false, includesClosingTag, true);
                }
            });
            return html;
        },

        adaptToPersist: function(html) {
            var hpr = CUI.rte.HtmlProcessor;
            html = hpr.parseHtml(html, {
                onTagStart: function(tagName, attribs, includesClosingTag) {
                    if (tagName === "img") {
                        attribs.src.value = Granite.HTTP.internalize(attribs.src.value);
                    }
                    return hpr.createTag(tagName, attribs, false, includesClosingTag, true);
                }
            });
            return html;
        }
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
    'use strict';

    var channel = $(window.document);

    var SmartContent = ns.smartcontent;

    var _scrollLock = 0;

    var UNITS = [ "chars", "words", "sentences" ];

    var UNIT_TO_STATS = {
        "words": "words",
        "chars": "characters",
        "sentences": "sentences"
    };

    function syncScrolling($ref, $root) {
        if (_scrollLock > 0) {
            _scrollLock--;
            return;
        }

        var $areas = $root.find(".cfm-sc-column");
        var offs = $ref[0].scrollTop;
        var height = $ref[0].scrollHeight;
        var isBottomOffs = false;
        if (offs > (height / 2)) {
            isBottomOffs = true;
            offs += $ref.height();
        }
        var relPos = offs / height;

        $areas.each(function() {
            if (this != $ref[0]) {
                var areaOffs = relPos * this.scrollHeight;
                if (isBottomOffs) {
                    areaOffs -= $ref.height();
                }
                _scrollLock++;
                this.scrollTop = areaOffs;
            }
        });
    }

    function hasValidVariationContentSize() {
        var props = ns.state.fragment.variationProperties;
        if (!props) {
            return false;
        }
        return props.hasOwnProperty("contentSizeUnit") && (props.contentSizeUnit.length > 0)
            && props.hasOwnProperty("contentSize");
    }

    function getStatsSuffix() {
        var props = ns.state.fragment.variationProperties;
        if (!hasValidVariationContentSize()) {
            return "words";
        }
        return props.contentSizeUnit;
    }

    function getStatsProperty() {
        var props = ns.state.fragment.variationProperties;
        if (!hasValidVariationContentSize()) {
            return "words";
        }
        return UNIT_TO_STATS[props.contentSizeUnit];
    }

    function getTargetValue(summarizeTarget) {
        var props = ns.state.fragment.variationProperties;
        if (!hasValidVariationContentSize()) {
            return summarizeTarget;
        }
        return props.contentSize;
    }

    function configureStats($root) {
        var $stats = $root.find(".cfm-sc-summarization-summarized .stats");
        var suffix = getStatsSuffix();
        for (var i = 0; i < UNITS.length; i++) {
            var $unit = $stats.find(".js--" + UNITS[i]);
            if (UNITS[i] === suffix) {
                $unit.removeClass("is-hidden")
            } else if (!$unit.hasClass("is-hidden")) {
                $unit.addClass("is-hidden");
            }
        }
    }

    function createTargetContent(html, self) {
        var multiEditor = ns.state.currentMultiEditor;

        var url = ns.EditSession.fragment.urlBase + ".cfm.typeconvert.json";
        ns.RequestManager.schedule({
            request: {
                url: url,
                method: "post",
                dataType: "json",
                cache: false,
                data: {
                    "content": html,
                    "type": "text/html",
                    "_charset_": "utf-8",
                    "desttype": multiEditor.getMimeType()
                }
            },
            type: ns.RequestManager.REQ_OPTIONAL,
            condition: ns.RequestManager.COND_NONE,
            ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
            handlers: {
                success: function(response) {
                    ns.editor.Core.notifyModification();
                    multiEditor.setValue(response.data.converted);
                    SmartContent.ui.hideSideBySideView();
                    self.$root = undefined;

                    // after replacing the content save it, so the backend can do a consistency check on annotations
                    // and then reload the timeline so it reflects the changes
                    ns.editor.Page.requestSave((function(isSuccess) {
                        if (isSuccess) {
                            ns.Annotate.updateTimeline();
                        }
                    }));
                },
                fail: function() {
                    SmartContent.ui.hideSideBySideView();
                    self.$root = undefined;
                    var ui = $(window).adaptTo("foundation-ui");
                    ui.alert(Granite.I18n.get("Error"),
                        Granite.I18n.get("Could not create target format."),
                        "error");
                }
            }
        });
    }


    SmartContent.ui = {

        $root: undefined,

        initSideBySide: function() {
            var self = this;
            channel.on(ns.constants.EVENT_WS_RESIZED, function(e, data) {
                if (!self.$root) {
                    return;
                }
                var height = data.height;
                self.$root.find(".cfm-sc-column").height(height - 70);
            });
            channel.on(ns.constants.EVENT_SUMMARIZE_ACTION, function(e, data) {
                if (data && (data.operation === "cancel")) {
                    SmartContent.ui.hideSideBySideView();
                    return;
                }

                var $summarized = self.$root.find(
                        ".cfm-sc-summarization-summarized.cfm-sc-column");
                var html = SmartContent.diff.apply($summarized);
                html = SmartContent.diff.adaptToPersist(html);
                ns.editor.Core.notifyModification();
                createTargetContent(html, self);
            });
            channel.on("cfm:sc:update", function() {
                self.updateStats();
            });
        },

        initOriginalView: function(data) {
            var $original = this.$root.find(".cfm-sc-summarization-original.cfm-sc-column");
            $original.html(data.originalProcessed);
        },

        initSummarizedView: function(data) {
            configureStats(this.$root);
            var $summarized = this.$root.find(".cfm-sc-summarization-summarized.cfm-sc-column");
            $summarized.html(data.originalProcessed);
            SmartContent.diff.processDelta($summarized, data);
            var $targetValue = this.$root.find(".cfm-sc-summarization-summarized .target-value");
            this._targetWords = data.resultData.targetLength;
            $targetValue.text(getTargetValue(this._targetWords));
            SmartContent.ui.updateStats();
        },

        updateStats: function() {
            var $summarized = this.$root.find(".cfm-sc-summarization-summarized.cfm-sc-column");
            var stats = SmartContent.diff.calculateStats($summarized, true);
            var suffix = getStatsSuffix();
            var value = stats[getStatsProperty()];
            var $currentWords = this.$root.find(
                    ".cfm-sc-summarization-summarized .current-" + suffix);
            $currentWords.text(value);
            if (value <= getTargetValue(this._targetWords)) {
                $currentWords.addClass("words-ok");
                $currentWords.removeClass("words-over");
            } else {
                $currentWords.addClass("words-over");
                $currentWords.removeClass("words-ok");
            }
        },

        showSideBySideView: function(summarized) {
            var self = this;
            this.$root = $("#SmartContentSideBySide");
            this.$root.removeClass("is-hidden");
            $("#SidePanel").addClass("sidepanel-hidden");
            summarized.originalProcessed =
                SmartContent.diff.adaptToDisplay(summarized.original);
            this.initOriginalView(summarized);
            this.initSummarizedView(summarized);
            $("#SidePanel coral-tab").on("click.cfmSideBySide", function() {
                SmartContent.ui.hideSideBySideView();
            });
            this.$root.find(".cfm-sc-column").on("scroll.cfmSideBySide", function(e) {
                syncScrolling($(e.target), self.$root);
            });

            ns.editor.UI.setApplyEvent(ns.constants.EVENT_SUMMARIZE_ACTION);
            ns.editor.UI.setCancelEvent(ns.constants.EVENT_SUMMARIZE_ACTION);
            ns.editor.UI.setApplyText(Granite.I18n.get("Summarize"));
            ns.state.currentMultiEditor.hideFullScreenView();
        },

        hideSideBySideView: function() {
            this.$root.addClass("is-hidden");
            $("#SidePanel").removeClass("sidepanel-hidden");
            $("#SidePanel coral-tab").off("click.cfmSideBySide");
            $(".cfm-sc-column").off("scroll.cfmSideBySide");

            ns.editor.UI.setApplyEvent();
            ns.editor.UI.setCancelEvent();
            ns.editor.UI.restoreApplyText();
            ns.state.currentMultiEditor.showFullScreenView();
            ns.state.currentMultiEditor = undefined;
        }

    };

    // Preview
    channel.on("click", ".cfm-sc-summarization-preview-switcher", function(e) {
        var showPreview = !e.target.checked;
        SmartContent.preview = !showPreview;
        channel
            .find('.cfm-sc-sentence-deleted')
                .toggle(showPreview)
        ;
        var $unchanged = channel
            .find('.cfm-sc-sentence-unchanged');
        if(!showPreview) {
            $unchanged.attr('tmp_title', $unchanged.attr('title'));
            $unchanged.removeAttr('title');
        } else {
            $unchanged.attr('title', $unchanged.attr('tmp_title'));
            $unchanged.removeAttr('tmp_title');
        }

    });


    // Parameter dialog

    SmartContent.ui.initSideBySide();

    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: "#summarization [name=length]",
        validate: function(el) {
            var value = el.value;

            if (value.length == 0) {
                return Granite.I18n.get("Please enter the target length.");
            }

            var isValid = true;
            for (var d = 0; d < value.length; d++) {
                var c = value.charCodeAt(d);
                if ((c < 48) || (c > 57)) {
                    isValid = false;
                }
            }
            if (!isValid) {
                return Granite.I18n.get("Please enter a valid target length.");
            }

            if (parseInt(value) == 0) {
                return Granite.I18n.get("Please enter a meaningful target length (&gt; 0)");
            }
        }
    });

    channel.on("click", "#summarizeButton", function() {
        $("#summarization").submit();
    });

    channel.on("submit", "#summarization", function(e) {
        e.preventDefault();
        e.stopPropagation();

        var $form = $("#summarization");
        var $length = $form.find('[name="length"]');
        if (isValid($form)) {
            var editor = ns.state.editor;
            var multiEditor = ns.state.currentMultiEditor;
            var url = ns.EditSession.fragment.urlBase + ".cfm.smartcontent.json";
            ns.RequestManager.schedule({
                request: {
                    url: url,
                    method: "post",
                    dataType: "json",
                    cache: false,
                    data: {
                        "length": $length.val(),
                        "action": "summarize",
                        "content": multiEditor.getValue(),
                        "contentType": multiEditor.getMimeType(),
                        "_charset_": "utf-8"
                    }
                },
                type: ns.RequestManager.REQ_OPTIONAL,
                condition: ns.RequestManager.COND_NONE,
                ui: ns.RequestManager.UI_MASK_IMMEDIATELY,
                handlers: {
                    success: function(response) {
                        $form.parents(".foundation-toggleable")
                                .adaptTo("foundation-toggleable").hide();
                        if (response.data.deltas.length == 0) {
                            showNoContentWarning();
                        } else {
                            SmartContent.ui.showSideBySideView(response.data);
                        }
                    },
                    error: function() {
                        $form.parents(".foundation-toggleable")
                                .adaptTo("foundation-toggleable").hide();
                        showSummarizeError();
                    }
                }
            });
        } else {
            $length.trigger("change");
            $length.next().show();
        }
    });

    function showNoContentWarning(){
        var ui = $(window).adaptTo("foundation-ui");

        ui.prompt(Granite.I18n.get("No content to summarize.", "Summarize refers to the action of reducing the text."),
            Granite.I18n.get("There is no content to be summarized.", "Summarize refers to the action of reducing the text."),
            "warning",
            [
                {
                    text: Granite.I18n.get("Ok"),
                    id: "ok"
                }
            ]
        );
    }

    function showSummarizeError() {
        var ui = $(window).adaptTo("foundation-ui");

        ui.prompt(Granite.I18n.get("Error while summarizing text.", "Summarize refers to the action of reducing the text."),
            Granite.I18n.get("Could not summarize text introduced in the content fragment.", "Summarize refers to the act of reducing the text."),
            "error",
            [
                {
                    text: Granite.I18n.get("Ok"),
                    id: "ok"
                }
            ]
        );

    }

    function isValid(container) {
        return Array.prototype.every.call(container.find(":-foundation-submittable"), function(v) {
            var api = $(v).adaptTo("foundation-validation");
            var state = api.getValidity();

            if (state.isValidated()) {
                return state.isValid();
            } else {
                return api.checkValidity();
            }
        });
    }

})($, window.Dam.CFM, window);

