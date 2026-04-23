/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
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
(function(document, $, downloadHelper) {
    "use strict";

    var actSuccessModal;
    var actFailureModal;
    function downloadAssets(e) {
        var container = $(e.target).closest("#downloadasset");
        var path = window.sessionStorage.damAssetDownloads.replace(/path=/g, "").split("&");
        // decode path before using in this phase
        var i;
        var assetPaths;

        for (i = 0; i < path.length; i++) {
            path[i] = decodeURIComponent(path[i]);
        }
        if (window.sessionStorage.acceptedLicenseAssetPaths) {
            assetPaths = window.sessionStorage.acceptedLicenseAssetPaths.replace(/path=/g, "").split("&");
            _sendRequestForAcceptedOrRejectedLicenseEvent(assetPaths, "ACCEPTED");
        }
        if (window.sessionStorage.rejectedLicenseAssetPaths) {
            assetPaths = window.sessionStorage.rejectedLicenseAssetPaths.replace(/path=/g, "").split("&");
            _sendRequestForAcceptedOrRejectedLicenseEvent(assetPaths, "REJECTED");
        }
        var filename = $("#dam-asset-download-title").val();
        var patharr;
        patharr = [];
        for (i = 0; i < path.length; i++) {
            patharr.push(encodeURIComponent(path[i]));
        }
        var downloadViaEmail = false;
        if ($(".email [type='checkbox']", container).prop("checked")) {
            downloadViaEmail = true;
        }
        var params = {
            "path": patharr,
            "_charset_": encodeURIComponent("utf-8"),
            "downloadAssets": encodeURIComponent(_isDownloadAssets(container)),
            "downloadRenditions": encodeURIComponent(_isDownloadRenditions(container)),
            "downloadSubassets": encodeURIComponent(_isDownloadSubAssets(container)),
            "flatStructure": encodeURIComponent(!_isFlatStructure(container)),
            "licenseCheck": encodeURIComponent("true")
        };

        // s7dam export with dynamic settings
        if (_isDownloadDynamicRenditions(container) || _isDownloadSmartCropRenditions(container)) {
            params["s7exportsettings"] = encodeURIComponent(_getS7ExportSettings(container));
        }

        var users = downloadViaEmail ? $("#downloadasset").data("emails") : "";
        if (!downloadViaEmail || users === "" || users === undefined) {
            window.sessionStorage.removeItem("nonLicensedAssetPaths");
        } else {
            // email parameter actually contains the list of userIDs selected to receive download link in their email.
            // parameter name email is used to ensure backwards compatibility.
            params["email"] = users;
        }

        downloadHelper.createAssetDownload({
            path: path[0],
            parameters: params,
            fileName: filename,
            asyncSuccessCallback: _downloadJobSuccess,
            failureCallback: _downloadJobFailure,
            showWait: true
        });
    }

    function _isSingleAssetSelected() {
        return $("#dam-asset-download-title").data("singleasset");
    }

    function _isDownloadAssets(container) {
        return $(".asset-select [type='checkbox']", container).prop("checked");
    }

    function _isDownloadRenditions(container) {
        return $(".rendition-select [type='checkbox']", container).prop("checked");
    }

    function _isDownloadSubAssets(container) {
        return $(".subasset-select [type='checkbox']", container).prop("checked");
    }

    function _isFlatStructure(container) {
        return $(".flatstructure-select [type='checkbox']", container).prop("checked");
    }

    function _isDownloadDynamicRenditions(container) {
        var dmCheckbox = $(".dynamicRenditions-sel [type='checkbox']", container);

        return dmCheckbox !== undefined && dmCheckbox.prop("checked");
    }

    function _isDownloadSmartCropRenditions(container) {
        var scCheckbox = $(".smartcrop-select [type='checkbox']", container);

        return scCheckbox !== undefined && scCheckbox.prop("checked");
    }

    function _getS7ExportSettings(container) {
        return container.data("s7exportsettings");
    }

    function _downloadJobFailure(callback, noEmailUsers) {
        if (!actFailureModal) {
            actFailureModal = new Coral.Dialog().set({
                id: "downloadasset-failed",
                variant: "error",
                closable: "on",
                header: {
                    innerHTML: Granite.I18n.get("Download")
                },
                content: {
                    innerHTML: Granite.I18n.get("Download job couldn't be triggered. Contact administrator for more details.") // eslint-disable-line max-len
                },
                footer: {
                    innerHTML: '<button is="coral-button" class="closeExport" variant="default" ' +
                               "coral-close>" + Granite.I18n.get("Close") + "</button>"
                }
            });
        }
        if (noEmailUsers) {
            var dialogContent = actFailureModal.content;
            dialogContent.innerHTML = Granite.I18n.get("Download job couldn't be triggered. No email configured for following {0} user(s):", noEmailUsers.length); // eslint-disable-line max-len
            dialogContent.appendChild(function() {
                var para = document.createElement("p");
                $.each(noEmailUsers, function(i, user) {
                    para.appendChild(document.createTextNode(user));
                    para.appendChild(document.createElement("br"));
                });
                para.appendChild(document.createElement("br"));
                return para;
            }());
        }
        actFailureModal.show();
        if (callback) {
            callback();
        }
    }

    function _downloadJobSuccess(callback) {
        if (!actSuccessModal) {
            actSuccessModal = new Coral.Dialog().set({
                id: "downloadasset-processed",
                variant: "success",
                closable: "on",
                header: {
                    innerHTML: Granite.I18n.get("Download")
                },
                content: {
                    innerHTML: Granite.I18n.get("Your download job is starting and you will be notified when it is complete.") // eslint-disable-line max-len
                },
                footer: {
                    innerHTML: '<button is="coral-button" class="closeExport" variant="default" ' +
                               "coral-close>" + Granite.I18n.get("Close") + "</button>"
                }
            }).on("coral-overlay:close", function(event) {
                if (checkIfAssetLicenseSelectionPage()) {
                    window.location.href = $("#licenseselection .foundation-wizard-control").attr("href");
                }
            });
        }
        actSuccessModal.show();
        if (callback) {
            callback();
        }
    }

    function _sendRequestForAcceptedOrRejectedLicenseEvent(acceptedOrRejectedLicenseAssetPaths, eventName) {
        $.ajax({
            type: "POST",
            url: Granite.HTTP.externalize("/libs/dam/drm"),
            data: {
                "_charset_": "utf-8",
                "assetPaths": acceptedOrRejectedLicenseAssetPaths,
                ":agreement": eventName
            }
        });
    }

    $(document).one("foundation-contentloaded", function() {
        var downloadHeading = $("#downloadasset coral-dialog-header");
        downloadHeading.attr("role", "heading");
    });

    $("#exportBtn").on("click", function(e) {
        downloadAssets(e);
    });

    $("#downloadasset").on("change", function(event) {
        var path = window.sessionStorage.damAssetDownloads.replace(/path=/g, "").split("&");
        // decode path before using in this phase
        var i;

        for (i = 0; i < path.length; i++) {
            path[i] = decodeURIComponent(path[i]);
        }
        var patharr = [];
        for (i = 0; i < path.length; i++) {
            patharr.push(encodeURIComponent(path[i]));
        }

        // Update the state of the archive name field if required (based on selected options)
        if (_useSingleFileTitle(event)) {
            // we know what the filename should be
            var singleFileName = $("#dam-asset-download-title").data("singlefiledefaultname");
            $("#dam-asset-download-title").val(singleFileName);
            $("#dam-asset-download-title").attr("disabled", "disabled");
        } else {
            // If we are changing disabled state we must change value back to default
            if ($("#dam-asset-download-title").attr("disabled")) {
                var multiFileDefaultName = $("#dam-asset-download-title").data("multifiledefaultname");
                $("#dam-asset-download-title").val(multiFileDefaultName);
            }
            $("#dam-asset-download-title").removeAttr("disabled");
        }

        var totalChecked = $(".row").find(":first[checked='checked']").size();
        if ($(".flatstructure-select:first[checked='checked']").size() === 1) {
            totalChecked -= 1;
        }
        var emailListOptionsCount = $(".downloadOptionValidationRequired")[0].values.length;
        var emailChecked = $(".emailCheckBox:first[checked='checked']").size();
        if (totalChecked === 0 || (emailChecked > 0 && emailListOptionsCount === 0)) {
            $("#exportBtn").attr("disabled", "disabled");
        } else {
            $("#exportBtn").removeAttr("disabled");
        }
    });

    /**
     * Work out if we should be using the single asset archive name based on the selected options
     * We can only do this if we know we are going to have exactly 1 file in the archive
     */
    function _useSingleFileTitle(event) {
        var container = $(event.target).closest("#downloadasset");

        var flags = 0;

        flags += (_isSingleAssetSelected() ? 0 : 2);
        flags += (_isDownloadAssets(container) ? 1 : 2);
        flags += (_isDownloadRenditions(container) ? 2 : 0);
        flags += (_isDownloadSubAssets(container) ? 2 : 0);
        flags += (_isDownloadDynamicRenditions(container) ? 2 : 0);
        flags += (_isDownloadSmartCropRenditions(container) ? 2 : 0);

        return flags === 1;
    }

    function checkIfAssetLicenseSelectionPage() {
        var loc = window.location.pathname;
        return loc.match("/licensecheck.external.html");
    }
})(document, Granite.$, window.Dam.Util.Download);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2015 Adobe Systems Incorporated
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
    "use strict";

    var EVENT_VALIDATE_DOWNLOAD_OPTIONS = "validateDownloadOptions";
    var DOWNLOAD_MODAL_VISBLE_TRIGGER = "assets-download-modal-ready";

    // Create an error ID and assign it to aria-errormessage attribute on email the input field
    var errorText = "Please fill out this field.";
    var errorClassname = "coral-Form-errorlabel";
    var inputID = $(".emaillist-Autocomplete :input").attr("id");
    var errorID = inputID + "-" + errorClassname;
    $(".emaillist-Autocomplete :input").attr("aria-errormessage", errorID);

    // Create an error label for the email input field
    var errorLabel = document.createElement("label");
    errorLabel.textContent = errorText;
    errorLabel.classList.add(errorClassname);
    errorLabel.setAttribute("aria-live", "assertive");
    errorLabel.setAttribute("id", errorID);
    errorLabel.hidden = false;
    $(".userlist").append(errorLabel);

    $(document).on(DOWNLOAD_MODAL_VISBLE_TRIGGER, function(e) {
        $(".emailCheckBox").on("change", function(event) {
            if (this.checked) {
                $(".userlist").show();
                $(".emaillist-Autocomplete :input").addClass("is-invalid");
                $(".emaillist-Autocomplete :input").attr("invalid", "");
                errorLabel.setAttribute("aria-live", "assertive");
                errorLabel.hidden = false;
                $(".emaillist-Autocomplete :input").attr("aria-label", "Download With Email");
            } else {
                $(".userlist").hide();
                $("#downloadasset").trigger(EVENT_VALIDATE_DOWNLOAD_OPTIONS);
                $(".emaillist-Autocomplete :input").removeAttr("invalid");
                errorLabel.setAttribute("aria-live", "off");
                errorLabel.hidden = true;
            }
        });

        $(".emaillist-Autocomplete").on("change", function(e) {
            Coral.commons.ready(".emaillist-Autocomplete", function() {
                var users = $('.emaillist-Autocomplete input[type="hidden"]').map(function() {
                    return $(this).val();
                }).get().toString();

                if (users.length !== 0) {
                    $(".emaillist-Autocomplete :input").removeClass("is-invalid");
                    $(".emaillist-Autocomplete :input").removeAttr("invalid");
                    $("#downloadasset").trigger(EVENT_VALIDATE_DOWNLOAD_OPTIONS);
                    errorLabel.setAttribute("aria-live", "off");
                    errorLabel.hidden = true;
                } else {
                    $(".emaillist-Autocomplete :input").addClass("is-invalid");
                    $(".emaillist-Autocomplete :input").attr("invalid", "");
                    $("#exportBtn").attr("disabled", "disabled");
                    errorLabel.setAttribute("aria-live", "assertive");
                    errorLabel.hidden = false;
                }
                $("#downloadasset").data("emails", users);
            });
        });
    });
})(document, Granite.$);

