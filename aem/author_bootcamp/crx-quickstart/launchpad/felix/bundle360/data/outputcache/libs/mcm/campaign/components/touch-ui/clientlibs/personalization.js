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
;(function ($, ns, channel, window) {

    ns.mcm = ns.mcm || {};
    ns.mcm.Campaign = ns.mcm.Campaign || {};

    ns.mcm.Campaign.ACPersonalization = (function () {

        var self = {};

        /**
         * The class that elements should use in order to enable the personalization preview via ContextHub.
         */
        self.CLASS = 'ac-personalize';

        /**
         * The CSS to highlight Adobe Campaign variables occurring in the text elements.
         */
        self.STYLE = {
            'background-color': '#dddddd'
        };

        /**
         * Pattern matching Adobe Campaign metadata variables. Sample matches are:
         *
         * <%= recipient.email %>;
         * &lt;%= recipient.email %&gt;
         */
        self.PATTERN_VARIABLE = /((&lt;|<)%=\s*([^\s]*?)\s*%(&gt;|>))/g;

        /**
         * Pattern matching url-encoded Adobe Campaign metadata variables. It also matches variables using the
         * brackets notation (formerly used for the AC Scene7 component). Sample matches are:
         *
         * %3C%25%3D+recipient.email+%25%3E             (<%= recipient.email %>;)
         * %26lt%3B%25%3D+recipient.email+%25%26gt%3B   (&lt;%= recipient.email %&gt;)
         * %7Brecipient.email%7D                        ({recipient.email})
         */
        self.PATTERN_VARIABLE_ENCODED = function () {
            // (&lt;|<)%=|{
            var left = '(%26lt%3B|%3C)%25%3D|%7B';
            var spaces = '\\s|\\+|%20';
            // %(&gt;|>)|}
            var right = '%25(%26gt%3B|%3E)|%7D';
            return new RegExp('('+left+')('+spaces+')*([^'+spaces+']*?)('+spaces+')*('+right+')', 'g');
        }();

        /**
         * Returns all text elements to be personalized in the content frame.
         */
        self.getTextElements = function () {
            return ns.ContentFrame.getDocument().find('.' + self.CLASS + ':not(img, input, textarea)');
        };

        /**
         * Returns all images to be personalized in the content frame.
         */
        self.getImages = function () {
            return ns.ContentFrame.getDocument().find('img.' + self.CLASS);
        };

        /**
         * Returns all textfields to be personalized in the content frame.
         */
        self.getTextfields = function () {
            return ns.ContentFrame.getDocument().find('input[type=text].' + self.CLASS + ', input[type=date].' + self.CLASS + ', textarea.' + self.CLASS);
        };

        /**
         * Returns all checkboxes to be personalized in the content frame.
         */
        self.getCheckboxes = function () {
            return ns.ContentFrame.getDocument().find('input[type=checkbox].' + self.CLASS);
        };

        /**
         * Returns all selects to be personalized in the content frame.
         */
        self.getSelects = function () {
            return ns.ContentFrame.getDocument().find('select.' + self.CLASS);
        };

        /**
         * Wraps Adobe Campaign metadata tags occurring in the specified element. Occurrences of '<%= ... %>'
         * are replaced by '<span class="ac-metadata-variable"><%= ... %></span>'.
         *
         * @param element the dom element where to perform the wrapping
         */
        self.wrapMetadataTags = function (element) {
            $(element).find('*:contains(<%=)').each(function () {
                var htmlString = $(this).html();
                htmlString = htmlString.replace(self.PATTERN_VARIABLE, function (match, g1, g2, g3, g4) {
                    return '<span class="ac-metadata-variable">'+match+'</span>';
                });
                $(this).html(htmlString);
                $(this).find('.ac-metadata-variable').css(self.STYLE);
            });
        };

        /**
         * Enables the preview using ContextHub of the wrapped metadata variables.
         */
        var enableVariablePreview = function () {
            ns.ContentFrame.getDocument().find('.ac-metadata-variable').each(function () {
                var $variable = $(this);
                var tag = $variable.text();
                var key = tag.replace(self.PATTERN_VARIABLE, function (match, g1, g2, g3, g4) {
                    return '/seeddata/' + g3.replace(/\./g, '/');
                });
                $variable.attr({
                    'data-contexthub-property': key,
                    'data-default-value': tag
                });
            });
        };

        /**
         * Replaces metadata variables occurring in image urls by their preview value.
         */
        var previewImages = function () {
            self.getImages().each(function () {
                var $image = $(this);
                var url = $image.data('ac-original-src');
                url = url.replace(self.PATTERN_VARIABLE_ENCODED, function (match, g1, g2, g3, g4) {
                    var key = g4.replace(/\./g, '/');
                    var replacement = ContextHub.getStore('seeddata').getItem(key);
                    if (replacement) {
                        return encodeURIComponent(replacement);
                    }
                    return match;
                });
                $image.attr('src', url);
            });
        };

        /**
         * Sets textfields to the preview value of the metadata variable they're mapped to.
         */
        var previewTextfields = function () {
            self.getTextfields().each(function () {
                var $input = $(this);
                var key = $input.data('ac-seeddata-key');
                var value = key ? ContextHub.getStore('seeddata').getItem(key) : '';
                $input.val(value);
            });
        };

        /**
         * Checks checkboxes according to the preview value of the metdata variable they're mapped to.
         */
        var previewCheckboxes = function () {
            self.getCheckboxes().each(function () {
                var $checkbox = $(this);
                var key = $checkbox.data('ac-seeddata-key');
                var value = key ? ContextHub.getStore('seeddata').getItem(key) : '0';
                $checkbox.prop('checked', value == '1');
            });
        };

        /**
         * Changes the selection of selects according to the preview value of the metdata variable they're mapped to.
         */
        var previewSelects = function () {
            self.getSelects().each(function () {
                var $select = $(this);
                var key = $select.data('ac-seeddata-key');
                var value = key ? ContextHub.getStore('seeddata').getItem(key) : '';
                $select.val(value);
            });
        };

        // keeps track of whether the preview is currently enabled or not
        var isEnabled = false;

        /**
         * Enables the personalization preview.
         */
        self.enablePreview = function () {
            // ignore if already enabled
            if (isEnabled) {
                return;
            }
            isEnabled = true;

            // store the original src url of the images
            self.getImages().each(function () {
                $(this).data('ac-original-src', $(this).attr('src'));
            });

            // store the original values of the textfields
            self.getTextfields().each(function () {
                $(this).data('ac-original-val', $(this).val());
            });

            // store the states of the checkboxes
            self.getCheckboxes().each(function () {
                $(this).data('ac-original-val', $(this).is(':checked'));
            });

            // store the selection of the selects
            self.getSelects().each(function () {
                $(this).data('ac-original-val', $(this).val());
            });

            // enable the automatic preview via ContextHub
            enableVariablePreview();
            // refresh the preview
            self.refreshPreview();

            // update preview when the ContextHub persona is changed
            ContextHub.eventing.on(ContextHub.Constants.EVENT_STORE_UPDATED + ':' + 'seeddata.ac-personalization', self.refreshPreview.bind(this));
        };

        /**
         * Refreshes the personalization preview.
         */
        self.refreshPreview = function () {
            previewImages();
            previewTextfields();
            previewCheckboxes();
            previewSelects();
        };

        /**
         * Disables the personalization preview. The previewable components are reset to the state
         * before the preview was started.
         */
        self.disablePreview = function () {
            // ignore if not enabled
            if (!isEnabled) {
                return;
            }
            isEnabled = false;

            // reset variables occurring in text elements
            var $variables = ns.ContentFrame.getDocument().find('.ac-metadata-variable');
            $variables.each(function () {
                // restore the tag and remove the ContextHub properties
                $(this).text($(this).attr('data-default-value'));
                $(this).removeAttr('data-contexthub-property data-default-value');
            });

            // reset images
            self.getImages().each(function () {
                $(this).attr('src', $(this).data('ac-original-src'));
            });

            // reset textfields
            self.getTextfields().each(function () {
                $(this).val($(this).data('ac-original-val'));
            });

            // reset checkboxes
            self.getCheckboxes().each(function () {
                $(this).prop('checked', $(this).data('ac-original-val'));
            });

            // reset selects
            self.getSelects().each(function () {
                $(this).val($(this).data('ac-original-val'));
            });

            // unregister listener
            ContextHub.eventing.off(ContextHub.Constants.EVENT_STORE_UPDATED + ':' + 'seeddata.ac-personalization');
        };

        /**
         * Initializes the personalization preview by wrapping metadata variables in the text
         * and registering the necessary events.
         */
        self.initialize = function () {
            // wrap the metadata tags occurring in the text elements
            self.getTextElements().each(function () {
                self.wrapMetadataTags(this);
            });

            // remove listeners to avoid re-registering on page navigation
            channel.off('cq-layer-activated.ac-personalization');

            // enable preview when the ContextHub UI is opened
            ContextHub.eventing.on(ContextHub.Constants.EVENT_UI_CONTAINER_OPENED, self.enablePreview.bind(this));
            // enable preview when the preview layer is activated and ContextHub is open
            channel.on('cq-layer-activated.ac-personalization', function (event) {
                if (event.layer == 'Preview' && event.prevLayer != 'Preview' && ContextHub.UI.Container.isExpanded()) {
                    self.enablePreview();
                }
            });

            // disable the preview when the ContextHub UI is closed
            ContextHub.eventing.on(ContextHub.Constants.EVENT_UI_CONTAINER_CLOSED, self.disablePreview.bind(this));
            // disable the preview when the preview layer is deactivated and ContextHub is open
            channel.on('cq-layer-activated.ac-personalization', function (event) {
                if (event.prevLayer == 'Preview' && event.layer != 'Preview' && ContextHub.UI.Container.isExpanded()) {
                    self.disablePreview();
                }
            });
        };

        return self;

    }());

    // initialize the personalization when the ContextHub UI is ready
    $(window).on('ch-ui-initialized', function () {
        // only initialize it if the seeddata store exists
        if (ContextHub.getStore('seeddata')) {
            ns.mcm.Campaign.ACPersonalization.initialize();
        }
    });

}(jQuery, Granite.author, jQuery(document), this));
