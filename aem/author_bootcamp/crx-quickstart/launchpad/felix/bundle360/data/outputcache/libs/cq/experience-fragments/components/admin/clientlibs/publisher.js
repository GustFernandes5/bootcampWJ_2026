(function($, ns, channel) {

    var publisher = function() {

        var REPLICATE_URL = Granite.HTTP.externalize("/bin/replicate");

        var removeDuplicatesInArray = function(anyArray) {
            return anyArray.sort().filter(function (item, pos, ary) {
                return !pos || item != ary[pos - 1];
            });
        }

        return {
            activatePage: function(path) {

                var ui = $(window).adaptTo("foundation-ui");
                var url = "/libs/cq/experience-fragments/content/commons/reference.json?_charset_=utf-8&path=" + path;

                var paths = [path];

                // get the references
                var referencePromise = $.ajax({
                    url: url,
                    "type": "POST",
                    cache: false,
                    dataType: "json"
                }).fail(function (xhr) {
                    var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
                    ui.alert(ERROR_TEXT, message, "error");
                });

                // merge pages and references paths
                return referencePromise.done(function (json) {
                    // merge all paths
                    if (json.assets.length) {
                        for (var i = 0; i < json.assets.length; i++) {
                            var reference = json.assets[i];
                            paths.push(reference.path);
                        }
                        // flatten the paths
                        paths = removeDuplicatesInArray(paths);
                    }

                    // publish the page and its references directly
                    $.ajax({
                        url: REPLICATE_URL,
                        type: "POST",
                        data: {
                            _charset_: "utf-8",
                            cmd: "Activate",
                            path: paths
                        }
                    }).done(function () {
                        ui.notify(null, Granite.I18n.get("The page and its references has been published"));
                    }).fail(function (xhr) {
                        var title = Granite.I18n.get("Error");
                        var message = Granite.I18n.getVar($(xhr.responseText).find("#Message").html());
                        ui.alert(title, message, "error");
                    });
                });
            }
        }

    }

    ns.QuickPublisher = publisher();


})(jQuery, CQ.ExperienceFragments, jQuery(document));