/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2023 Adobe
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any.  The
 * intellectual and technical concepts contained herein are
 * proprietary to Adobe and its suppliers and are protected
 * by all applicable intellectual property laws, including
 * trade secret and copyright laws.  Dissemination of this
 * information or reproduction of this material is strictly
 * forbidden unless prior written permission is obtained
 * from Adobe.
 ************************************************************************/
(function(document, $) {
    "use strict";

    var SEARCH_CONFIG_PATH = "/conf/global/settings/dam/assetsomnisearch";
    var DEFAULT_GUESS_TOTAL = "1000";
    var isGuessTotalSet = false;
    var FT_GUESS_TOTAL = "FT_ASSETS-24505";

    // Update guess total when search bar is opened and is on Assets page
    $(document).on("foundation-contentloaded", function() {
        if (isGuessTotalFeatureEnabled()) {
            if (isSearchBarOpen()) {
                if (isSearchOnAssetPages() && !isGuessTotalSet) {
                    setFormInputForGuessTotal();
                }
            } else {
                resetFormInputForGuessTotal();
            }
        }
    });

    // Reset form input when "Location: Asset" predicate is cleared
    $(document).on("granite-omnisearch-predicate-clear", function(event) {
        if (isGuessTotalFeatureEnabled()) {
            var name = event.detail.reset ? "" : event.detail.item.getAttribute("id");
            if (isGuessTotalSet && name === "granite-omnisearch-field-locationtag") {
                resetFormInputForGuessTotal();
            }
        }
    });

    function getGuessTotal() {
        var serverUrl = Granite.HTTP.externalize(SEARCH_CONFIG_PATH + ".1.json");
        var guessTotal = DEFAULT_GUESS_TOTAL;
        $.ajax({
            url: serverUrl,
            type: "GET",
            dataType: "json",
            async: false,
            success: function(data) {
                if (data) {
                    if (data.hasOwnProperty("jcr:content") &&
                        data["jcr:content"].hasOwnProperty("guessTotal")) {
                        guessTotal = Number(data["jcr:content"].guessTotal);
                    }
                }
            },
            fail: function() {
            }
        });
        return guessTotal;
    }

    function setFormInputForGuessTotal() {
        var guessTotalInput = getGuessTotalInput();
        if (guessTotalInput) {
            guessTotalInput.value = getGuessTotal();
            isGuessTotalSet = true;
        }
    }

    function resetFormInputForGuessTotal() {
        var guessTotalInput = getGuessTotalInput();
        if (guessTotalInput) {
            guessTotalInput.value = DEFAULT_GUESS_TOTAL;
        }
        isGuessTotalSet = false;
    }

    function getGuessTotalInput() {
        var guessTotalInput = $(".granite-omnisearch-overlay .granite-omnisearch-form")
            .find('input[name="p.guessTotal"]');
        if (guessTotalInput && guessTotalInput.length > 0) {
            return guessTotalInput[0];
        }
    }

    function isSearchBarOpen() {
        var selector = $(".granite-omnisearch-overlay.is-open");
        return selector && selector.length > 0;
    }

    function isSearchOnAssetPages() {
        var searchLocation = getSearchLocationValue();
        return searchLocation && "asset" === searchLocation;
    }

    function getSearchLocationValue() {
        var metaLocation = document.querySelector(".granite-omnisearch-location");
        if (metaLocation) {
            return metaLocation.dataset.graniteOmnisearchLocationValue;
        }
        // fallback
        var form = document.querySelector(".granite-omnisearch-form");
        var locationObj = $(form).serializeArray().find(function(item) {
            return item.name === "location";
        });
        return locationObj ? locationObj["value"] : "";
    }

    function isGuessTotalFeatureEnabled() {
        return Granite.Toggles.isEnabled(FT_GUESS_TOTAL);
    }
})(document, Granite.$);
