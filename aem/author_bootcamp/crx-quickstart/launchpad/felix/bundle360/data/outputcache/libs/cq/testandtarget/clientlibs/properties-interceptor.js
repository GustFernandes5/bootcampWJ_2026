/**
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2016 Adobe Systems Incorporated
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

(function(document, $) {

    var createEl = function (name) {
        return $(document.createElement(name));
    }

    var showDialog = function(activities) {
        var message = createEl("div");

        var intro = createEl("p").appendTo(message);
        if (activities.length === 1) {
            intro.text(Granite.I18n.get("Your change will affect the following activity which will be re-synced:"));
        } else {
            intro.text(Granite.I18n.get("Your change will affect the following activities which will be re-synced:", activities.length));
        }

        var list = [];
        var maxCount = Math.min(activities.length, 12);
        for (var i = 0, ln = maxCount; i < ln; i++) {
            var title = activities[i]["jcr:title"] || activities[i].path;
            list.push(createEl("b").text(title).prop("outerHTML"));
        }
        if (activities.length > maxCount) {
            list.push("&#8230;"); // &#8230; is ellipsis
        }

        createEl("p").html(list.join("<br>")).appendTo(message);

        var ui = $(window).adaptTo("foundation-ui");

        ui.prompt(Granite.I18n.get("Affected activities"), message.html(), "notice", [{
            text: Granite.I18n.get("Close")
        }]);
    };

    var getTargetActivities = function(path) {
        var targetActivities;
        $.ajax({
            url: location.protocol + "//" + location.host + path + "/jcr:content.targetactivities.json",
            async: false,
            success: function(data,status,xhr) {
                if (status == "success") {
                    targetActivities = data;
                }
            }
        });
        return targetActivities;
    };

    $(document).on("foundation-contentloaded.cq-siteadmin-admin-properties", function(){
        var $ambits = $("coral-select[name='./cq:target-ambits']", $(this));
        if ($ambits.length > 0) {
            $ambits.on("change", function(e) {
                var path = (e.currentTarget && e.currentTarget.selectedItem)
                                ? e.currentTarget.selectedItem.value
                                : undefined;
                var data = (path)
                                ? getTargetActivities(path)
                                : undefined;
                if (data && data.activities && data.activities.length > 0) {
                    showDialog(data.activities);
                }
            })
        }
    });

})(document, Granite.$);