/*************************************************************************
* ADOBE CONFIDENTIAL
* ___________________
*
* Copyright 2012 Adobe
* All Rights Reserved.
*
* NOTICE: All information contained herein is, and remains
* the property of Adobe and its suppliers, if any. The intellectual
* and technical concepts contained herein are proprietary to Adobe
* and its suppliers and are protected by all applicable intellectual
* property laws, including trade secret and copyright laws.
* Dissemination of this information or reproduction of this material
* is strictly forbidden unless prior written permission is obtained
* from Adobe.
**************************************************************************/

Granite = window.Granite || {};
Granite.UI = Granite.UI || {};

(function() {
    "use strict";

    Granite.UI.NotificationSlider = function(container, toolbar, isFirst, notificationDuration) {
        if (window.console) {
            window.console.warn("@deprecated Please use foundation-ui");
        }

        this.toolbar = toolbar;
        this.container = container;
        this.isFirst = isFirst ? isFirst : false;
        this.notificationDuration = notificationDuration ? notificationDuration : 5000;
    };

    Granite.UI.NotificationSlider.prototype.notify = function(notificationInfo) {
        var notification = typeof notificationInfo === "string"
            ? new Granite.UI.Notification(notificationInfo)
            : new Granite.UI.Notification(
                notificationInfo.content,
                notificationInfo.type,
                notificationInfo.heading,
                notificationInfo.closable,
                notificationInfo.className
            );

        return notification
            .addTo(this.container, this.isFirst) // hidden; will be shown after the slide effect
            .slideFrom(this.toolbar, this.notificationDuration);
    };
})();

/*************************************************************************
* ADOBE CONFIDENTIAL
* ___________________
*
* Copyright 2012 Adobe
* All Rights Reserved.
*
* NOTICE: All information contained herein is, and remains
* the property of Adobe and its suppliers, if any. The intellectual
* and technical concepts contained herein are proprietary to Adobe
* and its suppliers and are protected by all applicable intellectual
* property laws, including trade secret and copyright laws.
* Dissemination of this information or reproduction of this material
* is strictly forbidden unless prior written permission is obtained
* from Adobe.
**************************************************************************/

Granite = window.Granite || {};
Granite.UI = Granite.UI || {};

(function($) {
    "use strict";

    var cuiAlertMarginTop = 8; // CoralUI 2 Alerts have a 8px (0.5rem) margin top

    Granite.UI.Notification = function(content, type, heading, closable, className) {
        if (window.console) {
            window.console.warn("@deprecated Please use foundation-ui");
        }

        this.$dom = $("<div class='coral-Alert'>" +
                "<i class='coral-Alert-typeIcon coral-Icon coral-Icon--sizeS'></i>" +
                "<strong class='coral-Alert-title'></strong>" +
                "<div class='coral-Alert-message'>" + content + "</div>" +
            "</div>").alert({
            content: content,
            type: type,
            heading: heading,
            closeable: closable
        }).addClass("notification-alert");

        if (className) {
            this.$dom.addClass(className);
        }
    };

    Granite.UI.Notification.TYPES = {
        error: "error",
        notice: "notice",
        success: "success",
        help: "help",
        info: "info"
    };

    Granite.UI.Notification.prototype.appendTo = function($element) {
        this.$dom.appendTo($element).hide();
        return this;
    };

    Granite.UI.Notification.prototype.prependTo = function($element) {
        this.$dom.prependTo($element).hide();
        return this;
    };

    Granite.UI.Notification.prototype.addTo = function($element, isFirst) {
        $element.find(".notification-alert").remove();

        if (isFirst) {
            return this.prependTo($element);
        } else {
            return this.appendTo($element);
        }
    };

    Granite.UI.Notification.prototype.slideFrom = function($element, timeout) {
        return (
            this
                ._slideDown($element)
                ._waitAndThenSlideUp($element, timeout)
        );
    };

    Granite.UI.Notification.prototype._slideDown = function($element) {
        this.$dom
            .show()
            .css({
                top: $element ? $element.height() - cuiAlertMarginTop : 0,
                opacity: 1
            });
        return this;
    };

    Granite.UI.Notification.prototype._waitAndThenSlideUp = function($element, timeout) {
        var that = this;

        setTimeout(function() {
            that.$dom
                .css({
                    top: $element ? -$element.height() : 0,
                    opacity: 0
                })
                // wait for the transition to complete before removing the dom
                .on("transitionend", function() {
                    that.$dom.remove();
                });
        }, timeout);

        return this;
    };
})(Granite.$);

