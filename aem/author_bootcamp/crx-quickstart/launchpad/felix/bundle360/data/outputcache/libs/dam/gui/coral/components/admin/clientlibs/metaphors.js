/*************************************************************************
 *
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2013 Adobe Systems Incorporated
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

(function(document, $) {
    "use strict";

    var metaphorActivatorRel = ".supportmetaphors";
    var metaphorSelectListRel = ".metaphorUserList";
    var inputSelector = "input" + metaphorActivatorRel + ",textarea" + metaphorActivatorRel;
    var userpickerPositionAttribute = "metaphorPosition";
    var searchforAttr = "searchfor";
    var userpickerUrlAttr = "data-userpickerurl";

    function caret(element, option) {
        element = element[0];
        var browser = $.browser.msie;
        if (option !== null) {
            // set the caret position
            if (browser) {
                var selRange = element.createTextRange();
                selRange.collapse(true);
                selRange.moveStart("character", option.start);
                selRange.moveEnd("character", option.end - option.start);
                selRange.select();
            } else {
                element.selectionStart = option.start;
                element.selectionEnd = option.end;
            }
            element.focus();
        } else {
            // return the caret position
            var s;
            var e;
            var range;

            if (browser) {
                if (window.getSelection) {
                    s = element.selectionStart;
                    e = element.selectionEnd;
                } else {
                    var selection = document.selection;
                    if (element.tagName.toLowerCase() !== "textarea") {
                        var val = $(element).val();
                        range = selection["createRange"]()["duplicate"]();
                        range.moveEnd("character", val.length);
                        s = (range.text === "" ? val.length : val.lastIndexOf(range.text));
                        range = selection["createRange"]()["duplicate"]();
                        range.moveStart("character", -val.length);
                        e = range.text.length;
                    } else {
                        range = selection["createRange"]();
                        var storedRange = range["duplicate"]();
                        storedRange.moveToElementText(element);
                        storedRange.setEndPoint("EndToEnd", range);
                        s = storedRange.text.length - range.text.length;
                        e = s + range.text.length;
                    }
                }

            // End of Modification
            } else {
                s = element.selectionStart;
                e = element.selectionEnd;
            }
            var caretPos = { start: s, end: e };
            return caretPos;
        }
    }

    var getUserListHTML = function(dataURL, searchFor) {
        var list = null;
        $.ajax({
            async: false,
            url: Granite.HTTP.externalize(dataURL),
            type: "GET",
            data: {
                "query": searchFor,
                "start": 0,
                "end": 25
            },
            success: function(resp) {
                list = $(resp);
            }

        });
        return list;
    };

    var setUserList = function(element, searchFor) {
        var oldSelectList = element.next(metaphorSelectListRel);
        if (oldSelectList.length > 0) {
            var oldSerachStr = oldSelectList.attr(searchforAttr);
            var userListSize = oldSelectList.children("li").size();
            if (userListSize > 0) {
                if (searchFor === oldSerachStr) {
                    oldSelectList.selectList("show");
                    return;
                }
            } else {
                if (searchFor.substring(0, oldSerachStr.length) === oldSerachStr) {
                    oldSelectList.selectList("show");
                    return;
                }
            }
            oldSelectList.remove();
        }

        var dataUrl = element.attr(userpickerUrlAttr) +
                    ".userlist.html";
        var userList = getUserListHTML(dataUrl, searchFor);
        var list = $("<ul></ul>");
        list.addClass("coral-SelectList").addClass(metaphorSelectListRel.substring(1));
        list.attr("data-init", "selectlist");
        list.attr(searchforAttr, searchFor);
        list.append(userList);
        element.after(list);
        list.width(element.innerWidth());
        list.css("margin", 0);
        list.css({ "left": "17px" });
        list.selectList({
            "relatedElement": element,
            autofocus: true
        });
        list.selectList("show");
        return list;
    };

    var setMetaphorPosition = function(element, pos) {
        element.attr(userpickerPositionAttribute, pos);
    };

    var setUserListIfNeeded = function(element) {
        var pos = parseInt(element.attr(userpickerPositionAttribute));

        if (pos >= 0 && element.val().charAt(pos) === "@") {
            var searchFor = element.val().substring(pos + 1, caret(element, null).end);
            if (searchFor.length >= 3) {
                setUserList(element, searchFor);
                element.trigger("focus");
                return;
            }
        } else {
            setMetaphorPosition(element, -1);
        }
        var selectListElement = element.next(metaphorSelectListRel);
        if (selectListElement.length > 0) {
            selectListElement.selectList("hide");
        }
    };

    $(document).on("keypress", inputSelector, function(e) {
        e.stopPropagation();
    });

    $(document).on("click", inputSelector, function(e) {
        setUserListIfNeeded($(this));
        e.stopPropagation();
    });

    $(document).on("keyup", inputSelector, function(e) {
        setUserListIfNeeded($(this));
    });

    $(document).on("keydown", inputSelector, function(e) {
        // disable default action of selectlist for, left arrow key/right arrow key/space
        if (e.which === 37 || e.which === 39 || e.which === 32) {
            e.stopPropagation();
        }
    });

    $(document).on("selected", metaphorSelectListRel + ".coral-SelectList", function(e) {
        var element = $(this).prev(inputSelector);
        var pos = parseInt(element.attr(userpickerPositionAttribute));
        if (pos >= 0) {
            var prevText = element.val();
            var caretPos = pos + $(this).attr(searchforAttr).length + 1;
            var newText = prevText.substring(0, pos) + "[~" + e.selectedValue + "]" + prevText.substring(caretPos);
            var newCaretPos = newText.length - prevText.substring(caretPos).length;
            element.val(newText);
            caret(element, { start: newCaretPos, end: newCaretPos });
            $(this).selectList("hide");
            setMetaphorPosition(element, -1);
        }
    });

    $(document).on("keypress", inputSelector, function(e) {
        var enteredChar = String.fromCharCode(e.charCode);
        if (enteredChar === "@") {
            $(this).attr(userpickerPositionAttribute, caret($(this), null).end);
        }
    });
})(document, Granite.$);
