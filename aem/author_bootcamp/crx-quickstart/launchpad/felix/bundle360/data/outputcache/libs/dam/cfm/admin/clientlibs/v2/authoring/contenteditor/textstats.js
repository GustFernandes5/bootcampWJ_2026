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
    // Dam.CFM.enableTests = true;
    // Dam.CFM.debugMode = false;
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
 
(function($, ns, window) {
    'use strict';

    var SENTENCE_STOPPERS = ".?!…";

    var WHITESPACE = " \t\u00A0\u3000";

    var NEWLINES = "\n\r";

    var NON_WORDS = [
        "-", "–", "...", "…"
    ];

    var ASIAN_SENTENCE_STOPPERS = "\u3002\uFF01\uFF1F";		// japanese of period and question, exclamation mark - yxn
    var ASIAN_CHARS = /[\u3000-\u9FFF\uF900-\uFAFF\u2F00-\u2FDF\u1100-\u11FF\uAC00-\uD7AF\uA000-\uA4CF]/;	// Asian code range
    var SURROGATE_UPPER = /[\uD800-\uDBFF]/;	// Surrigate pair chars (Upperr)
    var SURROGATE_LOWER = /[\uDC00-\uDFFF]/;	// Surrogate pair chars (Low)

    function State(options) {
        this.options = options;
        this.reset();
    }

    function debug(msg, state) {
        if (!state.isDebug) {
            return;
        }
        if (state) {
            msg += " wsp=" + state.isWhitespace + " ls=" + state.isLineStart
                + " ws=" + state.isWordStopped + " wsp=" + state.wordStartPos
                + " ss=" + state.isSentenceStopped + " nsb=" + state.isNewSentenceBlocked
                + " lf=" + state.linefeeds
                + " ###"
                + " char=" + state.characters + " word=" + state.words
                + " sent=" + state.sentences + " para=" + state.paragraphs;
        }
        console.log(msg);
    }

    function isUnsupported(character) {
        var UNSUPPORTED = [
            [ 0x3000, 0x9FFF ], [ 0xF900, 0xFAFF ], [ 0x2F00, 0x2FDF ],
            [ 0x1100, 0x11FF ], [ 0xAC00, 0xD7AF ], [ 0xA000, 0xA4CF ]
        ];

        var code = character.charCodeAt(0);
        for (var u = 0; u < UNSUPPORTED.length; u++) {
            if ((code >= UNSUPPORTED[u][0]) && (code <= UNSUPPORTED[u][1])) {
                return true;
            }
        }
        return false;
    }

    function isNonWord(word) {
        var nonWordCnt = NON_WORDS.length;
        for (var nw = 0; nw < nonWordCnt; nw++) {
            if (NON_WORDS[nw] === word) {
                return true;
            }
        }
        return false;
    }

    State.prototype.reset = function() {
        this.sentences = 0;
        this.words = 0;
        this.word = "";
        this.characters = 0;
        this.paragraphs = 0;
        this.totalCharacters = 0;

        this.isWhitespace = false;
        this.isLineStart = true;
        this.isWordStopped = false;
        this.isSentenceStopped = false;
        this.isNewSentenceBlocked = true;
        this.linefeeds = 0;
        this.isDebug = false;

        this.asianChars = 0;
        this.isAsianChar = false;
        this.isSurrogatePair = false;
    };

    State.prototype.debug = function() {
        this.isDebug = true;
    };

    State.prototype.consume = function(character) {
        debug("  consuming '" + character + "'; state:", this);

        if (this.isSurrogatePair) {
            if (SURROGATE_LOWER.test(character)) {
                this.asianChars++;
                this.words++;
            } else {         // Unknown character
                this.characters += 2;
                this.totalCharacters += 2;
            }	
            this.isSurrogatePair = false;    // reset the surrogate flag
            this.word = "";
	    } else if (SURROGATE_UPPER.test(character)){
            this.isSurrogatePair = true;		// need check for lower code (16bit)
            this.word += character;

        } else if (WHITESPACE.indexOf(character) >= 0) {
            if (!this.isLineStart && !this.isWhitespace && !this.isAsianChar) {
                this.isWordStopped = true;
            }
            this.totalCharacters++;
            this.isWhitespace = true;
            this.isNewSentenceBlocked = false;

        } else if (SENTENCE_STOPPERS.indexOf(character) >= 0) {
            if (!this.isLineStart) {
                this.isSentenceStopped = true;
                this.isNewSentenceBlocked = true;
            }
            this.characters++;
            this.totalCharacters++;
            this.isWhitespace = false;
            this.word += character;

        } else if (ASIAN_SENTENCE_STOPPERS.indexOf(character) >= 0) {		// split sentence
            if (!this.isLineStart) {
                this.isSentenceStopped = true;
                this.isNewSentenceBlocked = true;
            }
            this.isAsianChar = true;
            this.asianChars++;		// character count
            this.words++;
            this.isWhitespace = false;
            this.word += character;		// put a character, then make a word

        } else if (NEWLINES.indexOf(character) >= 0) {
            if (this.isSentenceStopped
                    || (!this.isLineStart && !this.isWhitespace)) {
                this.sentences++;
                this.isSentenceStopped = false;
            }
            if (this.isWordStopped
                    || (!this.isLineStart && !this.isWhitespace)) {
                if (!isNonWord(this.word)) {
                    this.words++;
                }
                this.word = "";
                this.isWordStopped = false;
            }
            if (!this.isLineStart && !this.isWhitespace) {
                this.linefeeds = 1;
            } else {
                this.linefeeds++;
            }
            if (this.linefeeds === this.options.linefeedsForParagraph) {
                this.paragraphs++;
            }
            this.isLineStart = true;
            this.isWhitespace = false;
            this.totalCharacters++;

        } else {

            if (ASIAN_CHARS.test(character)){
                this.asianChars++;
                // In case of "roman + space + japanese" or
		        // In case of "roman+nonspace+japanse"
    	        if (this.isWordStopped
                        || (!this.isAsianChar && !this.isLineStart && !this.isWhitespace
                            && !this.isSentenceStopped)) {
       	            this.words++;
                }
                this.isAsianChar = true;
                this.isWordStopped = true;	// Asian calculates one character as one word.
            } else {
                this.characters++;			// Character count
                this.totalCharacters++;		// Character count include space
                this.isAsianChar = false;
            }

            if ((this.isSentenceStopped && !this.isNewSentenceBlocked)
                    || (this.isSentenceStopped && this.isAsianChar)){
                var lcChar = character.toLowerCase();
                if ((lcChar !== character) || (lcChar === character.toUpperCase())
                        || this.isAsianChar) {
                    this.sentences++;
                }
                this.isSentenceStopped = false;
            }

            if (this.isWordStopped) {
                if (!isNonWord(this.word)) {
                    this.words++;
                }
                this.word = "";
                this.isWordStopped = false;
            }

            this.word += character;

            this.isLineStart = false;
            this.isWhitespace = false;
            this.linefeeds = 0;
        }

        debug("      after consuming '" + character + "'; state:", this);
    };

    State.prototype.finish = function() {
        debug("  finishing; state:", this);


        if ((this.isSentenceStopped && !this.isNewSentenceBlocked)
                || !this.isLineStart) {
            this.sentences++;
        }
        if (this.isWordStopped || (!this.isLineStart && !this.isWhitespace && !this.isAsianChar)) {
            if (!isNonWord(this.word)) {
                this.words++;
            }
            this.word = "";
        }

        if (this.linefeeds < this.options.linefeedsForParagraph) {
            if ((this.linefeeds > 0) || !this.isLineStart) {
                this.paragraphs++;
            }
        }
    };

    State.prototype.result = function() {
        var charCount = this.characters + this.asianChars;

        return {
            paragraphs: this.paragraphs,
            sentences: this.sentences,
            words: this.words,
            avgWords: (this.sentences > 0 ? Math.round(this.words / this.sentences) : 0),
            avgCharacters: (this.sentences > 0 ? Math.round(charCount / this.sentences) : 0),
            characters: charCount,
            totalCharacters: this.totalCharacters + this.asianChars,
            hasAsianCharacters: (this.asianChars ? true : false),
            asianChars: this.asianChars,
            romanWords: Math.max(this.words - this.asianChars, 0)
        };
    };


    ns.TextStats = function() {
        // class creator
    };

    ns.TextStats.prototype.calculate = function(plainText, options) {
        if (plainText == undefined) {
            return;
        }
        var state = new State({
            linefeedsForParagraph: (options.hardReturns ? 2 : 1)
        });
        if (options.debug) {
            state.debug();
        }
        var charCnt = plainText.length;
        for (var c = 0; c < charCnt; c++) {
            var toProcess = plainText.charAt(c);
            state.consume(toProcess);
        }
        state.finish();
        return state.result();
    };

})($, window.Dam.CFM, window);

