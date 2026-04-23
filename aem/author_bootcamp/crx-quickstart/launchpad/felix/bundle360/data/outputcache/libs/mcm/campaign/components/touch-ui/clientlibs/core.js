/*
 ADOBE CONFIDENTIAL

 Copyright 2012 Adobe Systems Incorporated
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
(function(document, Granite, $) {
    'use strict';

    /**
     * A modified autocomplete component showing delivery templates provided by Adobe Campaign.
     */
    CUI.ACTemplatePicker = new Class({

        toString: 'ACTemplatePicker',

        extend: CUI.Widget,

        // options
        path: null,
        pageSize: null,

        // the url to be used to load the data
        url: null,

        // stores the 'next' url (used for paging in Adobe Campaign Standard)
        next: null,

        // keeps track of whether all templates for a given query have been loaded
        done: false,

        construct: function ()  {
            this.$element.addClass('ac-TemplatePicker');

            // read options
            this.path = this.$element.data('path');
            this.pageSize = parseInt(this.$element.data('pagesize'));

            // assemble url
            this.url = Granite.HTTP.externalize(this.path + '.campaign.templates.json');

            // initialize the autocomplete
            this.$element.autocomplete({
                selectlistConfig: {
                    datapagesize: this.pageSize,
                    loadData: this._loadData.bind(this)
                }
            });

            // get elements
            this.autoComplete = this.$element.data('autocomplete');
            this.$input = this.$element.find('.js-coral-Autocomplete-textfield');
            this.$selectList = this.$element.find('.coral-SelectList');
            this.selectList = this.$selectList.data('selectList');
            this.$labelInput = this.$element.find('.ac-TemplatePicker-label');

            // use the value from the hidden label field as the display value
            this._adjustValue();
            $(document).on('foundation-mode-change', this._adjustValue.bind(this));

            // update the hidden label field after a selection
            this.$selectList.on('selected', function (event) {
                this.$labelInput.val(event.displayedValue);
            }.bind(this));

            // disable the picker by default
            this.autoComplete.disable();
            // try to load some data...
            $.get(this.url, {start: 0, limit: 2}).done(function () {
                // ...and enable the picker if the call succeeds
                this.autoComplete.enable();
            }.bind(this));
        },

        /**
         * Sets the autocomplete to the value stored in the label input field.
         *
         * @private
         */
        _adjustValue: function () {
            var label = this.$labelInput.val();
            if (label) {
                this.$input.val(label);
                this.autoComplete._lastSelectedDisplay = label;
            }
        },

        /**
         * Used by the autocomplete component to load the template data.
         *
         * @private
         */
        _loadData: function(start, end) {

            // reset state when a new query starts
            if (start == 0) {
                this.next = null;
                this.done = false;
            }

            // parameters
            var limit = end - start;
            var parameters = {};
            if (this.next) {
                // we're using Adobe Campaign Standard, i.e. we retrieve the
                // next page using the 'next' url from the previous ajax call
                parameters.url = this.next.href;
            } else {
                // else we use the standard paging parameters
                parameters.start = start;
                parameters.limit = limit;
            }
            parameters.query = this.selectList.options.dataadditional.query;

            // get the templates
            var ajax = $.get(this.url, parameters);
            var promise = ajax.then(function (json) {
                if (json && json.templates) {
                    // append the templates to the suggestions list
                    for (var i = 0; i < json.templates.length; i++) {
                        var template = json.templates[i];
                        var protectedLabel = template.label;
                        if (Granite && Granite.Toggles && Granite.Toggles.isEnabled("CT_SITES-29924")) {
                            protectedLabel = (CQ && CQ.shared && CQ.shared.XSS && CQ.shared.XSS.getXSSValue(template.label)) || template.label;
                        }
                        var li = '<li class="coral-SelectList-item coral-SelectList-item--option" data-text="' + protectedLabel + '" data-value="' + template.name + '">' + protectedLabel + '</li>';
                        this.$selectList.append(li);
                    }
                    if (json.next || this.next) {
                        // (Adobe Campaign Standard)
                        // keep track of the link for the next page of templates
                        this.next = json.next;
                        // we know all templates are loaded if we didn't get any or if there is no 'next.href'
                        this.done = json.templates.length == 0 || !json.next|| !json.next.href;
                    } else {
                        // (Adobe Campaign 6.1.1)
                        // get the current number of templates
                        var count = this.$selectList.find('.coral-SelectList-item--option').length;
                        // we know all templates are loaded if we didn't the count matches the total (if total is available)
                        this.done = json.templates.length == 0 || (json.total && count == json.total);
                    }
                    // hide suggestions if there are no options
                    if (this.$selectList.find('li').length == 0) {
                        this.selectList.hide();
                    }
                    return this.done;
                }
            }.bind(this));

            promise.abort = function() {
                ajax.abort();
            };

            return promise;
        }

    });

    CUI.Widget.registry.register('actemplatepicker', CUI.ACTemplatePicker);

    // Data API
    if (CUI.options.dataAPI) {
        $(document).on('cui-contentloaded.data-api', function(event) {
            CUI.ACTemplatePicker.init($('[data-init~=actemplatepicker]', event.target));
        });
    }

})(document, Granite, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2012 Adobe Systems Incorporated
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
(function(document, Granite, $) {
    'use strict';

    /**
     * This component transforms a button into a Adobe Campaign metadata picker. The button toggles
     * a picker containing a ColumnView, which lets the user select an Adobe Campaign metadata variable.
     * The metadata is fetched from ContextHub store. To use this component, add a
     * data-init="acmetadatapicker" attribute to the markup of a button or construct it via JavaScript.
     */
    CUI.ACMetadataPicker = new Class({

        toString: 'ACMetadataPicker',

        extend: CUI.Widget,

        // html for the picker modal
        pickerHTML: '<coral-dialog class="ac-MetadataPicker-dialog">' +
        '    <coral-dialog-header>' +
        '        <div>' +
        '            <button is="coral-button" icon="check" iconsize="S" class="js-ac-metadatapicker-confirm u-coral-pullRight" variant="primary" title="' + Granite.I18n.get("Confirm") + '" disabled></button>' +
        '            <button is="coral-button" icon="close" iconsize="S" class="js-ac-metadatapicker-cancel u-coral-pullLeft" title="' + Granite.I18n.get("Cancel") + '"></button>' +
                     Granite.I18n.get("Select Adobe Campaign Variable") +
        '        </div>' +
        '    </coral-dialog-header>' +
        '    <coral-dialog-content>' +
        '        <div>' +
        '            <div class="coral-ColumnView"></div>' +
        '        </div>' +
        '    </coral-dialog-content>' +
        '</coral-dialog>',

        // stores the currently selected item
        currentSelectedItem: null,

        // stores the selected item after the selection has been confirmed
        selectedItem: null,

        // target input element
        $targetInput: null,

        // keeps track of the caret position in the target input field
        caretPosition: null,

        // mode: 'insert' or 'select'
        mode: 'insert',

        // selector describing the target input
        targetInput: null,

        // function used to filter the metadata that is displayed
        filter: null,

        /**
         * Creates a new ACMetadataPicker.
         *
         * @extends CUI.Widget
         * @constructs
         * @param {Object} options Component options
         * @param {Mixed} options.element jQuery selector or DOM element to use
         * @param {String} options.mode Either 'insert' to have the component insert the selected variable
         * into the target input at the current caret position, or 'select' to use a select-like behaviour
         * @param {String} options.targetinput jQuery selector defining the target input field
         * @param {String} options.filtercondition A JavaScript condition used to filter metadata variables (use
         * 'variable' to access the metadata JSON). If the condition is true, the variable is included, else it
         * is filtered.
         */
        construct: function () {
            this.$element.addClass('ac-MetadataPicker');
            // disable button at first (re-enable it after the metadata is available)
            this.setDisabled(true);
            // parse options from markup
            this._parseOptions();

            // get target input
            this.$targetInput = Granite.Toggles.isEnabled("FT_SITES-20415") ? $(Granite.UI.Foundation.XSS.sanitizeHtml(this.targetInput)) : $(this.targetInput);
            if (this.mode == 'select') {
                // make the target input read only
                this.$targetInput.attr('readonly', 'readonly');
                // add class for styling
                this.$targetInput.addClass('ac-MetadataPicker-targetInput');
            }

            // check if the ContextHub object is already available
            if (window.top.ContextHub) {
                this._waitForMetadata();
            } else {
                // wait for the ContextHub object to be available, then initialize
                $(window.top).on('ch-ui-initialized', this._waitForMetadata.bind(this));
            }
        },

        /**
         * Parses the options from the markup.
         *
         * @private
         */
        _parseOptions: function () {
            var mode = this.options.mode || this.$element.data('mode');
            if (mode !== undefined && mode == 'select') {
                this.mode = mode;
            }
            var targetInput = this.options.targetinput || this.$element.data('targetinput');
            if (targetInput !== undefined) {
                this.targetInput = targetInput;
            }
            var filterCondition = this.options.filtercondition || this.$element.data('filtercondition');
            if (filterCondition) {
                var body = 'return (' + filterCondition + ');';
                this.filter = new Function(['variable'], body);
            }
        },

        /**
         * Asserts that the metadata is available or waits for it before initializing the component.
         *
         * @private
         */
        _waitForMetadata: function () {
            // get the metadata store
            var storeName = 'metadata';
            var ContextHub = window.top.ContextHub;
            this.metadataStore = ContextHub.getStore(storeName);
            if (!this.metadataStore) {
                return;
            }
            // check if the metadata is already available
            if (this.metadataStore.isDataAvailable()) {
                this._initialize();
            } else {
                // wait for the data to be available, then initialize
                ContextHub.eventing.once(ContextHub.Constants.EVENT_STORE_READY + ':' + storeName, function () {
                    // only initialize if the retrieving the data succeeded
                    if (this.metadataStore.isDataAvailable()) {
                        this._initialize();
                    }
                }.bind(this));
            }
        },

        /**
         * Initializes the component.
         *
         * @private
         */
        _initialize: function () {
            this.setDisabled(false);
            this.$element.on('click', this.togglePicker.bind(this));
            this.$element.on('selected', this._handleSelected.bind(this));

            // insert modal into the dom
            var $picker = $(this.pickerHTML);
            $('body').append($picker);
            this.modal = $picker.get(0);
            $picker.on('coral-overlay:beforeclose', function () {
                // trigger a canceled event when the picker is hidden (except if
                // a value has been selected and confirmed)
                if (this.selectedItem == null) {
                    this.$element.trigger('canceled');
                }
            }.bind(this));

            // initialize the column view
            var $columnView = $('.coral-ColumnView', $picker);
            this.columnView = new CUI.ColumnView({element: $columnView});
            var metadata = this.filter ? this.metadataStore.getFilteredTree(this.filter) : this.metadataStore.getTree();
            var columnViewData = this.metadataStore.convertToColumnViewFormat(metadata);
            this.columnView.setData(columnViewData, true);
            $columnView.on('coral-columnview-item-select', this._itemSelected.bind(this));

            // handle clicks on cancel and confirm
            this.$cancelButton = $('.js-ac-metadatapicker-cancel', $picker);
            this.$cancelButton.on('click', this.togglePicker.bind(this));
            this.$confirmButton = $('.js-ac-metadatapicker-confirm', $picker);
            this.$confirmButton.on('click', this._confirmSelection.bind(this));

            if (this.mode == 'insert') {
                // add listeners to track movements of the cursor in the target input field
                this.$targetInput.off('keyup mouseup change', this._trackCaretPosition.bind(this));
                this.$targetInput.on('keyup mouseup change', this._trackCaretPosition.bind(this));
            } else if (this.mode == 'select') {
                this._initializeSelectMode();
            }
        },

        /**
         * Initializes the component when in 'select' mode.
         *
         * @private
         */
        _initializeSelectMode: function () {
            // add hidden value field
            var name = this.$targetInput.attr('name');
            this.$targetInput.removeAttr('name');
            this.$valueField = $('<input type="hidden" name="'+ name +'"/>');
            this.$element.after(this.$valueField);

            // get the current value
            var id = this.$targetInput.val();
            if (!id) {
                return;
            }

            // get the corresponding metadata
            var variable = this.metadataStore.getMetadataVariable(id);
            if (!variable) {
                return;
            }

            // set the label and value
            this.$targetInput.val(variable.label);
            this.$valueField.val(id);

            // pre-select the picker
            var segments = id.split('.');
            var id = segments[0];
            segments.splice(0, 1);
            this.columnView.navigate(function (columnData, $column) {
                var res;
                $column.find('.coral-ColumnView-item').each(function () {
                    if ($(this).data('href') == id) {
                        res = $(this);
                    }
                });
                id += '.' + segments[0];
                segments.splice(0, 1);
                return res;
            });
        },

        /**
         * Disables or enables the button.
         *
         * @param disabled true to disable, false otherwise
         */
        setDisabled: function (disabled) {
            if (disabled) {
                this.$element.addClass('is-disabled');
                this.$element.attr('disabled', 'disabled');
            } else {
                this.$element.removeClass('is-disabled');
                this.$element.removeAttr('disabled', 'disabled');
            }
        },

        /**
         * Toggles the modal displaying the metdata picker.
         */
        togglePicker: function () {
            this.modal.open = !this.modal.open;
        },

        /**
         * Is called when the user clicks on an item in the ColumnView.
         *
         * @private
         */
        _itemSelected: function (e, data, $item) {
            if ($item.hasClass('is-active') && data && data.value) {
                // an item has been selected
                this.$confirmButton.removeClass('is-disabled');
                this.$confirmButton.removeAttr('disabled');
                this.currentSelectedItem = {
                    id: data._links.self.href,
                    label: data._links.self.title,
                    value: data.value
                };
            } else {
                // an item has been deselected
                this.$confirmButton.addClass('is-disabled');
                this.$confirmButton.attr('disabled', 'disabled');
                this.currentSelectedItem = null;
            }
        },

        /**
         * Is called when the user confirms the previously made selection by clicking on
         * the confirm button. Triggers the 'selected' event.
         *
         * @private
         */
        _confirmSelection: function (e) {
            // store current selection
            this.selectedItem = this.currentSelectedItem;

            // hide the variable picker and trigger the 'selected' event
            this.modal.hide();
            this.$element.trigger('selected', this.selectedItem);
        },

        /**
         * Keeps track of the caret position.
         *
         * @private
         */
        _trackCaretPosition: function (e) {

            function getCaretPosition (element) {
                if (element.selectionStart) {
                    return element.selectionStart;
                } else if (document.selection) {
                    element.focus();
                    var r = document.selection.createRange();
                    if (r == null) {
                        return 0;
                    }
                    var re = element.createTextRange(),
                        rc = re.duplicate();
                    re.moveToBookmark(r.getBookmark());
                    rc.setEndPoint('EndToStart', re);
                    return rc.text.length;
                }
                return 0;
            };

            // store current caret position
            this.caretPosition = getCaretPosition(e.target);
        },

        /**
         * Handler for the 'selected' event.
         */
        _handleSelected: function (e, selectedItem) {
            // insert the selected value into the target input (if one has been configured)
            if (this.$targetInput && this.$targetInput.length) {
                if (this.mode == 'select') {
                    this.$targetInput.val(selectedItem.label);
                    this.$valueField.val(selectedItem.id);
                } else {
                    // insert variable at correct position into the text
                    var pos = this.caretPosition == null ? this.$targetInput.val().length : this.caretPosition;
                    var text = this.$targetInput.val();
                    var newText = text.slice(0, pos) + selectedItem.value + text.slice(pos);
                    this.$targetInput.val(newText);
                    // adjust caret position
                    this.caretPosition = pos + selectedItem.value.length;
                    if (this.$targetInput.get(0).setSelectionRange) {
                        this.$targetInput.get(0).setSelectionRange(this.caretPosition, this.caretPosition);
                    }
                    // move focus back to the input field
                    this.$targetInput.focus();
                    this.$targetInput.trigger('change');
                }
            }
        }

    });

    CUI.Widget.registry.register('acmetadatapicker', CUI.ACMetadataPicker);

    // Data API
    if (CUI.options.dataAPI) {
        $(document).on('cui-contentloaded.data-api', function (event) {
            CUI.ACMetadataPicker.init($('[data-init~=acmetadatapicker]', event.target));
        });
    }

})(document, Granite, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2012 Adobe Systems Incorporated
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
(function(document, Granite, $) {
    'use strict';

    /**
     * This component transforms a button into a plain text generator. When clicking the button
     * the component loads the plain text from the configured url and inserts it into the target
     * input field. To use this component, add a data-init="acplaintextgenerator" attribute to
     * the markup of a button or construct it via JavaScript.
     */
    CUI.ACPlaintextGenerator = new Class({

        toString: 'ACPlaintextGenerator',

        extend: CUI.Widget,

        // target input element
        $targetInput: null,

        // the url to load the plain text from
        url: null,

        /**
         * Creates a new ACPlaintextGenerator.
         *
         * @extends CUI.Widget
         * @constructs
         * @param {Object} options Component options
         * @param {Mixed} options.element jQuery selector or DOM element to use
         * @param {String} options.href The url to load the plain text from
         * @param {String} options.targetinput jQuery selector defining the target input field
         */
        construct: function ()  {
            this.$element.addClass('ac-PlaintextGenerator');
            this.$element.click(this._handleClick.bind(this));

            // read options
            var targetInput = this.options.targetinput || this.$element.data('targetinput');
            if (targetInput !== undefined) {
                this.$targetInput = $(Granite.UI.Foundation.XSS.sanitizeHtml(targetInput));
            }
            this.url = this.options.href || this.$element.data('href');
        },

        /**
         * Click handler implementing the plain text generation.
         *
         * @private
         */
        _handleClick: function () {
            if (this.$targetInput.val()) {
                // show prompt in case the target input is not empty
                var title = Granite.I18n.get('Warning');
                var message = Granite.I18n.get('This action will override the content already entered in the plain text field.');
                $(window).adaptTo('foundation-ui').prompt(title, message, 'notice', [{
                    text: Granite.I18n.get('No'),
                    handler: function() {}
                }, {
                    text: Granite.I18n.get('Yes'),
                    primary: true,
                    handler: this._getAndInsertPlaintext.bind(this)
                }]);
            } else {
                this._getAndInsertPlaintext();
            }
        },

        /**
         * Fetches the plain text and inserts it into the target input field.
         *
         * @private
         */
        _getAndInsertPlaintext: function () {
            // fetch the plain text
            var url = Granite.HTTP.externalize(this.url);
            $.get(url).done(function (data) {
                // insert it into the target input field
                this.$targetInput.val(this._convertToPlaintext(data));
            }.bind(this)).fail(function (xhr) {
                // there was an error, show an alert
                var title = Granite.I18n.get('Error');
                var text = Granite.I18n.get('Plain text version could not be created. The server responded with status code {0}.', [xhr.status]);
                $(window).adaptTo('foundation-ui').alert(title, text, "error");
            }.bind(this));
        },

        /**
         * Converts the specified html string to plain text by stripping tags and un-encoding html entities
         *
         * @private
         */
        _convertToPlaintext: function (html) {
            var text = html;
            var patterns = [
                // remove all script, style or title tags including content
                [ /<(?:script|style|title)[\s\S]*?<\/(?:script|style|title)>/g, '' ],
                // remove all HTML tags, but leave content
                [ /<[\s\S]*?>/g, '' ],
                // replace HTML entity with whitespace
                [ /&nbsp;/g, ' ' ],
                // condense multiple blank lines to single one
                [ /\n\s*\n/g, '\n\n' ],
                // remove all whitespaces or tabs in the beginning of a line
                [ /^[ \t]+/mg, '' ],
                // condense multiple whitespaces or tabs to single one
                [ /[ \t]+/g, ' ' ],

                // replace HTML entity with appropriate sign
                [ /&acute;/g, '´' ],
                [ /&amp;/g, '&' ],
                [ /&(?:#x27|apos);/g, '\'' ],
                [ /&asymp;/g, '≈' ],
                [ /&bdquo;/g, '„' ],
                [ /&circ;/g, 'ˆ' ],
                [ /&copy;/g, '©' ],
                [ /&deg;/g, '°' ],
                [ /&divide;/g, '÷' ],
                [ /&euro;/g, '€' ],
                [ /&gt;/g, '>' ],
                [ /&hellip;/g, '…' ],
                [ /&infin;/g, '∞' ],
                [ /&laquo;/g, '«' ],
                [ /&ldquo;/g, '“' ],
                [ /&lsquo;/g, '‘' ],
                [ /&lt;/g, '<' ],
                [ /&mdash;/g, '—' ],
                [ /&ndash;/g, '–' ],
                [ /&Oslash;/g, 'Ø' ],
                [ /&oslash;/g, 'ø' ],
                [ /&para;/g, '¶' ],
                [ /&pound;/g, '£' ],
                [ /&Prime;/g, '″' ],
                [ /&prime;/g, '′' ],
                [ /&quot;/g, '"' ],
                [ /&raquo;/g, '»' ],
                [ /&rdquo;/g, '”' ],
                [ /&reg;/g, '®' ],
                [ /&rsquo;/g, '’' ],
                [ /&sbquo;/g, '‚' ],
                [ /&sect;/g, '§' ],
                [ /&sim;/g, '∼' ],
                [ /&szlig;/g, 'ß' ],
                [ /&tilde;/g, '˜' ],
                [ /&trade;/g, '™' ],
                [ /&#34;/g,"\""],
                [ /&#39;/g, "'"],
                [ /&#43;/g, "+"],
                [ /&#61;/g, "="],
                [ /&#64;/g, "@"],
                [ /&#96;/g,"`"]
            ];

            for (var i = 0; i < patterns.length; i++) {
                text = text.replace(patterns[i][0], patterns[i][1]);
            }
            return text.trim();
        }

    });

    CUI.Widget.registry.register('acplaintextgenerator', CUI.ACPlaintextGenerator);

    // Data API
    if (CUI.options.dataAPI) {
        $(document).on('cui-contentloaded.data-api', function(event) {
            CUI.ACPlaintextGenerator.init($('[data-init~=acplaintextgenerator]', event.target));
        });
    }

})(document, Granite, Granite.$);

