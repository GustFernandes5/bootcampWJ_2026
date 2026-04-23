window.CQ = window.CQ || {};
window.CQ.ExperienceFragments = window.CQ.ExperienceFragments || {};
(function ($, ns, channel) {

    var exporter = function () {

        var PROMPT_TITLE = Granite.I18n.get("Export to Adobe Target");
        var PROMPT_TITLE_DELETE = Granite.I18n.get("Delete in Adobe Target");
        var ERROR_MESSAGE = Granite.I18n.get("Error exporting to Adobe Target:");
        var DELETE_ERROR_MESSAGE = Granite.I18n.get("Error deleting in Adobe Target:");
        var SUCCESS_MESSAGE = Granite.I18n.get("Exported successfully.");
        var DELETED_MESSAGE = Granite.I18n.get("Deleted successfully.");
        var EXPORTER_URL = "/libs/cq/experience-fragments/content/commons/targetexporter.html";

        var ui = $(window).adaptTo("foundation-ui");

        var successHandler = function (data, msg, title) {
            ui.prompt(title,
                msg,
                "success",
                [
                    {text: Granite.I18n.get("Ok"), id: "ok"}
                ]
            );
        };

        var failureHandler = function (data, msg, title) {

            var message = data.responseJSON ? data.responseJSON.message : data.responseText;

            ui.prompt(title,
                msg + " <br>" + Granite.I18n.getVar(message),
                "error",
                [
                    {text: Granite.I18n.get("Ok"), id: "ok"}
                ]
            );
        };

        return {
            EVENT_EXPORT_OK: "cq.xf.export-to-target-ok",
            EVENT_EXPORT_FAILED: "cq.xf.export-to-target-fail",
            exportOffer: function (path, skipMessage) {
                var that = this;
                return $.post(EXPORTER_URL, {
                    path: path
                }).done(function (response) {
                    if (!skipMessage) {
                        successHandler(response, SUCCESS_MESSAGE, PROMPT_TITLE);
                    }
                    channel.trigger($.Event(that.EVENT_EXPORT_OK, {
                        path: path
                    }));
                }).fail(function (response) {
                    if (!skipMessage) {
                        failureHandler(response, ERROR_MESSAGE, PROMPT_TITLE);
                    }
                    channel.trigger($.Event(that.EVENT_EXPORT_FAILED, {
                        path: path
                    }));
                })
            },
            EVENT_DELETE_OK: "cq.xf.delete-in-target-ok",
            EVENT_DELETE_FAILED: "cq.xf.delete-in-target-fail",
            deleteOffer: function (path, skipMessage) {
                var that = this;
                return $.ajax({
                    url: EXPORTER_URL + "?"+ $.param({path: path}),
                    method: "DELETE"
                }).done(function (response) {
                    if (!skipMessage) {
                        successHandler(response, DELETED_MESSAGE, PROMPT_TITLE_DELETE);
                    }
                    channel.trigger($.Event(that.EVENT_DELETE_OK, {
                        path: path
                    }));
                }).fail(function (response) {
                    if (!skipMessage) {
                        failureHandler(response, DELETE_ERROR_MESSAGE, PROMPT_TITLE_DELETE);
                    }
                    channel.trigger($.Event(that.EVENT_DELETE_FAILED, {
                        path: path
                    }));
                }).always(ui.clearWait);
            }
        }
    };

    ns.TargetExporter = exporter();

})(jQuery, CQ.ExperienceFragments, jQuery(document));
