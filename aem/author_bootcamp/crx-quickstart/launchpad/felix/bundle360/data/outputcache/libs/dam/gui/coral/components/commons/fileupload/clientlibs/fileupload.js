(function(document, $, UNorm) {
    "use strict";

    var uploadDialogEl;
    var currentUserId = getCurrentUserId();
    var ICON_PAUSE_SELECTOR = ".dam-asset-upload-list-item-pause-icon";
    var ICON_PLAY_SELECTOR = ".dam-asset-upload-list-item-play-icon";
    // @coral targeting inner component of coral-progress to be able to apply error styles
    var UPLOAD_PROGRESS_SELECTOR = "coral-progress div[handle='status']";
    var UPLOAD_THREADS = 6; // number of threads to use when uploading new files
    var FileRejectionType = {
        FILE_SIZE_EXCEEDED: function(fileUpload) {
            return Granite.I18n.get("Following file(s) are too large. Only files smaller than {0} are allowed.",
                formatBytes(fileUpload.sizeLimit));
        },

        MIME_TYPE_REJECTED: function(fileUpload) {
            return Granite.I18n.get("Following file(s) are of file type(s) which are restricted.");
        }
    };

    function getCurrentUserId() {
        var currentUserId = "";
        var currentUserInfo;
        var CURRENT_USER_JSON_PATH = Granite.HTTP.externalize("/libs/granite/security/currentuser.json");
        var result = Granite.$.ajax({
            type: "GET",
            async: false,
            url: CURRENT_USER_JSON_PATH
        });
        if (result.status === 200) {
            currentUserInfo = JSON.parse(result.responseText);
            currentUserId = currentUserInfo.authorizableId;
        }
        return currentUserId;
    }

    function isColumnView() {
        var layoutData = JSON.parse($(".cq-damadmin-admin-childpages.foundation-collection")
            .attr("data-foundation-layout"));
        if (layoutData["name"] === "foundation-layout-columnview") {
            return true;
        } else {
            return false;
        }
    }

    function getCheckedOutBy(assetPath) {
        var checkedOutBy = "";
        var checkedOutInfo;
        var CHECKED_OUT_INFO_PATH = Granite.HTTP.externalize(assetPath + ".companioninfo.json");
        var result = Granite.$.ajax({
            type: "GET",
            async: false,
            url: CHECKED_OUT_INFO_PATH
        });
        if (result.status === 200) {
            checkedOutInfo = JSON.parse(result.responseText);
            checkedOutBy = checkedOutInfo.checkedOutBy;
        }
        return checkedOutBy;
    }

    function formatBytes(size) {
        var oneKB = 1024;
        var oneMB = 1048576;
        var oneGB = 1073741824;
        if (size < oneKB) {
            return Granite.I18n.get("{0} Bytes", size, "0 replaced by number");
        } else if (size < oneMB) {
            return Granite.I18n.get("{0} KB", parseFloat((size / oneKB).toFixed(3)), "0 replaced by number");
        } else if (size < oneGB) {
            return Granite.I18n.get("{0} MB", parseFloat((size / oneMB).toFixed(3)), "0 replaced by number");
        } else {
            return Granite.I18n.get("{0} GB", parseFloat((size / oneGB).toFixed(3)), "0 replaced by number");
        }
    }

    function isAllowedToAddAssets() {
        var isAllowed = true;
        var metaRel = $(".cq-damadmin-admin-childpages .foundation-collection-meta").last()
            .data("foundationCollectionMetaRel");
        if (metaRel && metaRel.indexOf("cq-damadmin-admin-createasset") === -1) {
            isAllowed = false;
        }
        return isAllowed;
    }

    var DamFileUpload = new Class({
        fileUpload: null,
        uploadDialog: null,
        contentPath: "",
        contentType: "",
        directUpload: false,
        _ILLEGAL_FILENAME_CHARS: [ "©", "/", ":", "[", "\\", "]", "|", "#", "%", "{", "}", "?", "&" ],

        set: function(prop, value) {
            this[prop] = value;
            return this;
        },

        initialize: function() {
            var dragCounter = 0;

            var self = this;

            // Create an upload dialog.
            self._createUploadDialog();

            document.body.appendChild(self.uploadDialog);

            var $foundationPath = $(".foundation-content-path");

            // Content path
            self.contentPath = self._getContentPath();
            // Content type: Folder or asset
            self.contentType = $foundationPath.data("foundationContentType");

            // Set the action attribute/
            self.fileUpload.setAttribute("action", self._getActionPath(self.contentPath));

            // Asynchronous upload by default
            self.fileUpload.setAttribute("async", true);

            // Container's Layout
            self.fileUpload.layoutId = $(".cq-damadmin-admin-childpages.foundation-collection")
                .data("foundationLayout").layoutId;

            self.duplicateAssets = [];

            self.restrictedFiles = [];

            self.forbiddenFiles = [];

            self.uploadController = null;

            self.manualPause = false;
            self.dragDropEnabled = false;
            // by default for multiple files
            self.multiple = true;

            if (!self.fileUpload) {
                return;
            }

            function handleDrop(event) {
                dragCounter = 0;
                self.dragDropEnabled = true;
                event.preventDefault();
                if (isAllowedToAddAssets()) {
                    // Adding tracking data
                    var trackData = {
                        feature: "aem:assets:asset:upload"
                    };
                    $(window).adaptTo("foundation-tracker").trackEvent(trackData);
                    self._dropZoneDrop(event);
                    self.directUpload = true;
                    // workaround until Dam.ChunkFileUpload adds an API to add Files programmatically
                    self.fileUpload._onInputChange(event);
                }
            }

            function handleDragLeave(event) {
                dragCounter--;
                if (dragCounter === 0) {
                    self._dropZoneDragLeave(event);
                }
            }

            function handleDragEnter(event) {
                // Preventing dragover is also required to prevent the browser of loading the file
                event.preventDefault();
                dragCounter++;
                if (isAllowedToAddAssets()) {
                    self._dropZoneDragEnter(event);
                }
            }

            // Add the file-added event listener
            Coral.commons.ready(self.fileUpload, function() {
                var fileRejectionMessageFunction = null;

                self.fileUpload
                    .on("click", function() {
                        var parentAPI = $(self.fileUpload)
                            .closest(".foundation-toggleable")
                            .adaptTo("foundation-toggleable");
                        if (parentAPI) {
                            parentAPI.hide();
                        }
                    })
                    .off("dam-fileupload:fileadded")
                    .on("dam-fileupload:fileadded", function(event) {
                        // Add file name parameter out of the file
                        event.detail.item.name = event.detail.item.file.name;
                    })
                    .off("dam-fileupload:filesizeexceeded")
                    .on("dam-fileupload:filesizeexceeded", function(event) {
                        // Add to rejected list if filesizeexceeded
                        self.fileUpload.rejectedFiles = self.fileUpload.rejectedFiles || [];
                        self.fileUpload.rejectedFiles.push(event.detail.item);
                        fileRejectionMessageFunction = FileRejectionType.FILE_SIZE_EXCEEDED;
                    })
                    .off("dam-fileupload:filemimetyperejected")
                    .on("dam-fileupload:filemimetyperejected", function(event) {
                        // Add to rejected list if filemimetyperejected
                        self.fileUpload.rejectedFiles = self.fileUpload.rejectedFiles || [];
                        self.fileUpload.rejectedFiles.push(event.detail.item);
                        fileRejectionMessageFunction = FileRejectionType.MIME_TYPE_REJECTED;
                    })
                    .on("change", function(event) {
                        if (self.fileUpload.uploadQueue && self.fileUpload.uploadQueue.length) {
                            if (self.directUpload === true && self._allFilesHasValidNames()) {
                                self._submit();
                            } else {
                                self._confirmUpload();
                            }
                            self.directUpload = false;
                        }
                        if (self.fileUpload.rejectedFiles && self.fileUpload.rejectedFiles.length) {
                            self._showRejectedFiles(fileRejectionMessageFunction);
                        }
                    })
                    .on("dam-fileupload:fileremoved", function(event) {
                        event.detail.item.listDialogEL.parentNode.removeChild(event.detail.item.listDialogEL);
                    })
                    .off("dam-fileupload:loadend")
                    .on("dam-fileupload:loadend", function(event) {
                        self._fileUploaded(event);
                    })
                    .off("dam-fileupload:progress")
                    .on("dam-fileupload:progress", function(event) {
                        self._onUploadProgress(event);
                    })
                    .off("dam-fileupload:load")
                    .on("dam-fileupload:load", function(event) {
                        self._onFileLoaded(event);
                    })
                    .off("dam-fileupload:error")
                    .on("dam-fileupload:error", function(event) {
                        self._fileUploadedStatus(event);
                    })
                    .off("dam-fileupload:abort")
                    .on("dam-fileupload:abort", function(event) {
                        self._fileUploadCanceled(event);
                    })
                    .off("dam-chunkfileupload:loadstart")
                    .on("dam-chunkfileupload:loadstart", function(event) {
                        self._onChunkUpoadStart(event);
                    })
                    .off("dam-chunkfileupload:progress")
                    .on("dam-chunkfileupload:progress", function(event) {
                        self._onChunkLoaded(event);
                    })
                    .off("dam-chunkfileupload:loadend")
                    .on("dam-chunkfileupload:loadend", function(event) {
                        self._onFileLoaded(event);
                        self._refresh(event);
                    })
                    .off("dam-chunkfileupload:cancel")
                    .on("dam-chunkfileupload:cancel", function(event) {
                        self._fileChunkedUploadCanceled(event);
                    })
                    .off("dam-chunkfileupload:pause")
                    .on("dam-chunkfileupload:pause", function(event) {
                        self._pauseChunkUpload(event);
                    })
                    .off("dam-chunkfileupload:resume")
                    .on("dam-chunkfileupload:resume", function(event) {
                        self._queryChunkUploadStatus(event);
                    })
                    .off("dam-chunkfileupload:error")
                    .on("dam-chunkfileupload:error", function(event) {
                        self._fileChunkedUploadError(event);
                    })
                    .off("dam-chunkfileupload:timeout")
                    .on("dam-chunkfileupload:timeout", function(event) {
                        self._fileChunkedUploadTimeout(event);
                    })
                    .off("dam-chunkfileupload:querysuccess")
                    .on("dam-chunkfileupload:querysuccess", function(event) {
                        self._fileChunkedUploadQuerySuccess(event);
                    })
                    .off("dam-chunkfileupload:queryerror")
                    .on("dam-chunkfileupload:queryerror", function(event) {
                        self._fileChunkedUploadQueryError(event);
                    });
                if (self.fileUpload.dragDropSupported === true) {
                    $("coral-shell-content")[0].addEventListener("drop", handleDrop, false);

                    $("coral-shell-content")[0].addEventListener("dragover", function(event) {
                        // Preventing dragover is also required to prevent the browser of loading the file
                        event.preventDefault();
                    }, false);

                    $("coral-shell-content")[0].addEventListener("dragleave", handleDragLeave, false);

                    $("coral-shell-content")[0].addEventListener("dragenter", handleDragEnter, false);
                }
            });
        },
        _onUploadProgress: function(event) {
            var el = event.detail.item.element;
            var progressBar = $("coral-progress", el)[0];
            var percentAdjust = event.detail.percentAdjust || 70;
            progressBar.value = Math.round((event.detail.loaded / event.detail.total) * percentAdjust);
        },
        _onFileLoaded: function(event) {
            var el = event.detail.item.element;
            var progressBar = $("coral-progress", el)[0];
            if (progressBar) {
                // FixMe: There is lag between progress bar status & refresh action, hence not removing the progress bar
                progressBar.value = 100;
                $("coral-icon", el).each(function(cnt, item) {
                    if (!item.classList.contains("coral-Icon--file")) {
                        $(item).remove();
                    }
                });
            }
            $(event.detail.item.listDialogEL).remove();
        },
        _fileUploaded: function(event) {
            var self = this;
            self._fileUploadedStatus(event);
        },

        _getAssetUploadRow: function(assetName) {
            return $(document.getElementById("uploadRow_" + _g.XSS.getXSSValue(assetName)));
        },

        _onError: function(event) {
            var self = this;

            var $el = self._getAssetUploadRow(event.detail.item.name);
            $(ICON_PAUSE_SELECTOR, $el).hide();
            $(UPLOAD_PROGRESS_SELECTOR, $el).addClass("progress-status-error");

            window.damUploadedFilesErrorCount = window.damUploadedFilesErrorCount || 0;
            window.damUploadedFilesErrorCount++;
            event.detail.item.isFailed = true;
            $(".dam-asset-upload-list-dialog-fileCount-failed", self.uploadDialog).show();
            $(".dam-asset-upload-list-dialog-fileCount-failed", self.uploadDialog)[0].innerText =
                window.damUploadedFilesErrorCount +
                Granite.I18n.get(" of ") +
                window.damTotalFilesForUpload +
                Granite.I18n.get(" assets failed");
            if (self._isUploadFinished()) {
                // upload is finished, change cancel button to OK button
                $(".dam-asset-upload-cancel-button", self.uploadDialog).text("OK");
            }
        },
        _allFilesHasValidNames: function() {
            var files = this.fileUpload.uploadQueue;
            if (files && files.length) {
                for (var i = 0; i < files.length; i++) {
                    if (!this.utils.validFileName(files[i].file.name, this._ILLEGAL_FILENAME_CHARS)) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        },
        _detectDuplicateAssets: function(event) {
            var self = this;
            if (self.duplicateAssets.length > 0) {
                var firstDuplicate = self.duplicateAssets[0];
                var uploadedAsset = "<b>" + _g.XSS.getXSSValue(firstDuplicate[0]) + "</b>";
                var duplicatedBy = firstDuplicate[1].split(":");
                var duplicatedByMess = "<br><br>";

                for (var i = 0; i < duplicatedBy.length; i++) {
                    duplicatedByMess += _g.XSS.getXSSValue(duplicatedBy[i]) + "<br>";
                }

                var assetExistsMessage = Granite.I18n
                    .get(
                        "The asset uploaded {0} already exists in these location(s):",
                        uploadedAsset);
                assetExistsMessage += duplicatedByMess;
                var description = Granite.I18n
                    .get("Click 'Keep It' to keep or 'Delete' to delete the uploaded asset.");

                var applyToAllMessage = Granite.I18n.get("Apply to all");
                var content = assetExistsMessage + "<br><br>" + description;
                var applyToAll = '<coral-checkbox id="applyToAll">Apply to all</coral-checkbox>'; +applyToAllMessage;
                content = "<p>" + content + "</p>";
                if (self.duplicateAssets.length > 1) {
                    content += applyToAll;
                }
                var dialog = new Coral.Dialog().set({
                    id: "buyDialog",
                    header: {
                        innerHTML: Granite.I18n.get("Duplicate Asset Detected !")
                    },
                    backdrop: Coral.Dialog.backdrop.STATIC,
                    content: {
                        innerHTML: content
                    }
                });

                // Keep Button
                var keepButton = new Coral.Button().set({
                    variant: "default",
                    innerText: Granite.I18n.get("Keep")
                });
                keepButton.label.textContent = Granite.I18n.get("Keep");
                dialog.footer.appendChild(keepButton);
                keepButton.on("click", function() {
                    if (($(this.parentElement.previousElementSibling).find("#applyToAll").length &&
                        $(this.parentElement.previousElementSibling).find("#applyToAll")[0].checked) ||
                        self.duplicateAssets.length === 1) {
                        for (var i = 0; i < self.duplicateAssets.length; i++) {
                            self._initiateWorkflow(self.duplicateAssets[i][0]);
                        }
                        self._cleanupAfterDeletingDuplicates();
                    } else {
                        // remove duplicates[0]
                        var duplicateAssets = self.duplicateAssets.splice(0, 1);
                        self._initiateWorkflow(duplicateAssets[0][0]);
                        self._detectDuplicateAssets(event);
                        // self._refresh(event);
                    }
                    dialog.hide();
                    // self._pageRefresh(event);
                });

                // Delete Button
                var deleteButton = new Coral.Button().set({
                    variant: "primary"
                });
                deleteButton.label.textContent = Granite.I18n.get("Delete");
                dialog.footer.appendChild(deleteButton);
                deleteButton.on("click", function() {
                    var a = [];
                    if (($(this.parentElement.previousElementSibling).find("#applyToAll").length &&
                        $(this.parentElement.previousElementSibling).find("#applyToAll")[0].checked) ||
                        self.duplicateAssets.length === 1) {
                        for (var i = 0; i < self.duplicateAssets.length; i++) {
                            a[i] = self.duplicateAssets[i][0];
                        }
                        self._deleteAssetsAfterUpload(a);
                        self._cleanupAfterDeletingDuplicates();
                        // self._refresh(event);
                    } else {
                        a[0] = self.duplicateAssets[0][0];
                        self._deleteAssetsAfterUpload(a);
                        // remove duplicates[0]
                        self.duplicateAssets.splice(0, 1);
                        self._detectDuplicateAssets(event);
                    }
                    dialog.hide();
                    // self._pageRefresh(event);
                });

                document.body.appendChild(dialog);
                dialog.show();
            }
        },
        _showRestrictedFiles: function(event) {
            var self = this;
            var restrictedFiles = self.restrictedFiles;
            if (restrictedFiles.length > 0) {
                var message = FileRejectionType.MIME_TYPE_REJECTED(self.fileUpload);
                var heading = Granite.I18n.get("Restricted Files");

                var $content = $("<p class='item-list'>");
                var filesToList = (restrictedFiles.length > 10) ? 10 : restrictedFiles.length;
                for (var i = 0; i < filesToList; i++) {
                    $content.append($("<span>").text(restrictedFiles[i]["fileName"]).html());
                    $content.append("</br>");
                }
                if (filesToList !== restrictedFiles.length) {
                    $content.append("...</br>");
                }
                var content = "<p>" + message + "</p>" + $content[0].outerHTML;

                var dialog = new Coral.Dialog().set({
                    id: "buyDialog",
                    header: {
                        innerHTML: heading
                    },
                    backdrop: Coral.Dialog.backdrop.STATIC,
                    content: {
                        innerHTML: content
                    }
                });

                // Keep Button
                var okButton = new Coral.Button().set({
                    variant: "primary",
                    innerText: Granite.I18n.get("OK")
                });
                okButton.label.textContent = Granite.I18n.get("OK");
                dialog.footer.appendChild(okButton);
                okButton.on("click", function() {
                    self.restrictedFiles = [];
                    dialog.hide();
                    self._cleanupAfterRestrictedAssets();
                });

                document.body.appendChild(dialog);
                dialog.show();
            }
        },
        _onChunkUploadError: function(event) {
            var element = event.detail.item.element;
            $(ICON_PAUSE_SELECTOR, element)[0].hide();
            $(ICON_PLAY_SELECTOR, element)[0].show();
            $(UPLOAD_PROGRESS_SELECTOR, element).addClass("progress-status-error");
            new Coral.Dialog()
                .set({
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: function() {
                            var contentHtml = Granite.I18n.get("Failed to upload the following file:");
                            contentHtml = contentHtml + "<br><br>";
                            contentHtml = contentHtml + event.detail.item.name;
                            contentHtml = contentHtml + "<br><br>";
                            contentHtml = contentHtml + Granite.I18n.get("You may retry.");
                            return contentHtml;
                        }()
                    },
                    footer: {
                        innerHTML: '<button is="coral-button" variant="primary" coral-close>Ok</button>'
                    }
                })
                .show();
        },
        _cleanupAfterDeletingDuplicates: function(event) {
            self.duplicateAssets = [];
            var contentApi = $(".foundation-content").adaptTo(
                "foundation-content");
            if (contentApi) {
                contentApi.refresh();
            } else {
                location.reload();
            }
        },
        _initiateWorkflow: function(assetPath) {
            // making dummy update in asset to initiate set workflow(s)
            Granite.$.ajax({
                async: false,
                url: assetPath + "/jcr:content/renditions/original/jcr:content",
                type: "POST",
                data: {
                    "_charset_": "UTF-8",
                    "jcr:mixinTypes": "mix:title"
                }
            });
        },
        _cleanupAfterRestrictedAssets: function(event) {
            var contentApi = $(".foundation-content").adaptTo(
                "foundation-content");
            if (contentApi) {
                contentApi.refresh();
            } else {
                location.reload();
            }
        },

        _prependErrorTooltip: function(item) {
            var errorIcon = new Coral.Icon().set({
                id: "dam-file-name-textfield-fielderror",
                icon: "infoCircle",
                size: "S"
            });
            errorIcon.className += " coral-Form-fielderror error-info-icon";
            item.prepend(errorIcon);
            var invalidCharSet;
            if (Dam.Util.NameValidation !== undefined) {
                invalidCharSet = Dam.Util.NameValidation.getInvalidFileCharSet();
            } else {
                // this block is to support backward compatibility
                invalidCharSet = this._ILLEGAL_FILENAME_CHARS.join(", ");
            }
            var errorToolTip = new Coral.Tooltip().set({
                variant: "error",
                content: {
                    innerHTML: Granite.I18n.get("Characters {0} are not allowed in the file name",
                        invalidCharSet)
                },
                target: "#dam-file-name-textfield-fielderror",
                placement: "left",
                id: "dam-file-name-textfield-fielderror-tooltip"
            });
            item.prepend(errorToolTip);
        },

        _onChunkUpoadStart: function(event) {
            var $el = this._getAssetUploadRow(event.detail.item.name);
            var pauseElement = $(ICON_PAUSE_SELECTOR, $el)[0];
            if (pauseElement && !event.detail.hidePause) {
                // pause element might not be there if chunk uploading is not supported.
                pauseElement.show();
            }
        },
        _onChunkLoaded: function(event) {
            var el = event.detail.item.element;
            if (el) {
                var progress;
                var autoProgressSet = false;

                progress = ((event.detail.offset + event.detail.chunk.size) / (event.detail.item.file.size)) * 70;
                autoProgressSet = (
                    (event.detail.item.file.size - event.detail.offset) <= 2 * event.detail.chunk.size
                );
                if (autoProgressSet &&
                    $("coral-progress", el)[0].getAttribute("autoProgressSet") !== "true") {
                    $("coral-progress", el)[0].setAttribute("autoProgressSet", "true");
                    var i = 1;
                    var timer = setInterval(function() {
                        if (i > 20 || $("coral-progress", el)[0].value === 100) {
                            clearInterval(timer);
                            return;
                        }
                        progress = progress + 1;
                        $("coral-progress", el)[0].value = progress;
                        i++;
                    }, 10000);
                }
                $("coral-progress", el)[0].value = progress;
            }
        },
        /**
         * Creates a dialog which is not attached to the dom
         * */
        _createUploadDialog: function() {
            var self = this;
            if (!self.uploadDialog) {
                uploadDialogEl = new Coral.Dialog().set({
                    header: {
                        innerHTML: Granite.I18n.get("Upload Assets")
                    },
                    backdrop: Coral.Dialog.backdrop.STATIC
                });
                // $(uploadDialogEl).attr("id", "uploadListDialog");
                $(uploadDialogEl).addClass("uploadListDialog");
                var footer = uploadDialogEl.footer;
                var uploadFilesStatus = document.createElement("div");
                uploadFilesStatus.classList.add("dam-asset-upload-list-dialog-uploadStatus");
                // Uploaded asset count message
                var uploadFilesCount = document.createElement("div");
                uploadFilesCount.classList.add("foundation-layout-util-subtletext");
                uploadFilesCount.classList.add("dam-asset-upload-list-dialog-fileCount-uploaded");
                // Failed asset count message
                var failedFilesCount = document.createElement("div");
                failedFilesCount.classList.add("foundation-layout-util-subtletext");
                failedFilesCount.classList.add("dam-asset-upload-list-dialog-fileCount-failed");

                uploadFilesStatus.appendChild(uploadFilesCount);
                uploadFilesStatus.appendChild(failedFilesCount);
                footer.appendChild(uploadFilesStatus);
                // Cancel Button
                var cancelButton = new Coral.Button().set({
                    variant: "quiet",
                    label: {
                        innerText: Granite.I18n.get("Cancel")
                    }
                });
                cancelButton.label.textContent = Granite.I18n.get("Cancel");
                cancelButton.classList.add("dam-asset-upload-cancel-button");
                footer.appendChild(cancelButton);
                cancelButton.on("click", function() {
                    self.uploadDialog.hide();
                    self._cancelAll();
                });

                // Upload Button
                var uploadButton = new Coral.Button().set({
                    variant: "primary"
                });
                uploadButton.label.textContent = Granite.I18n.get("Upload");
                uploadButton.classList.add("dam-asset-upload-button");
                uploadButton.setAttribute("trackingfeature", "aem:assets:asset:upload");
                footer.appendChild(uploadButton);
                uploadButton.on("click", function() {
                    self._submit();
                });
            }
            self.uploadDialog = uploadDialogEl;
        },

        _cancelAll: function() {
            var self = this;
            self.fileUpload.uploadQueue.forEach(function(item, cnt) {
                item.isCancelled = true;
            });

            for (var i = 0; i < self.fileUpload.uploadQueue.length;) {
                var item = self.fileUpload.uploadQueue[i];
                i++;
                var progressElement = $("coral-progress", item.element)[0];
                if ((progressElement && progressElement.value !== 100) || item.isFailed) {
                    i--;
                    self.fileUpload.cancel(item);
                }
            }

            if (self.uploadController) {
                self.uploadController.cancel();
            }

            $(self.uploadDialog.content).empty();
        },
        _addFileListToDialog: function(item) {
            var self = this;
            var fileName = item.file.name;
            var div = document.createElement("div");
            div.setAttribute("style", "margin-bottom:2.1rem;");
            div.classList.add("dam-asset-upload-file-container");
            div.appendChild(new Coral.Textfield()
                .set({
                    value: fileName,
                    id: "dam-asset-upload-rename-input"
                })
                .on("change", function(event) {
                    if (!self.utils.validFileName(this.value, self._ILLEGAL_FILENAME_CHARS)) {
                        this.className = this.className + " is-invalid";
                        Array.prototype.slice.call(this.parentElement.getElementsByTagName("coral-tooltip"))
                            .forEach(
                                function(item) {
                                    $(item).remove();
                                });
                        Array.prototype.slice.call(this.parentElement.getElementsByClassName("coral-Form-fielderror"))
                            .forEach(function(item) {
                                $(item).remove();
                            });
                        this.parentElement.style.position = "relative";
                        this.parentElement.style.marginTop = "10px";
                        self._prependErrorTooltip(this.parentElement);
                        event.preventDefault();
                        return false;
                    } else {
                        this.classList.remove("is-invalid");
                        this.parentElement.style.marginTop = "";
                        Array.prototype.slice.call(this.parentElement.getElementsByTagName("coral-tooltip"))
                            .forEach(function(item) {
                                $(item).remove();
                            });
                        Array.prototype.slice.call(this.parentElement.getElementsByClassName("coral-Form-fielderror"))
                            .forEach(function(item) {
                                $(item).remove();
                            });
                        self.utils.addOrReplaceInCustomPatameter(item,
                            "fileName",
                            this.value);
                    }
                })
                .on("keypress", function(event) {
                    if (!self.utils.validCharInput(event.charCode)) {
                        event.preventDefault();
                    }
                })
            );
            div.querySelector("#dam-asset-upload-rename-input")
                .setAttribute("aria-label", Granite.I18n.get("Upload Assets"));
            div.appendChild(new Coral.Button()
                .set({
                    variant: "minimal",
                    icon: "closeCircle",
                    iconsize: "XS",
                    ariaLabel: Granite.I18n.get("remove asset")
                })
                .on("click", function(event) {
                    self.fileUpload._clearFile(fileName);
                    if (self.fileUpload.uploadQueue.length === 0) {
                        self.uploadDialog.hide();
                        self._cancelAll();
                    }
                })
            );
            item.listDialogEL = div;
            self.uploadDialog.content.appendChild(div);
        },
        _getContentPath: function() {
            var self = this;
            var selectedFolders = $(".cq-damadmin-admin-childpages.foundation-collection " +
                ".foundation-collection-item.is-selected");

            if (selectedFolders.length && !self.dragDropEnabled) {
                return selectedFolders.data("foundationCollectionItemId");
            }
            return $(".cq-damadmin-admin-childpages.foundation-collection").data("foundationCollectionId");
        },
        _getTrimPath: function(path) {
            path = path.trim();
            if (path.charAt(path.length - 1) === "/") {
                path = path.substring(0, path.length - 1);
            }
            return Granite.HTTP.externalize(path);
        },
        _getActionPath: function(path) {
            path = path.trim();
            if (path.charAt(path.length - 1) === "/") {
                path = path.substring(0, path.length - 1);
            }
            return Granite.HTTP.externalize(path) + ".createasset.html";
        },

        _submit: function() {
            var self = this;
            self.contentPath = self._getContentPath();
            if (self.fileUpload.uploadQueue && self.fileUpload.uploadQueue.length) {
                // add browser warning for the refresh
                window.onbeforeunload = Granite.I18n.get(
                    "Upload is in Progress. Refreshing page will lose the files that have not completed the upload.");
                // normalizeWhitespaces(fileUpload);

                var allFileNamesValid = true;
                var firstInvalidElement = null;
                $("div input", self.uploadDialog.content).each(function(cnt, ech) {
                    if (!self.utils.validFileName(ech.value, self._ILLEGAL_FILENAME_CHARS)) {
                        allFileNamesValid = false;
                        if (!firstInvalidElement) {
                            firstInvalidElement = this;
                        }
                        this.className = this.className + " is-invalid";
                        Array.prototype.slice.call(this.parentElement.getElementsByTagName("coral-tooltip"))
                            .forEach(function(item) {
                                $(item).remove();
                            });
                        Array.prototype.slice.call(this.parentElement.getElementsByClassName("coral-Form-fielderror"))
                            .forEach(function(item) {
                                $(item).remove();
                            });
                        this.parentElement.style.position = "relative";
                        this.parentElement.style.marginTop = "10px";
                        self._prependErrorTooltip(this.parentElement);
                    }
                });

                if (firstInvalidElement) {
                    firstInvalidElement.focus();
                }

                if (allFileNamesValid) {
                    // get if any duplicate files are being uploaded
                    var duplicates = self.utils.getDuplicates(self.fileUpload.uploadQueue, self._getContentPath());
                    if (duplicates && duplicates.length) {
                        self.uploadDialog.hide();
                        self._showDuplicates(duplicates);
                    } else {
                        self._continueUpload();
                    }
                }
            }
        },

        _showDuplicates: function(duplicates) {
            var self = this;
            var xssName = _g.XSS.getXSSValue(duplicates[0]["name"]);
            var firstDuplicate = "<b>" + xssName + "</b>";
            var duplicateDialog = new Coral.Dialog().set({
                header: {
                    innerHTML: Granite.I18n.get("Name Conflict")
                }
            });
            document.body.appendChild(duplicateDialog);
            duplicateDialog.show();
            var assetExistsMessage;
            var description;
            var canOverwrite = self.utils.canOverwriteAssets(duplicates, self.contentPath);

            if (self.contentType === "folder" || (self
                .contentType === "asset" && isColumnView())) {
                assetExistsMessage = Granite.I18n.get(
                    "An asset named {0} already exists in this location.",
                    firstDuplicate);
                description = canOverwrite ? Granite.I18n
                    .get("Click 'Create Version' to create the version of the asset or 'Replace' to replace the asset or 'Keep Both' to keep both assets.")// eslint-disable-line max-len
                    : Granite.I18n.get("Click 'Keep Both' to keep both assets or 'Cancel' to cancel the upload.");
            } else if (self.contentType === "asset") {
                assetExistsMessage = Granite.I18n.get(
                    "A rendition named {0} already exists in this location",
                    firstDuplicate);
                description = Granite.I18n.get("Click 'Replace' to replace the rendition or 'Keep Both' to keep both renditions or 'X' to cancel the upload.");// eslint-disable-line max-len
            }
            duplicateDialog.content.innerHTML = "<p>" + assetExistsMessage + "<br><br>" + description + "</p>";
            if (duplicates.length > 1) {
                var checkbox = new Coral.Checkbox();
                checkbox.label.innerHTML = Granite.I18n.get("Apply to all");
                duplicateDialog.content.appendChild(checkbox);
            }

            // Add buttons to footer
            var cancelButton = new Coral.Button().set({
                variant: "secondary"
            });
            cancelButton.label.textContent = Granite.I18n.get("Cancel");
            duplicateDialog.footer.appendChild(cancelButton);
            cancelButton.on("click", function() {
                duplicateDialog.hide();
            });

            var keepBothButton = new Coral.Button().set({
                variant: "secondary"
            });
            keepBothButton.label.textContent = Granite.I18n.get("Keep Both");
            duplicateDialog.footer.appendChild(keepBothButton);
            keepBothButton.on("click", function() {
                self._duplicateOperations.keepBoth(duplicateDialog, self, duplicates);
                duplicateDialog.hide();
            });

            if (canOverwrite) {
                var replaceButton = new Coral.Button().set({
                    variant: "secondary"
                });
                replaceButton.label.textContent = Granite.I18n.get("Replace");
                duplicateDialog.footer.appendChild(replaceButton);
                replaceButton.on("click", function() {
                    self._duplicateOperations.replace(duplicateDialog, self, duplicates);
                    duplicateDialog.hide();
                });
            }

            if (self.contentType === "folder" && canOverwrite || (self
                .contentType === "asset" && isColumnView())) {
                var createVersionButton = new Coral.Button().set({
                    variant: "primary"
                });
                createVersionButton.setAttribute("trackingfeature", "aem:assets:asset:version:create");
                createVersionButton.label.textContent = Granite.I18n.get("Create Version");
                duplicateDialog.footer.appendChild(createVersionButton);
                createVersionButton.on("click", function() {
                    self._duplicateOperations.createVersion(duplicateDialog, self, duplicates);
                    duplicateDialog.hide();
                });
            }
        },

        _showRejectedFiles: function(fileRejectionMessageFunction) {
            var self = this;
            new Coral.Dialog()
                .set({
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Rejected Files")
                    },
                    content: {
                        innerHTML: function() {
                            var contentHtml = "";

                            if (fileRejectionMessageFunction !== null) {
                                contentHtml = fileRejectionMessageFunction(self.fileUpload);
                            }

                            contentHtml = contentHtml + "<br><br>";
                            for (var i = 0; i < self.fileUpload.rejectedFiles.length; i++) {
                                contentHtml = contentHtml + self.fileUpload.rejectedFiles[i].file.name + "<br>";
                            }
                            return contentHtml;
                        }()
                    },
                    footer: {
                        innerHTML: '<button is="coral-button" variant="primary" coral-close>Ok</button>'
                    }
                })
                .show();
            self.fileUpload.rejectedFiles = [];
        },

        _fileUploadCanceled: function(event) {
            var self = this;
            var item = event.detail.item;
            var cancelEvent = {};
            if (!item._xhr) {
                cancelEvent.item = item;
                cancelEvent.fileUpload = self.fileUpload;
                self._fileUploadItemCleanup(cancelEvent);
            } else if (self.fileUpload._canChunkedUpload(item) === true) {
                self._cleanUpChunkedUpload(item);
                self.fileUpload._cancelChunckedUpload(item);
                cancelEvent = {};
                cancelEvent.item = item;
                cancelEvent.fileUpload = self.fileUpload;
                self._fileUploadItemCleanup(cancelEvent);
            } else if (item._xhr.readyState === 0) {
                cancelEvent = {};
                cancelEvent.item = item;
                cancelEvent.fileUpload = self.fileUpload;
                self._fileUploadItemCleanup(cancelEvent);
            } else {
                self._cancelUpload(item);
            }
        },

        _fileUploadItemCleanup: function(event) {
            var self = this;
            // hide the item
            // Using document.getElementById as direct jquery selector behaves erroneously for xss prone string
            self._getAssetUploadRow(event.item.name).remove();

            self._refresh(event);
        },

        _changeIconPlayToPause: function(item) {
            var $el = this._getAssetUploadRow(item.name);
            $(ICON_PLAY_SELECTOR, $el).hide();
            $(ICON_PAUSE_SELECTOR, $el).removeAttr("hidden");
            $(ICON_PAUSE_SELECTOR, $el).show();
            $(UPLOAD_PROGRESS_SELECTOR, $el).removeClass("progress-status-error");
        },

        _changeIconPauseToPlay: function(item) {
            var $el = this._getAssetUploadRow(item.name);
            $(ICON_PAUSE_SELECTOR, $el).hide();
            $(ICON_PLAY_SELECTOR, $el).removeAttr("hidden");
            $(ICON_PLAY_SELECTOR, $el).show();
            $(UPLOAD_PROGRESS_SELECTOR, $el).addClass("progress-status-error");
        },

        /**
         Cancel upload of a file item
         @param {Object} item
         Object representing a file item
         */
        _cancelUpload: function(item) {
            item._xhr.abort();
        },

        _deleteAssetsAfterUpload: function(files) {
            // deletes the files from the server
            for (var i = 0; i < files.length; i++) {
                var filePath = Granite.HTTP.externalize(files[i]);
                Granite.$.ajax({
                    async: false,
                    url: filePath,
                    type: "POST",
                    data: {
                        ":operation": "delete"
                    }
                });
            }
        },

        _fileUploadedStatus: function(event) {
            var self = this;

            if (!event.detail || !event.detail.item) {
                return;
            }

            if (event.detail.item.statusChecked && event.detail.item.statusChecked === true) {
                return;
            }

            if (event.detail.item.isCancelled && event.detail.item.isCancelled === true) {
                var cancelEvent = {};
                cancelEvent.item = event.detail.item;
                cancelEvent.fileUpload = self.fileUpload;
                self._fileUploadItemCleanup(cancelEvent);
                return;
            }
            var response;
            if (event.detail.item.status === 200) {
                self._refresh(event);
                return;
            } else if (event.detail.item.status === 409) {
                var title;


                var changeLog;
                response = event.detail.item.responseText;
                title = $("#Path", response).text();
                changeLog = $("#ChangeLog", response).text().trim();

                var indexOfDuplicates = changeLog.indexOf("duplicates") + "duplicates(\"".length;
                var duplicates = changeLog.substring(indexOfDuplicates, changeLog.indexOf("\"", indexOfDuplicates));
                var arr = [ title, duplicates ];
                self.duplicateAssets.push(arr);
                self._refresh(event);
            } else if (event.detail.item.status === 415) {
                var msg;
                response = event.detail.item._xhr.responseText;
                msg = $("#Message", response).text();
                var file = msg.substr(0, msg.lastIndexOf(":"));
                var mimetype = msg.substr(msg.lastIndexOf(":") + 1);
                var obj = {
                    fileName: file,
                    mimeType: mimetype
                };
                self.restrictedFiles.push(obj);
                self._refresh(event);
            } else if (event.detail.item.status === 403) {
                var forbiddenFile = {
                    fileName: event.item.fileName
                };
                self.forbiddenFiles.push(forbiddenFile);
                self._refresh(event);
            } else {
                self._onError(event);
            }

            event.detail.item.statusChecked = true;
            event.detail.item._xhr = null;
        },

        _isUploadFinished: function(successOnly) {
            var totalDone = (window.damUploadedFilesCount || 0);
            if (!successOnly) {
                totalDone += (window.damUploadedFilesErrorCount || 0);
            }
            return totalDone === (window.damTotalFilesForUpload || 0);
        },

        /**
         * will be called up on fileuploadsuccess, fileUploadedStatus and fileuploadcanceled.
         * when all the files have been processed, then refreshes the content and
         * returns true otherwise returns false;
         */
        _refresh: function(event) {
            var self = this;

            window.damUploadedFilesCount = window.damUploadedFilesCount || 0;
            if (event.item && event.item.isCancelled && event.item.isCancelled === true) {
                window.damTotalFilesForUpload--;
                if (event.item.isFailed && event.item.isFailed === true) {
                    window.damUploadedFilesErrorCount--;
                }
            } else {
                window.damUploadedFilesCount++;
            }
            $(".dam-asset-upload-list-dialog-fileCount-uploaded", self.uploadDialog)[0].innerText =
                Granite.I18n.get("{0} of {1} assets uploaded",
                    [ window.damUploadedFilesCount, window.damTotalFilesForUpload ], "Variables are numbers");

            if (window.damUploadedFilesErrorCount && window.damUploadedFilesErrorCount !== 0) {
                $(".dam-asset-upload-list-dialog-fileCount-failed", self.uploadDialog).show();
                $(".dam-asset-upload-list-dialog-fileCount-failed", self.uploadDialog)[0].innerText =
                    Granite.I18n.get("{0} of {1} assets failed",
                        [ window.damUploadedFilesErrorCount, window.damTotalFilesForUpload ], "Variables are numbers");
            } else {
                $(".dam-asset-upload-list-dialog-fileCount-failed", self.uploadDialog).hide();
            }

            if (self._isUploadFinished()) {
                // upload is finished, change cancel button to OK button
                $(".dam-asset-upload-cancel-button", self.uploadDialog).text("OK");
            }

            if (self._isUploadFinished(true)) {
                window.damUploadedFilesCount = 0;
                window.damTotalFilesForUpload = 0;
                // clean onbeforeunload
                window.onbeforeunload = null;

                if (self.duplicateAssets && self.duplicateAssets.length > 0) {
                    self._detectDuplicateAssets(event);
                } else if (self.restrictedFiles && self.restrictedFiles.length > 0) {
                    self._showRestrictedFiles(event);
                } else {
                    // refresh foundation-content
                    var contentApi = $(".foundation-content").adaptTo("foundation-content");
                    if (contentApi) {
                        contentApi.refresh();
                    } else {
                        location.reload();
                    }
                }


                self._cleanup(event);
                return true;
            } else {
                return false;
            }
        },

        _addFileUploadsToDialog: function(item) {
            var self = this;
            var div = document.createElement("div");

            div.appendChild(self._createFileUploadRow(item));
            self.uploadDialog.content.appendChild(div);
        },

        _confirmUpload: function(event) {
            var self = this;
            // refresh layoutId
            self.fileUpload.layoutId = $(".cq-damadmin-admin-childpages.foundation-collection")
                .data("foundationLayout").layoutId;

            // clear previous items
            $(self.uploadDialog.content).empty();

            self.fileUpload.uploadQueue.forEach(function(item, cnt) {
                item.parameters = item.parameters ? item.parameters : [];
                self._addFileListToDialog(item);
            });

            self.uploadDialog.getElementsByClassName("dam-asset-upload-button")[0].show();
            self.uploadDialog.show();
        },

        _continueUpload: function(event) {
            var self = this;
            // Hide the empty message banner before adding the cards
            $(".cq-damadmin-assets-empty-content").hide();
            // refresh layoutId
            self.fileUpload.layoutId = $(".cq-damadmin-admin-childpages.foundation-collection")
                .data("foundationLayout").layoutId;

            // clear previous items
            $(self.uploadDialog.content).empty();

            self.fileUpload.uploadQueue.forEach(function(item, cnt) {
                item.parameters = item.parameters ? item.parameters : [];
                // CQ-103490 - Trim leading and trailing spaces from file names
                if (item.parameters[0] && item.parameters[0].value) {
                    item.parameters[0].value = (item.parameters[0].value).trim();
                }
                self._addFileUploadsToDialog(item);
            });

            self.uploadDialog.show();
            self.uploadDialog.getElementsByClassName("dam-asset-upload-button")[0].hide();
            $(".dam-asset-upload-cancel-button", self.uploadDialog)[0].variant = "primary";
            // upload to nui or fall back
            self._directBinaryUpload();
            window.damTotalFilesForUpload = window.damTotalFilesForUpload || 0;
            window.damTotalFilesForUpload = window.damTotalFilesForUpload + self.fileUpload.uploadQueue.length;
            $(".dam-asset-upload-list-dialog-fileCount-uploaded", self.uploadDialog)[0].innerText =
                Granite.I18n.get("0 of {0} assets uploaded", window.damTotalFilesForUpload, "Variables are numbers");
            self.fileUpload.uploadQueue = [];
        },

        /**
         * Creates options for uploading one or more files using the direct binary upload algorithm. The
         * method uses the upload's uploadQueue to build a list of files and sets replace/createVersion
         * options based on supplied parameters.
         *
         * @returns {object} A simple object containing two elements: uploadOptions, which is a
         *  DirectBinaryUploadOptions instance; itemLookup, which is a simple object whose keys
         *  are file names and whose values are the actual file item.
         */
        _getDirectUploadOptions: function() {
            var self = this;
            var itemLookup = {};
            var DirectBinary = DamJavascriptUtils.DirectBinary;
            var uploadFiles = self.fileUpload.uploadQueue.map(function(uploadItem) {
                itemLookup[uploadItem.name] = uploadItem;
                var fileData = {
                    fileName: uploadItem.name,
                    fileSize: uploadItem._originalFile.size,
                    blob: uploadItem._originalFile
                };

                // don't cause syntax error if parameters are not specified
                if (uploadItem.parameters) {
                    uploadItem.parameters.forEach(function(parameter) {
                        if ((parameter.name === "replace" || parameter.name === ":replaceAsset") &&
                            parameter.value === "true") {
                            fileData["replace"] = true;
                        } else if (parameter.name === "createVersion" && parameter.value === "true") {
                            fileData["createVersion"] = true;
                        }
                    });
                } else {
                    // default to creating a new version
                    fileData["createVersion"] = true;
                }

                return fileData;
            });

            return {
                uploadOptions: new DirectBinary.DirectBinaryUploadOptions()
                    .withUrl(Granite.HTTP.externalize(self._getContentPath()))
                    .withUploadFiles(uploadFiles)
                    .withMaxConcurrent(UPLOAD_THREADS),
                itemLookup: itemLookup
            };
        },

        /**
         * Processes progress events that come from the direct upload process. triggers
         * document events for consumers.
         *
         * @param {object} itemLookup Simple object expected to contain file names as keys
         *  and file objects as values.
         * @param {object} progress Simple object containing progress information.
         * @param {string} progress.fileName The name of the file that triggered the event.
         * @param {number} progress.transferred The amount of data, in bytes, that has transferred
         *  so far.
         * @param {number} progress.fileSize Total size, in bytes, of the file being transferred.
         */
        _handleDirectUploadProgress: function(itemLookup, progress) {
            this.fileUpload.trigger("dam-fileupload:progress", {
                item: itemLookup[progress.fileName],
                loaded: progress.transferred,
                total: progress.fileSize,
                percentAdjust: 95
            });
        },

        /**
         * Processes the beginning of a file transfer in the direct upload process. triggers
         * document events for consumers.
         *
         * @param {object} itemLookup Simple object expected to contain file names as keys
         *  and file objects as values.
         * @param {object} fileInfo Simple object containing file information.
         * @param {string} fileInfo.fileName The name of the file that triggered the event.
         */
        _handleDirectUploadStart: function(itemLookup, fileInfo) {
            this.fileUpload.trigger("dam-chunkfileupload:loadstart", {
                item: itemLookup[fileInfo.fileName],
                hidePause: true // pausing not currently supported in direct binary upload
            });
        },

        /**
         * Processes the successful completion of a file transfer in the direct upload process. triggers
         * document events for consumers.
         *
         * @param {object} itemLookup Simple object expected to contain file names as keys
         *  and file objects as values.
         * @param {object} fileInfo Simple object containing file information.
         * @param {string} fileInfo.fileName The name of the file that triggered the event.
         */
        _handleDirectUploadSuccess: function(itemLookup, fileInfo) {
            itemLookup[fileInfo.fileName].status = 200;
            var event = {
                item: itemLookup[fileInfo.fileName]
            };

            this.fileUpload.trigger("dam-chunkfileupload:loadend", event);
            // generic event for uploads outside of dam assets (CSV, and image editing tool)
            $(document).trigger("upload-blob-completed", event);
        },

        /**
         * Emits a general event from the document for reporting errors to external entities.
         *
         * @param {object} uploadItem The file being uploaded.
         * @param {DamJavascriptUtils.DirectBinary.DirectBinaryUploadError} uploadError Contains
         *  information about the error.
         */
        _emitUploadError: function(uploadItem, uploadError) {
            uploadItem.status = 500;
            uploadItem.responseText = Granite.I18n.get("The application encountered an unknown error.");
            if (uploadError.getHttpStatusCode) {
                uploadItem.status = uploadError.getHttpStatusCode();
                uploadItem.responseText = uploadError.getMessage();
            }
            var event = {
                item: uploadItem
            };
            // use event for uploads outside of dam assets
            $(document).trigger("upload-blob-error", event);
            return event;
        },

        /**
         * Processes the failure of a file transfer in the direct upload process. triggers
         * document events for consumers.
         *
         * @param {object} itemLookup Simple object expected to contain file names as keys
         *  and file objects as values.
         * @param {DamJavascriptUtils.DirectBinary.DirectBinaryUploadError} errorInfo Contains information
         *  about the error.
         */
        _handleDirectUploadFileError: function(itemLookup, errorInfo) {
            var errors = errorInfo.errors;
            var fileName = errorInfo.fileName;
            var event = this._emitUploadError(itemLookup[fileName], errors[0]);

            // report event to file upload
            this.fileUpload.trigger("dam-fileupload:error", event);
        },

        /**
         * Process the failure of the direct upload process itself. Displays a dialog or triggers
         * document events, depending on the context.
         *
         * @param {DamJavascriptUtils.DirectBinary.DirectBinaryUploadError} errorInfo Contains information
         *  about the error.
         */
        _handleDirectUploadError: function(itemLookup, errorInfo) {
            var self = this;
            var DirectBinary = DamJavascriptUtils.DirectBinary;
            var ErrorCodes = DirectBinary.DirectBinaryUploadErrorCodes;
            if (errorInfo.getCode && errorInfo.getCode() === ErrorCodes.NOT_SUPPORTED) {
                // target instance does not support direct binary upload. fall back to standard upload
                self.upload();
                return;
            }
            if (self.uploadDialog) {
                // the process is being invoked by a user uploading files. display default error dialog.
                self.uploadDialog.hide();
                var header = Granite.I18n.get("Unknown error type.");
                var message = Granite.I18n.get("The application encountered an unknown error.");
                if (errorInfo.getCode) {
                    header = Granite.I18n.get("Error code: {0}", errorInfo.getCode());
                    message = Granite.I18n.get(
                        "Error message: {0}", errorInfo.getMessage()
                    );
                }
                new Coral.Dialog()
                    .set({
                        variant: "error",
                        header: {
                            innerHTML: Granite.I18n.get("Error")
                        },
                        content: {
                            innerHTML: function() {
                                var contentHtml = Granite.I18n.get(
                                    "There was an unexpected error attempting to upload files."
                                );
                                contentHtml = contentHtml + "<br><br>";
                                contentHtml = contentHtml + header;
                                contentHtml = contentHtml + "<br><br>";
                                contentHtml = contentHtml + message;
                                contentHtml = contentHtml + "<br><br>";
                                contentHtml = contentHtml + Granite.I18n.get("Please try uploading again.");
                                return contentHtml;
                            }()
                        },
                        footer: {
                            innerHTML: '<button is="coral-button" variant="primary" coral-close>Ok</button>'
                        }
                    })
                    .show();
            } else {
                // the upload process was invoked from a non-upload context. report the general error.
                var keys = Object.keys(itemLookup);
                if (keys.length) {
                    self._emitUploadError(itemLookup[keys[0]], errorInfo);
                }
            }
        },

        /**
         * Uploads files using the DirectBinary upload process.
         */
        _directBinaryUpload: function() {
            // this method can be invoked from different contexts. i.e. it might be called when a
            // user is uploading assets through the upload UI, or when the user has edited an
            // asset using the in-place edit UI. Depending on the context, there may be different
            // UI elements to update, and different data passed to the method. many of the checks
            // inside this function are related to that, so take care when modifying the logic,
            // and be sure to test these various scenarios after making changes.
            var self = this;

            var DirectBinary = DamJavascriptUtils.DirectBinary;

            var directOptions = self._getDirectUploadOptions();
            var uploadOptions = directOptions.uploadOptions;
            var itemLookup = directOptions.itemLookup;

            self.uploadController = uploadOptions.getController();
            var upload = new DirectBinary.DirectBinaryUpload();
            upload.on("fileprogress", function(progress) {
                self._handleDirectUploadProgress(itemLookup, progress);
            });
            upload.on("filestart", function(fileInfo) {
                self._handleDirectUploadStart(itemLookup, fileInfo);
            });
            upload.on("fileend", function(fileInfo) {
                self._handleDirectUploadSuccess(itemLookup, fileInfo);
            });
            upload.on("fileerror", function(errorInfo) {
                self._handleDirectUploadFileError(itemLookup, errorInfo);
            });
            upload.uploadFiles(uploadOptions)
                .then(function() {
                    self.uploadController = null;
                })
                .catch(function(err) {
                    self.uploadController = null;
                    self._handleDirectUploadError(itemLookup, err);
                });
        },

        _parseUrlParams: function(params) {
            return params.split("=")[1];
        },

        /**
         Uploads the given filename, or all the files into the queue. It accepts extra parameters that are sent with the
         file.
         @param {String} [filename]
         The name of the file to upload.
         */
        upload: function(filename) {
            // file may be uploaded to a selected folder in current folder or
            // current folder, so update action path before upload
            this.fileUpload.setAttribute("action", this._getActionPath(this._getContentPath()));
            var self = this;
            if (!this.fileUpload.async) {
                if (typeof filename === "string") {
                    throw new Error("Coral.FileUpload does not support uploading " +
                        "a file from the queue on synchronous mode.");
                }

                var $form = this.fileUpload.$.parents("form");
                if (!$form.length) {
                    $form = $(document.createElement("form"));
                    $form
                        .attr({
                            // method is lowercase for consistency with other attributes
                            method: this.fileUpload.method.toLowerCase(),
                            enctype: "multipart/form-data",
                            action: this._getActionPath(this._getContentPath())
                        })
                        .css("display", "none");

                    $(this.fileUpload._elements.input).wrap($form);

                    Array.prototype.forEach.call(this.fileUpload.querySelectorAll('input[type="hidden"]'),
                        function(input) {
                            $form.append(input);
                        });
                }

                $form.append($(document.createElement("input")).attr({
                    type: "hidden",
                    name: "_charset_",
                    value: "utf-8"
                }));

                $form.trigger("submit");
            } else {
                var requests = [];
                if (this.fileUpload.parallelUploads === false) {
                    this.fileUpload._uploadQueue.forEach(function(item) {
                        self.fileUpload._abortFile(item.file.name);
                        requests.push(self.fileUpload._ajaxUpload(item, ""));
                    });

                    var p = requests[0](); // start off the chain
                    for (var i = 1; i < requests.length; i++) {
                        p = p.then(requests[i]);
                    }
                } else {
                    if (typeof filename === "string") {
                        this.fileUpload._uploadFile(filename);
                    } else {
                        this.fileUpload._uploadQueue.forEach(function(item) {
                            self.fileUpload._abortFile(item.file.name);
                            requests.push(self.fileUpload._ajaxUpload(item, ""));
                        });

                        for (i = 0; i < requests.length; i++) {
                            requests[i]();
                        }
                    }
                }
            }
        },
        // Creating item at ColumnMode
        _createFileUploadRow: function(item) {
            var self = this;
            var assetName = _g.XSS.getXSSValue(item.name);
            item.parameters.forEach(function(each) {
                if (each.name === "fileName") {
                    assetName = _g.XSS.getXSSValue(each.value);
                }
            });

            var uploadRow = document.createElement("div");
            uploadRow.classList.add("dam-asset-upload-list-dialog-item");
            uploadRow.id = "uploadRow_" + assetName;
            var title = document.createElement("div");
            if (assetName.length > 50) {
                $(title).text(assetName.substring(0, 50) + "...");
            } else {
                $(title).text(assetName);
            }
            var icon = new Coral.Icon().set({
                icon: "file",
                size: "XS"
            });
            icon.classList.add("dam-asset-upload-list-dialog-file-icon");
            uploadRow.appendChild(icon);

            var progress = new Coral.Progress();
            progress.size = Coral.Progress.size.SMALL;
            progress.classList.add("dam-asset-upload-list-item-progress");
            progress.id = "progress_" + assetName;

            var cancelIcon = new Coral.Icon().set({
                size: "XS",
                icon: "closeCircle"
            }).on("click", function() {
                self.fileUpload.cancel(item);
                if (self.uploadController) {
                    self.uploadController.cancelFile(item.name);
                }
            });
            cancelIcon.classList.add("dam-asset-upload-list-item-cancel-icon");
            var pauseIcon = new Coral.Icon().set({
                size: "XS",
                icon: "pauseCircle"
            }).on("click", function() {
                self.fileUpload.pause(item);
            }).hide();
            pauseIcon.classList.add("dam-asset-upload-list-item-pause-icon");
            var playIcon = new Coral.Icon().set({
                size: "XS",
                icon: "playCircle"
            }).on("click", function() {
                self.fileUpload.resume(item);
            }).hide();
            playIcon.classList.add("dam-asset-upload-list-item-play-icon");
            title.appendChild(cancelIcon);

            if (self.fileUpload._canChunkedUpload(item)) {
                title.appendChild(pauseIcon);
                title.appendChild(playIcon);
            }
            if (assetName.length > 50) {
                var infoIcon = new Coral.Icon().set({
                    id: "dam-asset-name-icon",
                    icon: "infoCircle",
                    size: "XS"
                });
                var infoTooltip = new Coral.Tooltip().set({
                    variant: "inspect",
                    target: infoIcon,
                    placement: "right",
                    id: "dam-asset-name-fieldinfo-tooltip"
                });
                $(infoTooltip).text(assetName);
                title.appendChild(infoIcon);
                title.appendChild(infoTooltip);
            }
            uploadRow.appendChild(title);
            uploadRow.appendChild(progress);
            item.element = uploadRow;
            return uploadRow;
        },

        _cleanup: function(event) {
            var self = this;
            self.uploadDialog.hide();
            window.onbeforeunload = null;
            window.damFileUploadSucces = 0;
            self.fileUpload.list = [];
            self.fileUpload.uploadQueue.length = 0;
            self.fileUpload.rejectedFiles = [];
        },

        _fileChunkedUploadCanceled: function(event) {
            var self = this;
            var item = event.detail.item;
            self._changeIconPauseToPlay(item);
        },

        _cleanUpChunkedUpload: function(item) {
            var self = this;
            var filePath = self._getContentPath() + "/" + UNorm.normalize("NFC", item.name);
            var jsonPath = filePath + "/_jcr_content/renditions/original.1.json?ch_ck = " + Date.now();
            jsonPath = Granite.HTTP.externalize(jsonPath);
            var result = Granite.$.ajax({
                type: "GET",
                async: false,
                url: jsonPath
            });
            if (result.status === 200) {
                self._deleteChunks([ item ]);
            } else {
                self._deleteAssetsAfterUpload([ filePath ]);
            }
        },

        _deleteChunks: function(files) {
            // deletes the files from the server
            var self = this;
            var foundationContentPath = self._getContentPath();
            var foundationContentType = self.contentType;

            if (foundationContentType === "asset") {
                foundationContentPath += "/_jcr_content/renditions";
            }
            foundationContentPath = Granite.HTTP.externalize(foundationContentPath);
            for (var i = 0; i < files.length; i++) {
                var filePath = foundationContentPath + "/" + UNorm.normalize("NFC", files[i]["name"]);
                if (self.fileUpload._canChunkedUpload(files[i]) === true) {
                    self.fileUpload._deleteChunkedUpload(filePath);
                }
            }
        },


        // Pause
        _pauseChunkUpload: function(event) {
            var self = this;
            var item = event.detail.item;
            self.fileUpload._pauseChunckedUpload(item);
        },

        _queryChunkUploadStatus: function(event) {
            var self = this;
            var item = event.detail.item;
            self._changeIconPlayToPause(item);
            var url = self._getChunkInfoUrl(item, self.fileUpload);
            self.fileUpload._queryChunkedUpload(url, item);
        },

        _getChunkInfoUrl: function(item, fileupload) {
            var index = fileupload.attributes["action"].value.indexOf(".createasset.html");
            return fileupload.attributes["action"].value.substring(0, index) + "/" + item["name"] + ".3.json";
        },

        _fileChunkedUploadQuerySuccess: function(event) {
            var self = this;
            try {
                self._changeIconPlayToPause(event.detail.item);
                var json = JSON.parse(event.detail.originalEvent.target.responseText);
                var bytesUploaded = json["jcr:content"]["sling:length"];
                var uploadStatus = json["jcr:content"]["chunkUploadStatus"];
                if (uploadStatus) {
                    var status = uploadStatus.split("?")[0];
                }
                if (status && status === "inProgress") {
                    // merging in progress, check status after 5 seconds
                    setTimeout(function() {
                        self._queryChunkUploadStatus(event);
                    }, 5000);
                } else if (status && status === "Error") {
                    // merge failed
                    event.message = "Error in Uploading";
                    var item = event.detail.item;
                    var error = uploadStatus.split("?");
                    if (error.length > 1) {
                        var errorStatus = error[1];
                        json = JSON.parse(errorStatus);
                        if (json["status"] === 409) {
                            // handle duplicate asset error
                            var arr = [ json["path"], json["duplicates"] ];
                            self.duplicateAssets.push(arr);
                            self.fileUpload.trigger("dam-chunkfileupload:loadend", {
                                item: event.detail.item,
                                originalEvent: event,
                                fileUpload: self.fileUplaod
                            });
                        } else if (json["status"] === 415) {
                            // handle mime type unsupported error
                            var obj = {
                                fileName: json["file"],
                                mimeType: json["mimetype"]
                            };
                            self.restrictedFiles.push(obj);
                            self._cleanUpChunkedUpload(item);
                            self.fileUpload.trigger("dam-chunkfileupload:loadend", {
                                item: event.detail.item,
                                originalEvent: event,
                                fileUpload: self.fileUplaod
                            });
                        } else {
                            // handle any other error
                            self._handleChunkUploadFailed(event);
                        }
                    }
                    self.fileUpload.resolve();
                } else if (bytesUploaded) {
                    self.fileUpload._resumeChunkedUpload(event.detail.item, bytesUploaded);
                } else {
                    // merge was success
                    event.message = "Upload Success";
                    self.fileUpload.trigger("dam-chunkfileupload:loadend", {
                        item: event.detail.item,
                        originalEvent: event,
                        fileUpload: self.fileUplaod
                    });
                    self.fileUpload.resolve();
                }
            } catch (err) {
                event.message = "Error in query chunked upload.";
                self._handleChunkUploadFailed(event);
                self.fileUpload.resolve();
            }
        },

        _handleChunkUploadFailed: function(event) {
            var self = this;
            var item = event.detail.item;
            self._onError(event);
            if (self.fileUpload._canChunkedUpload(item) === true) {
                self._cleanUpChunkedUpload(item);
                self.fileUpload._cancelChunckedUpload(item);
            }
        },
        _fileChunkedUploadQueryError: function(event) {
            var self = this;
            if (event.detail.originalEvent.target.status === 404) {
                self.fileUpload._resumeChunkedUpload(event.detail.item, 0);
            } else {
                self._fileChunkedUploadError(event);
            }
        },

        _fileChunkedUploadTimeout: function(event) {
            var self = this;
            // last chunk timeout
            // query about chunk merge status after 5 second
            setTimeout(function() {
                self._queryChunkUploadStatus(event);
            }, 5000);
        },

        _fileChunkedUploadError: function(event) {
            var self = this;
            var response;
            if ((event.detail && event.detail.originalEvent.target.status &&
                event.detail.originalEvent.target.status === 200)) {
                self.fileUpload.resolve();
                return;
            } else if ((event.detail && event.detail.originalEvent.target.status &&
                event.detail.originalEvent.target.status === 415)) {
                var msg;
                if (event.detail.originalEvent.target.status && event.detail.originalEvent.target.status === 415) {
                    response = event.detail.item._xhr.responseText;
                    msg = $("#Message", response).text();
                } else {
                    // this condition is to support IE9
                    msg = $("#Message", response).text();
                }
                var file = event.detail.item.name;
                var mimetype = msg.substr(msg.lastIndexOf(":") + 1);
                var obj = {
                    fileName: file,
                    mimeType: mimetype
                };
                self.restrictedFiles.push(obj);
                self._cleanUpChunkedUpload(event.detail.item);
                self.fileUpload.trigger("dam-chunkfileupload:loadend", {
                    item: event.detail.item,
                    originalEvent: event,
                    fileUpload: self.fileUplaod
                });
                self.fileUpload.resolve();
            } else if ((event.detail &&
                event.detail.originalEvent.target.status &&
                event.detail.originalEvent.target.status === 403)) {
                var forbiddenFile = {
                    fileName: event.detail.item.file.name
                };
                self.forbiddenFiles.push(forbiddenFile);
                self._handleChunkUploadFailed(event);
                self.fileUpload.resolve();
            } else if ((event.detail &&
                event.detail.originalEvent.target.status &&
                event.detail.originalEvent.target.status === 409)) {
                var title;
                var changeLog;

                if (event.detail.originalEvent.target.status && event.detail.originalEvent.target.status === 409) {
                    response = event.detail.item._xhr.responseText;
                    title = $("#Path", response).text();
                    changeLog = $("#ChangeLog", response).text().trim();
                } else {
                    // this condition is to support IE9
                    title = event.message.headers["Path"];
                    changeLog = event.message.headers["ChangeLog"];
                }

                var indexOfDuplicates = changeLog.indexOf("duplicates") + "duplicates(\"".length;
                var duplicates = changeLog.substring(indexOfDuplicates, changeLog.indexOf("\"", indexOfDuplicates));
                var arr = [ title, duplicates ];
                self.duplicateAssets.push(arr);
                event.message = "Upload Success";
                self.fileUpload.trigger("dam-chunkfileupload:loadend", {
                    item: event.detail.item,
                    originalEvent: event,
                    fileUpload: self.fileUplaod
                });
                self.fileUpload.resolve();
            } else {
                self._changeIconPauseToPlay(event.detail.item);
                if (self.manualPause === false) {
                    // retry after 5 seconds
                    setTimeout(function() {
                        self._queryChunkUploadStatus(event);
                    }, 5000);
                }
            }
        },


        // Drop Zone implementation

        _dropZoneDragEnter: function(event) {
            var message = Granite.I18n.get("Drag and drop to upload");
            var dragAndDropMessage = $('<div class="drag-drop-message" style="text-align: center;">' +
                "<h1 > <span>{</span>" + message + "<span>}</span></h1></div>");
            $(".cq-damadmin-admin-childpages.foundation-collection").overlayMask("show", dragAndDropMessage);
        },

        _dropZoneDragLeave: function(event) {
            $(".cq-damadmin-admin-childpages.foundation-collection").overlayMask("hide");
        },

        _dropZoneDrop: function(event) {
            $(".cq-damadmin-admin-childpages.foundation-collection").overlayMask("hide");
        },

        _duplicateOperations: {
            keepBoth: function(duplicateDialog, damfileupload, duplicates) {
                var applyAllCheckbox = duplicateDialog.getElementsByTagName("coral-checkbox")[0];
                if ((applyAllCheckbox && applyAllCheckbox.checked) || duplicates.length === 1) {
                    this._autoResolveDuplicateFileNames(damfileupload, duplicates);
                    damfileupload._continueUpload(damfileupload.fileUpload);
                } else {
                    this._autoResolveDuplicateFileNames(damfileupload, [ duplicates[0] ]);
                    duplicates.splice(0, 1);
                    damfileupload._showDuplicates(duplicates);
                }
            },
            replace: function(duplicateDialog, damfileupload, duplicates) {
                var applyAllCheckbox = duplicateDialog.getElementsByTagName("coral-checkbox")[0];
                var replaceParameter = ":replaceAsset";
                var replaceParameterValue = "true";
                if ((applyAllCheckbox && applyAllCheckbox.checked) || duplicates.length === 1) {
                    this._addAssetParam(damfileupload.fileUpload, duplicates, replaceParameter, replaceParameterValue);
                    damfileupload._continueUpload(damfileupload.fileUpload);
                } else {
                    this._addAssetParam(
                        damfileupload.fileUpload,
                        [ duplicates[0] ],
                        replaceParameter,
                        replaceParameterValue
                    );
                    duplicates.splice(0, 1);
                    damfileupload._showDuplicates(duplicates);
                }
            },
            createVersion: function(duplicateDialog, damfileupload, duplicates) {
                var applyAllCheckbox = duplicateDialog.getElementsByTagName("coral-checkbox")[0];
                var replaceParameter = "createVersion";
                var replaceParameterValue = "true";
                if ((applyAllCheckbox && applyAllCheckbox.checked) || duplicates.length === 1) {
                    this._addAssetParam(damfileupload.fileUpload, duplicates, replaceParameter, replaceParameterValue);
                    damfileupload._continueUpload(damfileupload.fileUpload);
                } else {
                    this._addAssetParam(damfileupload.fileUpload, duplicates, replaceParameter, replaceParameterValue);
                    duplicates.splice(0, 1);
                    damfileupload._showDuplicates(duplicates);
                }
            },
            _autoResolveDuplicateFileNames: function(damfileupload, duplicates) {
                var duplicatesIndex = 0;
                for (var i = 0; i < damfileupload.fileUpload.uploadQueue.length &&
                duplicatesIndex < duplicates.length; i++) {
                    if (duplicates[duplicatesIndex].name === damfileupload.fileUpload.uploadQueue[i].name) {
                        var params = damfileupload.fileUpload.uploadQueue[i].parameters;
                        damfileupload.fileUpload.uploadQueue[i].parameters = params ? params : [];
                        damfileupload.utils.addOrReplaceInCustomPatameter(damfileupload.fileUpload.uploadQueue[i],
                            "fileName",
                            this._resolveFileName(duplicates[duplicatesIndex].name, damfileupload.contentPath));
                        duplicatesIndex++;
                    }
                }
            },
            _resolveFileName: function(fileName, contentPath) {
                var fn = fileName;
                var fileExtn = "";
                if (fileName.indexOf(".") !== -1) {
                    fn = fileName.substr(0, fileName.lastIndexOf("."));
                    fileExtn = fileName.substr(fileName.lastIndexOf(".") + 1);
                }
                var counter = 1;
                var tempFn;
                do {
                    tempFn = fn + counter;
                    counter++;
                    var newFileName = tempFn + "." + fileExtn;
                    var fileNameIfExists = this._getDuplicateFileName(tempFn + "." + fileExtn, contentPath);
                } while (newFileName.toString() === fileNameIfExists.toString());
                return newFileName;
            },
            _getDuplicateFileName: function(newUploadName, contentPath) {
                var jsonPath = "";
                var jsonResult;
                var foundationContent = $(".foundation-content-path");
                var foundationContentType = foundationContent
                    .data("foundationContentType");
                var resourcePath = encodeURIComponent(contentPath).replace(/%2F/g,
                    "/");

                var namesToCheck = [];
                if (newUploadName) {
                    namesToCheck.push(UNorm.normalize("NFKC", newUploadName.trim()));
                }
                // Create querystring from the array of asset names
                var namesStr = encodeURIComponent(JSON.stringify(namesToCheck));
                var requestMethod = "GET";
                var requestBody;
                if (foundationContentType === "folder" ||
                    (isColumnView() && foundationContentType === "asset")) {
                    jsonPath = resourcePath + ".nameconflicts.json";
                    requestMethod = "POST";
                    requestBody = "names=" + namesStr;
                } else if (foundationContentType === "asset") {
                    jsonPath = resourcePath + "/_jcr_content/renditions.1.json?ch_ck = " + Date.now();
                }
                var requestData = {
                    type: requestMethod,
                    async: false,
                    url: jsonPath
                };
                if (requestMethod === "POST") {
                    requestData.data = requestBody;
                }
                var result = Granite.$.ajax(requestData);
                if (result.status === 200) {
                    jsonResult = JSON.parse(result.responseText);
                    if (jsonResult.conflicts) {
                        jsonResult = jsonResult.conflicts;
                    }
                }
                return jsonResult;
            },
            _addAssetParam: function(fileUpload, duplicates, parameterName, parameterValue) {
                for (var j = 0; j < duplicates.length; j++) {
                    var duplicateFileName = duplicates[j]["name"];
                    for (var i = 0; i < fileUpload.uploadQueue.length; i++) {
                        var fileName = fileUpload.uploadQueue[i].name;
                        if (duplicateFileName === fileName) {
                            var params = fileUpload.uploadQueue[i].parameters;
                            fileUpload.uploadQueue[i].parameters = params ? params : [];
                            fileUpload.uploadQueue[i].parameters.push({
                                name: parameterName,
                                value: parameterValue
                            });
                            break;
                        }
                    }
                }
            }
        },

        utils: {
            validFileName: function(fileName, illegalCharacters) {
                if (Dam.Util.NameValidation !== undefined) {
                    return Dam.Util.NameValidation.isValidFileName(fileName);
                } else {
                    // this block is to support backward incompatibility
                    return !this.contains(fileName, illegalCharacters);
                }
            },

            validCharInput: function(input) {
                var code = event.charCode;
                var restrictedCharCodes = [ 42, 47, 58, 91, 92, 93, 124, 35 ];
                if ($.inArray(code, restrictedCharCodes) > -1) {
                    return false;
                }
                return true;
            },
            contains: function(str, chars) {
                for (var i = 0; i < chars.length; i++) {
                    if (str.indexOf(chars[i]) > -1) {
                        return true;
                    }
                }
                return false;
            },
            getDuplicates: function(uploadFiles, contentPath) {
                var duplicates = [];
                var duplicateCount = 0;
                var jsonPath = "";
                var jsonResult;
                var foundationContent = $(".foundation-content-path");
                var foundationContentType = foundationContent
                    .data("foundationContentType");
                var resourcePath = encodeURIComponent(contentPath).replace(/%2F/g,
                    "/");

                var namesToCheck = [];
                uploadFiles.forEach(function(fileObj, i) {
                    var newUploadName = uploadFiles[i].name ? uploadFiles[i].name : uploadFiles[i].file.name;
                    if (newUploadName) {
                        namesToCheck.push(UNorm.normalize("NFKC", newUploadName.trim()));
                    }
                });
                // Create querystring from the array of asset names
                var namesStr = encodeURIComponent(JSON.stringify(namesToCheck));
                var requestMethod = "GET";
                var requestBody;
                if (foundationContentType === "folder" ||
                    (isColumnView() && foundationContentType === "asset")) {
                    jsonPath = resourcePath + ".nameconflicts.json";
                    requestMethod = "POST";
                    requestBody = "names=" + namesStr;
                } else if (foundationContentType === "asset") {
                    jsonPath = resourcePath + "/_jcr_content/renditions.1.json?ch_ck = " + Date.now();
                }
                var requestData = {
                    type: requestMethod,
                    async: false,
                    url: jsonPath
                };
                if (requestMethod === "POST") {
                    requestData.data = requestBody;
                }
                jsonPath = Granite.HTTP.externalize(jsonPath);
                var result = Granite.$.ajax(requestData);
                if (result.status === 200) {
                    jsonResult = JSON.parse(result.responseText);
                    if (jsonResult.conflicts) {
                        jsonResult = jsonResult.conflicts;
                        for (var i = 0; i < namesToCheck.length; i++) {
                            var name = namesToCheck[i];
                            // Here we are trimming the spaces(at the end and beginning) from 'name' to make comparison
                            // agnostic of such spaces. CQ-4315863.
                            name = name.trim();
                            if (jsonResult.includes(name)) {
                                duplicates[duplicateCount] = uploadFiles[i];
                                duplicateCount++;
                            }
                        }
                    }
                }
                window.damDirectoryJson = jsonResult;
                return duplicates;
            },
            canOverwriteAsset: function(assetName, contentPath) {
                var assetPath = contentPath + "/" + assetName;
                var canOverwrite = true;
                var checkedOutBy = getCheckedOutBy(assetPath);
                if (checkedOutBy !== "") {
                    currentUserId = currentUserId !== "" ? currentUserId : getCurrentUserId();
                    canOverwrite = currentUserId === checkedOutBy;
                }
                return canOverwrite;
            },
            canOverwriteAssets: function(assets, contentPath) {
                var utls = this;
                for (var i = 0; i < assets.length; i++) {
                    if (utls.canOverwriteAsset(assets[i].name, contentPath) === false) {
                        return false;
                    }
                }
                return true;
            },
            addOrReplaceInCustomPatameter: function(item, name, value) {
                item.parameters = item.parameters ? item.parameters : [];
                var isPresent = false;
                item.parameters.forEach(function(itm) {
                    isPresent = true;
                    if (itm.name === name) {
                        itm.value = value;
                    }
                });
                if (!isPresent) {
                    item.parameters.push({
                        name: name,
                        value: value
                    });
                }

                // Specific handling for file name. As file object also contains name
                if (name === "fileName") {
                    item.name = value;
                }
            }
        }

    });

    $(document).on("foundation-contentloaded", function(e) {
        _intialize();
    });

    $(document).on("foundation-collection-navigate", function(e) {
        // FixMe: For Clumn View, content loaded event should be triggered on column navigation as well
        if ($(".cq-damadmin-admin-childpages.foundation-collection").data("foundationLayout").layoutId === "column") {
            _intialize();
        }
    });

    // direct binary generic file upload for
    $(document).on("upload-blob", function(e) {
        // create DamFileUpload instance
        var dfu = new DamFileUpload();
        dfu.fileUpload.uploadQueue = [];
        dfu.fileUpload.uploadQueue.push(e.file);

        // upload file using direct binary
        dfu._directBinaryUpload();
    });

    function _intialize() {
        var iterate = function(cb) {
            var fileUploadSelectSelector = "dam-chunkfileupload";
            var fileUploadAll = document.querySelectorAll(fileUploadSelectSelector);

            for (var i = 0; i < fileUploadAll.length; i++) {
                cb(fileUploadAll[i]);
            }
        };

        iterate(function(fileUpload) {
            // Workaround GRANITE-11348
            if (fileUpload.getAttribute("is") === "coral-anchorlist-item") {
                var el = $(fileUpload.outerHTML.replace("is=\"coral-anchorlist-item\"", ""));
                $(fileUpload).replaceWith(el);
            }
        });

        // Wait for fileUpload element to be replaced before initialization
        Coral.commons.nextFrame(function() {
            iterate(function(fileUpload) {
                $(fileUpload).removeClass("coral-FileUpload");

                if (fileUpload.isInitialised === undefined || fileUpload.isInitialised === false) {
                    fileUpload.initialize();
                    var assetFU = new DamFileUpload().set("fileUpload", fileUpload);
                    assetFU.initialize();
                }
            });
        });
    }

    window.DamFileUpload = DamFileUpload;
})(document, Granite.$, UNorm);

(function($) {
    "use strict";

    var Dam = window.Dam = window.Dam || {};

    var template = (function() {
        var el = this["input"] = document.createElement("input");
        el.setAttribute("handle", "input");
        el.className += " dam-ChunkFileUpload-input is-unselectable";
        el.setAttribute("tabindex", "-1");
        el.setAttribute("name", "");
        el.setAttribute("type", "file");
        el.setAttribute("accept", "");
        return el;
    });

    var XHR_EVENT_NAMES = [
        "loadstart",
        "progress",
        "load",
        "error",
        "loadend",
        "readystatechange",
        "abort",
        "timeout"
    ];

    /**
     Enumeration representing HTTP methods that can be used to upload files.
     @memberof Dam.ChunkFileUpload
     @enum {String}
     */
    var method = {
        /** Send a POST request. Used when creating a resource. */
        "POST": "POST",
        /** Send a PUT request. Used when replacing a resource. */
        "PUT": "PUT",
        /** Send a PATCH request. Used when partially updating a resource. */
        "PATCH": "PATCH"
    };

    // Validator/transform is used in the property and internally
    var isValidMethod = Coral.validate.enumeration(method);
    var transformMethod = function(value) {
        return typeof value === "string" ? value.toUpperCase() : value;
    };

    Coral.register({
        /**
	      @class Dam.ChunkFileUpload
	      @classdesc A FileUpload component supporting chunk file upload
	      @htmltag dam-chunkfileupload
	    */
        name: "ChunkFileUpload",
        namespace: Dam,
        tagName: "dam-chunkfileupload",
        className: "dam-ChunkFileUpload",

        events: {
            "capture:change input": "_onTargetInputChange",
            "global:reset": "_onFormReset",

            // Clickable hooks
            "click [dam-fileupload-submit]": "_onSubmitButtonClick",
            "click [dam-fileupload-clear]": "clear",
            "click [dam-fileupload-select]": "_showFileDialog",
            "click [dam-fileupload-abort]": "abort",
            "click [dam-fileupload-abortfile]": "_onAbortFileClick",
            "click [dam-fileupload-removefile]": "_onRemoveFileClick",
            "click [dam-fileupload-uploadfile]": "_onUploadFileClick",

            // Drag & Drop zones
            "dragenter [dam-fileupload-dropzone]": "_onDragAndDrop",
            "dragover [dam-fileupload-dropzone]": "_onDragAndDrop",
            'dragleave [handle="input"]': "_onDragAndDrop",
            'drop [handle="input"]': "_onDragAndDrop",

            // Accessibility
            "capture:focus [dam-fileupload-select]": "_onButtonFocusIn",
            'capture:focus [handle="input"]': "_onInputFocusIn",
            'capture:blur [handle="input"]': "_onInputFocusOut",

            // Changing focus using navigation keys when the focus is on input element
            'key:down [handle="input"]': "_focusNextItem",
            'key:right [handle="input"]': "_focusNextItem",
            'key:left [handle="input"]': "_focusPreviousItem",
            'key:up [handle="input"]': "_focusPreviousItem",
            'key:pageup [handle="input"]': "_focusPreviousItem",
            'key:pagedown [handle="input"]': "_focusNextItem",
            'key:home [handle="input"]': "_focusFirstItem",
            'key:end [handle="input"]': "_focusLastItem"
        },

        additionalProperties: {
            "chunkSize": null,
            "chunkUploadMinFileSize": null,
            "chunkUploadSupported": false,
            "parallelUploads": null,
            "dragDropSupported": null
        },

        properties: {
            "chunkSize": null,
            "chunkUploadMinFileSize": null,
            "chunkUploadSupported": false,
            "parallelUploads": null,
            "dragDropSupported": null,

            /**
             Whether this field is disabled or not.
             @type {Boolean}
             @default false
             @htmlattribute disabled
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "disabled": {
                default: false,
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                set: function(value) {
                    this._disabled = value;
                    this._elements.input.disabled = this.disabled;
                },
                sync: function() {
                    this._setElementState();
                }
            },

            /**
             Whether the current value of this field is invalid or not.
             @type {Boolean}
             @default false
             @htmlattribute invalid
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "invalid": {
                default: false,
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                set: function(value) {
                    this._invalid = value;
                    this._elements.input.setAttribute("aria-invalid", this.invalid);
                },
                sync: function() {
                    this._setElementState();
                }
            },

            /**
             Whether this field is readOnly or not. Indicating that the user cannot modify the value of the control.
             This is ignored for checkbox, radio or fileupload.
             @type {Boolean}
             @default false
             @htmlattribute readonly
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "readOnly": {
                default: false,
                reflectAttribute: true,
                attribute: "readonly",
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                set: function(value) {
                    this._readOnly = value;
                    this._elements.input.disabled = this.readOnly;
                },
                sync: function() {
                    this._setElementState();
                }
            },

            /**
             Whether this field is required or not.
             @type {Boolean}
             @default false
             @htmlattribute required
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "required": {
                default: false,
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                set: function(value) {
                    this._elements.input.required = value;
                },
                get: function() {
                    return this._elements.input.required;
                },
                sync: function() {
                    this._setElementState();
                }
            },

            /**
             Name used to submit the data in a form.
             @type {String}
             @default ""
             @htmlattribute name
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "name": {
                default: "",
                reflectAttribute: true,
                transform: Coral.transform.string,
                get: function() {
                    return this._elements.input.name;
                },
                set: function(value) {
                    this._elements.input.name = value;
                }
            },

            /**
             This field's current value.
             @type {String}
             @default ""
             @htmlattribute value
             @memberof Dam.ChunkFileUpload#
             @fires Dam.ChunkFileUpload#change
             */
            "value": {
                default: "",
                transform: Coral.transform.string,
                set: function(value) {
                    if (value === "" || value === null) {
                        this._clearQueue();
                        this._clearFileInputValue();
                    } else {
                        // Throws dom exception if value is different than an empty string or null
                        throw new Error("Dam.ChunkFileUpload accepts a filename, which may only be programmatically " +
                            "set to the empty string.");
                    }
                },
                get: function() {
                    var item = (this._uploadQueue) ? this._getQueueItem(0) : null;

                    // The first selected filename, or the empty string if no files are selected.
                    return (item) ? "C:\\fakepath\\" + item.file.name : "";
                }
            },

            /**
             The names of the currently selected files.
             When {@link Dam.ChunkFileUpload#multiple} is <code>false</code>, this will be an array of length 1.
             @type {Array.<String>}
             @memberof Dam.ChunkFileUpload#
             */
            "values": {
                validate: [
                    Coral.validate.valueMustChange,
                    function(values) {
                        return Array.isArray(values);
                    }
                ],
                set: function(values) {
                    if (values.length) {
                        this.value = values[0];
                    } else {
                        this.value = "";
                    }
                },
                get: function() {
                    var values = this._uploadQueue.map(function(item) {
                        return "C:\\fakepath\\" + item.file.name;
                    });

                    if (values.length && !this.multiple) {
                        values = [ values[0] ];
                    }

                    return values;
                }
            },

            /**
             Reference to a space delimited set of ids for the HTML elements that provide a label for the formField.
             Implementers should override this method to ensure that the appropriate descendant elements are labelled
             using the <code>aria-labelledby</code> attribute.
             This will ensure that the component is properly identified for accessibility purposes.
             It reflects the <code>aria-labelledby</code> attribute to the DOM.
             @type {?String}
             @default null
             @htmlattribute labelledby
             @memberof Dam.ChunkFileUpload#
             */
            labelledBy: {
                attribute: "labelledby",
                transform: Coral.transform.string,
                get: function() {
                    return this._getLabellableElement().getAttribute("aria-labelledby");
                },
                set: function() {
                    // The specified labelledBy property.
                    var labelledBy = this.labelledBy;

                    // An array of element ids to label control, the last being the select button element id.
                    var ids = [];

                    var button = this.querySelector("[dam-chunkfileupload-select]");

                    if (button) {
                        ids.push(button.id);
                    }

                    // If a labelledBy property exists,
                    if (labelledBy) {
                        // prepend the labelledBy value to the ids array
                        ids.unshift(labelledBy);
                    }

                    // Set aria-labelledby attribute on the labellable element joining ids array into
                    // space-delimited list of ids.
                    this._elements.input.setAttribute("aria-labelledby", ids.join(" "));
                }
            },

            /**
             Array of additional parameters as key:value to send in addition of files.
             A parameter must contain a <code>name</code> key:value and optionally a <code>value</code> key:value.
             @type {Array.<Object>}
             @default []
             @memberof Dam.ChunkFileUpload#
             */
            "parameters": {
                default: function() {
                    return [];
                },
                attribute: null,
                validate: [
                    Coral.validate.valueMustChange,
                    function(newValue, oldValue) {
                        // Verify that every item has a name
                        return Array.isArray(newValue) && newValue.every(function(el) {
                            return el && el.name;
                        });
                    }
                ],
                sync: function() {
                    if (!this.async) {
                        Array.prototype.forEach.call(this.querySelectorAll('input[type="hidden"]'), function(input) {
                            input.parentNode.removeChild(input);
                        });

                        // Add extra parameters
                        this.parameters.forEach(function(param) {
                            var input = document.createElement("input");
                            input.type = "hidden";
                            input.name = param.name;
                            input.value = param.value;

                            this.appendChild(input);
                        }.bind(this));
                    }
                }
            },

            /**
             Whether files should be uploaded asynchronously via XHR or synchronously e.g. within a
             <code>&lt;form&gt;</code> tag. One option excludes the other. Setting a new <code>async</code> value
             removes all files from the queue.
             @type {Boolean}
             @default false
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "async": {
                default: false,
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                set: function(value) {
                    this._async = value;

                    // Sync extra parameters in case of form submission
                    if (!this._async) {
                        this._syncProp("parameters");
                    }

                    // Clear file selection
                    if (this._uploadQueue) {
                        this._clearQueue();
                        this._clearFileInputValue();
                    }
                }
            },

            /**
             The URL where the upload request should be sent. When used within a <code>&lt;form&gt;</code> tag to upload
             synchronously, the action of the form is used. If an element is clicked that has a
             <code>[dam-chunkfileupload-submit]</code> attribute as well as a <code>[formaction]</code> attribute, the
             action of the clicked element will be used. Set this property before calling
             {@link Dam.ChunkFileUpload#upload} to reset the action set by a click.
             @type {String}
             @default ""
             @htmlattribute action
             @memberof Dam.ChunkFileUpload#
             */
            "action": {
                default: "",
                attribute: "action",
                transform: Coral.transform.string,
                attributeTransform: Coral.transform.string,
                set: function(action) {
                    this._action = action;
                    this.setAttribute("action", action);
                    // Reset button action as action was set explcitly
                    this._buttonAction = null;
                },
                get: function() {
                    return this.getAttribute("action");
                }
            },

            /**
             The HTTP method to use when uploading files asynchronously. When used within a <code>&lt;form&gt;</code>
             tag to upload synchronously, the method of the form is used. If an element is clicked that has a
             <code>[dam-chunkfileupload-submit]</code> attribute as well as a <code>[formmethod]</code> attribute, the
             method of the clicked element will be used. Set this property before calling
             {@link Dam.ChunkFileUpload#upload} to reset the method set by a click.
             @type {Dam.ChunkFileUpload.method}
             @default Dam.ChunkFileUpload.method.POST
             @htmlattribute method
             @memberof Dam.ChunkFileUpload#
             */
            "method": {
                default: method.POST,
                transform: transformMethod,
                validate: [
                    Coral.validate.valueMustChange,
                    isValidMethod
                ],
                set: function(value) {
                    this._method = value;

                    // Reset button method as method was set explcitly
                    this._buttonMethod = null;
                }
            },

            /**
             Whether more than one file can be chosen at the same time to upload.
             @type {Boolean}
             @default false
             @htmlattribute multiple
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "multiple": Coral.property.proxy({
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr,
                path: "_elements.input.multiple"
            }),

            /**
             File size limit in bytes for one file. The value of 0 indicates unlimited, which is also the default.
             @type {Number}
             @htmlattribute sizelimit
             @default 0
             @memberof Dam.ChunkFileUpload#
             */
            "sizeLimit": {
                default: 0,
                attribute: "sizelimit",
                transform: Coral.transform.number,
                attributeTransform: Coral.transform.number
            },

            /**
             MIME types allowed for uploading (proper MIME types, wildcard '*' and file extensions are supported).
             To specify more than one value, separate the values with a comma
             (e.g. <code>&lt;input accept="audio/*,video/*,image/*" /&gt;</code>.
             @type {String}
             @default ""
             @htmlattribute accept
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "accept": Coral.property.proxy({
                reflectAttribute: true,
                path: "_elements.input.accept"
            }),

            /**
             Whether the upload should start immediately after file selection.
             @type {Boolean}
             @default false
             @htmlattribute autostart
             @htmlattributereflected
             @memberof Dam.ChunkFileUpload#
             */
            "autoStart": {
                default: false,
                attribute: "autostart",
                reflectAttribute: true,
                transform: Coral.transform.boolean,
                attributeTransform: Coral.transform.booleanAttr
            },

            /**
             Files waiting impatiently to be uploaded.
             @readonly
             @default []
             @type {Array.<Object>}
             @memberof Dam.ChunkFileUpload#
             */
            "uploadQueue": {
                attribute: null,
                set: function() {}
            }
        },

        // focus on next element sibling if exists
        // else focus on first child of the parent node if exists
        _focusNextItem: function(event) {
            if (this.nextElementSibling) {
                this.nextElementSibling.focus();
            } else if (this.parentNode.firstChild) {
                this.parentNode.firstChild.focus();
            }
        },

        // focus on previous element sibling if exists
        // else focus on last child of the parent node if exists
        _focusPreviousItem: function(event) {
            if (this.previousElementSibling) {
                this.previousElementSibling.focus();
            } else if (this.parentNode.lastChild) {
                this.parentNode.lastChild.focus();
            }
        },

        // focus on first child of the parent node if exists
        _focusFirstItem: function(event) {
            if (this.parentNode.firstChild) {
                this.parentNode.firstChild.focus();
            }
        },

        // focus on last child of the parent node if exists
        _focusLastItem: function(event) {
            if (this.parentNode.lastChild) {
                this.parentNode.lastChild.focus();
            }
        },

        _onButtonFocusIn: function(event) {
            // Get the input
            var input = this._elements.input;

            // Get the button
            var button = event.matchedTarget;

            // Move the input to after the button
            // This lets the next focused item be the correct one according to tab order
            button.parentNode.insertBefore(input, button.nextElementSibling);

            // Make sure the input gets focused on FF
            window.setTimeout(function() {
                input.focus();
            }, 100);
        },

        _onInputFocusIn: function(event) {
            var button = this.querySelector("[dam-fileupload-select]");
            if (button) {
                // Remove from the tab order so shift+tab works
                button.tabIndex = -1;

                // So shifting focus backwards with screen reader doesn't create a focus trap
                button.setAttribute("aria-hidden", true);

                // Mark the button as focused
                button.classList.add("is-focused");
            }
        },

        _onInputFocusOut: function(event) {
            // Unmark all the focused buttons
            var button = this.querySelector("[dam-fileupload-select].is-focused");
            button.classList.remove("is-focused");

            // Wait a frame so that shifting focus backwards with screen reader doesn't create a focus trap
            requestAnimationFrame(function() {
                button.tabIndex = 0;
                // @a11y: aria-hidden is removed to prevent focus trap when navigating backwards using a screen reader's
                // virtual cursor
                button.removeAttribute("aria-hidden");
            });
        },

        _onAbortFileClick: function(event) {
            if (!this.async) {
                throw new Error("Dam.ChunkFileUpload does not support aborting file(s) upload on synchronous mode.");
            }

            // Get file to abort
            var fileName = event.target.getAttribute("dam-fileupload-abortfile");
            if (fileName) {
                this._abortFile(fileName);
            }
        },

        _onRemoveFileClick: function(event) {
            if (!this.async) {
                throw new Error("Dam.ChunkFileUpload does not support removing a file from the queue " +
                    "on synchronous mode.");
            } else {
                // Get file to remove
                var fileName = event.target.getAttribute("dam-fileupload-removefile");
                if (fileName) {
                    this._clearFile(fileName);
                }
            }
        },

        _onUploadFileClick: function(event) {
            if (!this.async) {
                throw new Error("Dam.ChunkFileUpload does not support uploading a file from the queue on " +
                    "synchronous mode.");
            }

            // Get file to upload
            var fileName = event.target.getAttribute("dam-fileupload-uploadfile");
            if (fileName) {
                this.upload(fileName);
            }
        },

        _onDragAndDrop: function(event) {
            // Set dragging classes
            if (event.type === "dragenter" || event.type === "dragover") {
                this._addDragClass();
            } else if (event.type === "dragleave" || event.type === "drop") {
                this._removeDragClass();
            }

            this.trigger("dam-fileupload:" + event.type);
        },

        _addDragClass: function() {
            clearTimeout(this._removeClassTimeout);
            this._removeClassTimeout = setTimeout(this._doAddDragClass, 10);
        },

        _doAddDragClass: function() {
            this.classList.add("is-dragging");

            var dropZone = this.querySelector("[dam-fileupload-dropzone]");
            if (dropZone) {
                dropZone.classList.add("is-dragging");
            }

            // Put the input on top to enable file drop
            this._elements.input.classList.remove("is-unselectable");
        },

        _removeDragClass: function() {
            clearTimeout(this._removeClassTimeout);
            this._removeClassTimeout = setTimeout(this._doRemoveDragClass, 10);
        },

        _doRemoveDragClass: function() {
            this.classList.remove("is-dragging");

            var dropZone = this.querySelector("[dam-fileupload-dropzone]");
            if (dropZone) {
                dropZone.classList.remove("is-dragging");
            }

            // Disable user interaction with the input
            this._elements.input.classList.add("is-unselectable");
        },

        _onSubmitButtonClick: function(event) {
            var target = event.matchedTarget;

            // Override or reset the action/method given the button's configuration
            this._buttonAction = target.getAttribute("formaction") || null;

            // Make sure the method provided by the button is valid
            var buttonMethod = transformMethod(target.getAttribute("formmethod"));
            this._buttonMethod = buttonMethod && isValidMethod(buttonMethod) ? buttonMethod : null;

            // Start the file upload
            this.upload();
        },

        _onTargetInputChange: function(event) {
            var targetInput = this._getTargetChangeInput();
            // if the targetInput is null we still call _onInputChange to be backwards compatible
            if (targetInput === event.target || targetInput === null) {
                // we call _onInputChange since the target matches
                this._onInputChange(event);
            }
        },

        _onFormReset: function(event) {
            if (event.target.contains(this)) {
                this.reset();
            }
        },

        _onInputChange: function(event) {
            // Stop the current event
            event.stopPropagation();

            if (this.disabled) {
                return;
            }

            var self = this;
            var files = [];
            var items = [];

            // Retrieve files for select event
            if (event.target.files && event.target.files.length) {
                this._clearQueue();
                files = event.target.files;

                // Verify if multiple file upload is allowed
                if (!this.multiple) {
                    files = [ files[0] ];
                }
            // Retrieve files for drop event
            } else if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
                this._clearQueue();
                files = event.dataTransfer.files;

                // Verify if multiple file upload is allowed
                if (!this.multiple) {
                    files = [ files[0] ];
                }
            } else {
                return;
            }


            // Initialize items
            for (var i = 0; i < files.length; i++) {
                items.push(new Dam.ChunkFileUpload.Item(files[i]));
            }

            // Verify if file is allowed to be uploaded and trigger events accordingly
            items.forEach(function(item) {
                // If file is not found in uploadQueue using filename
                if (!self._getQueueItemByFilename(item.file.name)) {
                    // Check file size
                    if (self.sizeLimit && item.file.size > self.sizeLimit) {
                        self.trigger("dam-fileupload:filesizeexceeded", {
                            item: item
                        });
                    // Check mime type
                    } else if (self.accept && !item._isMimeTypeAllowed(self.accept)) {
                        self.trigger("dam-fileupload:filemimetyperejected", {
                            item: item
                        });
                    } else {
                        // Add item to queue
                        self._uploadQueue.push(item);

                        self.trigger("dam-fileupload:fileadded", {
                            item: item
                        });
                    }
                }
            });

            if (this.autoStart) {
                this.upload();
            }

            // Explicitly re-emit the change event
            this.trigger("change");

            // Clear file input once files are added to the queue to make sure next file selection will trigger a
            // change event
            if (this.async) {
                this._clearFileInputValue();
            }
        },

        _setElementState: function() {
            Array.prototype.forEach.call(this.querySelectorAll(
                "[dam-fileupload-select]," +
                "[dam-fileupload-dropzone]," +
                "[dam-fileupload-submit]," +
                "[dam-fileupload-clear]," +
                "[dam-fileupload-abort]," +
                "[dam-fileupload-abortfile]," +
                "[dam-fileupload-removefile]," +
                "[dam-fileupload-uploadfile]"
            ), function(item) {
                item.invalid = this.invalid;
                item.disabled = this.disabled;
                item.required = this.required;
                item.readOnly = this.readOnly;
            }.bind(this));
        },

        _clearQueue: function() {
            this._uploadQueue.slice().forEach(function(item) {
                this._clearFile(item.file.name);
            }.bind(this));
        },

        _clearFileInputValue: function() {
            this._elements.input.value = "";
        },

        _clearFile: function(filename) {
            var item = this._getQueueItemByFilename(filename);
            if (item) {
                // Abort file upload
                this._abortFile(filename);

                // Remove file from queue
                this._uploadQueue.splice(this._getQueueIndex(filename), 1);

                this.trigger("dam-fileupload:fileremoved", {
                    item: item
                });
            }
        },

        _uploadFile: function(filename) {
            var item = this._getQueueItemByFilename(filename);
            if (item) {
                this._abortFile(filename);
                this._ajaxUpload(item);
            }
        },

        _showFileDialog: function() {
            // Show the dialog
            // This ONLY works when the call stack traces back to another click event!
            this._elements.input.click();
        },

        _abortFile: function(filename) {
            var item = this._getQueueItemByFilename(filename);
            if (item && item._xhr) {
                item._xhr.abort();
                item._xhr = null;
            }
        },

        /**
         Uploads the given filename, or all the files into the queue. It accepts extra parameters that are sent with the
         file.
         @param {String} [filename]
         The name of the file to upload.
         */
        upload: function(filename) {
            if (!this.async) {
                if (typeof filename === "string") {
                    throw new Error("Dam.ChunkFileUpload does not support uploading a file from the queue on " +
                        "synchronous mode.");
                }

                var form = this.closest("form");
                if (!form) {
                    form = document.createElement("form");
                    form.method = this.method.toLowerCase();
                    form.enctype = "multipart/form-data";
                    form.action = this.action;
                    form.hidden = true;

                    form.appendChild(this._elements.input);

                    Array.prototype.forEach.call(this.querySelectorAll('input[type="hidden"]'), function(input) {
                        form.appendChild(input);
                    });

                    // Make sure the form is connected before submission
                    this.appendChild(form);
                }

                var input = document.createElement("input");
                input.type = "hidden";
                input.name = "_charset_";
                input.value = "utf-8";

                form.submit();
            } else {
                if (typeof filename === "string") {
                    this._uploadFile(filename);
                } else {
                    var self = this;
                    self._uploadQueue.forEach(function(item) {
                        self._abortFile(item.file.name);
                        self._ajaxUpload(item);
                    });
                }
            }
        },

        /**
         Abort upload of a given file or all files in the queue.
         @param {String} [filename]
         The filename of the file to abort. If a filename is not provided, all files will be aborted.
         */
        abort: function(filename) {
            if (!this.async) {
                throw new Error("Dam.ChunkFileUpload does not support aborting file(s) upload on synchronous mode.");
            }

            if (typeof filename === "string") {
                // Abort a single file
                this._abortFile(filename);
            } else {
                // Abort all files
                var self = this;
                self._uploadQueue.forEach(function(item) {
                    self._abortFile(item.file.name);
                });
            }
        },

        /**
         Resets the <code>value</code> to the initial value.
         */
        reset: function() {
            // since the 'value' property is not reflected, form components use it to restore the initial value. When a
            // component has support for values, this method needs to be overwritten
            this.value = Coral.transform.string(this.getAttribute("value"));
        },

        /**
         Remove a file or all files from the upload queue.
         @param {String} [filename]
         The filename of the file to remove. If a filename is not provided, all files will be removed.
         */
        clear: function(filename) {
            if (!this.async) {
                if (typeof filename === "string") {
                    throw new Error("Dam.ChunkFileUpload does not support removing a file from the queue on " +
                        "synchronous mode.");
                }
                this._clearQueue();
                this._clearFileInputValue();
            } else {
                if (typeof filename === "string") {
                    this._clearFile(filename);
                } else {
                    this._clearQueue();
                }
            }
        },

        _getLabellableElement: function() {
            return this;
        },

        _getQueueItemByFilename: function(filename) {
            return this._getQueueItem(this._getQueueIndex(filename));
        },

        _getQueueItem: function(index) {
            return index > -1 ? this._uploadQueue[index] : null;
        },

        _getQueueIndex: function(filename) {
            var index = -1;
            this._uploadQueue.some(function(item, i) {
                if (item.file.name === filename) {
                    index = i;
                    return true;
                }
            });
            return index;
        },

        _getTargetChangeInput: function() {
            return this._elements.input;
        },

        _positionInputOnDropZone: function() {
            var input = this._elements.input;
            var dropZone = this.querySelector("[dam-fileupload-dropzone]");

            if (dropZone) {
                var size = dropZone.getBoundingClientRect();

                input.style.top = parseInt(dropZone.offsetTop, 10) + "px";
                input.style.left = parseInt(dropZone.offsetLeft, 10) + "px";
                input.style.width = parseInt(size.width, 10) + "px";
                input.style.height = parseInt(size.height, 10) + "px";
            } else {
                input.style.width = "0";
                input.style.height = "0";
            }
        },

        _initialize: function() {
            this._uploadQueue = [];

            this._doAddDragClass = this._doAddDragClass.bind(this);
            this._doRemoveDragClass = this._doRemoveDragClass.bind(this);
            this._positionInputOnDropZone = this._positionInputOnDropZone.bind(this);

            Coral.commons.addResizeListener(this, this._positionInputOnDropZone);

            var button = this.querySelector("[dam-fileupload-select]");

            if (button) {
                button.id = button.id || Coral.commons.getUID();
            }

            // If no labelledby is specified, ensure input is at labelledby the select button
            this._queueSync([ "labelledBy" ]);

            // Reposition the input under the specified dropzone
            this._observer = new MutationObserver(this._positionInputOnDropZone);
            this._observer.observe(this, {
                childList: true,
                attributes: true,
                attributeFilter: [ "dam-fileupload-dropzone" ],
                subtree: true
            });
        },

        _render: function() {
            // Fetch additional parameters if any
            var parameters = [];
            Array.prototype.forEach.call(this.querySelectorAll('input[type="hidden"]'), function(input) {
                parameters.push({
                    name: input.name,
                    value: input.value
                });
            });
            this.parameters = parameters;

            // Remove the input if it's already there
            // A fresh input is preferred to value = '' as it may not work in all browsers
            var input = this.querySelector('[handle="input"]');
            if (input) {
                input.parentNode.removeChild(input);
            }

            // Remove the object if it's already there
            var object = this.querySelector("object");
            if (object) {
                object.parentNode.removeChild(object);
            }

            // Add the input to the component
            this.appendChild(template.call(this._elements));
            if (this.firstChild.classList.contains("_coral-Menu-item")) {
                var inputLabel = this.querySelector("coral-list-item-content").innerText;
                this.querySelector(".dam-ChunkFileUpload-input").setAttribute("aria-label", inputLabel);
            }
        },

        isInitialised: false,

        initialize: function() {
            this.isInitialised = true;
            this._setAdditionalProperties();
        },

        _setAdditionalProperties: function() {
            var self = this;

            for (var prop in this.additionalProperties) {
                var attr = self.getAttribute(prop);
                if (attr === "true" || attr === "TRUE") {
                    self[prop] = true;
                } else if (attr === "false" || attr === "FALSE") {
                    self[prop] = false;
                } else {
                    self[prop] = parseInt(self.getAttribute(prop));
                }
            }
        },

        _ajaxUpload: function(item, fileParameters) {
            var self = this;

            return function() {
                var def = $.Deferred();
                if (item.isCancelled && item.isCancelled === true) {
                    def.resolve();
                    return def;
                }
                self.parameters = self.parameters ? self.parameters : [];
                // We merge the global parameters with the specific file parameters and send them all together
                var parameters = self.parameters.concat(item.parameters);
                if (!self._canChunkedUpload(item)) {
                    var action = self._buttonAction || self.action;
                    var requestMethod = self._buttonMethod ? self._buttonMethod.toUpperCase() : self.method;

                    var formData = new FormData();

                    parameters.forEach(function(additionalParameter) {
                        formData.append(additionalParameter.name, additionalParameter.value);
                    });
                    var fileName = item.name;
                    formData.append("_charset_", "utf-8");
                    formData.append(self.dataset.fileNameParameter || "fileName", fileName);
                    formData.append(self.name, item._originalFile);

                    // Store the XHR on the item itself
                    item._xhr = new XMLHttpRequest();

                    // Opening before being able to set response type to avoid IE11 InvalidStateError
                    item._xhr.open(requestMethod, action);

                    // CQ-96525:Add streaming upload header in file upload UI
                    if (self.getAttribute("data-streaming-upload") === "true") {
                        item._xhr.setRequestHeader("Sling-uploadmode", "stream");
                    }

                    // Reflect specific xhr properties
                    item._xhr.timeout = item.timeout;
                    item._xhr.responseType = item.responseType;
                    item._xhr.withCredentials = item.withCredentials;

                    XHR_EVENT_NAMES.forEach(function(name) {
                        // Progress event is the only event among other ProgressEvents that can trigger multiple times.
                        // Hence it's the only one that gives away usable progress information.
                        var isProgressEvent = (name === "progress");
                        (isProgressEvent ? item._xhr.upload : item._xhr).addEventListener(name, function(event) {
                            var detail = {
                                item: item,
                                action: action,
                                method: requestMethod
                            };

                            if (isProgressEvent) {
                                detail.lengthComputable = event.lengthComputable;
                                detail.loaded = event.loaded;
                                detail.total = event.total;
                            }

                            self.trigger("dam-fileupload:" + name, detail);
                        });
                    });

                    item._xhr.send(formData);

                    item._xhr.onload = function() {
                        def.resolve();
                    };
                    item._xhr.onabort = function() {
                        def.resolve();
                    };
                    item._xhr.onerror = function() {
                        def.resolve();
                    };
                } else {
                    self.resolve = def.resolve;
                    item.fileParameters = fileParameters;
                    self._startChunkedUpload(item);
                }
                return def;
            };
        },

        /**
    	Upload a file item in chunks.
    	@param {Object} item
    	Object representing a file item
    	*/
        _startChunkedUpload: function(item) {
            this._resumeChunkedUpload(item, 0);
        },

        /**
        Resumes the upload of a file item from offset.

        @param {Object} item
        Object representing a file item
        @param {Number} offset
        Object representing a file item
        */
        _resumeChunkedUpload: function(item, offset) {
            var self = this;
            if (this._canChunkedUpload(item) === false) {
                throw "cannot start chunk upload on [" + item.file.name + "]";
            }
            item._xhr = new XMLHttpRequest();
            var upload = item._xhr.upload;

            // TODO : encoding of special characters in file names
            var file = item._originalFile;
            var fileName = item.name;
            var f = new FormData();
            // Custom file and file name parameter
            var sliceMethod = this._getFileSliceMethod(file);
            var chunk = file[sliceMethod](offset, offset + this.chunkSize);
            if (self.dataset.fileNameParameter) {
                f.append(self.dataset.fileNameParameter || "fileName", fileName);
                f.append(self.name + "@Offset", offset);
                f.append(self.name + "@Length", file.size);
                if (item["parameters"] !== null && item["parameters"] !== undefined) {
                    item.parameters.forEach(function(additionalParam) {
                        f.append(additionalParam.name, additionalParam.value);
                    });
                }
                item._xhr.addEventListener("load", function(e) {
                    self._onChunkUploadLoad(e, item, offset, chunk);
                }, false);
                upload.addEventListener("progress", function(e) {
                    //   self._onChunkUploadProgress(e, item, offset, chunk);
                }, false);
                item._xhr.addEventListener("loadstart", function(e) {
                    self._onChunkUploadLoadStart(e, item, offset, chunk);
                }, false);

                item._xhr.addEventListener("error", function(e) {
                    self._onChunkUploadError(e, item, offset, chunk);
                }, false);
                item._xhr.addEventListener("timeout", function(e) {
                    self._onChunkUploadTimeout(e, item, offset, chunk);
                }, false);
                item._xhr.addEventListener("abort", function(e) {
                    self._onChunkUploadCanceled(e, item, offset, chunk);
                }, false);

                f.append("_charset_", "utf-8");
                f.append("chunk@Length", chunk.size);
                f.append(self.name, chunk);
                item._xhr.open("POST", self.action + "?:ck=" +
                    new Date().getTime(), true);

                // TODO:CQ-96807:Integrate chunked upload with streaming upload
                if (self.getAttribute("data-streaming-upload") === "true") {
                    item._xhr.setRequestHeader("Sling-uploadmode", "stream");
                }

                item._xhr.send(f);
            }
        },

        /**
        Query chunk upload at the url.

        @param {String} url
        The url to query chunk upload
        @param {Object} item
        Object representing a file item. it is passed in
        event listener callbacks
        */
        _queryChunkedUpload: function(url, item) {
            var self = this;
            var xhr = new XMLHttpRequest();
            xhr.addEventListener("load", function(e) {
                self._onQueryChunkUploadLoad(e, item);
            }, false);
            xhr.addEventListener("error", function(e) {
                self._onQueryChunkUploadError(e, item);
            }, false);
            xhr.addEventListener("timeout", function(e) {
                self._onQueryChunkUploadError(e, item);
            }, false);
            xhr.addEventListener("abort", function(e) {
                self._onQueryChunkUploadError(e, item);
            }, false);

            xhr.open("GET", url + "?:ck=" + new Date().getTime() +
                "&_charset_=utf-8", true);
            xhr.send();
        },

        /**
         * Deletes chunks at url. No-op if no chunks are present in url.
         */
        _deleteChunkedUpload: function(url, item) {
            var self = this;
            var xhr = new XMLHttpRequest();
            var f = new FormData();
            f.append(":operation", "delete");
            f.append(":applyToChunks", "true");
            f.append("_charset_", "utf-8");

            xhr.addEventListener("load", function(e) {
                self._onDeleteChunkUploadLoad(e, item);
            }, false);
            xhr.addEventListener("error", function(e) {
                self._onDeleteChunkUploadError(e, item);
            }, false);
            xhr.addEventListener("timeout", function(e) {
                self._onDeleteChunkUploadError(e, item);
            }, false);
            xhr.addEventListener("abort", function(e) {
                self._onDeleteChunkUploadError(e, item);
            }, false);

            xhr.open("POST", url + "?:ck=" + new Date().getTime(), true);
            xhr.send(f);
        },

        /* * @ignore */
        _onQueryChunkUploadLoad: function(e, item) {
            var self = this;
            var request = e.target;
            if (request.readyState === 4) {
                if (_g.HTTP.isOkStatus(request.status)) {
                    self.trigger("dam-chunkfileupload:querysuccess", {
                        item: item,
                        originalEvent: e,
                        fileUpload: this
                    });
                } else {
                    this._onQueryChunkUploadError(e, item);
                }
            }
        },

        /* * @ignore */
        _onQueryChunkUploadError: function(e, item) {
            var self = this;
            var request = e.target;
            self.trigger("dam-chunkfileupload:queryerror", {
                item: item,
                originalEvent: e,
                message: request.responseText,
                fileUpload: this
            });
        },

        /* * @ignore */
        _onDeleteChunkUploadLoad: function(e, item) {
            var self = this;
            var request = e.target;
            if (request.readyState === 4) {
                if (_g.HTTP.isOkStatus(request.status)) {
                    self.trigger("dam-chunkfileupload:deletesuccess", {
                        item: item,
                        originalEvent: e,
                        fileUpload: this
                    });
                } else {
                    this._onDeleteChunkUploadError(e, item);
                }
            }
        },

        /* * @ignore */
        _onDeleteChunkUploadError: function(e, item) {
            var request = e.target;
            this.trigger({
                type: "dam-chunkfileupload:deleteerror",
                item: item,
                originalEvent: e,
                message: request.responseText,
                fileUpload: this
            });
        },


        _onChunkUploadLoad: function(e, item, offset, chunk) {
            var self = this;
            var request = e.target;
            if (request.readyState === 4) {
                self._internalOnChunkUploadLoad(e, item, offset, chunk,
                    request.status, request.responseText);
            }
        },

        /* * @ignore */
        _internalOnChunkUploadLoad: function(e, item, offset, chunk, requestStatus, responseText) {
            var self = this;
            if (_g.HTTP.isOkStatus(requestStatus)) {
                self.trigger("dam-chunkfileupload:progress", {
                    offset: offset,
                    chunk: chunk,
                    item: item,
                    originalEvent: e,
                    fileUpload: this
                });
                if (offset + chunk.size === item.file.size) {
                    self.trigger("dam-chunkfileupload:loadend", {
                        item: item,
                        originalEvent: e,
                        fileUpload: this
                    });
                    self.resolve();
                } else {
                    this._resumeChunkedUpload(item, offset + chunk.size);
                }
            } else {
                self.trigger("dam-chunkfileupload:error", {
                    offset: offset,
                    chunk: chunk,
                    item: item,
                    originalEvent: e,
                    message: responseText,
                    fileUpload: this
                });
                self.resolve();
            }
        },

        /**
         * Returns true if chunk upload can be used for file item.
         */
        _canChunkedUpload: function(item) {
            if ( // this._useHTML5 === true &&
                this.chunkUploadSupported === true && item.file.size > this.chunkUploadMinFileSize && window.FormData) {
                try {
                    this._getFileSliceMethod(item._originalFile);
                } catch (err) {
                    return false;
                }
                return true;
            }
            return false;
        },


        /**
     	Cancel uploaded chunck of a file item

        @param {Object} item
        Object representing a file item
        */
        _cancelChunckedUpload: function(item) {
            var self = this;
            if (item.isPaused && item.isPaused === true) {
                self.resolve();
            }
            item.isPaused = false;
            item._xhr.abort();
        },

        /**
     	Pause uploaded chunck of a file item

        @param {Object} item
        Object representing a file item
        */
        _pauseChunckedUpload: function(item) {
            item.isPaused = true;
            item._xhr.abort();
        },

        /**
         * Returns the file slice method that is applicable based on the browser
         * @param file
         * @return {string}
         * @private
         */
        _getFileSliceMethod: function(file) {
            if ("mozSlice" in file) {
                return "mozSlice";
            } else if ("webkitSlice" in file) {
                return "webkitSlice";
            } else if ("slice" in file) {
                return "slice";
            } else {
                // file slice is not supported on the environment
                // use a fallback mechanism
                throw new Error("'Slicing file' operation not supported");
            }
        },

        cancel: function(item) {
            this.uploadQueue.splice(this._getQueueIndex(item.name), 1);
            item.isCancelled = true;
            this.trigger("dam-fileupload:abort", {
                item: item
            });
        },

        pause: function(item) {
            this.trigger("dam-chunkfileupload:pause", {
                item: item
            });
        },

        resume: function(item) {
            item.isPaused = false;
            this.trigger("dam-chunkfileupload:resume", {
                item: item
            });
        },

        /* * @ignore */
        _onChunkUploadProgress: function(e, item, offset, chunk) {
            var self = this;
            // Update progress bar
            self.trigger("dam-chunkfileupload:progress", {
                item: item,
                offset: offset,
                chunk: chunk,
                originalEvent: e,
                fileUpload: this
            });
        },

        /* * @ignore */
        _onChunkUploadError: function(e, item, offset, chunk) {
            var self = this;

            self.trigger("dam-chunkfileupload:error", {
                offset: offset,
                chunk: chunk,
                item: item,
                originalEvent: e,
                fileUpload: this
            });
        },

        /* * @ignore */
        _onChunkUploadTimeout: function(e, item, offset, chunk) {
            var self = this;

            self.trigger("dam-chunkfileupload:timeout", {
                offset: offset,
                chunk: chunk,
                item: item,
                originalEvent: e,
                fileUpload: this
            });
        },


        /* * @ignore */
        _onChunkUploadLoadStart: function(e, item, offset, chunk) {
            var self = this;
            self.trigger("dam-chunkfileupload:loadstart", {
                offset: offset,
                chunk: chunk,
                item: item,
                originalEvent: e,
                fileUpload: this
            });
        },

        /* * @ignore */
        _onChunkUploadCanceled: function(e, item, offset, chunk) {
            var self = this;
            if (!(item.isPaused && item.isPaused === true)) {
                self.resolve();
            }
            self.trigger("dam-chunkfileupload:cancel", {
                offset: offset,
                chunk: chunk,
                item: item,
                originalEvent: e,
                fileUpload: this
            });
        }

    });

    // Expose enumerations
    Dam.ChunkFileUpload.method = method;
}(Granite.$));

(function() {
    "use strict";

    var Dam = window.Dam = window.Dam || {};
    Dam.ChunkFileUpload = Dam.ChunkFileUpload || {};

    /**
     Response types.
     @enum {String}
     @memberof Dam.ChunkFileUpload.Item
     */
    var responseType = {
        /** String type. */
        TEXT: "text",
        /** Array buffer type. */
        ARRAY_BUFFER: "arraybuffer",
        /** Blob type. */
        BLOB: "blob",
        /** Document type. */
        DOCUMENT: "document",
        /** JavaScript object, parsed from a JSON string returned by the server. */
        JSON: "json"
    };

    var MIME_TYPE_REGEXP = /(.+)\/(.+)$/; // eg text/plain
    var FILE_EXTENSION_REGEXP = /\.(.+)$/; // eg .txt
    var SHORTCUT_REGEXP = /.*/; // eg text
    var MIME_TYPES = {
        ".123": "application/vnd.lotus-1-2-3",
        ".3dml": "text/vnd.in3d.3dml",
        ".3g2": "video/3gpp2",
        ".3gp": "video/3gpp",
        ".a": "application/octet-stream",
        ".aab": "application/x-authorware-bin",
        ".aac": "audio/x-aac",
        ".aam": "application/x-authorware-map",
        ".aas": "application/x-authorware-seg",
        ".abw": "application/x-abiword",
        ".acc": "application/vnd.americandynamics.acc",
        ".ace": "application/x-ace-compressed",
        ".acu": "application/vnd.acucobol",
        ".acutc": "application/vnd.acucorp",
        ".adp": "audio/adpcm",
        ".aep": "application/vnd.audiograph",
        ".afm": "application/x-font-type1",
        ".afp": "application/vnd.ibm.modcap",
        ".ai": "application/postscript",
        ".aif": "audio/x-aiff",
        ".aifc": "audio/x-aiff",
        ".aiff": "audio/x-aiff",
        ".air": "application/vnd.adobe.air-application-installer-package+zip",
        ".ami": "application/vnd.amiga.ami",
        ".apk": "application/vnd.android.package-archive",
        ".application": "application/x-ms-application",
        ".apr": "application/vnd.lotus-approach",
        ".asc": "application/pgp-signature",
        ".asf": "video/x-ms-asf",
        ".asm": "text/x-asm",
        ".aso": "application/vnd.accpac.simply.aso",
        ".asx": "video/x-ms-asf",
        ".atc": "application/vnd.acucorp",
        ".atom": "application/atom+xml",
        ".atomcat": "application/atomcat+xml",
        ".atomsvc": "application/atomsvc+xml",
        ".atx": "application/vnd.antix.game-component",
        ".au": "audio/basic",
        ".avi": "video/x-msvideo",
        ".aw": "application/applixware",
        ".azf": "application/vnd.airzip.filesecure.azf",
        ".azs": "application/vnd.airzip.filesecure.azs",
        ".azw": "application/vnd.amazon.ebook",
        ".bat": "application/x-msdownload",
        ".bcpio": "application/x-bcpio",
        ".bdf": "application/x-font-bdf",
        ".bdm": "application/vnd.syncml.dm+wbxml",
        ".bh2": "application/vnd.fujitsu.oasysprs",
        ".bin": "application/octet-stream",
        ".bmi": "application/vnd.bmi",
        ".bmp": "image/bmp",
        ".book": "application/vnd.framemaker",
        ".box": "application/vnd.previewsystems.box",
        ".boz": "application/x-bzip2",
        ".bpk": "application/octet-stream",
        ".btif": "image/prs.btif",
        ".bz": "application/x-bzip",
        ".bz2": "application/x-bzip2",
        ".c": "text/x-c",
        ".c4d": "application/vnd.clonk.c4group",
        ".c4f": "application/vnd.clonk.c4group",
        ".c4g": "application/vnd.clonk.c4group",
        ".c4p": "application/vnd.clonk.c4group",
        ".c4u": "application/vnd.clonk.c4group",
        ".cab": "application/vnd.ms-cab-compressed",
        ".car": "application/vnd.curl.car",
        ".cat": "application/vnd.ms-pki.seccat",
        ".cc": "text/x-c",
        ".cct": "application/x-director",
        ".ccxml": "application/ccxml+xml",
        ".cdbcmsg": "application/vnd.contact.cmsg",
        ".cdf": "application/x-netcdf",
        ".cdkey": "application/vnd.mediastation.cdkey",
        ".cdx": "chemical/x-cdx",
        ".cdxml": "application/vnd.chemdraw+xml",
        ".cdy": "application/vnd.cinderella",
        ".cer": "application/pkix-cert",
        ".cgm": "image/cgm",
        ".chat": "application/x-chat",
        ".chm": "application/vnd.ms-htmlhelp",
        ".chrt": "application/vnd.kde.kchart",
        ".cif": "chemical/x-cif",
        ".cii": "application/vnd.anser-web-certificate-issue-initiation",
        ".cil": "application/vnd.ms-artgalry",
        ".cla": "application/vnd.claymore",
        ".class": "application/java-vm",
        ".clkk": "application/vnd.crick.clicker.keyboard",
        ".clkp": "application/vnd.crick.clicker.palette",
        ".clkt": "application/vnd.crick.clicker.template",
        ".clkw": "application/vnd.crick.clicker.wordbank",
        ".clkx": "application/vnd.crick.clicker",
        ".clp": "application/x-msclip",
        ".cmc": "application/vnd.cosmocaller",
        ".cmdf": "chemical/x-cmdf",
        ".cml": "chemical/x-cml",
        ".cmp": "application/vnd.yellowriver-custom-menu",
        ".cmx": "image/x-cmx",
        ".cod": "application/vnd.rim.cod",
        ".com": "application/x-msdownload",
        ".conf": "text/plain",
        ".cpio": "application/x-cpio",
        ".cpp": "text/x-c",
        ".cpt": "application/mac-compactpro",
        ".crd": "application/x-mscardfile",
        ".crl": "application/pkix-crl",
        ".crt": "application/x-x509-ca-cert",
        ".csh": "application/x-csh",
        ".csml": "chemical/x-csml",
        ".csp": "application/vnd.commonspace",
        ".css": "text/css",
        ".cst": "application/x-director",
        ".csv": [ "text/csv", "application/vnd.ms-excel" ],
        ".cu": "application/cu-seeme",
        ".curl": "text/vnd.curl",
        ".cww": "application/prs.cww",
        ".cxt": "application/x-director",
        ".cxx": "text/x-c",
        ".daf": "application/vnd.mobius.daf",
        ".dataless": "application/vnd.fdsn.seed",
        ".davmount": "application/davmount+xml",
        ".dcr": "application/x-director",
        ".dcurl": "text/vnd.curl.dcurl",
        ".dd2": "application/vnd.oma.dd2+xml",
        ".ddd": "application/vnd.fujixerox.ddd",
        ".deb": "application/x-debian-package",
        ".def": "text/plain",
        ".deploy": "application/octet-stream",
        ".der": "application/x-x509-ca-cert",
        ".dfac": "application/vnd.dreamfactory",
        ".dic": "text/x-c",
        ".diff": "text/plain",
        ".dir": "application/x-director",
        ".dis": "application/vnd.mobius.dis",
        ".dist": "application/octet-stream",
        ".distz": "application/octet-stream",
        ".djv": "image/vnd.djvu",
        ".djvu": "image/vnd.djvu",
        ".dll": "application/x-msdownload",
        ".dmg": "application/octet-stream",
        ".dms": "application/octet-stream",
        ".dna": "application/vnd.dna",
        ".doc": "application/msword",
        ".docm": "application/vnd.ms-word.document.macroenabled.12",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ".dot": "application/msword",
        ".dotm": "application/vnd.ms-word.template.macroenabled.12",
        ".dotx": "application/vnd.openxmlformats-officedocument.wordprocessingml.template",
        ".dp": "application/vnd.osgi.dp",
        ".dpg": "application/vnd.dpgraph",
        ".dsc": "text/prs.lines.tag",
        ".dtb": "application/x-dtbook+xml",
        ".dtd": "application/xml-dtd",
        ".dts": "audio/vnd.dts",
        ".dtshd": "audio/vnd.dts.hd",
        ".dump": "application/octet-stream",
        ".dvi": "application/x-dvi",
        ".dwf": "model/vnd.dwf",
        ".dwg": "image/vnd.dwg",
        ".dxf": "image/vnd.dxf",
        ".dxp": "application/vnd.spotfire.dxp",
        ".dxr": "application/x-director",
        ".ecelp4800": "audio/vnd.nuera.ecelp4800",
        ".ecelp7470": "audio/vnd.nuera.ecelp7470",
        ".ecelp9600": "audio/vnd.nuera.ecelp9600",
        ".ecma": "application/ecmascript",
        ".edm": "application/vnd.novadigm.edm",
        ".edx": "application/vnd.novadigm.edx",
        ".efif": "application/vnd.picsel",
        ".ei6": "application/vnd.pg.osasli",
        ".elc": "application/octet-stream",
        ".eml": "message/rfc822",
        ".emma": "application/emma+xml",
        ".eol": "audio/vnd.digital-winds",
        ".eot": "application/vnd.ms-fontobject",
        ".eps": "application/postscript",
        ".epub": "application/epub+zip",
        ".es3": "application/vnd.eszigno3+xml",
        ".esf": "application/vnd.epson.esf",
        ".et3": "application/vnd.eszigno3+xml",
        ".etx": "text/x-setext",
        ".exe": "application/x-msdownload",
        ".ext": "application/vnd.novadigm.ext",
        ".ez": "application/andrew-inset",
        ".ez2": "application/vnd.ezpix-album",
        ".ez3": "application/vnd.ezpix-package",
        ".f": "text/x-fortran",
        ".f4v": "video/x-f4v",
        ".f77": "text/x-fortran",
        ".f90": "text/x-fortran",
        ".fbs": "image/vnd.fastbidsheet",
        ".fdf": "application/vnd.fdf",
        ".fe_launch": "application/vnd.denovo.fcselayout-link",
        ".fg5": "application/vnd.fujitsu.oasysgp",
        ".fgd": "application/x-director",
        ".fh": "image/x-freehand",
        ".fh4": "image/x-freehand",
        ".fh5": "image/x-freehand",
        ".fh7": "image/x-freehand",
        ".fhc": "image/x-freehand",
        ".fig": "application/x-xfig",
        ".fli": "video/x-fli",
        ".flo": "application/vnd.micrografx.flo",
        ".flv": "video/x-flv",
        ".flw": "application/vnd.kde.kivio",
        ".flx": "text/vnd.fmi.flexstor",
        ".fly": "text/vnd.fly",
        ".fm": "application/vnd.framemaker",
        ".fnc": "application/vnd.frogans.fnc",
        ".for": "text/x-fortran",
        ".fpx": "image/vnd.fpx",
        ".frame": "application/vnd.framemaker",
        ".fsc": "application/vnd.fsc.weblaunch",
        ".fst": "image/vnd.fst",
        ".ftc": "application/vnd.fluxtime.clip",
        ".fti": "application/vnd.anser-web-funds-transfer-initiation",
        ".fvt": "video/vnd.fvt",
        ".fzs": "application/vnd.fuzzysheet",
        ".g3": "image/g3fax",
        ".gac": "application/vnd.groove-account",
        ".gdl": "model/vnd.gdl",
        ".geo": "application/vnd.dynageo",
        ".gex": "application/vnd.geometry-explorer",
        ".ggb": "application/vnd.geogebra.file",
        ".ggt": "application/vnd.geogebra.tool",
        ".ghf": "application/vnd.groove-help",
        ".gif": "image/gif",
        ".gim": "application/vnd.groove-identity-message",
        ".gmx": "application/vnd.gmx",
        ".gnumeric": "application/x-gnumeric",
        ".gph": "application/vnd.flographit",
        ".gqf": "application/vnd.grafeq",
        ".gqs": "application/vnd.grafeq",
        ".gram": "application/srgs",
        ".gre": "application/vnd.geometry-explorer",
        ".grv": "application/vnd.groove-injector",
        ".grxml": "application/srgs+xml",
        ".gsf": "application/x-font-ghostscript",
        ".gtar": "application/x-gtar",
        ".gtm": "application/vnd.groove-tool-message",
        ".gtw": "model/vnd.gtw",
        ".gv": "text/vnd.graphviz",
        ".gz": "application/x-gzip",
        ".h": "text/x-c",
        ".h261": "video/h261",
        ".h263": "video/h263",
        ".h264": "video/h264",
        ".hbci": "application/vnd.hbci",
        ".hdf": "application/x-hdf",
        ".hh": "text/x-c",
        ".hlp": "application/winhlp",
        ".hpgl": "application/vnd.hp-hpgl",
        ".hpid": "application/vnd.hp-hpid",
        ".hps": "application/vnd.hp-hps",
        ".hqx": "application/mac-binhex40",
        ".htke": "application/vnd.kenameaapp",
        ".htm": "text/html",
        ".html": "text/html",
        ".hvd": "application/vnd.yamaha.hv-dic",
        ".hvp": "application/vnd.yamaha.hv-voice",
        ".hvs": "application/vnd.yamaha.hv-script",
        ".icc": "application/vnd.iccprofile",
        ".ice": "x-conference/x-cooltalk",
        ".icm": "application/vnd.iccprofile",
        ".ico": "image/x-icon",
        ".ics": "text/calendar",
        ".ief": "image/ief",
        ".ifb": "text/calendar",
        ".ifm": "application/vnd.shana.informed.formdata",
        ".iges": "model/iges",
        ".igl": "application/vnd.igloader",
        ".igs": "model/iges",
        ".igx": "application/vnd.micrografx.igx",
        ".iif": "application/vnd.shana.informed.interchange",
        ".imp": "application/vnd.accpac.simply.imp",
        ".ims": "application/vnd.ms-ims",
        ".in": "text/plain",
        ".ipk": "application/vnd.shana.informed.package",
        ".irm": "application/vnd.ibm.rights-management",
        ".irp": "application/vnd.irepository.package+xml",
        ".iso": "application/octet-stream",
        ".itp": "application/vnd.shana.informed.formtemplate",
        ".ivp": "application/vnd.immervision-ivp",
        ".ivu": "application/vnd.immervision-ivu",
        ".jad": "text/vnd.sun.j2me.app-descriptor",
        ".jam": "application/vnd.jam",
        ".jar": "application/java-archive",
        ".java": "text/x-java-source",
        ".jisp": "application/vnd.jisp",
        ".jlt": "application/vnd.hp-jlyt",
        ".jnlp": "application/x-java-jnlp-file",
        ".joda": "application/vnd.joost.joda-archive",
        ".jpe": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".jpg": "image/jpeg",
        ".jpgm": "video/jpm",
        ".jpgv": "video/jpeg",
        ".jpm": "video/jpm",
        ".js": "application/javascript",
        ".json": "application/json",
        ".kar": "audio/midi",
        ".karbon": "application/vnd.kde.karbon",
        ".kfo": "application/vnd.kde.kformula",
        ".kia": "application/vnd.kidspiration",
        ".kil": "application/x-killustrator",
        ".kml": "application/vnd.google-earth.kml+xml",
        ".kmz": "application/vnd.google-earth.kmz",
        ".kne": "application/vnd.kinar",
        ".knp": "application/vnd.kinar",
        ".kon": "application/vnd.kde.kontour",
        ".kpr": "application/vnd.kde.kpresenter",
        ".kpt": "application/vnd.kde.kpresenter",
        ".ksh": "text/plain",
        ".ksp": "application/vnd.kde.kspread",
        ".ktr": "application/vnd.kahootz",
        ".ktz": "application/vnd.kahootz",
        ".kwd": "application/vnd.kde.kword",
        ".kwt": "application/vnd.kde.kword",
        ".latex": "application/x-latex",
        ".lbd": "application/vnd.llamagraphics.life-balance.desktop",
        ".lbe": "application/vnd.llamagraphics.life-balance.exchange+xml",
        ".les": "application/vnd.hhe.lesson-player",
        ".lha": "application/octet-stream",
        ".link66": "application/vnd.route66.link66+xml",
        ".list": "text/plain",
        ".list3820": "application/vnd.ibm.modcap",
        ".listafp": "application/vnd.ibm.modcap",
        ".log": "text/plain",
        ".lostxml": "application/lost+xml",
        ".lrf": "application/octet-stream",
        ".lrm": "application/vnd.ms-lrm",
        ".ltf": "application/vnd.frogans.ltf",
        ".lvp": "audio/vnd.lucent.voice",
        ".lwp": "application/vnd.lotus-wordpro",
        ".lzh": "application/octet-stream",
        ".m13": "application/x-msmediaview",
        ".m14": "application/x-msmediaview",
        ".m1v": "video/mpeg",
        ".m2a": "audio/mpeg",
        ".m2v": "video/mpeg",
        ".m3a": "audio/mpeg",
        ".m3u": "audio/x-mpegurl",
        ".m4u": "video/vnd.mpegurl",
        ".m4v": "video/x-m4v",
        ".ma": "application/mathematica",
        ".mag": "application/vnd.ecowin.chart",
        ".maker": "application/vnd.framemaker",
        ".man": "text/troff",
        ".mathml": "application/mathml+xml",
        ".mb": "application/mathematica",
        ".mbk": "application/vnd.mobius.mbk",
        ".mbox": "application/mbox",
        ".mc1": "application/vnd.medcalcdata",
        ".mcd": "application/vnd.mcd",
        ".mcurl": "text/vnd.curl.mcurl",
        ".mdb": "application/x-msaccess",
        ".mdi": "image/vnd.ms-modi",
        ".me": "text/troff",
        ".mesh": "model/mesh",
        ".mfm": "application/vnd.mfmp",
        ".mgz": "application/vnd.proteus.magazine",
        ".mht": "message/rfc822",
        ".mhtml": "message/rfc822",
        ".mid": "audio/midi",
        ".midi": "audio/midi",
        ".mif": "application/vnd.mif",
        ".mime": "message/rfc822",
        ".mj2": "video/mj2",
        ".mjp2": "video/mj2",
        ".mlp": "application/vnd.dolby.mlp",
        ".mmd": "application/vnd.chipnuts.karaoke-mmd",
        ".mmf": "application/vnd.smaf",
        ".mmr": "image/vnd.fujixerox.edmics-mmr",
        ".mny": "application/x-msmoney",
        ".mobi": "application/x-mobipocket-ebook",
        ".mov": "video/quicktime",
        ".movie": "video/x-sgi-movie",
        ".mp2": "audio/mpeg",
        ".mp2a": "audio/mpeg",
        ".mp3": "audio/mpeg",
        ".mp4": "video/mp4",
        ".mp4a": "audio/mp4",
        ".mp4s": "application/mp4",
        ".mp4v": "video/mp4",
        ".mpa": "video/mpeg",
        ".mpc": "application/vnd.mophun.certificate",
        ".mpe": "video/mpeg",
        ".mpeg": "video/mpeg",
        ".mpg": "video/mpeg",
        ".mpg4": "video/mp4",
        ".mpga": "audio/mpeg",
        ".mpkg": "application/vnd.apple.installer+xml",
        ".mpm": "application/vnd.blueice.multipass",
        ".mpn": "application/vnd.mophun.application",
        ".mpp": "application/vnd.ms-project",
        ".mpt": "application/vnd.ms-project",
        ".mpy": "application/vnd.ibm.minipay",
        ".mqy": "application/vnd.mobius.mqy",
        ".mrc": "application/marc",
        ".ms": "text/troff",
        ".mscml": "application/mediaservercontrol+xml",
        ".mseed": "application/vnd.fdsn.mseed",
        ".mseq": "application/vnd.mseq",
        ".msf": "application/vnd.epson.msf",
        ".msh": "model/mesh",
        ".msi": "application/x-msdownload",
        ".msl": "application/vnd.mobius.msl",
        ".msty": "application/vnd.muvee.style",
        ".mts": "model/vnd.mts",
        ".mus": "application/vnd.musician",
        ".musicxml": "application/vnd.recordare.musicxml+xml",
        ".mvb": "application/x-msmediaview",
        ".mwf": "application/vnd.mfer",
        ".mxf": "application/mxf",
        ".mxl": "application/vnd.recordare.musicxml",
        ".mxml": "application/xv+xml",
        ".mxs": "application/vnd.triscape.mxs",
        ".mxu": "video/vnd.mpegurl",
        ".n-gage": "application/vnd.nokia.n-gage.symbian.install",
        ".nb": "application/mathematica",
        ".nc": "application/x-netcdf",
        ".ncx": "application/x-dtbncx+xml",
        ".ngdat": "application/vnd.nokia.n-gage.data",
        ".nlu": "application/vnd.neurolanguage.nlu",
        ".nml": "application/vnd.enliven",
        ".nnd": "application/vnd.noblenet-directory",
        ".nns": "application/vnd.noblenet-sealer",
        ".nnw": "application/vnd.noblenet-web",
        ".npx": "image/vnd.net-fpx",
        ".nsf": "application/vnd.lotus-notes",
        ".nws": "message/rfc822",
        ".o": "application/octet-stream",
        ".oa2": "application/vnd.fujitsu.oasys2",
        ".oa3": "application/vnd.fujitsu.oasys3",
        ".oas": "application/vnd.fujitsu.oasys",
        ".obd": "application/x-msbinder",
        ".obj": "application/octet-stream",
        ".oda": "application/oda",
        ".odb": "application/vnd.oasis.opendocument.database",
        ".odc": "application/vnd.oasis.opendocument.chart",
        ".odf": "application/vnd.oasis.opendocument.formula",
        ".odft": "application/vnd.oasis.opendocument.formula-template",
        ".odg": "application/vnd.oasis.opendocument.graphics",
        ".odi": "application/vnd.oasis.opendocument.image",
        ".odp": "application/vnd.oasis.opendocument.presentation",
        ".ods": "application/vnd.oasis.opendocument.spreadsheet",
        ".odt": "application/vnd.oasis.opendocument.text",
        ".oga": "audio/ogg",
        ".ogg": "audio/ogg",
        ".ogv": "video/ogg",
        ".ogx": "application/ogg",
        ".onepkg": "application/onenote",
        ".onetmp": "application/onenote",
        ".onetoc": "application/onenote",
        ".onetoc2": "application/onenote",
        ".opf": "application/oebps-package+xml",
        ".oprc": "application/vnd.palm",
        ".org": "application/vnd.lotus-organizer",
        ".osf": "application/vnd.yamaha.openscoreformat",
        ".osfpvg": "application/vnd.yamaha.openscoreformat.osfpvg+xml",
        ".otc": "application/vnd.oasis.opendocument.chart-template",
        ".otf": "application/x-font-otf",
        ".otg": "application/vnd.oasis.opendocument.graphics-template",
        ".oth": "application/vnd.oasis.opendocument.text-web",
        ".oti": "application/vnd.oasis.opendocument.image-template",
        ".otm": "application/vnd.oasis.opendocument.text-master",
        ".otp": "application/vnd.oasis.opendocument.presentation-template",
        ".ots": "application/vnd.oasis.opendocument.spreadsheet-template",
        ".ott": "application/vnd.oasis.opendocument.text-template",
        ".oxt": "application/vnd.openofficeorg.extension",
        ".p": "text/x-pascal",
        ".p10": "application/pkcs10",
        ".p12": "application/x-pkcs12",
        ".p7b": "application/x-pkcs7-certificates",
        ".p7c": "application/pkcs7-mime",
        ".p7m": "application/pkcs7-mime",
        ".p7r": "application/x-pkcs7-certreqresp",
        ".p7s": "application/pkcs7-signature",
        ".pas": "text/x-pascal",
        ".pbd": "application/vnd.powerbuilder6",
        ".pbm": "image/x-portable-bitmap",
        ".pcf": "application/x-font-pcf",
        ".pcl": "application/vnd.hp-pcl",
        ".pclxl": "application/vnd.hp-pclxl",
        ".pct": "image/x-pict",
        ".pcurl": "application/vnd.curl.pcurl",
        ".pcx": "image/x-pcx",
        ".pdb": "application/vnd.palm",
        ".pdf": "application/pdf",
        ".pfa": "application/x-font-type1",
        ".pfb": "application/x-font-type1",
        ".pfm": "application/x-font-type1",
        ".pfr": "application/font-tdpfr",
        ".pfx": "application/x-pkcs12",
        ".pgm": "image/x-portable-graymap",
        ".pgn": "application/x-chess-pgn",
        ".pgp": "application/pgp-encrypted",
        ".pic": "image/x-pict",
        ".pkg": "application/octet-stream",
        ".pki": "application/pkixcmp",
        ".pkipath": "application/pkix-pkipath",
        ".pl": "text/plain",
        ".plb": "application/vnd.3gpp.pic-bw-large",
        ".plc": "application/vnd.mobius.plc",
        ".plf": "application/vnd.pocketlearn",
        ".pls": "application/pls+xml",
        ".pml": "application/vnd.ctc-posml",
        ".png": "image/png",
        ".pnm": "image/x-portable-anymap",
        ".portpkg": "application/vnd.macports.portpkg",
        ".pot": "application/vnd.ms-powerpoint",
        ".potm": "application/vnd.ms-powerpoint.template.macroenabled.12",
        ".potx": "application/vnd.openxmlformats-officedocument.presentationml.template",
        ".ppa": "application/vnd.ms-powerpoint",
        ".ppam": "application/vnd.ms-powerpoint.addin.macroenabled.12",
        ".ppd": "application/vnd.cups-ppd",
        ".ppm": "image/x-portable-pixmap",
        ".pps": "application/vnd.ms-powerpoint",
        ".ppsm": "application/vnd.ms-powerpoint.slideshow.macroenabled.12",
        ".ppsx": "application/vnd.openxmlformats-officedocument.presentationml.slideshow",
        ".ppt": "application/vnd.ms-powerpoint",
        ".pptm": "application/vnd.ms-powerpoint.presentation.macroenabled.12",
        ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ".pqa": "application/vnd.palm",
        ".prc": "application/x-mobipocket-ebook",
        ".pre": "application/vnd.lotus-freelance",
        ".prf": "application/pics-rules",
        ".ps": "application/postscript",
        ".psb": "application/vnd.3gpp.pic-bw-small",
        ".psd": "image/vnd.adobe.photoshop",
        ".psf": "application/x-font-linux-psf",
        ".ptid": "application/vnd.pvi.ptid1",
        ".pub": "application/x-mspublisher",
        ".pvb": "application/vnd.3gpp.pic-bw-var",
        ".pwn": "application/vnd.3m.post-it-notes",
        ".pwz": "application/vnd.ms-powerpoint",
        ".py": "text/x-python",
        ".pya": "audio/vnd.ms-playready.media.pya",
        ".pyc": "application/x-python-code",
        ".pyo": "application/x-python-code",
        ".pyv": "video/vnd.ms-playready.media.pyv",
        ".qam": "application/vnd.epson.quickanime",
        ".qbo": "application/vnd.intu.qbo",
        ".qfx": "application/vnd.intu.qfx",
        ".qps": "application/vnd.publishare-delta-tree",
        ".qt": "video/quicktime",
        ".qwd": "application/vnd.quark.quarkxpress",
        ".qwt": "application/vnd.quark.quarkxpress",
        ".qxb": "application/vnd.quark.quarkxpress",
        ".qxd": "application/vnd.quark.quarkxpress",
        ".qxl": "application/vnd.quark.quarkxpress",
        ".qxt": "application/vnd.quark.quarkxpress",
        ".ra": "audio/x-pn-realaudio",
        ".ram": "audio/x-pn-realaudio",
        ".rar": "application/x-rar-compressed",
        ".ras": "image/x-cmu-raster",
        ".rcprofile": "application/vnd.ipunplugged.rcprofile",
        ".rdf": "application/rdf+xml",
        ".rdz": "application/vnd.data-vision.rdz",
        ".rep": "application/vnd.businessobjects",
        ".res": "application/x-dtbresource+xml",
        ".rgb": "image/x-rgb",
        ".rif": "application/reginfo+xml",
        ".rl": "application/resource-lists+xml",
        ".rlc": "image/vnd.fujixerox.edmics-rlc",
        ".rld": "application/resource-lists-diff+xml",
        ".rm": "application/vnd.rn-realmedia",
        ".rmi": "audio/midi",
        ".rmp": "audio/x-pn-realaudio-plugin",
        ".rms": "application/vnd.jcp.javame.midlet-rms",
        ".rnc": "application/relax-ng-compact-syntax",
        ".roff": "text/troff",
        ".rpm": "application/x-rpm",
        ".rpss": "application/vnd.nokia.radio-presets",
        ".rpst": "application/vnd.nokia.radio-preset",
        ".rq": "application/sparql-query",
        ".rs": "application/rls-services+xml",
        ".rsd": "application/rsd+xml",
        ".rss": "application/rss+xml",
        ".rtf": "application/rtf",
        ".rtx": "text/richtext",
        ".s": "text/x-asm",
        ".saf": "application/vnd.yamaha.smaf-audio",
        ".sbml": "application/sbml+xml",
        ".sc": "application/vnd.ibm.secure-container",
        ".scd": "application/x-msschedule",
        ".scm": "application/vnd.lotus-screencam",
        ".scq": "application/scvp-cv-request",
        ".scs": "application/scvp-cv-response",
        ".scurl": "text/vnd.curl.scurl",
        ".sda": "application/vnd.stardivision.draw",
        ".sdc": "application/vnd.stardivision.calc",
        ".sdd": "application/vnd.stardivision.impress",
        ".sdkd": "application/vnd.solent.sdkm+xml",
        ".sdkm": "application/vnd.solent.sdkm+xml",
        ".sdp": "application/sdp",
        ".sdw": "application/vnd.stardivision.writer",
        ".see": "application/vnd.seemail",
        ".seed": "application/vnd.fdsn.seed",
        ".sema": "application/vnd.sema",
        ".semd": "application/vnd.semd",
        ".semf": "application/vnd.semf",
        ".ser": "application/java-serialized-object",
        ".setpay": "application/set-payment-initiation",
        ".setreg": "application/set-registration-initiation",
        ".sfd-hdstx": "application/vnd.hydrostatix.sof-data",
        ".sfs": "application/vnd.spotfire.sfs",
        ".sgl": "application/vnd.stardivision.writer-global",
        ".sgm": "text/sgml",
        ".sgml": "text/sgml",
        ".sh": "application/x-sh",
        ".shar": "application/x-shar",
        ".shf": "application/shf+xml",
        ".si": "text/vnd.wap.si",
        ".sic": "application/vnd.wap.sic",
        ".sig": "application/pgp-signature",
        ".silo": "model/mesh",
        ".sis": "application/vnd.symbian.install",
        ".sisx": "application/vnd.symbian.install",
        ".sit": "application/x-stuffit",
        ".sitx": "application/x-stuffitx",
        ".skd": "application/vnd.koan",
        ".skm": "application/vnd.koan",
        ".skp": "application/vnd.koan",
        ".skt": "application/vnd.koan",
        ".sl": "text/vnd.wap.sl",
        ".slc": "application/vnd.wap.slc",
        ".sldm": "application/vnd.ms-powerpoint.slide.macroenabled.12",
        ".sldx": "application/vnd.openxmlformats-officedocument.presentationml.slide",
        ".slt": "application/vnd.epson.salt",
        ".smf": "application/vnd.stardivision.math",
        ".smi": "application/smil+xml",
        ".smil": "application/smil+xml",
        ".snd": "audio/basic",
        ".snf": "application/x-font-snf",
        ".so": "application/octet-stream",
        ".spc": "application/x-pkcs7-certificates",
        ".spf": "application/vnd.yamaha.smaf-phrase",
        ".spl": "application/x-futuresplash",
        ".spot": "text/vnd.in3d.spot",
        ".spp": "application/scvp-vp-response",
        ".spq": "application/scvp-vp-request",
        ".spx": "audio/ogg",
        ".src": "application/x-wais-source",
        ".srx": "application/sparql-results+xml",
        ".sse": "application/vnd.kodak-descriptor",
        ".ssf": "application/vnd.epson.ssf",
        ".ssml": "application/ssml+xml",
        ".stc": "application/vnd.sun.xml.calc.template",
        ".std": "application/vnd.sun.xml.draw.template",
        ".stf": "application/vnd.wt.stf",
        ".sti": "application/vnd.sun.xml.impress.template",
        ".stk": "application/hyperstudio",
        ".stl": "application/vnd.ms-pki.stl",
        ".str": "application/vnd.pg.format",
        ".stw": "application/vnd.sun.xml.writer.template",
        ".sus": "application/vnd.sus-calendar",
        ".susp": "application/vnd.sus-calendar",
        ".sv4cpio": "application/x-sv4cpio",
        ".sv4crc": "application/x-sv4crc",
        ".svd": "application/vnd.svd",
        ".svg": "image/svg+xml",
        ".svgz": "image/svg+xml",
        ".swa": "application/x-director",
        ".swf": "application/x-shockwave-flash",
        ".swi": "application/vnd.arastra.swi",
        ".sxc": "application/vnd.sun.xml.calc",
        ".sxd": "application/vnd.sun.xml.draw",
        ".sxg": "application/vnd.sun.xml.writer.global",
        ".sxi": "application/vnd.sun.xml.impress",
        ".sxm": "application/vnd.sun.xml.math",
        ".sxw": "application/vnd.sun.xml.writer",
        ".t": "text/troff",
        ".tao": "application/vnd.tao.intent-module-archive",
        ".tar": "application/x-tar",
        ".tcap": "application/vnd.3gpp2.tcap",
        ".tcl": "application/x-tcl",
        ".teacher": "application/vnd.smart.teacher",
        ".tex": "application/x-tex",
        ".texi": "application/x-texinfo",
        ".texinfo": "application/x-texinfo",
        ".text": "text/plain",
        ".tfm": "application/x-tex-tfm",
        ".tgz": "application/x-gzip",
        ".tif": "image/tiff",
        ".tiff": "image/tiff",
        ".tmo": "application/vnd.tmobile-livetv",
        ".torrent": "application/x-bittorrent",
        ".tpl": "application/vnd.groove-tool-template",
        ".tpt": "application/vnd.trid.tpt",
        ".tr": "text/troff",
        ".tra": "application/vnd.trueapp",
        ".trm": "application/x-msterminal",
        ".tsv": "text/tab-separated-values",
        ".ttc": "application/x-font-ttf",
        ".ttf": "application/x-font-ttf",
        ".twd": "application/vnd.simtech-mindmapper",
        ".twds": "application/vnd.simtech-mindmapper",
        ".txd": "application/vnd.genomatix.tuxedo",
        ".txf": "application/vnd.mobius.txf",
        ".txt": "text/plain",
        ".u32": "application/x-authorware-bin",
        ".udeb": "application/x-debian-package",
        ".ufd": "application/vnd.ufdl",
        ".ufdl": "application/vnd.ufdl",
        ".umj": "application/vnd.umajin",
        ".unityweb": "application/vnd.unity",
        ".uoml": "application/vnd.uoml+xml",
        ".uri": "text/uri-list",
        ".uris": "text/uri-list",
        ".urls": "text/uri-list",
        ".ustar": "application/x-ustar",
        ".utz": "application/vnd.uiq.theme",
        ".uu": "text/x-uuencode",
        ".vcd": "application/x-cdlink",
        ".vcf": "text/x-vcard",
        ".vcg": "application/vnd.groove-vcard",
        ".vcs": "text/x-vcalendar",
        ".vcx": "application/vnd.vcx",
        ".vis": "application/vnd.visionary",
        ".viv": "video/vnd.vivo",
        ".vor": "application/vnd.stardivision.writer",
        ".vox": "application/x-authorware-bin",
        ".vrml": "model/vrml",
        ".vsd": "application/vnd.visio",
        ".vsf": "application/vnd.vsf",
        ".vss": "application/vnd.visio",
        ".vst": "application/vnd.visio",
        ".vsw": "application/vnd.visio",
        ".vtu": "model/vnd.vtu",
        ".vxml": "application/voicexml+xml",
        ".w3d": "application/x-director",
        ".wad": "application/x-doom",
        ".wav": "audio/x-wav",
        ".wax": "audio/x-ms-wax",
        ".wbmp": "image/vnd.wap.wbmp",
        ".wbs": "application/vnd.criticaltools.wbs+xml",
        ".wbxml": "application/vnd.wap.wbxml",
        ".wcm": "application/vnd.ms-works",
        ".wdb": "application/vnd.ms-works",
        ".wiz": "application/msword",
        ".wks": "application/vnd.ms-works",
        ".wm": "video/x-ms-wm",
        ".wma": "audio/x-ms-wma",
        ".wmd": "application/x-ms-wmd",
        ".wmf": "application/x-msmetafile",
        ".wml": "text/vnd.wap.wml",
        ".wmlc": "application/vnd.wap.wmlc",
        ".wmls": "text/vnd.wap.wmlscript",
        ".wmlsc": "application/vnd.wap.wmlscriptc",
        ".wmv": "video/x-ms-wmv",
        ".wmx": "video/x-ms-wmx",
        ".wmz": "application/x-ms-wmz",
        ".wpd": "application/vnd.wordperfect",
        ".wpl": "application/vnd.ms-wpl",
        ".wps": "application/vnd.ms-works",
        ".wqd": "application/vnd.wqd",
        ".wri": "application/x-mswrite",
        ".wrl": "model/vrml",
        ".wsdl": "application/wsdl+xml",
        ".wspolicy": "application/wspolicy+xml",
        ".wtb": "application/vnd.webturbo",
        ".wvx": "video/x-ms-wvx",
        ".x32": "application/x-authorware-bin",
        ".x3d": "application/vnd.hzn-3d-crossword",
        ".xap": "application/x-silverlight-app",
        ".xar": "application/vnd.xara",
        ".xbap": "application/x-ms-xbap",
        ".xbd": "application/vnd.fujixerox.docuworks.binder",
        ".xbm": "image/x-xbitmap",
        ".xdm": "application/vnd.syncml.dm+xml",
        ".xdp": "application/vnd.adobe.xdp+xml",
        ".xdw": "application/vnd.fujixerox.docuworks",
        ".xenc": "application/xenc+xml",
        ".xer": "application/patch-ops-error+xml",
        ".xfdf": "application/vnd.adobe.xfdf",
        ".xfdl": "application/vnd.xfdl",
        ".xht": "application/xhtml+xml",
        ".xhtml": "application/xhtml+xml",
        ".xhvml": "application/xv+xml",
        ".xif": "image/vnd.xiff",
        ".xla": "application/vnd.ms-excel",
        ".xlam": "application/vnd.ms-excel.addin.macroenabled.12",
        ".xlb": "application/vnd.ms-excel",
        ".xlc": "application/vnd.ms-excel",
        ".xlm": "application/vnd.ms-excel",
        ".xls": "application/vnd.ms-excel",
        ".xlsb": "application/vnd.ms-excel.sheet.binary.macroenabled.12",
        ".xlsm": "application/vnd.ms-excel.sheet.macroenabled.12",
        ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ".xlt": "application/vnd.ms-excel",
        ".xltm": "application/vnd.ms-excel.template.macroenabled.12",
        ".xltx": "application/vnd.openxmlformats-officedocument.spreadsheetml.template",
        ".xlw": "application/vnd.ms-excel",
        ".xml": "application/xml",
        ".xo": "application/vnd.olpc-sugar",
        ".xop": "application/xop+xml",
        ".xpdl": "application/xml",
        ".xpi": "application/x-xpinstall",
        ".xpm": "image/x-xpixmap",
        ".xpr": "application/vnd.is-xpr",
        ".xps": "application/vnd.ms-xpsdocument",
        ".xpw": "application/vnd.intercon.formnet",
        ".xpx": "application/vnd.intercon.formnet",
        ".xsl": "application/xml",
        ".xslt": "application/xslt+xml",
        ".xsm": "application/vnd.syncml+xml",
        ".xspf": "application/xspf+xml",
        ".xul": "application/vnd.mozilla.xul+xml",
        ".xvm": "application/xv+xml",
        ".xvml": "application/xv+xml",
        ".xwd": "image/x-xwindowdump",
        ".xyz": "chemical/x-xyz",
        ".zaz": "application/vnd.zzazz.deck+xml",
        ".zip": "application/zip",
        ".zir": "application/vnd.zul",
        ".zirz": "application/vnd.zul",
        ".zmm": "application/vnd.handheld-entertainment+xml"
    };

    /**
     @class Dam.ChunkFileUpload.Item
     @classdesc A FileUpload item encapsulating file meta-data
     @param {File|HTMLElement} file
     The file element.
     */
    Dam.ChunkFileUpload.Item = function(file) {
        this._originalFile = file;
        this._xhr = null;

        // Defaults
        this._parameters = [];
        this._withCredentials = false;
        this._timeout = 0;
        this._responseType = Dam.ChunkFileUpload.Item.responseType.TEXT;
        this._readyState = 0;
        this._response = null;
        this._responseText = "";
        this._responseXML = null;
        this._status = 0;
        this._statusText = "";
    };

    Dam.ChunkFileUpload.Item.prototype = {};

    /**
     The File.
     @name file
     @readonly
     @type {File}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "file", {
        get: function() {
            return this._originalFile;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     Array of additional parameters as key:value to be uploaded with the file.
     A parameter must contain a <code>name</code> key:value and optionally a <code>value</code> key:value.
     @name parameters
     @type {Array.<Object>}
     @default []
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "parameters", {
        get: function() {
            return this._parameters;
        },
        set: function(value) {
            if (Coral.validate.valueMustChange(value, this._parameters)) {
                // Verify that every item has a name
                var validate = Array.isArray(value) && value.every(function(el) {
                    return el && el.name;
                });

                if (validate) {
                    this._parameters = value;
                }
            }
        }
    });

    /**
     The item xhr <code>withCredentials</code> property.
     @name withCredentials
     @type {Boolean}
     @default false
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "withCredentials", {
        get: function() {
            return this._withCredentials;
        },
        set: function(value) {
            value = Coral.transform.boolean(value);
            if (Coral.validate.valueMustChange(value, this._withCredentials)) {
                this._withCredentials = value;
            }
        }
    });

    /**
     The item xhr <code>timeout</code> property.
     @name timeout
     @type {Number}
     @default 0
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "timeout", {
        get: function() {
            return this._timeout;
        },
        set: function(value) {
            if (Coral.validate.valueMustChange(value, this._timeout)) {
                var timeout = Coral.transform.number(value);
                if (timeout !== null) {
                    this._timeout = timeout;
                    if (this._xhr) {
                        this._xhr.timeout = timeout;
                    }
                }
            }
        }
    });

    /**
     The item xhr <code>responseType</code> property.
     @name responseType
     @default {Dam.ChunkFileUpload.Item.responseType.TEXT}
     @type {Dam.ChunkFileUpload.Item.responseType}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "responseType", {
        get: function() {
            return this._responseType;
        },
        set: function(value) {
            if (Coral.validate.valueMustChange(value, this._responseType) &&
                Coral.validate.enumeration(responseType)(value)) {
                this._responseType = value;
                if (this._xhr) {
                    this._xhr.responseType = value;
                }
            }
        }
    });

    /**
     The item xhr <code>readyState</code> property.
     @name readyState
     @readonly
     @default 0
     @type {Number}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "readyState", {
        get: function() {
            return this._xhr ? this._xhr.readyState : this._readyState;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     The item xhr <code>responseType</code> property. Depends on {@link Dam.ChunkFileUpload.Item#responseType}.
     @name response
     @readonly
     @default ""
     @type {String|ArrayBuffer|Blob|Document}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "response", {
        get: function() {
            return this._xhr ? this._xhr.response : this._response;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     The item xhr <code>responseText</code> property.
     @name responseText
     @readonly
     @default ""
     @type {String}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "responseText", {
        get: function() {
            return this._xhr ? this._xhr.responseText : this._responseText;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     The item xhr <code>responseXML</code> property.
     @name responseXML
     @readonly
     @default null
     @type {HTMLElement}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "responseXML", {
        get: function() {
            return this._xhr ? this._xhr.responseXML : this._responseXML;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     The item xhr <code>status</code> property.
     @name status
     @readonly
     @default 0
     @type {Number}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "status", {
        get: function() {
            return this._xhr ? this._xhr.status : this._status;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     The item xhr <code>statusText</code> property.
     @name statusText
     @readonly
     @default ""
     @type {String}
     @memberof Dam.ChunkFileUpload.Item#
     */
    Object.defineProperty(Dam.ChunkFileUpload.Item.prototype, "statusText", {
        get: function() {
            return this._xhr ? this._xhr.statusText : this._statusText;
        },
        set: function(value) {
            // readonly
        }
    });

    /**
     * @ignore
     */
    Dam.ChunkFileUpload.Item.prototype._wildcardStringMatching = function(text, wildcardPattern) {
        // escape regex characters to only allow * as wildcard
        var regexStr = wildcardPattern.replace(/[\\^$.|?+()]/g, "\\$&");
        regexStr = regexStr.replace("*", ".*");
        var regex = new RegExp(regexStr);
        var match = regex.exec(text);
        return match !== null;
    };

    /**
     @ignore
     */
    Dam.ChunkFileUpload.Item.prototype._isMimeTypeAllowed = function(acceptedMimeTypes) {
        var isAllowed = false;

        // Unrecognized browser mime types have a file type of ''.
        var fileType = this.file.type || "application/unknown";

        if (!fileType.match(MIME_TYPE_REGEXP)) {
            // File mime type is erroneous
            return false;
        }

        return acceptedMimeTypes.split(",").some(function(allowedMimeType) {
            allowedMimeType = allowedMimeType.trim();

            if (allowedMimeType === "*" ||
                allowedMimeType === ".*" ||
                allowedMimeType === "*/*" ||
                fileType === "application/unknown") {
                // Explicit wildcard case: allow any file
                // Allow unknown mime types
                isAllowed = true;
            } else if (allowedMimeType.match(MIME_TYPE_REGEXP)) {
                var mimeRules = allowedMimeType.split("/");
                var ruleType = mimeRules[0];
                var ruleSubtype = mimeRules[1];
                var mimeTypeParts = fileType.split("/");
                var mimeTypeType = mimeTypeParts[0];
                var mimeTypeSubtype = mimeTypeParts[1];

                if (this._wildcardStringMatching(mimeTypeType, ruleType) &&
                    this._wildcardStringMatching(mimeTypeSubtype, ruleSubtype)) {
                    isAllowed = true;
                }
            } else if (allowedMimeType.match(FILE_EXTENSION_REGEXP)) {
                // File extension case
                var allowedMimeTypes = MIME_TYPES[allowedMimeType];

                // Depending on OS and browser, a file extension can map to different mime types
                // e.g .csv maps to "text/csv" on Mac OS and to "application/vnd.ms-excel" on Windows
                if (Array.isArray(allowedMimeTypes)) {
                    isAllowed = allowedMimeTypes.some(function(mimeType) {
                        return fileType === mimeType;
                    });
                } else {
                    isAllowed = (fileType === MIME_TYPES[allowedMimeType]);
                }
            } else if (allowedMimeType.match(SHORTCUT_REGEXP)) {
                // "Shortcut" case: only compare first part of the file mime type with the shortcut
                isAllowed = (fileType.split("/")[0] === allowedMimeType);
            }

            // Break the loop if file mime type is allowed
            return isAllowed;
        }.bind(this));
    };

    // Export enum
    Dam.ChunkFileUpload.Item.responseType = responseType;
}());

