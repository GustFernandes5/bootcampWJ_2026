(function($, ns) {

    var mapping = { };
    var channel = $(window.document);

    ns.Sidepanel = {

        addMapping: function(name, handler) {
            mapping[name] = handler;
        },

        getMapping: function(name) {
            return mapping[name];
        },

        /**
         * Navigates to a given page.
         *
         * @private
         * @param {String} url - url
         * @param {Boolean} includeFragmentPath - indicates whether content fragment path should be added to url
         * @param {Object} [params] - parameters
         * @return {undefined} - nothing
         */
        navigateTo: function(url, includeFragmentPath, params) {
            // TODO should be done serverside
            var href = Granite.HTTP.externalize(url);

            /* turns off page leave handler */
            channel.trigger(ns.constants.EVENT_CONTENT_FRAGMENT_BLOCK, {
                unloadHandling: true
            });

            /* builds href */
            if (includeFragmentPath) {
                href += encodeURI(ns.state.fragment.path);
            }

            // no reload required if href is the same as currently shown in the browser
            var currentLocation = top.document.location.pathname;
            var editorUrl = Granite.HTTP.externalize("/editor.html");
            if (currentLocation.substring(0, editorUrl.length) === editorUrl) {
                currentLocation = Granite.HTTP.externalize(
                        "/mnt/overlay/dam/cfm/admin/content/v2/fragment-editor.html"
                        + currentLocation.substring(editorUrl.length));
            }
            // need decoded variant for comparison, as encoding is sometimes %3a, somtimes %3A
            if (decodeURI(href) === decodeURI(currentLocation)) {
                return;
            }

            if (params) {
                href += '?' + $.map(params, function(value, key) {
                    return encodeURIComponent(key) + '=' + encodeURIComponent(value);
                }).join('&');
            }

            ns.editor.Page.notifyNavigation(function(isSuccess) {
                // execute redirect
                if (isSuccess) {
                    document.location.href = href;
                }
            });
        }
    };

}(jQuery, window.Dam.CFM));