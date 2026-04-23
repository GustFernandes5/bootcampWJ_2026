/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2020 Adobe
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 */
(function(document, $) {
    "use strict";
    var publishRel = ".cq-damadmin-admin-actions-dmpublish-activator";
    var unPublishRel = ".cq-damadmin-admin-actions-dmunpublish-activator";
    var dmPublishSucess = "#dmpublish-success-dialog";
    var dmPublishError = "#dmpublish-error-dialog";
    var managePublicationsWizard = false;

    $(document).on("click", publishRel, function(e) {
        triggerPublish(true);
    });

    $(document).on("click", unPublishRel, function(e) {
        triggerPublish(false);
    });

    function triggerPublish(publish){
        var paths = [];
        var items =
            $(".cq-damadmin-admin-childcollections.foundation-collection, " +
                ".cq-damadmin-admin-childpages.foundation-collection").find(".foundation-selections-item");

        if (items.length === 0) {
            var pathname = location.pathname;

            // assetdetails page
            if (pathname.indexOf("/assetdetails.html") > -1) {
                paths.push($(".foundation-content")
                    .find(".foundation-content-path")
                    .data("foundation-content-path"));
            }
            else {
                items = $("input[type=hidden][name=srcPathList]")
                if (items.length > 0) {
	               var timeInputField = $("input[name='activationDate']");
	               var absTime = timeInputField.length > 0 && !timeInputField.attr('disabled')
                                           ? new Date(timeInputField.val()).getTime() : undefined;
                   managePublicationsWizard = true;
                   items.each(function(index, value) {
                     if (_getDMPublishMode($(value).val()) === "selective") {
                        paths.push($(value).val());
                     }
                  });
                }
            }
        } else {
            items.each(function(index, value) {
                paths.push($(value).data("foundation-collection-item-id"));
            });
        }
        if (publish){
             var checkRefsPromise = checkAssetReferences(paths);
             checkRefsPromise.then(function(json) {
             var assets = json["assets"];
                 for (var a = 0; a < assets.length; a++) {
                      var asset = assets[a];
                      if (asset && asset.path && 
                            _isValid(asset.path) && $.inArray(asset.path, paths) < 0) {
                          paths.push(asset.path);
                      }
                  }
             dmPublish(paths,true,absTime);
             });
        }
        else {
            dmPublish(paths,false,absTime);
        }
    }


    function dmPublish(paths, publish, publishTime) {
        if (paths.length > 0) {
            var url = Granite.HTTP.externalize(paths[0])+".dmpublish.json";
            var formData  = {
                    "_charset_": "utf-8",
                    "action": publish ? "activate" : "deactivate",
                    "paths" : paths
            }
            if (publishTime) {
	            formData["absoluteTime"] = publishTime;
            }
            var settings = {
                "type": "POST",
                "data": formData,
                "beforeSend": function() {
                    var spinner = $(window).adaptTo("foundation-ui");
                    spinner.wait();
                },
                "complete": [
                    function() {
                           $(window).adaptTo("foundation-ui").clearWait();
                    }
                ]
            };
            $.ajax(url, settings).done(function(data, textStatus, jqXHR) {
                showSuccessDialog(publish, jqXHR.responseText);
            }).fail(function(jqXHR, textStatus, errorThrown) {
               var errorDialog =  document.querySelector(dmPublishError);
               var message = publish ?  Granite.I18n.get("Failed to publish the selected item(s) to Dynamic Media") :
                                    Granite.I18n.get("Failed to unpublish from Dynamic Media");
                  errorDialog = new Coral.Dialog().set({
                    id: "dmpublish-error-dialog",
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: "<p>" + message + "</p>"
                    }
                  })
                  appendCloseButton(errorDialog);
                  document.body.appendChild(errorDialog);
                if (jqXHR.status == 412){
                  _modifyDialogContent(errorDialog, jqXHR.responseText)
               }
               errorDialog.show();
            });
        } else {
            var warningDialog = new Coral.Dialog().set({
                id : 'dmpublish-warrning-dialog',
                header: {
                    innerHTML: Granite.I18n.get('Warning')
                },
                content: {
                    innerHTML: '<p>' + Granite.I18n.get("Nothing to publish") + '<br>'
                },
                footer: {
                    innerHTML: '<button id="cancelButton" is="coral-button" variant="default" onclick="location.reload()" coral-close>Cancel</button>'
                },
                variant: 'warning',
                backdrop: Coral.Dialog.backdrop.STATIC
            });
            
            document.body.appendChild(warningDialog);
            warningDialog.show();
            setTimeout(function (){
                $(window).adaptTo("foundation-ui").clearWait();
            }, 100);
        }
    }

    function _cancelButtonClick(){
        $('[data-foundation-wizard-control-action="cancel"]').click();
    }

    function showSuccessDialog(publish, responseText) {
        var successDialog =  document.querySelector(dmPublishSucess);
        var message = publish ?  Granite.I18n.get('Selected asset(s) queued up for publish to Dynamic Media') :
                                    Granite.I18n.get('Selected asset(s) unpublished from Dynamic Media successfully.');
            successDialog = new Coral.Dialog().set({
                id : 'dmpublish-success-dialog',
                header: {
                    innerHTML: Granite.I18n.get('Success')
                },
                content: {
                    innerHTML: '<p>' + message + '<br>'
                },
                variant: 'success',
                backdrop: Coral.Dialog.backdrop.STATIC
            });
            appendCloseButton(successDialog);
            _modifyDialogContent(successDialog,responseText)
            document.body.appendChild(successDialog);
        successDialog.show();
    }

    function appendCloseButton(dialog){
        var closeButton = new Coral.Button().set({
               label: {
                   innerHTML: Granite.I18n.get("Ok")
               },
               variant: "primary"
            });
            $(closeButton).attr("coral-close", "");
            dialog.footer.appendChild(closeButton).off("click").on("click", function () {
               if (managePublicationsWizard) {
                    location.href = $('form .foundation-form-response-ui-success').data("foundationFormResponseUiSuccess").redirect;
                }
                else{
                    var api = $(".cq-damadmin-admin-childpages").adaptTo("foundation-collection");
                    if (api && "reload" in api) {
                       try {
                                api.reload();
                            } catch (e) {
                                // CQ-4251688 - Ignore in case the reload
                                // fails on unrelated pages like bulk metadata editor.
                            }
                    } else {
                            var contentApi = $(".foundation-content").adaptTo("foundation-content");
                            if (contentApi) {
                                contentApi.refresh();
                            }
                    }
                }
            });

    }

    function _getDMPublishMode(path) {
        var modeElem = $('.aem-assets-dmpublish-mode[data-path="' + path + '"][data-type="asset"]');
        if (modeElem){
            return modeElem.data("dmpublishMode");
        }
        return null;
    }

    function checkAssetReferences(items) {
        return $.ajax({
            url: Granite.HTTP.externalize("/libs/wcm/core/content/reference.json"),
            data: {
                path: items
            },
            "type": "POST",
            cache: false,
            dataType: "json"
        });
    }

    function _isValid(path){
	    return !path.match(/\/content\/dam\/.*\/jcr:content\/renditions.*/) && !path.match(/\/content\/dam\/.*\/jcr:content\/related\/.*/)
                && !path.match(/\/conf\/.*\/settings\/cloudconfigs\/.*/)
    }

    function _getUnprocessed(response){
        var unprocessedAssets = [];
        var errorJson = JSON.parse(response);
        for (var key in errorJson) {
            if (errorJson.hasOwnProperty(key)) {
                var val = errorJson[key];
                if (val === 'unprocessed' ){
                    unprocessedAssets.push(key);
                }
            }
        }
        return unprocessedAssets;
    }

    function _getAssetName(path){
       path = decodeURIComponent(path);
       var lastSlashIdx = path.lastIndexOf('/');
       return path.substring(lastSlashIdx +1);
    }

    function _modifyDialogContent(dialog, responseText){
        var unprocessedAssets =  _getUnprocessed(responseText);
        var message;
        if (unprocessedAssets.length > 0) {
            if (unprocessedAssets.length === 1) {
                message = Granite.I18n.get("Following asset is not synced to Dynamic Media, please reprocess the asset");
            } else {
                message = Granite.I18n.get("Following assets are not synced to Dynamic Media, please reprocess the assets.");
            }
            var dialogContent = dialog.content;
            dialogContent.innerHTML = message;
            var para = document.createElement("p");
            $.each(unprocessedAssets, function(i, item) {
               para.appendChild(document.createTextNode(_getAssetName(item)));
               para.appendChild(document.createElement("br"));
            });
            dialogContent.appendChild(para);
            //switch to info for partial success
            dialog.variant = dialog.variant ==='success' ? 'info' : dialog.variant;
        }
    }

})(document, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2020 Adobe
 * All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers,
 * if any.  The intellectual and technical concepts contained
 * herein are proprietary to Adobe and its
 * suppliers and may be covered by U.S. and Foreign Patents,
 * patents in process, and are protected by trade secret or copyright law.
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Adobe.
 */
(function(document, $) {
    "use strict";

    $(document).on("foundation-contentloaded",  function(e) {
        if (!$('col[data-foundation-layout-table-column-name="dmpublish"]').length){
            //no dm publish column visible
            $('.dam-column-chooser coral-checkbox[value="dmpublish"]').attr('disabled','true')
        }
    });
})(document, Granite.$);
