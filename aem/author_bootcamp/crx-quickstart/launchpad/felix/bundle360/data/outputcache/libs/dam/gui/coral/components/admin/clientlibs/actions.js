/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2021 Adobe Systems Incorporated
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
(function(document, Class, $) {
    "use strict";

    var lastFolderNavigation = null;
    var currentNotification = null;

    $(document).on("foundation-contentloaded", function(e) {
        if (!$(".cq-damadmin-admin-childpages.foundation-collection") ||
            !$(".cq-damadmin-admin-childpages.foundation-collection").data("foundationLayout")) {
            return;
        }
        var layoutId = $(".cq-damadmin-admin-childpages.foundation-collection").data("foundationLayout").layoutId;

        if (layoutId === "column") {
            updateTotalno4ColumnView();
            return;
        }

        var currentNo;
        var totalNo = 0;
        currentNo = $(".cq-damadmin-admin-childpages.foundation-collection").find(".foundation-collection-item").length;
        if (currentNo > 0) {
            if (layoutId === "card" || layoutId === "insight") {
                totalNo = $($("coral-masonry")[0]).data("foundation-layout-masonry-guesstotal");
            } else if (layoutId === "list") {
                totalNo = $($(".cq-damadmin-admin-childpages")[0]).data("foundation-layout-table-guesstotal");
            }
        }
        updateAssetNumberLabel(currentNo, totalNo);
    });

    $(document).on("foundation-collection-navigate foundation-collection-newpage foundation-collection-reload",
        function(e) {
            var folderElem = $(e.target);
            checkIfLargeDirectoryAndNotifyUser(folderElem);
        });

    // Listen to window load for page refresh for column view
    // as the foundation-contentloaded event is not triggered
    $(window).on("load", function() {
        if (!currentNotification) {
            var folderElem = $(".cq-damadmin-admin-childpages coral-columnview-column-content").last();
            if (folderElem.length) {
                checkIfLargeDirectoryAndNotifyUser(folderElem);
            }
        }
    });

    $(document).on("coral-columnview:navigate", function(e) {
        updateTotalno4ColumnView();
    });
    $(document).on("coral-columnview:loaditems", function(e) {
        updateTotalno4ColumnView();
    });

    function updateTotalno4ColumnView() {
        if (!$(".cq-damadmin-admin-childpages.foundation-collection") ||
            !$(".cq-damadmin-admin-childpages.foundation-collection").data("foundationLayout")) {
            return;
        }

        var columnNo = $("coral-columnview-column").length;
        var rightColumn = $("coral-columnview-column")[columnNo - 1];
        var currentNo = $(rightColumn).find(".foundation-collection-item").length;

        var totalNo = 0;
        if (currentNo > 0) {
            totalNo = $(rightColumn).data("foundation-layout-columnview-guesstotal");
        }
        updateAssetNumberLabel(currentNo, totalNo);
    }

    function updateAssetNumberLabel(currentNo, totalNo) {
        if (!totalNo) {
            totalNo = currentNo;
        }
        if (currentNo > 0) {
            if (totalNo > 1000) {
                $(".asset-number-label").text(Granite.I18n.get("{0} of {1}", [ currentNo, "1000+" ]));
            } else {
                $(".asset-number-label").text(Granite.I18n.get("{0} of {1}", [ currentNo, totalNo ]));
            }
        } else {
            $(".asset-number-label").text("");
        }
    }

    function checkIfLargeDirectoryAndNotifyUser(folderElem) {
        var folderElemContainer = folderElem.closest(".cq-damadmin-admin-childpages");
        if (folderElemContainer.hasClass("cq-damadmin-admin-childpages") &&
            folderElemContainer.hasClass("foundation-collection")) {
            var metaElem = $(".foundation-collection-meta").last();
            var currentFolderNavigation = folderElem.closest("[data-foundation-collection-id]")
                .data("foundation-collection-id");
            if (currentFolderNavigation !== lastFolderNavigation) {
                if (currentNotification) {
                    currentNotification.clear();
                    currentNotification = null;
                }
                var isLargeDirectory = metaElem
                    .data("foundation-collection-meta-is-large-directory");
                if (isLargeDirectory) {
                    notifyUserIfLargeDirectory(metaElem);
                }
                lastFolderNavigation = currentFolderNavigation;
            }
        }
    }

    function notifyUserIfLargeDirectory(metaElem) {
        var largeDirectoryChildCountThreshold = metaElem
            .data("foundation-collection-meta-large-directory-childcount-threshold");
        if (!largeDirectoryChildCountThreshold) {
            return;
        }
        // Display a notification for 20 seconds regarding async delays
        currentNotification = $(window).adaptTo("foundation-ui").notify(Granite.I18n.get("Large Directory"),
            Granite.I18n.get("This directory contains {0}+ items. " +
            "Uploads and new folder creations may be delayed.",
            largeDirectoryChildCountThreshold),
            "info", 20000);
    }
})(document, Class, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2014 Adobe Systems Incorporated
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
(function(document, Class, $) {
    "use strict";

    var contentPath = null;
    var relDamCreateFolder = "#dam-create-folder";
    var folderMetadataSchemas = [];

    $(document).on("foundation-contentloaded", initCreateDamFolder);
    $(document).on("click", relDamCreateFolder, initCreateDamFolder);

    var createDialogEl;

    var DamCreateFolder = new Class({

        createFolder: null,
        dialog: null,
        _ILLEGAL_FILENAME_CHARS: "%/\\:*?\"[]|\n\t\r. #{}^;+",
        nameForceChanged: false,

        set: function(prop, value) {
            this[prop] = value;
            return this;
        },

        initialize: function() {
            var self = this;

            if (!self.dialog) {
                self.dialog = self.createDialog();
                document.body.appendChild(self.dialog);
            }
            self._refreshDialog(self.dialog, contentPath);

            Coral.commons.ready(self.createFolder, function() {
                self.createFolder
                    .on("click", function(event) {
                        var parentAPI = $(self.createFolder).closest(".foundation-toggleable")
                            .adaptTo("foundation-toggleable");
                        if (parentAPI) {
                            parentAPI.hide();
                        }
                        // Clicking on Cancel button calls cleanDialog, but on closing the dialog
                        // with the cross button(X) doesn't, hence the cleanup before show
                        self._cleanDialog();
                        self.dialog.show();
                    });
            });
        },

        createDialog: function() {
            var self = this;
            var dialogExist = true;
            if (!createDialogEl) {
                dialogExist = false;
                createDialogEl = new Coral.Dialog().set({
                    id: "createfolder",
                    header: {
                        innerHTML: Granite.I18n.get("Create Folder")
                    },
                    closable: "on"
                });
            }

            var dialog = createDialogEl;
            var content = dialog.content;
            var contentForm;
            if (!dialogExist) {
            // The modal is basically a form
                contentForm = content.appendChild(document.createElement("form"));
                contentForm.className += " coral-Form--vertical";
                contentForm.action = contentPath;
                contentForm.method = "POST";
                contentForm.encType = "application/x-www-form-urlencoded";

                // Title
                contentForm.appendChild(function() {
                    var fieldDiv = document.createElement("div");
                    var titleLabel = document.createElement("label");
                    fieldDiv.className += " coral-Form-fieldwrapper";
                    titleLabel.innerHTML = Granite.I18n.get("Title *");
                    titleLabel.className += " coral-Form-fieldlabel";
                    titleLabel.setAttribute("for", "create-folder-title-input");
                    var input = new Coral.Textfield().set({
                        name: "./jcr:content/jcr:title"
                    }).on("input", function(event) {
                        var title = $(this).get(0);
                        self._validateAndAddTooltip(title.value);
                    }).on("keypress", function(event) {
                        var charCode = event.which || event.keyCode;
                        if (charCode === 13 && dialog.submit.disabled === false) { // Enter keycode
                            self._submit();
                        }
                    });
                    input.className += " coral-Form-field";
                    input.id = "create-folder-title-input";
                    input.setAttribute("aria-required", "true");
                    dialog.titleInput = input;
                    fieldDiv.appendChild(titleLabel);
                    fieldDiv.appendChild(input);
                    return fieldDiv;
                }());

                // Name
                contentForm.appendChild(function() {
                    var fieldDiv = document.createElement("div");
                    var titleLabel = document.createElement("label");
                    fieldDiv.className += " coral-Form-fieldwrapper";
                    titleLabel.innerHTML = Granite.I18n.get("Name");
                    titleLabel.className += " coral-Form-fieldlabel";
                    titleLabel.setAttribute("for", "create-folder-name-input");
                    var input = new Coral.Textfield().set({
                        name: ":name"
                    }).on("keypress", function(event) {
                        var charCode = event.which || event.keyCode;
                        if (self._isRestricted(charCode)) {
                            event.preventDefault();
                        }
                        if (charCode === 13 && dialog.submit.disabled === false) { // Enter keycode
                            self._submit();
                        }
                    }).on("change", function(event) {
                        var name = $(this).get(0);
                        self._validateAndAddTooltip(name.value);
                    }).on("input", function(event) {
                        self.nameForceChanged = true;
                    });
                    input.className += " coral-Form-field";
                    input.id = "create-folder-name-input";
                    dialog.nameInput = input;
                    fieldDiv.appendChild(titleLabel);
                    fieldDiv.appendChild(input);
                    return fieldDiv;
                }());

                // Hidden. For folder type.
                contentForm.appendChild(function() {
                    var dom = document.createElement("input");
                    dom.type = "hidden";
                    dom.name = "./jcr:primaryType";
                    dom.value = "sling:Folder";
                    return dom;
                }());

                // Hidden. To create jcr:content under folder.
                contentForm.appendChild(function() {
                    var dom = document.createElement("input");
                    dom.type = "hidden";
                    dom.name = "./jcr:content/jcr:primaryType";
                    dom.value = "nt:unstructured";
                    return dom;
                }());

                // Hidden. To save sourcing property on contribution folder.
                contentForm.appendChild(function() {
                    var dom = document.createElement("input");
                    dom.type = "hidden";
                    dom.name = "./jcr:content/sourcing";
                    dom.value = false;
                    return dom;
                }());

                // Hidden. for _charset_.
                contentForm.appendChild(function() {
                    var dom = document.createElement("input");
                    dom.type = "hidden";
                    dom.name = "_charset_";
                    dom.value = "UTF-8";
                    return dom;
                }());
                if (folderMetadataSchemas.length > 0) {
                    contentForm.appendChild(function() {
                        var fieldDiv = document.createElement("div");
                        var titleLabel = document.createElement("label");
                        fieldDiv.className += " coral-Form-fieldwrapper";
                        titleLabel.innerHTML = Granite.I18n.get("Folder Metadata Schema");
                        titleLabel.className += " coral-Form-fieldlabel";
                        titleLabel.id = "create-folder-metadata-schema-label";
                        var select = new Coral.Select().set({
                            name: "./jcr:content/folderMetadataSchema"
                        });
                        select.className += " coral-Form-field";
                        select.setAttribute("aria-labelledby", "create-folder-metadata-schema-label");
                        dialog.folderMetadataInput = select;

                        select.items.add(
                            { content: { innerHTML: Granite.I18n.get("None") }, value: "", disabled: false }
                        );
                        folderMetadataSchemas.forEach(function(child) {
                            select.items.add(
                                { content: { innerText: child.title }, value: child.path, disabled: false }
                            );
                        });

                        var infoIcon = new Coral.Icon().set({
                            id: "dam-folder-create-folderschemameta",
                            icon: "infoCircle",
                            size: "S"
                        });
                        infoIcon.classList.add("coral-Form-fieldinfo");

                        fieldDiv.appendChild(titleLabel);
                        fieldDiv.appendChild(select);
                        return fieldDiv;
                    }());
                }


                var privateCheckbox = new Coral.Checkbox().on("change", function(event) {
                    dialog.isPrivate = this.checked;
                });
                privateCheckbox.label.innerHTML = Granite.I18n.get("Private");
                $(privateCheckbox).addClass("private-folder-chkbox");
                contentForm.appendChild(privateCheckbox);

                var reorderableCheckbox = new Coral.Checkbox().on("change", function(event) {
                    if (this.checked) {
                        dialog.querySelector('[name="./jcr:primaryType"]').value = "sling:OrderedFolder";
                    } else {
                        dialog.querySelector('[name="./jcr:primaryType"]').value = "sling:Folder";
                    }
                });
                reorderableCheckbox.label.innerHTML = Granite.I18n.get("Orderable");
                contentForm.appendChild(reorderableCheckbox);

                var assetContributionCheckbox = new Coral.Checkbox().on("change", function(event) {
                    if (this.checked) {
                        dialog.querySelector('[name="./jcr:content/sourcing"]').value = true;
                        dialog.isSourcing = true;
                    } else {
                        dialog.querySelector('[name="./jcr:content/sourcing"]').value = false;
                        dialog.isSourcing = false;
                    }
                });
                assetContributionCheckbox.label.innerHTML = Granite.I18n.get("Asset Contribution");
                $(assetContributionCheckbox).addClass("asset-contribution-checkbox");

                var showAssetContributionCheckBox = ($("input[name='asset-sourcing-flag']").length > 0);
                if (showAssetContributionCheckBox) {
                    contentForm.appendChild(assetContributionCheckbox);
                }

                var footer = dialog.footer;
                var cancel = new Coral.Button();
                cancel.label.textContent = Granite.I18n.get("Cancel");
                footer.appendChild(cancel).on("click", function() {
                    self._cleanDialog();
                    dialog.hide();
                });

                var submitButton = new Coral.Button().set({
                    variant: "primary",
                    disabled: true
                }).on("click", function() {
                    self._submit();
                });
                submitButton.label.textContent = Granite.I18n.get("Create");

                footer.appendChild(submitButton);

                // Few settings to be used on various actions
                dialog.submit = submitButton;
                dialog.isPrivate = false;
                dialog.isSourcing = false;
            } else {
                contentForm = content.childNodes.item(0);
                contentForm.action = contentPath;
            }

            return dialog;
        },
        _refreshDialog: function(dialog, contentPath) {
            var self = this;
            // Sync private folder checkbox according to permission on current folder
            var privateCheckbox = $(".private-folder-chkbox", $(dialog))[0];
            var canModifyAccessControl = self._checkPermission(contentPath, "jcr:modifyAccessControl");
            if (canModifyAccessControl) {
                privateCheckbox.disabled = false;
                privateCheckbox.hidden = false;
            } else {
                privateCheckbox.disabled = true;
                privateCheckbox.hidden = true;
            }
            // show "Asset Contribution" checkbox based on whether it is sourcing shared folder
            var assetContributionCheckbox = $(".asset-contribution-checkbox", $(dialog))[0];
            if (assetContributionCheckbox !== undefined) {
                var isSourcingSharedFolder = self._checkSourcingSharedFolder(contentPath);
                if (!isSourcingSharedFolder) {
                    assetContributionCheckbox.disabled = false;
                    assetContributionCheckbox.hidden = false;
                } else {
                    assetContributionCheckbox.hidden = true;
                }
            }
        },

        _checkPermission: function(contentPath, privilege) {
            var hasPermission = false;
            var servletUrl = Granite.HTTP.externalize(contentPath + ".permissions.json");
            $.ajax({
                url: servletUrl,
                type: "GET",
                dataType: "json",
                data: {
                    "privileges": privilege
                },
                async: false
            }).done(function(responseJson) {
                if (responseJson.hasOwnProperty(privilege)) {
                    hasPermission = responseJson[privilege] || false;
                }
            }
            );
            return hasPermission;
        },

        _checkSourcingSharedFolder: function(contentPath) {
            var newContentPath = contentPath;
            if (contentPath !== undefined && contentPath.charAt(contentPath.length - 1) === "/") {
                newContentPath = contentPath.substr(0, contentPath.length - 1);
            }
            var parentPath = newContentPath.substr(0, newContentPath.lastIndexOf("/"));
            var serverUrl = Granite.HTTP.externalize(parentPath + "/jcr:content.json");
            var parentResult = $.ajax({
                url: serverUrl,
                type: "GET",
                dataType: "json",
                async: false
            });

            var isParentSourcing = false;

            if (parentResult.status === 200) {
                var parentOutput = JSON.parse(parentResult.responseText);

                if (parentOutput.hasOwnProperty("sourcing")) {
                    isParentSourcing = parentOutput.sourcing || false;
                }
            }

            // return false if parent folder is not sourcing
            if (isParentSourcing === false) {
                return false;
            }
            var sharedFolderName = "";
            if (parentOutput.hasOwnProperty("jcr:content")) {
                if (parentOutput["jcr:content"].hasOwnProperty("sharedFolderName")) {
                    sharedFolderName = parentOutput["jcr:content"].sharedFolderName;
                }
            }

            var server = Granite.HTTP.externalize(newContentPath + "/jcr:content.json");
            var result = $.ajax({
                url: server,
                type: "GET",
                dataType: "json",
                async: false
            });

            var sharedFolderTitle = "";

            if (result.status === 200) {
                var output = JSON.parse(result.responseText);

                if (output.hasOwnProperty("jcr:title")) {
                    sharedFolderTitle = output["jcr:title"];
                }
            }

            return isParentSourcing === true && sharedFolderTitle.toLowerCase() === sharedFolderName.toLowerCase();
        },

        _submit: function() {
            var self = this;

            var nameInput = $('input[name=":name"]', self.dialog)[0];
            var name = nameInput.value;
            if (self._checkExistence(name) || self._hasRestrictedChar(name)) {
                Array.prototype.slice.call(nameInput.parentElement.getElementsByTagName("coral-tooltip"))
                    .forEach(function(item) {
                        item.remove();
                    });
                if (self._checkExistence(name)) {
                    nameInput.parentElement.appendChild(new Coral.Tooltip().set({
                        variant: "error",
                        content: {
                            innerHTML: Granite.I18n.get("Resource already exists")
                        },
                        target: nameInput,
                        placement: "bottom"
                    })).show();
                } else {
                    var errorIcon = new Coral.Icon().set({
                        id: "dam-folder-name-textfield-fielderror-submit",
                        icon: "infoCircle",
                        size: "S"
                    });
                    errorIcon.className += " coral-Form-fielderror error-info-icon";
                    nameInput.parentElement.appendChild(errorIcon);
                    var errorTooltip = new Coral.Tooltip().set({
                        content: {
                            // es
                            innerHTML: Granite.I18n.get("The name contained {0}. These characters are not allowed and were replaced by {1}", // eslint-disable-line max-len
                                [ self._getInvalidCharSet(), "-" ])
                        },
                        variant: "error",
                        target: "#dam-folder-name-textfield-fielderror-submit",
                        placement: "right",
                        id: "dam-folder-name-textfield-fielderror-tooltip"
                    });
                    nameInput.parentElement.appendChild(errorTooltip);
                }
                self.dialog.submit.disabled = true;
            } else {
                var form = self.dialog.querySelector("form");
                var basePath = form.getAttribute("action");
                // CQ-4194504 Creating folder when a folder is selected,
                // the folder should be created inside the selected folder..
                if ($(".foundation-selections-item").length > 0) {
                    basePath = $(".foundation-selections-item").data("foundation-collection-item-id") + "/";
                }
                var data = $(form).serialize();
                var sharedFolderName = "shared";
                var newFolderName = "new";
                var sharedFolderTitle = Granite.I18n.get("Shared");
                var newFolderTitle = Granite.I18n.get("New");
                var sharedFolderPath = basePath + self.dialog.nameInput.value + "/" + sharedFolderName;
                var newFolderPath = basePath + self.dialog.nameInput.value + "/" + newFolderName;
                if (self.dialog.isSourcing) {
                    // shared folder creation in sourcing flow
                    data = data + "&" + encodeURIComponent(sharedFolderPath + "/jcr:content/jcr:primaryType") + "=" +
                        encodeURIComponent("nt:unstructured") + "&" +
                        encodeURIComponent(sharedFolderPath + "/jcr:content/jcr:title") + "=" + sharedFolderTitle +
                        "&" + encodeURIComponent("./jcr:content/sharedFolderName") + "=" + sharedFolderName;

                    // new folder creation in sourcing flow
                    data = data + "&" + encodeURIComponent(newFolderPath + "/jcr:content/jcr:primaryType") + "=" +
                        encodeURIComponent("nt:unstructured") + "&" +
                        encodeURIComponent(newFolderPath + "/jcr:content/jcr:title") + "=" + newFolderTitle + "&" +
                        encodeURIComponent("./jcr:content/newFolderName") + "=" + newFolderName;
                }
                $.ajax({
                    type: form.method,
                    // form.action returns an absolute path which cannot be externalized
                    url: Granite.HTTP.externalize(basePath + self.dialog.nameInput.value),
                    contentType: form.encType,
                    data: data,
                    cache: false
                }).done(function(data, textStatus, jqXHR) {
                    if (self.dialog.isPrivate) {
                        $.ajax({
                            type: "POST",
                            // form.action returns an absolute path which cannot be externalized
                            url: Granite.HTTP.externalize(basePath),
                            data: {
                                "_charset_": "utf-8",
                                ":operation": "dam.share.folder",
                                "path": (($(".foundation-selections-item").length > 0) ? basePath : contentPath) +
                                        self.dialog.nameInput.value,
                                "private": true
                            }
                        }).fail(function(jqXHR, textStatus, errorThrown) {
                            var errDialog = new Coral.Dialog().set({
                                header: {
                                    innerHTML: Granite.I18n.get("Error")
                                },
                                content: {
                                    innerHTML: Granite.I18n.get("Error in making the folder private, created as a public folder.")// eslint-disable-line max-len
                                }
                            });
                            var errorDlgOkBtn = new Coral.Button();
                            errorDlgOkBtn.variant = "primary";
                            errorDlgOkBtn.label.textContent = Granite.I18n.get("Ok");
                            errDialog.footer.appendChild(errorDlgOkBtn)
                                .on("click", function(event) {
                                    self._cleanDialog();
                                    errDialog.hide();
                                });
                        });
                    }
                    //Need to reset the isPrivate to false else it  retain its state if the page is not refreshed.
                    self.dialog.isPrivate = false;

                    if (self.dialog.isSourcing) {
                        var href = "/mnt/overlay/dam/gui/content/sourcing/createsourcingfolderwizard.html" +
                            basePath + self.dialog.nameInput.value;
                        window.location.href = Granite.HTTP.externalize(href);
                    }
                    self._cleanDialog();
                    self.dialog.hide();
                    self._refresh();
                }).fail(function(jqXHR, textStatus, errorThrown) {
                    var errDialog = new Coral.Dialog().set({
                        header: {
                            innerHTML: Granite.I18n.get("Error")
                        },
                        content: {
                            innerHTML: Granite.I18n.get("Failed to create folder.")
                        }
                    });
                    var errorDlgOkBtn = new Coral.Button();
                    errorDlgOkBtn.variant = "primary";
                    errorDlgOkBtn.label.textContent = Granite.I18n.get("Ok");
                    errDialog.footer.appendChild(errorDlgOkBtn)
                        .on("click", function(event) {
                            self._cleanDialog();
                            errDialog.hide();
                        });
                    self.dialog.hide();
                    errDialog.show();
                });
            }
        },

        _checkExistence: function(name) {
            var newContentPath = contentPath;
            if (contentPath !== undefined && contentPath.charAt(contentPath.length - 1) === "/") {
                newContentPath = contentPath.substr(0, contentPath.length - 1);
            }

            var result = $.ajax({
                type: "GET",
                async: false,
                url: Granite.HTTP.externalize(newContentPath + "/" + name + ".json"),
                cache: false
            });
            if (result.status === 200 && result.responseText) {
                var resultJSON = JSON.parse(result.responseText);
                if (resultJSON && resultJSON["jcr:primaryType"]) {
                    return true;
                } else {
                    return false;
                }
            }
            return false;
        },

        _validateAndAddTooltip: function(enteredText) {
            var self = this;
            var toDisable = false;
            if (enteredText === "") {
                toDisable = toDisable || true;
            }
            // Remove the stale tooltips if any
            Array.prototype.slice.call(self.dialog.nameInput.parentElement.getElementsByClassName("error-info-icon"))
                .forEach(function(item) {
                    item.remove();
                });

            // Do validation and add tooltip if required
            if (self._hasRestrictedChar(enteredText)) {
                var errorIcon = new Coral.Icon().set({
                    id: "dam-folder-name-textfield-fielderror",
                    icon: "infoCircle",
                    size: "S"
                });
                errorIcon.setAttribute("tabindex", "0");
                errorIcon.className += " coral-Form-fieldinfo error-info-icon";
                self.dialog.nameInput.parentElement.appendChild(errorIcon);

                var errorTooltip = new Coral.Tooltip().set({
                    content: {
                        // eslint-disable-next-line max-len
                        innerHTML: Granite.I18n.get("The name contained {0}. These characters are not allowed and were replaced by {1}", [ self._getInvalidCharSet(), "-" ])
                    },
                    variant: "inspect",
                    target: "#dam-folder-name-textfield-fielderror",
                    placement: "left",
                    id: "dam-folder-name-textfield-fielderror-tooltip"
                });
                self.dialog.nameInput.parentElement.appendChild(errorTooltip);
                var validValue;
                if (Dam.Util.NameValidation !== undefined) {
                    validValue = Dam.Util.NameValidation.getValidFolderName(enteredText)
                        .replace(/ /g, "-");
                } else {
                    // This block is to support backward compatibility.
                    validValue = self._replaceRestrictedCodes(enteredText).replace(/ /g, "-");
                }
                self.dialog.nameInput.value = validValue;
            } else {
                self.dialog.nameInput.value = enteredText.replace(/ /g, "-");
            }
            if (!self.nameForceChanged) { // if folder name is not force changed, change case to lower
                self.dialog.nameInput.value = self.dialog.nameInput.value.toLowerCase();
            }

            self.dialog.submit.disabled = toDisable;
        },

        _getInvalidCharSet: function() {
            if (Dam.Util.NameValidation !== undefined) {
                return Dam.Util.NameValidation.getInvalidFolderCharSet();
            } else {
                // This block is to support backward compatibility
                return self._ILLEGAL_FILENAME_CHARS.toString().replace(/,/g, " ");
            }
        },
        _cleanDialog: function() {
            var self = this;
            $.each(self.dialog.getElementsByTagName("input"), function(cnt, input) {
                if (input.type === "text") {
                    input.value = "";
                } else if (input.type === "checkbox") {
                    input.checked = false;
                }
            });
            self.dialog.submit.disabled = true;
            // Remove the stale tooltips if any
            Array.prototype.slice.call(self.dialog.getElementsByClassName("error-info-icon")).forEach(function(item) {
                item.remove();
            });
            $(self.dialog).find("coral-tooltip[variant='error']").remove();
            self.nameForceChanged = false;
        },

        // @Deprecated, Use Dam.Util.NameValidation
        _isRestricted: function(code) {
            var self = this;
            var charVal = String.fromCharCode(code);
            if (Dam.Util.NameValidation !== undefined) {
                return !Dam.Util.NameValidation.isValidFolderName(charVal);
            } else {
                // This block is to support backward compatibility
                if (self._ILLEGAL_FILENAME_CHARS.indexOf(charVal) > -1) {
                    return true;
                } else {
                    return false;
                }
            }
        },

        _hasRestrictedChar: function(textValue) {
            var self = this;
            for (var i = 0, ln = textValue.length; i < ln; i++) {
                if (self._isRestricted(textValue.charCodeAt(i))) {
                    return true;
                }
            }
            return false;
        },

        _replaceRestrictedCodes: function(name) {
            var self = this;
            var jcrValidName = "";
            for (var i = 0, ln = name.length; i < ln; i++) {
                if (self._isRestricted(name.charCodeAt(i))) {
                    jcrValidName += "-";
                } else {
                    jcrValidName += name[i];
                }
            }
            return jcrValidName;
        },

        _refresh: function() {
            var collectionAPI =
                $(".cq-damadmin-admin-childpages.foundation-collection").adaptTo("foundation-collection");
            if (collectionAPI && ("reload" in collectionAPI)) {
                collectionAPI.reload();
            } else {
                location.reload(true);
            }
        }
    });

    $(document).on("foundation-selections-change", function(e) {
        var localName = e.target.localName;
        var showCreateAction = true;
        if (localName === "coral-masonry" || localName === "table") { // If view is changed to card view
            showCreateAction = $(".foundation-collection-meta").data("foundationCollectionMetaFolder");
        } else { // In cloumn view, create action should only be visible for directory and not for asset
            var item = e.target.activeItem;
            if (item && $(item).data("itemType") === "asset") {
                showCreateAction = false;
            }
        }

        if (showCreateAction) {
            $(".cq-damadmin-admin-createasset").removeClass("granite-collection-create-hidden");
        } else {
            $(".cq-damadmin-admin-createasset").addClass("granite-collection-create-hidden");
            $(".cq-damadmin-assets-empty-content").text("There is no content to display.");
        }

        if ($(".foundation-selections-item").length === 1) {
            // In columns view we have create folder functionality in selection mode as well.
            contentPath = $(".foundation-selections-item").data("foundation-collection-item-id");
            if (contentPath !== undefined && contentPath.charAt(contentPath.length - 1) !== "/") {
                contentPath = contentPath + "/";
            }
            if (document.querySelector(".cq-damadmin-admin-actions-createfolder-at-activator")) {
                var damCreateFolder = new DamCreateFolder().set("createFolder",
                    document.querySelector(".cq-damadmin-admin-actions-createfolder-at-activator"));
                damCreateFolder.initialize();
            }
        }
    });

    function initCreateDamFolder() {
        $.ajax({
            type: "GET",
            async: false,
            url: "/libs/dam/gui/content/foldermetadataschemaeditor/schemalist/jcr:content/views/list/datasource.data.json", // eslint-disable-line max-len
            cache: false,
            dataType: "json",
            success: function(responseJson) {
                folderMetadataSchemas = responseJson;
            }
        });

        // Default content path
        contentPath = $(".cq-damadmin-admin-childpages.foundation-collection").data("foundationCollectionId");
        if (contentPath !== undefined && contentPath.charAt(contentPath.length - 1) !== "/") {
            contentPath = contentPath + "/";
        }
        if (document.querySelector(relDamCreateFolder)) {
            var damCreateFolder = new DamCreateFolder().set("createFolder", document.querySelector(relDamCreateFolder));
            damCreateFolder.initialize();
        }
    }
})(document, Class, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */

(function(document, $) {
    "use strict";
    // download action
    $(document).on("foundation-contentloaded", function(e) {
        var downloadActivator = ".cq-damadmin-admin-actions-download-activator";
        var downloadAssetModal = "#downloadasset";
        var userHome = "a/admin";
        var lightboxCollectionPathPrefix = "path=/content/dam/collections";
        var lightboxCollectionName = "lightbox";
        var lightboxCollectionPath = lightboxCollectionPathPrefix + "/" + userHome + "/" + lightboxCollectionName;
        var toDownloadLightbox = false;
        var downloadErrorModal;
        var downloadModalVisibleTrigger = "assets-download-modal-ready";
        var downloadDialogCodeToggle = "CT_ASSETS-30351";


        // Check if the download lightbox collection button was clicked
        $(document).on("click.download-lightbox", ".download-lightbox", function(e) {
            toDownloadLightbox = true;
            if ($(".mediacart").attr("user-home") !== "undefined") {
                userHome = $(".mediacart").attr("user-home");
                lightboxCollectionPath = lightboxCollectionPathPrefix + "/" + userHome + "/" + lightboxCollectionName;
            }
        });

        function isHidden(element) {
            return $(element).is(":hidden");
        }

        function areSelectedItemsVisible(items) {
            var areItemsVisible = false;
            items.length && items.each(function() {
                if (!isHidden(this)) {
                    areItemsVisible = true;
                }
            });
            return areItemsVisible;
        }
        function removeHiddenElementsSelection(items) {
            items.length && items.each(function() {
                if (isHidden(this)) {
                    $(this).toggleClass("foundation-selections-item");
                }
            });
        }
        function getExplainJson(paths, dialogHtml, original, subasset, includeSmartCrops) {
            var queryObj = $.parseHTML(dialogHtml);
            var obj = new Object();
            var tar = [];
            for (var i = 0; i < paths.length; i++) {
                var path = paths[i];

                // Do not fetch original or static renditions metadata when includeSmartCrops is set to true.
                // Only fetch smart crop renditions metadata.
                if (!includeSmartCrops) {
                    var assetTarget = getAssetTarget(path, queryObj, original, subasset);
                    tar.push(assetTarget);
                }

                var dmRenditionTarget = !original && Granite.Toggles.isEnabled(downloadDialogCodeToggle)
                    ? getDMRenditionTarget(path, queryObj, includeSmartCrops)
                    : null;
                if (dmRenditionTarget) {
                    tar.push(dmRenditionTarget);
                }
            }

            obj.targets = tar;
            return JSON.stringify(obj);
        }

        function getAssetTarget(path, queryObj, original, subasset) {
            var parameters = {
                path: path,
                archiveName: "tmp.zip"
            };

            if (original) {
                parameters.excludeOriginalRendition = "false";
                parameters.includeAllRenditions = "false";
            } else {
                parameters.excludeOriginalRendition = "true";
                parameters.includeAllRenditions = "true";
                parameters.suppressNoRendition = "true";
            }

            if (subasset) {
                parameters.includeSubAssets = "true";
            }

            return {
                type: getType(path, queryObj),
                parameters: parameters
            };
        }

        function getDMRenditionTarget(path, queryObj, includeSmartCrops) {
            var parameters = {
                assetTarget: "dynamicrendition",
                path: path,
                archiveName: "tmp.zip"
            };

            if (includeSmartCrops) {
                parameters.includeSmartCropRenditions = "true";
            } else {
                parameters.includeEncodedRenditions = "true";
            }

            var type = getType(path, queryObj);
            // Use dynamicrendition type for assets and the actual type for collections
            var targetType = type === "asset" ? "dynamicrendition" : type;

            var target = {
                type: targetType,
                parameters: parameters
            };

            return target;
        }

        function getType(path, queryObj) {
            var type = "asset";
            if (queryObj === undefined) {
                return type;
            }
            $(queryObj).find(".downloadItem").each(function() {
                var restype = $(this).attr("data-restype");
                if (path === this.value) {
                    type = mapJcrTypeToExplainServlet(restype);
                    return false;
                }
            });
            return type;
        }

        function mapJcrTypeToExplainServlet(resourceType) {
            var type = "asset";
            if (resourceType === "sling:Folder" || resourceType === "sling:OrderedFolder") {
                type = "folder";
            } else if (resourceType === "dam/collection" || resourceType === "dam/smartcollection") {
                type = "collection";
            }
            return type;
        }

        function getTotalSizeAndCount(paths, dialogHtml) {
            // original and not a subasset
            fetchTotalSizeAndCount(paths, dialogHtml, true, false, false);
            // not original and not a subasset
            fetchTotalSizeAndCount(paths, dialogHtml, false, false, false);
            // subasset
            if ($(".subassetSelectCheckBox coral-checkbox-label .dam-download-meta") !== undefined) {
                // original and a subasset
                fetchTotalSizeAndCount(paths, dialogHtml, true, true, false);
            }

            if (Granite.Toggles.isEnabled(downloadDialogCodeToggle) &&
              $(".smartcropSelectCheckBox coral-checkbox-label .dam-download-meta") !== undefined) {
                // fetch smart crops
                fetchTotalSizeAndCount(paths, dialogHtml, false, false, true);
            }
        }

        function fetchTotalSizeAndCount(paths, dialogHtml, original, subasset, includeSmartCrops) {
            var totalSize = 0;
            var totalCount = 0;
            Granite.$.ajax({
                type: "POST",
                contentType: "application/json;charset=utf-8",
                url: Granite.HTTP.externalize("/libs/dam/content/download/explaindownload/command.json"),
                data: getExplainJson(paths, dialogHtml, original, subasset, includeSmartCrops),
                cache: false,
                timeout: 60000,
                success: function(xhr) {
                    if (xhr[0] !== undefined) {
                        totalSize = xhr[0].totalSize;
                        totalCount = Object.keys(xhr[0].files).length;
                        var message = humanReadable(totalCount, totalSize);
                        updateDownloadMeta(original, subasset, includeSmartCrops, message);
                    } else {
                        // Set file count and size to 0 if blank array is returned
                        updateDownloadMeta(original, subasset, includeSmartCrops, humanReadable(0, 0));
                    }
                },
                error: function(xhr) {
                    updateDownloadMeta(
                        original,
                        subasset,
                        includeSmartCrops,
                        Granite.I18n.get("Unable to calculate size.")
                    );
                }
            });
        }
        function updateDownloadMeta(original, subasset, includeSmartCrops, message) {
            if (subasset) {
                $(".subassetSelectCheckBox coral-checkbox-label .dam-download-meta")
                    .text(message);
            } else if (includeSmartCrops) {
                $(".smartcropSelectCheckBox coral-checkbox-label .dam-download-meta")
                    .text(message);
            } else if (original) {
                $(".assetSelectCheckBox coral-checkbox-label .dam-download-meta")
                    .text(message);
            } else {
                $(".renditionSelectCheckBox coral-checkbox-label .dam-download-meta").
                    text(message);
            }
        }
        function humanReadable(totalCount, totalSize) {
            if (totalCount === 1) {
                return ("1 " + Granite.I18n.get("File") + " " + humanReadableSize(totalSize));
            } else {
                return (totalCount + " " + Granite.I18n.get("Files") + " " + humanReadableSize(totalSize));
            }
        }
        function humanReadableSize(totalSize) {
            if (totalSize === 0) {
                return ("0 " + Granite.I18n.get("B"));
            }
            var val = Math.floor(Math.log(totalSize) / Math.log(1024));
            return (totalSize / Math.pow(1024, val)).toFixed(0) + " " + Granite.I18n.get(" KMGTPEZY".charAt(val) + "B");
        }

        function openDownloadDialog(licenseCheckURL, licenseSelectionURL, downloadUrl, params, onComplete) {
            var hasLicense = checkLicense(licenseCheckURL, licenseSelectionURL, params);
            if (hasLicense) {
                // Return if license acceptance is needed
                // Download will be triggered once license is accepted
                return;
            }
            if (Granite.UI.Foundation.Utils.XSS.validUrlWithPrefix(downloadUrl, "/mnt/") &&
                !downloadUrl.includes("?")) {
                Granite.$.ajax({
                    url: downloadUrl,
                    type: "POST",
                    data: params,
                    async: true,
                    success: function(html) {
                        if (onComplete) {
                            onComplete();
                        }

                        // remove the existing download modal (could be from the previous processing)
                        var oldDialogs = $("coral-dialog[id='downloadasset']");
                        if (oldDialogs) {
                            $(oldDialogs).each(function() {
                                var $this = $(this);
                                // hide it(may be due to multiple requests,
                                // we have multiple modals getting shown overlaid) and remove it
                                $this.hide();
                                $this.remove();
                            });
                        }

                        $("body").append(html);

                        // dialog.show() does not work on first startup on firefox
                        // so enclosing it in Coral.commons.ready().
                        var dialog = document.querySelector(downloadAssetModal);
                        Coral.commons.ready(dialog, function() {
                            dialog.on("coral-overlay:open", function() {
                                // totalSize and count
                                getTotalSizeAndCount(params.path, html);
                            });
                            dialog.show();
                        });

                        // This event is basically an event that will notify that something is injected to the DOM.
                        // It is used by component handler to check if it has to upgrade the markup (userlist ...)
                        // or not.
                        $(downloadAssetModal).trigger("foundation-contentloaded");

                        // trigger event to allow download modal to bind event handlers
                        $(document).trigger(downloadModalVisibleTrigger);
                    },
                    error: function(item) {
                        if (onComplete) {
                            onComplete();
                        }

                        if (!downloadErrorModal) {
                            var $reponseHtml = $(Granite.UI.Foundation.Utils.processHtml(item.responseText));
                            var errorMessage = Granite.I18n.get("Failed to download.");
                            var content = errorMessage + "<br>" + $reponseHtml.filter("h1").text();

                            downloadErrorModal = new Coral.Dialog().set({
                                id: "downloadError",
                                variant: "error",
                                closable: "on",
                                header: {
                                    innerHTML: Granite.I18n.get("Error")
                                },
                                content: {
                                    innerHTML: content
                                },
                                footer: {
                                    innerHTML: '<button is="coral-button" class="closeExport" variant="default" ' +
                                        "coral-close>" + Granite.I18n.get("OK") + "</button>"
                                }
                            });
                        }
                        downloadErrorModal.show();
                    }
                });
            } else {
                // if modal is not opened then clear the spinner
                var ui = $(window).adaptTo("foundation-ui");
                if (ui !== undefined) {
                    ui.clearWait();
                }
            }
        }

        function checkLicense(licenseCheckURL, licenseSelectionURL, params) {
            var licensedAssetPathArray = [];
            var licensedAssetPaths = "";
            var hasLicense = false;

            if (Granite.Toggles.isEnabled("FT_ASSETS-30379")) {
                // first check for any licensed assets
                params.licensed = true;

                Granite.$.ajax({
                    url: licenseCheckURL,
                    type: "POST",
                    data: params,
                    async: false,
                    success: function(data) {
                        hasLicense = data.length > 0;

                        data.forEach(function(path) {
                            licensedAssetPathArray.push(path);
                            licensedAssetPaths += "path=" + path + "&";
                        });

                        if (hasLicense) {
                            window.sessionStorage.setItem("licensedAssetPaths", licensedAssetPaths);

                            // if licensed assets were found, query for unlicensed assets as well
                            params.licensed = false;

                            Granite.$.ajax({
                                url: licenseCheckURL,
                                type: "POST",
                                data: params,
                                async: false,
                                success: function(data) {
                                    var nonLicensedAssetPaths = {};

                                    data.forEach(function(path) {
                                        nonLicensedAssetPaths[path] = true;
                                    });

                                    window.sessionStorage.setItem("nonLicensedAssetPaths",
                                        JSON.stringify(nonLicensedAssetPaths));
                                }
                            });
                        }
                    }
                });
            } else {
                var collectionNonLicensedAssets = {};

                Granite.$.ajax({
                    url: licenseCheckURL,
                    type: "POST",
                    data: params,
                    async: false,
                    success: function(data) {
                        for (var p in data) {
                            if (p !== "license") {
                                if (data[p] === true) {
                                    licensedAssetPathArray.push(p);
                                    licensedAssetPaths += "path=" + p + "&";
                                } else {
                                    collectionNonLicensedAssets[p] = true;
                                }
                            }
                        }
                        // process html
                        if (data["license"] === true) {
                            hasLicense = true;
                            window.sessionStorage.setItem("licensedAssetPaths", licensedAssetPaths);
                            window.sessionStorage.setItem("nonLicensedAssetPaths",
                                JSON.stringify(collectionNonLicensedAssets));
                        }
                    }
                });
            }

            if (hasLicense) {
                var data = {
                    "path": licensedAssetPathArray,
                    "ck=": Date.now(),
                    "_charset_": "utf-8"
                };
                post(licenseSelectionURL, data);
            }

            return hasLicense;
        }

        $(document).off("click", downloadActivator).one("click", downloadActivator, function(e) {
            var activator = $(this);
            var patharr = [];
            var paths = "";
            // selections
            var items = $(".foundation-selections-item");
            var ui = $(window).adaptTo("foundation-ui");

            if (ui !== undefined) {
                ui.wait();
            }
            /*
                the selection of elements persist even after changing the panel from dropdown
                so we are chacking if the selected elements are visible
                so that we can send the correct info to backend for downloadasset popup
            */
            var areItemsVisible = areSelectedItemsVisible(items);
            // removing the selection on previous panel because the panel has been changed
            removeHiddenElementsSelection(items);
            if (items.length && areItemsVisible) {
                if (items.data("foundation-collection-item-id").startsWith("/content/dam/collections/")) {
                    window.sessionStorage.setItem("collection", true);
                }
                items.each(function(i) {
                    var item = $(this);
                    var itemPath = item.data("foundation-collection-item-id");
                    patharr.push(itemPath);
                    // "itemPath" has to be encoded to distinguish the "&" in path vs
                    // it being used for multi-selected assets
                    paths += "path=" + encodeURIComponent(itemPath) + "&";
                });

                // remove the last '&'
                paths = paths.substr(0, paths.length - 1);
            } else {
                // quick actions
                var path = activator.data("itempath");
                if (path === undefined) {
                    var pathname = location.pathname;
                    // assetdetails & annotate page
                    if (pathname.indexOf("/assetdetails.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/assetdetails.html") + 18));
                    } else if (pathname.indexOf("/annotate.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/annotate.html") + 14));
                    }
                }
                patharr.push(path);

                // To be consistent with multi-selected assets: encode the path to distinguish two uses of "&"
                path = encodeURIComponent(path);
                paths = "path=" + path;
            }
            // If lightbox collection is to be downloaded then change the paths accordingly
            if (toDownloadLightbox === true) {
                paths = lightboxCollectionPath;
                toDownloadLightbox = false;
            }

            // keep path in window, so that it can be accessible while starting download
            // note: path is encoded
            window.sessionStorage.damAssetDownloads = paths;
            var downloadUrl = Granite.HTTP.externalize(activator.data("href"));
            var licenseCheckURL = Granite.HTTP.externalize(activator.data("haslicense-href"));
            var licenseSelectionURL = Granite.HTTP.externalize(activator.data("license-href"));
            var type = $(".foundation-selections-item").data("type");
            var params = {
                "path": patharr,
                "_charset_": "utf-8",
                "type": type
            };

            openDownloadDialog(licenseCheckURL, licenseSelectionURL, downloadUrl, params, function onComplete() {
                // Clear the spinner
                if (ui !== undefined) {
                    ui.clearWait();
                }
            });
        });

        // Post to the provided URL with the specified parameters.
        function post(path, parameters) {
            var form = $("<form></form>");
            form.attr("method", "post");
            form.attr("action", path);
            $.each(parameters, function(key, value) {
                if ($.isArray(value)) {
                    $.each(value, function(keyArray, valueArray) {
                        var field = $("<input></input>");
                        field.attr("type", "hidden");
                        field.attr("name", key);
                        field.attr("value", valueArray);
                        form.append(field);
                    }
                    );
                } else {
                    var field = $("<input></input>");
                    field.attr("type", "hidden");
                    field.attr("name", key);
                    field.attr("value", value);
                    form.append(field);
                }
            });
            // The form needs to be a part of the document in
            // order for us to be able to submit it.
            $(document.body).append(form);

            var ui = $(window).adaptTo("foundation-ui");

            // Clear the spinner before showing the modal
            if (ui !== undefined) {
                ui.clearWait();
            }

            form.submit();
        }

        window.Dam = window.Dam || {};
        Dam.Util = Dam.Util || {};
        Dam.Util.Download = Dam.Util.Download || {};
        Dam.Util.Download.openDownloadDialog = openDownloadDialog;
        Dam.Util.Download.getTotalSizeAndCount = getTotalSizeAndCount;
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2016 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";
    // add to collection action
    var addtocollectionWizardURL = "/mnt/overlay/dam/gui/content/collections/addtocollectionwizard.external.html";

    $(document).on("foundation-contentloaded", function(e) {
        var addtocollectionActivator = ".cq-damadmin-admin-actions-add-to-collection-activator";

        $(document).off("click", addtocollectionActivator).one("click", addtocollectionActivator, function(e) {
            var activator = $(this);
            var pathsObject = {};

            // selections
            var items = $(".foundation-selections-item");
            var ui = $(window).adaptTo("foundation-ui");
            var patharr = [];
            if (ui !== undefined) {
                ui.wait();
            }

            if (items.length) {
                items.each(function(i) {
                    var item = $(this);
                    var itemPath = item.data("foundation-collection-item-id");
                    patharr.push(itemPath);
                    pathsObject[itemPath] = true;
                });
            } else {
                // quick actions
                var path = activator.data("itempath");
                if (path === undefined) {
                    var pathname = location.pathname;
                    // assetdetails & annotate page
                    if (pathname.indexOf("/assetdetails.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/assetdetails.html") + 18));
                    } else if (pathname.indexOf("/annotate.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/annotate.html") + 14));
                    }
                }
                pathsObject[path] = true;
                patharr.push(path);
            }

            var url = Granite.HTTP.externalize(addtocollectionWizardURL);
            var data = {
                "item": patharr,
                "_charset_": "utf-8"
            };
            if (url) {
                post(url, data);
            }
        });

        // Post to the provided URL with the specified parameters.
        function post(path, parameters) {
            var form = $("<form></form>");
            form.attr("method", "post");
            form.attr("action", path);
            $.each(parameters, function(key, value) {
                if ($.isArray(value)) {
                    $.each(value, function(keyArray, valueArray) {
                        var field = $("<input></input>");
                        field.attr("type", "hidden");
                        field.attr("name", key);
                        field.attr("value", valueArray);
                        form.append(field);
                    }
                    );
                } else {
                    var field = $("<input></input>");
                    field.attr("type", "hidden");
                    field.attr("name", key);
                    field.attr("value", value);
                    form.append(field);
                }
            });
            // The form needs to be a part of the document in
            // order for us to be able to submit it.
            $(document.body).append(form);

            //clear the spinner
            var ui = $(window).adaptTo("foundation-ui");
            if (ui !== undefined) {
                ui.clearWait();
            }
            form.submit();
        }
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2016 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $, Dam) {
    "use strict";
    // view properties action
    var viewpropertiesWizardURL = "/mnt/overlay/dam/gui/content/assets/metadataeditor.external.html";

    $(document).on("foundation-contentloaded", function(e) {
        var viewPropertiesActivator = ".foundation-damadmin-properties-activator";

        $(document).off("click", viewPropertiesActivator).one("click", viewPropertiesActivator, function(e) {
            var activator = $(this);
            var paths = "";
            var pathsObject = {};
            var postParamLimit =
                this.dataset.foundationCollectionAction
                    ? $.parseJSON(this.dataset.foundationCollectionAction).data.postRequestLimit : 1;
            // selections
            var items = $(".foundation-selections-item");
            var ui = $(window).adaptTo("foundation-ui");
            var patharr = [];
            if (ui !== undefined) {
                ui.wait();
            }

            var pathname = location.pathname;
            if (items.length && pathname.indexOf("/assetdetails.html") === -1) {
                items.each(function(i) {
                    var item = $(this);
                    var itemPath = item.data("foundation-collection-item-id");
                    patharr.push(itemPath);
                    paths += "item=" + encodeURIComponent(itemPath).replace(/%2F/g, "/") + "&";
                    pathsObject[itemPath] = true;
                });

                // remove the last '&'
                paths = paths.substr(0, paths.length - 1);
            } else {
                // quick actions
                var path = activator.data("itempath");
                if (path === undefined) {
                    // assetdetails & annotate page
                    if (pathname.indexOf("/assetdetails.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/assetdetails.html") + 18));
                    } else if (pathname.indexOf("/annotate.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/annotate.html") + 14));
                    }
                }
                paths = "item=" + encodeURIComponent(path).replace(/%2F/g, "/");
                pathsObject[path] = true;
                patharr.push(path);
            }

            var url = Granite.HTTP.externalize(viewpropertiesWizardURL);

            if (url && patharr) {
                if (patharr.length <= postParamLimit) {
                    var getURL = url + "?_charset_=utf-8&";
                    // GET Request
                    getURL += paths;

                    //clear the spinner
                    if (ui !== undefined) {
                        ui.clearWait();
                    }

                    window.referrer = location.href;
                    window.location.href = getURL;
                } else {
                    // POST Request
                    var data = {
                        "item": patharr,
                        "_charset_": "utf-8"
                    };
                    if (Dam.Util.openWithFormPost !== undefined) {
                        Dam.Util.openWithFormPost(url, data);
                    } else {
                        // for backward compatibility
                        post(url, data);
                    }
                }
            }
        });

        // Post to the provided URL with the specified parameters.
        function post(path, parameters) {
            var form = $("<form></form>");
            form.attr("method", "post");
            form.attr("action", path);
            $.each(parameters, function(key, value) {
                if ($.isArray(value)) {
                    $.each(value, function(keyArray, valueArray) {
                        var field = $("<input></input>");
                        field.attr("type", "hidden");
                        field.attr("name", key);
                        field.attr("value", valueArray);
                        form.append(field);
                    }
                    );
                } else {
                    var field = $("<input></input>");
                    field.attr("type", "hidden");
                    field.attr("name", key);
                    field.attr("value", value);
                    form.append(field);
                }
            });
            // The form needs to be a part of the document in
            // order for us to be able to submit it.
            $(document.body).append(form);

            //clear the spinner
            var ui = $(window).adaptTo("foundation-ui");
            if (ui !== undefined) {
                ui.clearWait();
            }

            form.submit();
        }
    });
})(document, Granite.$, Dam);

/*
 ADOBE CONFIDENTIAL

 Copyright 2016 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";
    // Move assets action
    var moveassetsWizardURL = "/mnt/overlay/dam/gui/content/assets/moveassetwizard.external.html";

    $(document).on("foundation-contentloaded", function(e) {
        var moveAssetsActivator = ".cq-damadmin-admin-actions-move-activator";

        $(document).off("click", moveAssetsActivator).one("click", moveAssetsActivator, function(e) {
            var activator = $(this);
            var pathsObject = {};

            var isSelectAllMode = false;
            var unselectedItemsPaths = [];
            var sourceParentPath;
            var actionConfig = activator.data("foundationCollectionAction");
            if (actionConfig && actionConfig.target && actionConfig.activeSelectionCount === "bulk") {
                var collection = document.querySelector(".foundation-collection" + actionConfig.target);
                if (collection && collection.dataset.foundationSelectionsSelectallMode === "true") {
                    isSelectAllMode = true;
                    $(collection).find(".foundation-collection-item:not(.foundation-selections-item)").each(function() {
                        var itemPath = this.dataset.foundationCollectionItemId;
                        if (itemPath) {
                            unselectedItemsPaths.push(itemPath);
                        }
                    });
                    sourceParentPath = collection.dataset.foundationCollectionId;
                }
            }
            // selections
            var items = $(".foundation-selections-item");
            var ui = $(window).adaptTo("foundation-ui");
            var patharr = [];
            if (ui !== undefined) {
                ui.wait();
            }

            if (items.length) {
                items.each(function(i) {
                    var item = $(this);
                    var itemPath = item.data("foundation-collection-item-id");
                    patharr.push(itemPath);
                    pathsObject[itemPath] = true;
                });
            } else {
                // quick actions
                var path = activator.data("itempath");
                if (path === undefined) {
                    var pathname = location.pathname;
                    // assetdetails & annotate page
                    if (pathname.indexOf("/assetdetails.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/assetdetails.html") + 18));
                    } else if (pathname.indexOf("/annotate.html") > -1) {
                        path = decodeURIComponent(pathname.substring(pathname.indexOf("/annotate.html") + 14));
                    }
                }
                pathsObject[path] = true;
                patharr.push(path);
            }

            var url = Granite.HTTP.externalize(moveassetsWizardURL);

            if (url) {
                // POST Request
                var data = {
                    "item": patharr,
                    "_charset_": "utf-8"
                };
                if (isSelectAllMode) {
                    data.exceptPath = unselectedItemsPaths;
                    data.sourceParentPath = sourceParentPath;
                }
                post(url, data);
            }
        });

        // Post to the provided URL with the specified parameters.
        function post(path, parameters) {
            var form = $("<form></form>");
            form.attr("method", "post");
            form.attr("action", path);
            $.each(parameters, function(key, value) {
                if ($.isArray(value)) {
                    $.each(value, function(keyArray, valueArray) {
                        var field = $("<input></input>");
                        field.attr("type", "hidden");
                        field.attr("name", key);
                        field.attr("value", valueArray);
                        form.append(field);
                    }
                    );
                } else {
                    var field = $("<input></input>");
                    field.attr("type", "hidden");
                    field.attr("name", key);
                    field.attr("value", value);
                    form.append(field);
                }
            });
            // The form needs to be a part of the document in
            // order for us to be able to submit it.
            $(document.body).append(form);

            //clear the spinner
            var ui = $(window).adaptTo("foundation-ui");
            if (ui !== undefined) {
                ui.clearWait();
            }

            form.submit();
        }
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $, AssetReferences, Promise) {
    "use strict";

    var DeleteAction = {
        /**
         * Delete collection is 3 step process.
         * 1. Conform delete by showing user a confirm dialog.
         * 2. Delete the collection(s).
         * 3. Reload page.
         */
        deleteCollection: function() {
            Promise.resolve({ type: "collection" })
                .then(confirmDelete)
                .then(deleteCollections)
                .then(loadPage)
                .catch(function(err) {
                    if (err) {
                        throw err;
                    }
                    // do nothing, delete cancelled
                });
        },

        /**
         * Delete Asset(s) and/or Folder(s) is 5 step process.
         * 1. Conform delete by showing user a confirm dialog.
         * 2. Show references/activations info to user and confirm force delete if references/activations are present.
         * 3. Delete the asset(s) and/or folder(s).
         * 4. Post delete cleanup. Doesn't apply to async delete.
         * 5. Reload page.
         */
        deleteAssets: function(bulkDeleteData) {
            Promise.resolve(
                {
                    type: "asset",
                    bulkDeleteData: bulkDeleteData
                })
                .then(confirmDelete)
                .then(confirmReferencesDelete)
                .then(deleteAsset)
                .then(function(deleteData) {
                    if (deleteData.isAsync) {
                    // we don't need post cleanup for async delete
                        return Promise.resolve(deleteData);
                    } else {
                        return postDeleteCleanup(deleteData);
                    }
                })
                .then(loadPage)
                .catch(function(err) {
                    if (err) {
                        throw err;
                    }
                // do nothing, delete cancelled
                });
        }
    };

    $(document).on("foundation-contentloaded", function(e) {
        var deleteActivator = ".cq-damadmin-admin-actions-delete-activator";

        $(document).off("click", deleteActivator).on("click", deleteActivator, function(e) {
            var activator = $(this);
            var type = "asset";
            if (activator.data("type")) {
                type = activator.data("type").split(" ")[0];
            }
            if (type === "collection") {
                DeleteAction.deleteCollection();
            } else {
                var bulkDeleteData = getBulkDeleteData(activator.data("foundationCollectionAction"));
                DeleteAction.deleteAssets(bulkDeleteData);
            }
        });
    });

    function getBulkDeleteData(config) {
        var target = Granite.UI.Foundation.Utils.sanitizeHtml(config.target);
        var bulkDeleteData;
        var exceptPath = [];
        if (config && target && config.activeSelectionCount === "bulk") {
            var $collection = $(target);
            if ($collection.length && $collection[0].dataset.foundationSelectionsSelectallMode === "true") {
                var paginationAPI = $collection.adaptTo("foundation-collection").getPagination();
                if (paginationAPI && paginationAPI.hasNext) {
                    $collection.find(".foundation-collection-item:not(.foundation-selections-item)").each(function() {
                        var itemPath = this.dataset.foundationCollectionItemId;
                        if (itemPath) {
                            exceptPath.push(itemPath);
                        }
                    });
                    bulkDeleteData = {
                        sourceParentPath: $collection[0].dataset.foundationCollectionId,
                        exceptPath: exceptPath
                    };
                }
            }
        }
        return bulkDeleteData;
    }

    /**
     * Uses data - type, bulkDeleteData
     * Sets data - paths
     */
    function confirmDelete(deleteData) {
        return new Promise(function(next, cancel) {
            var selectedItems = $(".foundation-selections-item");
            var paths = [];
            selectedItems.each(function() {
                paths.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
            });

            deleteData.paths = paths;

            var headerText = Granite.I18n.get("Delete Asset");
            if (deleteData.type === "collection") {
                headerText = Granite.I18n.get("Delete Collection");
            }

            var dialog = new Coral.Dialog().set({
                id: "deleteAssetDialog",
                header: {
                    innerHTML: headerText
                }
            });
            document.body.appendChild(dialog);
            var footer = dialog.footer;
            var cancelBtn = new Coral.Button();
            cancelBtn.label.textContent = Granite.I18n.get("Cancel");
            footer.appendChild(cancelBtn).on("click", function() {
                dialog.hide();
                dialog.remove();
                cancel();
            });
            var deleteButton = new Coral.Button();
            deleteButton.label.textContent = Granite.I18n.get("Delete");
            deleteButton.variant = "warning";
            footer.appendChild(deleteButton).on("click", function() {
                dialog.hide();
                dialog.remove();
                next(deleteData);
            });
            deleteButton.setAttribute("trackingfeature", "aem:assets:asset:delete");

            var dialogContent = dialog.content;
            dialogContent.innerHTML = "";
            dialogContent.appendChild(getDeleteMessageParagraph(selectedItems, deleteData));
            dialogContent.appendChild(function() {
                var para = document.createElement("p");
                $.each(selectedItems, function(i, item) {
                    var title = $(item)
                        .find(".foundation-collection-assets-meta")
                        .data("foundation-collection-meta-title");
                    if (!title) {
                        title = $(item).data("foundation-collection-item-id");
                        if (title !== undefined) {
                            title = title.substring(title.lastIndexOf("/") + 1);
                        }
                    }
                    para.appendChild(document.createTextNode(title));
                    para.appendChild(document.createElement("br"));
                });
                para.appendChild(document.createElement("br"));
                return para;
            }());
            dialog.show();
        });
    }

    /* Uses data - paths, bulkDeleteData
     * Sets data - none
     */
    function confirmReferencesDelete(deleteData) {
        return new Promise(function(next, cancel) {
            var hiddenPaths = [];
            var refsPromise;
            if (deleteData.bulkDeleteData) {
                refsPromise = AssetReferences.fetchFromSourceParent(
                    deleteData.bulkDeleteData.sourceParentPath,
                    deleteData.bulkDeleteData.exceptPath,
                    AssetReferences.REF_MODE.ALL);
            } else {
                refsPromise = AssetReferences.fetchFromPaths(deleteData.paths, AssetReferences.REF_MODE.ALL);
            }

            refsPromise.then(function(references) {
                if (references.localRefs) {
                    $.each(references.localRefs, function(index, value) {
                        // These folders contain hidden files that
                        // are created when interactive image and
                        // video assets are modified.
                        if (value.startsWith("/content/dam/_VTT")) {
                            hiddenPaths.push(value);
                        }
                    });
                }
                deleteData.hiddenPaths = hiddenPaths;
                if (references.localRefs.length <= 0 &&
                    references.activations.found === false &&
                    references.remoteRefs.status === AssetReferences.REMOTE_REFS_STATUS.SUCCESS &&
                    references.remoteRefs.count <= 0
                ) {
                    // no references
                    next(deleteData);
                } else {
                    showReferencesDialog(references, function() {
                        next(deleteData);
                    }, cancel);
                }
            }, function() {
                showDeleteErrorDialog(Granite.I18n.get("Failed to get references."));
                cancel();
            });
        });
    }

    /**
     * This function confirms if user want to delete resources with references and activations.
     */
    function showReferencesDialog(references, next, cancel) {
        var dialog = new Coral.Dialog().set({
            id: "forceDelDialog",
            variant: "error",
            header: {
                innerHTML: Granite.I18n.get("Force Delete")
            },
            content: {
                innerHTML: getForceDeleteMessage(references)
            }
        });

        var footer = dialog.footer;
        var cancelBtn = new Coral.Button();
        cancelBtn.label.textContent = Granite.I18n.get("Cancel");
        footer.appendChild(cancelBtn).on("click", function() {
            dialog.hide();
            dialog.remove();
            cancel();
        });
        var deleteButton = new Coral.Button();
        deleteButton.label.textContent = Granite.I18n.get("Delete");
        deleteButton.variant = "warning";
        footer.appendChild(deleteButton).on("click", function() {
            dialog.hide();
            dialog.remove();
            next();
        });

        document.body.appendChild(dialog);
        dialog.show();
    }

    /* Uses data - paths, bulkDeleteData, hiddenPaths
     * Sets data - collection, pageId, isAsync
     */
    function deleteAsset(deleteData) {
        return new Promise(function(next, cancel) {
            var url;
            var data = {};
            var collection;
            var pageId = "";
            var selectedItems = $(".foundation-selections-item");
            // async delete doesn't support bulk data.
            var isAsyncDelete = deleteData.bulkDeleteData ? false : isAsync(selectedItems);
            deleteData.isAsync = isAsyncDelete;
            collection = document.querySelector(".cq-damadmin-admin-childpages");
            if (!collection) {
                collection = document.querySelector("#granite-omnisearch-result");
            }
            pageId = collection.getAttribute("data-foundation-collection-id");
            deleteData.collection = collection;
            deleteData.pageId = pageId;
            url = "/bin/wcmcommand";
            data = {
                force: true,
                "_charset_": "utf-8"
            };
            if (deleteData.bulkDeleteData) {
                url = deleteData.bulkDeleteData.sourceParentPath + ".bulkassets.delete";
                Object.assign(data, deleteData.bulkDeleteData);
            } else {
                Object.assign(data, {
                    cmd: "deletePage",
                    path: isAsyncDelete ? deleteData.paths.concat(deleteData.hiddenPaths) : deleteData.paths
                });
            }
            if (isAsyncDelete) {
                url = "/bin/asynccommand";

                data["operation"] = getOperation();

                if (deleteData.paths.length === 1) {
                    if (pageId) {
                        data.description = "Deleting " + deleteData.paths[0] + " from " + pageId;
                    } else {
                        data.description = "Deleting " + deleteData.paths[0];
                    }
                }

                if (deleteData.paths.length > 1) {
                    if (pageId) {
                        data.description = "Deleting " + deleteData.paths.length + " items from " + pageId;
                    } else {
                        data.description = "Deleting " + deleteData.paths.length + " items";
                    }
                }
            }
            // hack for omnisearch. can't figure a better way right now
            var omnisearchResult = document.querySelector("#granite-omnisearch-result");
            if (omnisearchResult) {
                collection = omnisearchResult;
            }
            var ui = $(window).adaptTo("foundation-ui");
            if (!isAsyncDelete) {
                ui.wait();
            }

            $.ajax({
                url: url,
                type: "post",
                data: data,
                success: function() {
                    if (isAsyncDelete) {
                        var successMessage = Granite.I18n.get("Your deletion task has been initiated. You will be notified on successful completion.");// eslint-disable-line max-len
                        ui.prompt(Granite.I18n.get("Success"), successMessage, "success", [{
                            text: Granite.I18n.get("OK"),
                            primary: true,
                            handler: function() {
                                location.reload();
                            }
                        }]);
                    }
                    next(deleteData);
                },
                error: function(response) {
                    ui.clearWait();
                    showDeleteErrorDialog(Granite.I18n.get("Failed to delete."));
                    cancel();
                }
            });
        });
    }

    function showDeleteErrorDialog(message) {
        var $errDialog = $("delErrorDialog");
        var errDialog;
        if ($errDialog.length <= 0) {
            errDialog = new Coral.Dialog().set({
                id: "delErrorDialog",
                variant: "error",
                header: {
                    innerHTML: Granite.I18n.get("Error")
                },
                content: {
                    innerHTML: $("<p></p>").text(message)[0].outerHTML
                },
                footer: {
                    innerHTML: $('<button is="coral-button" variant="primary" ' +
                                    'coral-close size="M"></button>').text(Granite.I18n.get("Ok"))[0].outerHTML
                }
            });
            document.body.appendChild(errDialog);
        } else {
            errDialog = $errDialog[0];
        }
        errDialog.show();
    }

    /**
     * Force removal of hidden assets.
     *
     * Uses data - hiddenPaths
     * Sets data - none
     */
    function postDeleteCleanup(deleteData) {
        return new Promise(function(next, cancel) {
            var ui = $(window).adaptTo("foundation-ui");
            if (deleteData.hiddenPaths && deleteData.hiddenPaths.length > 0) {
                // Force delete hidden paths before returning to user.
                var url = "/bin/wcmcommand";
                var data = {
                    cmd: "deletePage",
                    path: deleteData.hiddenPaths,
                    force: true
                };
                $.ajax(url, { "data": data,
                    type: "post",
                    "_charset_": "utf-8",
                    complete: function() {
                        ui.clearWait();
                        next(deleteData);
                    } });
            } else {
                ui.clearWait();
                next(deleteData);
            }
        });
    }

    /**
     * Uses data - pageId
     * Sets data - none
     */
    function loadPage(deleteData) {
        return new Promise(function(next, cancel) {
            $(deleteData.collection).adaptTo("foundation-collection").load(deleteData.pageId);
            next(deleteData);
            $(deleteData.collection).adaptTo("foundation-collection").reload();
        });
    }

    /**
     * Uses data - none
     * Sets data - collection, pageId
     */
    function deleteCollections(deleteData) {
        return new Promise(function(next, cancel) {
            var url;
            var data = {};
            var collection;
            var pageId = "";

            var ui = $(window).adaptTo("foundation-ui");
            ui.wait();
            collection = document.querySelector(".cq-damadmin-admin-childcollections");
            // hack for omnisearch. can't figure a better way right now
            var omnisearchResult = document.querySelector("#granite-omnisearch-result");
            if (omnisearchResult) {
                collection = omnisearchResult;
            }
            if (!collection) {
                collection = document.querySelector("#granite-omnisearch-result");
            }
            pageId = collection.getAttribute("data-foundation-collection-id");
            deleteData.collection = collection;
            deleteData.pageId = pageId;
            url = Granite.HTTP.externalize(deleteData.paths[0] + ".collection.html");
            data = {
                ":operation": "deleteCollection",
                "path": deleteData.paths,
                "_charset_": "utf-8"
            };

            $.ajax({
                url: url,
                type: "post",
                data: data,
                success: function() {
                    ui.clearWait();
                    next(deleteData);
                },
                error: function(response) {
                    ui.clearWait();
                    showDeleteErrorDialog(Granite.I18n.get("Failed to delete."));
                    cancel();
                }
            });
        });
    }

    // returns the paragraph element to show on delete confirmation dialog.
    function getDeleteMessageParagraph($selectedItems, deleteData) {
        var para = document.createElement("p");
        if ($selectedItems.length === 1) {
            if (deleteData.type === "collection") {
                para.innerHTML = Granite.I18n.get("You are going to delete the following collection:");
            } else {
                para.innerHTML = Granite.I18n.get("You are going to delete the following asset:");
            }
            return para;
        } else if ($selectedItems.length > 1) {
            if (deleteData.type === "collection") {
                para.innerHTML = Granite.I18n.get("You are going to delete the following {0} collections:",
                    $selectedItems.length);
            } else {
                if (deleteData.bulkDeleteData) {
                    para.innerHTML = Granite.I18n.get("You are going to delete all assets (except deselected ones) from the current location {0}.", deleteData.bulkDeleteData.sourceParentPath);// eslint-disable-line max-len
                } else {
                    para.innerHTML = Granite.I18n.get("You are going to delete the following {0} assets:",
                        $selectedItems.length);
                }
            }
            return para;
        }
    }

    function getForceDeleteMessage(references) {
        var hasLocalRefsOrActivations = (references.localRefs.length > 0 || references.activations.found === true);
        var hasRemoteRefs = (references.remoteRefs.status === AssetReferences.REMOTE_REFS_STATUS.SUCCESS &&
            references.remoteRefs.count > 0);
        var remoteRefsFailed = (references.remoteRefs.status === AssetReferences.REMOTE_REFS_STATUS.FAILED);
        var remoteRefsPending = (references.remoteRefs.status === AssetReferences.REMOTE_REFS_STATUS.PENDING);
        var message;
        if (hasLocalRefsOrActivations) {
            if (hasRemoteRefs) {
                message = Granite.I18n.get("One or more item(s) has local references and {0} remote references and/or activated.", references.remoteRefs.count); // eslint-disable-line max-len
            } else if (remoteRefsPending) {
                message = Granite.I18n.get("One or more item(s) has local references and/or activated. Remote references are still being retrieved."); // eslint-disable-line max-len
            } else if (remoteRefsFailed) {
                message = Granite.I18n.get("One or more item(s) has local references and/or activated. Remote references could not be retrieved."); // eslint-disable-line max-len
            } else {
                message = Granite.I18n.get("One or more item(s) has local references and/or activated.");
            }
        } else {
            if (remoteRefsPending) {
                message = Granite.I18n.get("Remote references for one or more item(s) are still being retrieved.");
            } else if (remoteRefsFailed) {
                message = Granite.I18n.get("Remote references for one or more item(s) could not be retrieved.");
            } else if (hasRemoteRefs) {
                message = Granite.I18n.get("One or more item(s) have {0} remote references and/or are activated.", references.remoteRefs.count); // eslint-disable-line max-len
            }
        }
        return message;
    }

    function getTotalCounts(selectedItems) {
        var total = selectedItems.length;
        var folders = [];
        for (var i = 0; i < selectedItems.length; i++) {
            var type = $(selectedItems[i]).find("div.foundation-collection-assets-meta")
                .data("foundationCollectionMetaType");
            if (type === "directory") {
                var item = $(selectedItems[i]);
                var path = item.data("foundationCollectionItemId") || item.data("path");
                folders.push(path);
            }
        }
        // query to get total assets/folders count under these folders
        if (folders.length > 0) {
            total = total + getAssetAndFolderCount(folders);
        }
        return total;
    }

    function getAssetAndFolderCount(folders) {
        var count = 0;
        // count number of assets
        $.ajax({
            async: false,
            url: Granite.HTTP.externalize("/bin/numberofentitiesinfolders.json"),
            type: "POST",
            data: {
                "folderpaths": folders
            },
            success: function(response) {
                count = response.entitycount;
            },
            error: function() {
                count = 0;
            }
        });
        return count;
    }

    /**
     * Method to check if current delete operation should be processed async
     * @param selectedItems items to delete
     * @param folderDelete is any of the items to delete a folder
     * @returns {boolean} {@code true} if operation should be async, {@code false} otherwise
     */
    function isAsync(selectedItems) {
        var count = getTotalCounts(selectedItems);
        var isAsyncDel = false;

        $.ajax({
            async: false,
            url: Granite.HTTP.externalize("/bin/asynccommand"),
            type: "GET",
            data: {
                "assetCount": count,
                "operation": getOperation(),
                "optype": "CHKASYN"
            },
            success: function(resp) {
                var jsonRes = resp;
                if (typeof resp === "string" || resp instanceof String) {
                    jsonRes = $.parseJSON(resp);
                }
                isAsyncDel = jsonRes.isasync;
            }
        });
        return isAsyncDel;
    }

    function getOperation() {
        var operation;

        if (Granite.Toggles.isEnabled("FT_ASSETS-32165")) {
            operation = "DELETE_ASSETS";
        } else {
            operation = "DELETE";
        }

        return operation;
    }
})(document, Granite.$, Dam.AssetReferences, window.Promise);

/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";

    var removeFromCollection;
    var rel = ".cq-damadmin-admin-actions-removefromcollection";

    var RemoveFromCollection = new Class({

        actionBarItem: null,
        dialog: null,

        initialize: function() {
            var self = this;
            self.actionBarItem = document.querySelector(rel);

            if (!self.actionBarItem) {
                return;
            }

            Coral.commons.ready(self.actionBarItem, function() {
                self._createDialog();
                self.actionBarItem.on("click", function(event) {
                    self.dialog.show();
                });
            });
        },

        _createDialog: function() {
            var self = this;

            if (!self.dialog) {
                var headerText = "Remove From Collection";

                self.dialog = new Coral.Dialog().set({
                    id: "removeFromCollectionDialog",
                    header: {
                        innerHTML: Granite.I18n.get(headerText)
                    }
                });
            }

            var footer = self.dialog.footer;

            var cancelButton = new Coral.Button().set({
                variant: "default"
            });
            cancelButton.label.textContent = Granite.I18n.get("Cancel");
            footer.appendChild(cancelButton);
            cancelButton.on("click", function() {
                self.dialog.hide();
            });

            var removeButton = new Coral.Button().set({
                variant: "primary"
            });
            removeButton.label.textContent = Granite.I18n.get("Remove");
            footer.appendChild(removeButton);
            removeButton.on("click", function() {
                self.removeFromColletion();
                self.dialog.hide();
            });

            $(document).on("foundation-selections-change", function(event) {
                var selectedItems = event.target.selectedItems;
                var dialogContent = self.dialog.content;
                dialogContent.innerHTML = "";
                // If selection count is 0 hide the dialog otherwise it
                // will show empty dialog (CQ-4259831)
                if (selectedItems.length === 0) {
                    self.dialog.hide();
                    return;
                }
                // remove from collection action should not be diaplyed for smart collection.
                $(rel + ".foundation-collection-action").each(function() {
                    var action = $(this);
                    var collectionType = $("#dam-collection-type").data("type");
                    if (collectionType && collectionType === "SMART") {
                        action.hide();
                    } else {
                        action.css("display", "block");
                    }
                });

                if (selectedItems.length === 1) {
                    dialogContent.appendChild(function() {
                        var para = document.createElement("p");
                        para.innerHTML =
                            Granite.I18n.get("You are going to remove the following item from the collection:");
                        return para;
                    }());
                } else if (selectedItems.length > 1) {
                    dialogContent.appendChild(function() {
                        var para = document.createElement("p");
                        para.innerHTML =
                            Granite.I18n.get("You are going to remove the following {0} items from the collection:",
                                selectedItems.length);
                        return para;
                    }());
                }

                dialogContent.appendChild(function() {
                    var para = document.createElement("p");
                    selectedItems.forEach(function(item) {
                        para.appendChild(document.createTextNode($(item).find(".foundation-collection-assets-meta")
                            .data("foundation-collection-meta-title")));
                        para.appendChild(document.createElement("br"));
                    });
                    para.appendChild(document.createElement("br"));
                    return para;
                }());
            });
        },

        removeFromColletion: function() {
            var paths = [];
            var collection = document.querySelector(".cq-damadmin-admin-childcollections");
            collection.selectedItems.forEach(function(item) {
                paths.push(item.getAttribute("data-foundation-collection-item-id"));
            });
            var resourcePath = $(".foundation-content-path").data("foundation-content-path");
            var url = Granite.HTTP.externalize(resourcePath + ".collection.html");

            var data = {
                ":operation": "remove",
                "path": paths,
                "_charset_": "utf-8"
            };

            $.ajax({
                url: url,
                type: "post",
                data: data,
                success: function() {
                    var contentApi = $(".foundation-content").adaptTo("foundation-content");
                    if (contentApi) {
                        contentApi.refresh();
                    } else {
                        location.reload(true);
                    }
                },
                error: function(response) {
                    new Coral.Dialog().set({
                        variant: "error",
                        header: {
                            innerHTML: Granite.I18n.get("Error")
                        },
                        content: {
                            innerHTML: "<p>" + Granite.I18n.get("Failed to remove.") + "</p>"
                        },
                        footer: {
                            innerHTML: '<button is="coral-button" variant="primary" ' +
                                        'coral-close size="M">' + Granite.I18n.get("Ok") + "</button>"
                        }
                    }).show();
                }
            });
        }

    });

    $(document).on("foundation-contentloaded", function(e) {
        if (!removeFromCollection) {
            removeFromCollection = new RemoveFromCollection();
            removeFromCollection.initialize();
        }
    });
})(document, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2014 Adobe Systems Incorporated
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

    // For Dynamic media create dropdown

    $(document).on("foundation-contentloaded", function(e) {
        $(".dm-create-set").on("click", rerouteEditor);
    });

    function rerouteEditor(e) {
        e.preventDefault();
        var href = $(this).attr("href");
        var hrefPart = href.split("?"); // parse the parameters
        var editorURL = hrefPart[0].substring(0, hrefPart[0].indexOf(".html") + 5); // get editor path
        // get real asset part
        var folderPath = $(".cq-damadmin-admin-childpages.foundation-collection").data("foundationCollectionId");
        editorURL += encodeURIComponent(folderPath).replace(/%2F/g, "/");
        if (hrefPart.length > 1) {
            editorURL += "?" + hrefPart[1];
        }
        window.location.href = editorURL;
    }
})(document, Granite.$);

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
    var rel = ".cq-damadmin-admin-actions-mpshare-activator";
    var unShareRel = ".cq-damadmin-admin-actions-mpunshare-activator";
    var mpConfirmation = "#mp-share-confirmation";
    var mpUnshareConfirmation = "#mp-unshare-confirmation";
    var mpShareError = "#mp-share-error";
    var mpShareSuccess = "#mp-share-success";
    var mpUnshareError = "#mp-unshare-error";
    var mpUnshareSuccess = "#mp-unshare-success";
    var mpParentShared = "#mp-share-notice";
    var loadedKey = "dam.gui.actions.mppublish.data.internal.loaded";

    $(document).on("click", rel, function(e) {
        var activator = $(this);

        // lazy load content
        _initialize(activator.get(0));

        var ismpShared = false;
        var isRootmpShared = false;
        if (ismpShared) {
            document.querySelector(mpUnshareConfirmation).show();
        } else if (isRootmpShared) {
            document.querySelector(mpParentShared).show();
        } else {
            // share
            document.querySelector(mpConfirmation).show();
        }
    });

    $(document).on("click", unShareRel, function(e) {
        var activator = $(this);

        // lazy load content
        _initialize(activator.get(0));

        var ismpShared = false;
        var isRootmpShared = false;
        if (ismpShared) {
            document.querySelector(mpUnshareConfirmation).show();
        } else if (isRootmpShared) {
            document.querySelector(mpParentShared).show();
        } else {
            // share
            document.querySelector(mpUnshareConfirmation).show();
        }
    });

    function _initialize(activator) {
        var $document = $(document);
        var src;

        if ($document.data(loadedKey)) {
            return;
        }

        $document.data(loadedKey, true);

        if (activator.dataset.foundationCollectionAction &&
                $.parseJSON(activator.dataset.foundationCollectionAction).data &&
                $.parseJSON(activator.dataset.foundationCollectionAction).data.src) {
            src = $.parseJSON(activator.dataset.foundationCollectionAction).data.src;
        } else {
            // activator is not configured for lazy loading.. returing
            return;
        }
        // load only from overlay, apps and libs
        if (!Granite.UI.Foundation.XSS.validUrlWithPrefixes(src, [ "/libs/", "/apps/", "/mnt/overlay/" ])) {
            return;
        }

        $.ajax({
            url: src,
            async: false,
            cache: false
        }).done(function(html) {
            var parser = $(window).adaptTo("foundation-util-htmlparser");

            parser.parse(Granite.UI.Foundation.XSS.sanitizeHtml(html)).then(function(fragment) {
                document.body.appendChild(fragment);
            });
        })
            .fail(function() {
                var title = Granite.I18n.get("Error");
                var message = Granite.I18n.get("Something went wrong.");

                var ui = $(window).adaptTo("foundation-ui");
                ui.alert(title, message, "error");
            });
    }


    function shareWithmp(paths) {
        if (paths.length > 0) {
            var url = Granite.HTTP.externalize(paths[0]);
            var settings = {
                "type": "POST",
                "data": {
                    "_charset_": "utf-8",
                    ":operation": "dam.mac.sync",
                    "type": "mediaportal",
                    "path": paths
                },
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
                document.querySelector(mpShareSuccess).show();
            }).fail(function(jqXHR, textStatus, errorThrown) {
                // show the error
                document.querySelector(mpShareError).show();
            });
        }
    }

    function unshareWithmp(paths) {
        if (paths.length > 0) {
            var url = Granite.HTTP.externalize(paths[0]);
            var settings = {
                "type": "POST",
                "data": {
                    "_charset_": "utf-8",
                    ":operation": "dam.mac.sync",
                    "type": "mediaportal",
                    "path": paths,
                    "disable": "true"
                },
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
                document.querySelector(mpUnshareSuccess).show();
            }).fail(function(jqXHR, textStatus, errorThrown) {
                // show the error
                document.querySelector(mpUnshareError).show();
            });
        }
    }


    function getCollection() {
        var $collection = $("#granite-omnisearch-result");
        if ($collection.length === 0) {
            $collection = $(".cq-damadmin-admin-childcollections.foundation-collection, " +
                        ".cq-damadmin-admin-childpages.foundation-collection");
        }
        return $collection;
    }

    function getSelectedItems() {
        return getCollection().find(".foundation-selections-item");
    }

    $(document).on("beforeshow", mpParentShared, function(e) {
        // change the description
        var items = getSelectedItems();

        var sharedRoot = $(items[0]).data("sharedRoot");
        var $modal = $(this);
        var $body = $modal.find(".coral-Modal-body");
        var strongtitle = "<br><span class=\"strong\">" + sharedRoot + "</span>";
        $body.html(Granite.I18n.get("Following parent folder already shared with Brand Portal: {0}", [ strongtitle ]));
    });

    $(document).on("click." + rel, ".mp-share-confirm", function(e) {
        document.querySelector(mpConfirmation).hide();
        var paths = [];

        var items = getSelectedItems();
        if (items.length === 0) {
            var pathname = location.pathname;

            // assetdetails page
            if (pathname.indexOf("/assetdetails.html") > -1) {
                paths.push($(".foundation-content")
                    .find(".foundation-content-path")
                    .data("foundation-content-path"));
            }
        } else {
            items.each(function(index, value) {
                paths.push($(value).data("foundation-collection-item-id"));
            });
        }
        shareWithmp(paths);
    });

    $(document).on("click." + rel, ".mp-unshare-confirm", function(e) {
        document.querySelector(mpUnshareConfirmation).hide();
        var paths = [];

        var items = getSelectedItems();
        if (items.length === 0) {
            var pathname = location.pathname;

            // assetdetails page
            if (pathname.indexOf("/assetdetails.html") > -1) {
                paths.push($(".foundation-content")
                    .find(".foundation-content-path")
                    .data("foundation-content-path"));
            }
        } else {
            items.each(function(index, value) {
                paths.push($(value).data("foundation-collection-item-id"));
            });
        }
        unshareWithmp(paths);
    });

    $(document).on("click." + rel, ".mp-share-success", function(e) {
        document.querySelector(mpShareSuccess).hide();

        var foundationCollection = getCollection();

        if (foundationCollection.length !== 0) {
            // refresh foundation-collection
            foundationCollection.adaptTo("foundation-collection").reload();
        }
    });

    $(document).on("click." + rel, ".mp-unshare-success", function(e) {
        document.querySelector(mpUnshareSuccess).hide();

        var foundationCollection = getCollection();

        if (foundationCollection.length !== 0) {
            foundationCollection.adaptTo("foundation-collection").reload();
        }
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2015 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";
    // print action - collect comment selection from timeline

    $(document).on("coral-overlay:open", "#dam-asset-print-dialog", function(event) {
        var $dialog = $("#dam-asset-print-dialog");
        var $form = $("#dam-asset-print-form");
        var $submitBtn = $("#dam-asset-print-form-submit");
        var $closeBtn = $("#dam-asset-print-form-close");
        var inputClass = "dam-asset-print-comment-selection";
        var $timeline = $(".cq-common-admin-timeline");
        var selectionState = {};

        if ($timeline.length && $timeline.prop("data-printSelectionState")) {
            selectionState = $timeline.prop("data-printSelectionState");
        }

        $form.find("." + inputClass).remove();

        for (var key in selectionState) {
            if (selectionState.hasOwnProperty(key)) {
                if (selectionState[key] === true) {
                    var inputName = "";
                    var inputValue = "";
                    if (key === "printAll" || key === "printApproval") {
                        inputName = key;
                        inputValue = selectionState[key];
                    } else {
                        inputName = "printAnnotation";
                        inputValue = key;
                    }

                    $("<input></input>")
                        .addClass(inputClass)
                        .attr("type", "hidden")
                        .attr("name", inputName)
                        .attr("value", inputValue)
                        .appendTo($form);
                }
            }
        }

        // prevent form submit and generate pdf url
        $submitBtn.off("click").on("click", function(e) {
            e.preventDefault();
            handleDirtyDocumentBody();
            $dialog[0].hide();
            var url = $form.attr("action") || "";
            var data = $form.serialize();
            var pdfURl = url.concat("?", data);
            window.open(pdfURl);
        });

        $closeBtn.on("click", function(e) {
            handleDirtyDocumentBody();
        });
    });

    // on foundation-field-change of a foundation-form (here the print form),
    // the document is marked as dirty so that it needs to be saved first before closing.
    // Unmark the body, so that the asset details page can be closed.
    function handleDirtyDocumentBody() {
        if ($(document.body) !== undefined && $(document.body).data("foundation-is-dirty")) {
            $(document.body).data("foundation-is-dirty", false);
        }
    }
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2017 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, Dam, $) {
    "use strict";

    $(document).on("foundation-contentloaded", function(e) {
        var annotateActivator = ".aem-assets-admin-actions-annotate-activator";
        var closeActivator = "#shell-propertiespage-closeactivator";

        function checkIfMultiPageAnnotation() {
            var loc = window.location.href;
            var multiPageAnnotateSelector = "/annotate.html/(.)*/subassets/";

            return loc.match(multiPageAnnotateSelector);
        }

        $(document).off("click", annotateActivator).on("click", annotateActivator, function(e) {
            var $actionItem = $(this);
            var data = $actionItem.data("foundationCollectionAction").data;
            var url = data.href;

            var selection = Dam.Util.getSelection();
            var path = Dam.Util.getSelectionSinglePath(selection);
            // check for remote asset path for DMS7 integration where the real asset doesn't exist in JCR
            var remotePath = Dam.Util.getSelectionAttrAt(selection, 0, "data-remotepath");
            if (remotePath) {
                // override asset path to be used for editor with remote path
                path = remotePath;
            }
            url += encodeURIComponent(path).replace(/%2F/g, "/");
            url = Granite.HTTP.externalize(url);

            // set referrer as the current page
            window.referrer = location.href;

            // ContentAPI.go doesn't work here as we need to refresh the breadcrumb too.
            if (Granite.UI.Foundation.Utils.XSS.validUrlWithPrefix(url, "/mnt/")) {
                window.location.href = url;
            }
        });

        $(document).on("click", closeActivator, function() {
            if (checkIfMultiPageAnnotation()) {
                event.preventDefault();
                window.location.href =
                    Granite.HTTP.externalize(window.location.pathname.replace("/assets/annotate.html/",
                        "/assetdetails.html/"));
            }
        });
    });
})(document, Dam, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2017 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, jQuery, $) {
    "use strict";

    $(document).on("foundation-contentloaded", function(e) {
        var dirs = $("tr.foundation-collection-item[data-item-type='directory']");
        if (dirs.length > 0) {
            dirs.droppable({
                tolerance: "intersect",
                over: function(event, ui) {
                    // Highlight row of the target directory..
                    $(this).addClass("is-dragover");
                },
                drop: function(event, ui) {
                    var destFolder = $(this).data("foundation-collection-item-id");
                    createConfirmationDialog(destFolder);
                    $(this).removeClass("is-dragover");
                },
                out: function(event, ui) {
                    // Remove highlight from the directory..
                    $(this).removeClass("is-dragover");
                }
            });
        }
    });

    function moveAssets(destFolder) {
        var items = [];
        var selectedItems = $(".foundation-selections-item");
        selectedItems.each(function() {
            items.push($(this).data("foundationCollectionItemId"));
        });
        var data = {
            cmd: "movePage",
            integrity: "true",
            _charset_: "utf-8",
            ":status": "browser",
            destParentPath: destFolder
        };
        var from = [];
        data["retrieveAll"] = true;// adjust references on the server..
        for (var i = 0; i < items.length; i++) {
            from[i] = items[i];
        }
        data.srcPath = from;
        jQuery.post(Granite.HTTP.externalize("/bin/wcmcommand"), data, function(responseText, status, r) {
            var statusCode = parseInt($(responseText).find("#Status").html(), 10);
            if (statusCode === 200) {
                handleResponse(true);
            } else {
                handleResponse(false);
            }
        });
    }

    function handleResponse(success) {
        var respMsg = "";
        var dialogHeader = "";
        var variantType = "";
        if (success) {
            respMsg = Granite.I18n.get("Assets have been successfully moved to destination.");
            dialogHeader = Granite.I18n.get("Success");
            variantType = "success";
        } else {
            respMsg = Granite.I18n.get("Assets move failed.");
            dialogHeader = Granite.I18n.get("Error");
            variantType = "error";
        }

        var responseModal;
        if ($("#confirm-asset-drag-move-response").length === 0) {
            responseModal = new Coral.Dialog().set({
                id: "confirm-asset-drag-move-response",
                variant: variantType,
                closable: "off",
                header: {
                    innerHTML: dialogHeader
                },
                content: {
                    innerHTML: respMsg
                },
                footer: {
                    innerHTML: '<button is="coral-button" class="close-move-resp-dialog" variant="default" ' +
                                "coral-close>" + Granite.I18n.get("Close") + "</button>"
                }
            });
            $("body").append(responseModal);
            $(".close-move-resp-dialog").on("click", function(event) {
                // refresh current page
                location.reload();
            });
        } else {
            responseModal = $("#confirm-asset-drag-move-response")[0];
        }
        responseModal.show();
    }

    function createConfirmationDialog(destFolder) {
        var confirmationMsg = Granite.I18n.get("Do you want to move the selected assets to this folder?");
        var confirmModal;
        if ($("#confirm-asset-drag-move").length === 0) {
            confirmModal = new Coral.Dialog().set({
                id: "confirm-asset-drag-move",
                variant: "success",
                closable: "off",
                header: {
                    innerHTML: Granite.I18n.get("Confirm Move")
                },
                content: {
                    innerHTML: confirmationMsg
                },
                footer: {
                    innerHTML: '<button is="coral-button" class="confirm-drag-move-dialog" variant="default"' +
                                " coral-close>" + Granite.I18n.get("Confirm") + "</button>" +
                                '<button is="coral-button" class="cancelDragMoveDialog" variant="default" ' +
                                "coral-close>" + Granite.I18n.get("Cancel") + "</button>"
                }
            });
            $("body").append(confirmModal);
            $(".confirm-drag-move-dialog").on("click", function(event) {
                moveAssets(destFolder);
            });
            $(".cancelDragMoveDialog").on("click", function(event) {
                $(".foundation-layout-panel-header").show();
                $("div.lightbox-select").hide();
            });
        } else {
            confirmModal = $("#confirm-asset-drag-move")[0];
        }
        confirmModal.show();
    }
})(document, jQuery, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2014 Adobe Systems Incorporated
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

    var relDamCreateMetadata = ".dam-import-metadata";

    $(document).on("foundation-selections-change", function(e) {
        if ($(".foundation-selections-item").length > 0) {
            $(relDamCreateMetadata).addClass("granite-collection-create-hidden");
        } else {
            $(relDamCreateMetadata).removeClass("granite-collection-create-hidden");
        }
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2017 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";

    $(document).on("click", ".dam-asset-createtask-action-activator", function(e) {
        var $actionItem = $(this);
        var assetPath;
        var data = "";
        var url = "";
        if ($actionItem.data("foundationCollectionAction")) {
            data = $actionItem.data("foundationCollectionAction").data;
            url = data.href;
        }
        var selection = Dam.Util.getSelection();
        var selectionCount = Dam.Util.getSelectionCount(selection);
        if (selectionCount === 1) {
            assetPath = Dam.Util.getSelectionSinglePath(selection);
        }
        // if you knew the project you could pass that in ?project=
        url = url + "?payload=" + encodeURIComponent(assetPath) + "&_charset_=utf-8";
        if (Granite.UI.Foundation.XSS.validUrlWithPrefix(url, "/")) {
            window.location.href = Granite.HTTP.externalize(url);
        }
    });
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2019 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";

    var ASSET_DETAILS = "/assetdetails.html";

    $(document).on("foundation-contentloaded", function(e) {
        if (Granite.Toggles.isEnabled("FT_ASSETS-13661") || Granite.Toggles.isEnabled("FT_ASSETS-23002")) {
            // if the toggle is enabled, switch to the new dialog instead
            return;
        }

        var assetMetadata = "div.foundation-collection-assets-meta";
        var assetMetadataType = "foundationCollectionMetaType";
        var reprocessAssetActivator = ".dam-asset-reprocessassets-action-activator";

        $(document).off("click", reprocessAssetActivator).on("click", reprocessAssetActivator, function(e) {
            var assets = [];
            var folders = [];
            var selectedItems = $(".foundation-selections-item");

            if (selectedItems.length > 0) {
                selectedItems.each(function() {
                    // get selection type
                    var type = $(this).find(assetMetadata).data(assetMetadataType);
                    // add asset
                    if (type === "asset") {
                        assets.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                    // add folder
                    if (type === "directory") {
                        folders.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                });
            } else {
                // path name
                var pathname = location.pathname;

                // assetdetails get asset path
                if (pathname.indexOf(ASSET_DETAILS) > -1) {
                    // get asset path
                    var path = pathname.substring(pathname.indexOf(ASSET_DETAILS) + ASSET_DETAILS.length);
                    path = decodeURIComponent(path);
                    // add asset
                    assets.push(path);
                }
            }

            showAsyncDialog(assets, folders);
        });
    });

    function showAsyncDialog(assets, folders) {
        $("#reprocessAssetDialog").each(function() {
            var $this = $(this);
            $this.hide();
            $this.remove();
        });
        var dialog = new Coral.Dialog().set({
            id: "reprocessAssetDialog",
            header: {
                innerHTML: Granite.I18n.get("Reprocess Assets")
            }
        });
        document.body.appendChild(dialog);

        var dialogContent = dialog.content;
        dialogContent.appendChild(function() {
            var para = document.createElement("p");
            para.innerHTML = Granite.I18n.get("You are going to reprocess the following:");
            return para;
        }());

        if (folders.length > 1) {
            dialogContent.appendChild(new Coral.Alert().set({
                variant: "warning",
                header: {
                    innerHTML: Granite.I18n.get("Notice")
                },
                content: {
                    innerHTML: Granite.I18n.get("Process job could only take at most one folder, " +
                        "only one folder as below will be submitted")
                }
            }));
        }

        dialogContent.appendChild(function() {
            var processArray = [];
            if (folders.length > 0) {
                processArray.push(folders[0]);
            }
            processArray = processArray.concat(assets);
            var para = document.createElement("p");
            processArray.forEach(function(item) {
                if (item !== undefined) {
                    item = item.substring(item.lastIndexOf("/") + 1);
                    para.appendChild(document.createTextNode(item));
                    para.appendChild(document.createElement("br"));
                }
            });
            return para;
        }());

        var contentForm = dialogContent.appendChild(document.createElement("form"));
        contentForm.action = "/bin/asynccommand";
        contentForm.method = "POST";
        contentForm.encType = "application/x-www-form-urlencoded";

        var profileSelect = new Coral.Select().set({
            name: "profile-select",
            disabled: true
        });
        contentForm.appendChild(profileSelect);

        profileSelect.items.add({
            content: {
                innerHTML: Granite.I18n.get("Full Process")
            },
            value: "full-process",
            selected: true,
            disabled: false
        });

        var profilesData = [];
        $.ajax({
            url: "/content/dam.nuiprofiles.json?all=true",
            cache: false
        }).done(function(data) {
            profilesData = data;
            var categoryArr = [];
            data.forEach(function(item) {
                var category = item.category;
                if (category !== "standard" && !categoryArr.includes(category)) {
                    categoryArr.push(category);
                }
            });
            categoryArr.forEach(function(item) {
                profileSelect.items.add({
                    content: {
                        innerHTML: item
                    },
                    value: item,
                    disabled: false
                });
            });
            // enable the select box after the profile data is loaded
            $("coral-select[name='profile-select']")[0].disabled = false;
        });

        contentForm.appendChild(function() {
            var p = document.createElement("p");
            p.style = "margin: 0.5rem;";
            return p;
        }());

        contentForm.appendChild(function() {
            var postProcessCheckbox = new Coral.Checkbox();
            postProcessCheckbox.name = "runPostProcess";
            postProcessCheckbox.value = "true";
            postProcessCheckbox.checked = "true";
            postProcessCheckbox.className += " post-process";
            postProcessCheckbox.label.innerHTML = Granite.I18n.get("Run Post Process");
            return postProcessCheckbox;
        }());

        contentForm.appendChild(function() {
            return new Coral.Tooltip().set({
                content: {
                    innerHTML: Granite.I18n.get("Post process includes customized workflow and Dynamic Media " +
                        "ingestion if configured")
                },
                variant: "info",
                target: ".post-process",
                placement: "right",
                interaction: "on"
            });
        }());

        contentForm.appendChild(function() {
            var dom = document.createElement("input");
            dom.type = "hidden";
            dom.name = "operation";
            dom.value = "PROCESS";
            return dom;
        }());

        contentForm.appendChild(function() {
            var dom = document.createElement("input");
            dom.type = "hidden";
            dom.name = "description";
            var description = "Process-";
            if (folders.length > 0) {
                description += folders[0];
            } else if (assets.length > 0) {
                description += assets[0];
            }
            description += "-" + new Date().getTime();
            dom.value = description;
            return dom;
        }());

        if (folders.length > 0) {
            contentForm.appendChild(function() {
                var dom = document.createElement("input");
                dom.type = "hidden";
                dom.name = "folder";
                dom.value = folders[0];
                return dom;
            }());
        }

        assets.forEach(function(item) {
            contentForm.appendChild(function() {
                var dom = document.createElement("input");
                dom.type = "hidden";
                dom.name = "asset";
                dom.value = item;
                return dom;
            }());
        });

        var footer = dialog.footer;

        footer.appendChild(function() {
            var cancel = new Coral.Button();
            cancel.id = "reprocessCancel";
            cancel.label.textContent = Granite.I18n.get("Cancel");
            cancel.on("click", function() {
                dialog.hide();
            });
            return cancel;
        }());

        footer.appendChild(function() {
            var reprocessButton = new Coral.Button();
            reprocessButton.id = "reprocessConfirm";
            reprocessButton.label.textContent = Granite.I18n.get("Reprocess");
            reprocessButton.variant = "warning";
            reprocessButton.on("click", function() {
                var profileCategory = $("coral-select[name='profile-select']")[0].value;
                if (profileCategory !== "full-process") {
                    profilesData.forEach(function(item) {
                        if (profileCategory === item.category) {
                            contentForm.appendChild(function() {
                                var profileHidden = document.createElement("input");
                                profileHidden.type = "hidden";
                                profileHidden.name = "profile";
                                profileHidden.value = JSON.stringify(item.profile);
                                return profileHidden;
                            }());
                        }
                    });
                }
                var data = $(contentForm).serialize();
                asyncProcess(data);
                dialog.hide();
            });
            return reprocessButton;
        }());

        dialog.show();
    }

    function asyncProcess(data) {
        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        $.ajax({
            url: "/bin/asynccommand",
            type: "post",
            data: data,
            success: function() {
                ui.clearWait();
                var successMessage = Granite.I18n.get("Your async process task has been initiated. " +
                    "You will be notified on successful completion.");
                ui.prompt(Granite.I18n.get("Success"), successMessage, "success", [{
                    text: Granite.I18n.get("OK"),
                    primary: true
                }]);
            },
            error: function() {
                ui.clearWait();
                new Coral.Dialog().set({
                    id: "reprocessAssetErrorDialog",
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: "<p>" + Granite.I18n.get("Failed to submit reprocess job.") + "</p>"
                    },
                    footer: {
                        innerHTML: "<button is='coral-button' variant='primary' " +
                            "coral-close size='M'>" + Granite.I18n.get("Ok") + "</button>"
                    }
                }).show();
            }
        });
    }

    window.Dam = window.Dam || {};
    Dam.Util = Dam.Util || {};
    Dam.Util.Reprocess = Dam.Util.Reprocess || {};
    Dam.Util.Reprocess.openReprocessDialog = showAsyncDialog;
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2022 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";

    var ASSET_DETAILS = "/assetdetails.html";

    $(document).on("foundation-contentloaded", function(e) {
        if (Granite.Toggles.isEnabled("FT_ASSETS-23002") || !Granite.Toggles.isEnabled("FT_ASSETS-13661")) {
            // if the toggle isn't enabled, quite and use legacy dialog instead
            // use a new file for the new dialog so that we can retire the old dialog easily
            // by remove the reprocessassets.js afterwards
            return;
        }

        var assetMetadata = "div.foundation-collection-assets-meta";
        var assetMetadataType = "foundationCollectionMetaType";
        var reprocessAssetActivator = ".dam-asset-reprocessassets-action-activator";

        $(document).off("click", reprocessAssetActivator).on("click", reprocessAssetActivator, function(e) {
            var assets = [];
            var folders = [];
            var selectedItems = $(".foundation-selections-item");

            if (selectedItems.length > 0) {
                selectedItems.each(function() {
                    // get selection type
                    var type = $(this).find(assetMetadata).data(assetMetadataType);
                    // add asset
                    if (type === "asset") {
                        assets.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                    // add folder
                    if (type === "directory") {
                        folders.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                });
            } else {
                // path name
                var pathname = location.pathname;

                // assetdetails get asset path
                if (pathname.indexOf(ASSET_DETAILS) > -1) {
                    // get asset path
                    var path = pathname.substring(pathname.indexOf(ASSET_DETAILS) + ASSET_DETAILS.length);
                    path = decodeURIComponent(path);
                    // add asset
                    assets.push(path);
                }
            }

            showProcessDialog(assets, folders);
        });
    });

    function showProcessDialog(assets, folders) {
        // create dialog
        $("#reprocessAssetDialog").each(function() {
            var $this = $(this);
            $this.hide();
            $this.remove();
        });
        var dialog = new Coral.Dialog().set({
            id: "reprocessAssetDialog",
            header: {
                innerHTML: Granite.I18n.get("Reprocess Assets")
            }
        });
        document.body.appendChild(dialog);

        var dialogContent = dialog.content;
        dialogContent.style = "min-width: 400px;";

        addProcessMessage(dialogContent, assets, folders);

        var contentForm = dialogContent.appendChild(document.createElement("form"));
        contentForm.action = "/bin/asynccommand";
        contentForm.method = "POST";
        contentForm.encType = "application/x-www-form-urlencoded";


        addProcessTypeOptions(contentForm);

        addAdvancedOptions(contentForm);

        addHiddenValues(contentForm, assets, folders);

        addFooter(dialog, contentForm);

        validateAllOptions();

        dialog.show();
    }

    function addProcessMessage(dialogContent, assets, folders) {
        dialogContent.appendChild(function() {
            var para = document.createElement("p");
            para.innerHTML = Granite.I18n.get("You are going to reprocess the following:");
            return para;
        }());
        if (folders.length > 1) {
            dialogContent.appendChild(new Coral.Alert().set({
                variant: "warning",
                header: {
                    innerHTML: Granite.I18n.get("Notice")
                },
                content: {
                    innerHTML: Granite.I18n.get("Process job could only take at most one folder, " +
                        "only one folder as below will be submitted")
                }
            }));
        }

        dialogContent.appendChild(function() {
            var processArray = [];
            if (folders.length > 0) {
                processArray.push(folders[0]);
            }
            processArray = processArray.concat(assets);
            var para = document.createElement("p");
            processArray.forEach(function(item) {
                if (item !== undefined) {
                    item = item.substring(item.lastIndexOf("/") + 1);
                    para.appendChild(document.createTextNode(item));
                    para.appendChild(document.createElement("br"));
                }
            });
            return para;
        }());
    }

    function addProcessTypeOptions(contentForm) {
        contentForm.appendChild(function() {
            var radio = new Coral.Radio().set({
                label: {
                    innerHTML: "Full Process"
                },
                name: "processType",
                value: "full",
                checked: true
            });
            radio.on("change", validateAllOptions);
            return radio;
        }());

        addDivider(contentForm);

        contentForm.appendChild(function() {
            var radio = new Coral.Radio().set({
                label: {
                    innerHTML: "Advanced"
                },
                name: "processType",
                value: "advanced"
            });
            radio.dataset["trackingelement"] = "reprocess-assets-advanced";
            radio.on("change", validateAllOptions);
            return radio;
        }());
    }

    function addAdvancedOptions(contentForm) {
        // 1. asset compute checkbox
        addDivider(contentForm);
        addCheckbox(contentForm, "runAssetCompute", Granite.I18n.get("Asset Profiles"));

        // profile select
        var profileSelect = new Coral.Select().set({
            name: "profile-select",
            disabled: true
        });
        contentForm.appendChild(profileSelect);

        profileSelect.items.add({
            content: {
                innerHTML: Granite.I18n.get("Default")
            },
            value: "full-process",
            selected: true,
            disabled: false
        });

        $.ajax({
            url: "/content/dam.nuiprofiles.json?all=true",
            cache: false
        }).done(function(data) {
            contentForm.appendChild(function() {
                var profileHidden = document.createElement("input");
                profileHidden.type = "hidden";
                profileHidden.name = "profiles";
                profileHidden.disabled = true;
                profileHidden.value = JSON.stringify(data);
                return profileHidden;
            }());

            var categoryArr = [];
            data.forEach(function(item) {
                var category = item.category;
                if (category !== "standard" && !categoryArr.includes(category)) {
                    categoryArr.push(category);
                }
            });
            categoryArr.forEach(function(item) {
                profileSelect.items.add({
                    content: {
                        innerHTML: item
                    },
                    value: item,
                    disabled: false
                });
            });
            // enable the select box after the profile data is loaded
            $("coral-select[name=profile-select]")[0].disabled = false;
        });

        // 2. dm process checkbox
        if ($("input[name=dynamic-media-enabled]")[0]) {
            addDivider(contentForm);
            addCheckbox(contentForm, "runDMProcess", Granite.I18n.get("Dynamic Media Process"));

            contentForm.appendChild(function() {
                return new Coral.Tooltip().set({
                    content: {
                        innerHTML: Granite.I18n.get("Checking this box does not override the Dynamic Media sync " +
                            "setting set at the folder level")
                    },
                    variant: "info",
                    target: "[name='runDMProcess']",
                    placement: "right",
                    interaction: "on"
                });
            }());
        }

        // 3. post process workflow checkbox
        addDivider(contentForm);
        addCheckbox(contentForm, "runPostProcess", Granite.I18n.get("Post-processing Workflow"));
    }

    function addHiddenValues(contentForm, assets, folders) {
        contentForm.appendChild(function() {
            var dom = document.createElement("input");
            dom.type = "hidden";
            dom.name = "operation";
            dom.value = "PROCESS";
            return dom;
        }());

        contentForm.appendChild(function() {
            var dom = document.createElement("input");
            dom.type = "hidden";
            dom.name = "description";
            var description = "Process-";
            if (folders.length > 0) {
                description += folders[0];
            } else if (assets.length > 0) {
                description += assets[0];
            }
            description += "-" + new Date().getTime();
            dom.value = description;
            return dom;
        }());

        if (folders.length > 0) {
            contentForm.appendChild(function() {
                var dom = document.createElement("input");
                dom.type = "hidden";
                dom.name = "folder";
                dom.value = folders[0];
                return dom;
            }());
        }

        assets.forEach(function(item) {
            contentForm.appendChild(function() {
                var dom = document.createElement("input");
                dom.type = "hidden";
                dom.name = "asset";
                dom.value = item;
                return dom;
            }());
        });
    }

    function addFooter(dialog, contentForm) {
        var footer = dialog.footer;
        footer.appendChild(function() {
            var cancel = new Coral.Button();
            cancel.id = "reprocessCancel";
            cancel.label.textContent = Granite.I18n.get("Cancel");
            cancel.on("click", function() {
                dialog.hide();
            });
            return cancel;
        }());

        footer.appendChild(function() {
            var reprocessButton = new Coral.Button();
            reprocessButton.id = "reprocessConfirm";
            reprocessButton.label.textContent = Granite.I18n.get("Reprocess");
            reprocessButton.variant = "warning";
            reprocessButton.on("click", function() {
                onSubmit(dialog, contentForm);
            });
            return reprocessButton;
        }());
    }

    function addDivider(contentForm) {
        contentForm.appendChild(function() {
            var p = document.createElement("p");
            p.style = "margin: 0.2rem;";
            return p;
        }());
    }

    function addCheckbox(contentForm, name, label) {
        contentForm.appendChild(function() {
            var checkbox = new Coral.Checkbox();
            checkbox.name = name;
            checkbox.value = "true";
            checkbox.checked = "true";
            checkbox.label.innerHTML = label;
            checkbox.style = "padding-left: 22px;";
            checkbox.on("change", validateAllOptions);
            return checkbox;
        }());
    }

    function validateAllOptions() {
        var advancedOptions = [
            $("coral-checkbox[name=runAssetCompute]")[0],
            $("coral-checkbox[name=runDMProcess]")[0],
            $("coral-checkbox[name=runPostProcess]")[0]
        ];
        var profileSelect = $("coral-select[name=profile-select]")[0];

        if ($("coral-radio[name=processType] :checked")[0].value === "full") {
            toggleInputList(advancedOptions, false);
            toggleInputList([ profileSelect ], false);
        } else {
            toggleInputList(advancedOptions, true);
            toggleInputList([ profileSelect ], $("coral-checkbox[name=runAssetCompute]")[0].checked);
        }

        validateSubmitButton();
    }

    function validateSubmitButton() {
        if ($("coral-radio[name=processType] :checked")[0].value === "advanced" &&
            !$("coral-checkbox[name=runAssetCompute]")[0].checked &&
            !$("coral-checkbox[name=runPostProcess]")[0].checked) {
            if ($("coral-checkbox[name=runDMProcess]")[0]) {
                if ($("coral-checkbox[name=runDMProcess]")[0].checked) {
                    $("#reprocessConfirm")[0].disabled = false;
                } else {
                    $("#reprocessConfirm")[0].disabled = true;
                }
            } else {
                $("#reprocessConfirm")[0].disabled = true;
            }
        } else {
            $("#reprocessConfirm")[0].disabled = false;
        }
    }

    function toggleInputList(inputList, enable) {
        for (var i = 0; i < inputList.length; i++) {
            if (inputList[i]) {
                if (enable) {
                    inputList[i].show();
                    inputList[i].disabled = false;
                } else {
                    inputList[i].hide();
                    inputList[i].disabled = true;
                }
            }
        }
    }

    function onSubmit(dialog, contentForm) {
        var processType = $("coral-radio[name=processType] :checked")[0].value;
        var profileCategory = $("coral-select[name=profile-select]")[0].value;
        var isRunAssetCompute = $("coral-checkbox[name=runAssetCompute]")[0].checked;
        if (processType === "advanced" && isRunAssetCompute && profileCategory !== "full-process") {
            var profilesData = JSON.parse($("input[name=profiles]")[0].value);
            profilesData.forEach(function(item) {
                if (profileCategory === item.category) {
                    contentForm.appendChild(function() {
                        var profileHidden = document.createElement("input");
                        profileHidden.type = "hidden";
                        profileHidden.name = "profile";
                        profileHidden.value = JSON.stringify(item.profile);
                        return profileHidden;
                    }());
                }
            });
        }
        $("coral-select[name=profile-select]")[0].disabled = true;

        var data = $(contentForm).serialize();
        submitAsyncProcessRequest(data);
        dialog.hide();
    }

    function submitAsyncProcessRequest(data) {
        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        $.ajax({
            url: "/bin/asynccommand",
            type: "post",
            data: data,
            success: function() {
                ui.clearWait();
                var successMessage = Granite.I18n.get("Your async process task has been initiated. " +
                    "You will be notified on successful completion.");
                ui.prompt(Granite.I18n.get("Success"), successMessage, "success", [{
                    text: Granite.I18n.get("OK"),
                    primary: true
                }]);
            },
            error: function() {
                ui.clearWait();
                new Coral.Dialog().set({
                    id: "reprocessAssetErrorDialog",
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: "<p>" + Granite.I18n.get("Failed to submit reprocess job.") + "</p>"
                    },
                    footer: {
                        innerHTML: "<button is='coral-button' variant='primary' " +
                            "coral-close size='M'>" + Granite.I18n.get("Ok") + "</button>"
                    }
                }).show();
            }
        });
    }
})(document, Granite.$);

/*
 ADOBE CONFIDENTIAL

 Copyright 2023 Adobe Systems Incorporated
 All Rights Reserved.

 NOTICE:  All information contained herein is, and remains
 the property of Adobe Systems Incorporated and its suppliers,
 if any.  The intellectual and technical concepts contained
 herein are proprietary to Adobe Systems Incorporated and its
 suppliers and may be covered by U.S. and Foreign Patents,
 patents in process, and are protected by trade secret or copyright law.
 Dissemination of this information or reproduction of this material
 is strictly forbidden unless prior written permission is obtained
 from Adobe Systems Incorporated.
 */
(function(document, $) {
    "use strict";

    var ASSET_DETAILS = "/assetdetails.html";

    var categoryArr = [];

    $(document).on("foundation-contentloaded", function(e) {
        if (!Granite.Toggles.isEnabled("FT_ASSETS-23002")) {
            // if the toggle isn't enabled, quite and use legacy dialog instead
            // use a new file for the new dialog so that we can retire the old dialog easily
            // by remove the reprocessassets.js afterwards
            return;
        }

        var assetMetadata = "div.foundation-collection-assets-meta";
        var assetMetadataType = "foundationCollectionMetaType";
        var reprocessAssetActivator = ".dam-asset-reprocessassets-action-activator";

        $(document).off("click", reprocessAssetActivator).on("click", reprocessAssetActivator, function(e) {
            var assets = [];
            var folders = [];
            var selectedItems = $(".foundation-selections-item");

            if (selectedItems.length > 0) {
                selectedItems.each(function() {
                    // get selection type
                    var type = $(this).find(assetMetadata).data(assetMetadataType);
                    // add asset
                    if (type === "asset") {
                        assets.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                    // add folder
                    if (type === "directory") {
                        folders.push($(this).get(0).getAttribute("data-foundation-collection-item-id"));
                    }
                });
            } else {
                // path name
                var pathname = location.pathname;

                // assetdetails get asset path
                if (pathname.indexOf(ASSET_DETAILS) > -1) {
                    // get asset path
                    var path = pathname.substring(pathname.indexOf(ASSET_DETAILS) + ASSET_DETAILS.length);
                    path = decodeURIComponent(path);
                    // add asset
                    assets.push(path);
                }
            }

            showProcessDialog(assets, folders);
        });
    });

    function showProcessDialog(assets, folders) {
        categoryArr = [];
        // create dialog
        $("#reprocessAssetDialog").each(function() {
            var $this = $(this);
            $this.hide();
            $this.remove();
        });
        var dialog = new Coral.Dialog().set({
            id: "reprocessAssetDialog",
            header: {
                innerHTML: Granite.I18n.get("Reprocess Assets")
            }
        });
        document.body.appendChild(dialog);

        var dialogContent = dialog.content;
        dialogContent.style = "min-width: 400px;";

        addProcessMessage(dialogContent, assets, folders);

        var contentForm = dialogContent.appendChild(document.createElement("form"));
        contentForm.action = "/bin/asynccommand";
        contentForm.method = "POST";
        contentForm.encType = "application/x-www-form-urlencoded";
        contentForm.style = "display: flex; flex-direction: column;";

        addProcessTypeOptions(contentForm);

        addAdvancedOptions(contentForm);

        addHiddenValues(contentForm, assets, folders);

        addFooter(dialog, contentForm);

        validateAllOptions();

        dialog.show();
    }

    function addProcessMessage(dialogContent, assets, folders) {
        dialogContent.appendChild(function() {
            var para = document.createElement("p");
            para.innerHTML = Granite.I18n.get("You are going to reprocess the following:");
            return para;
        }());
        if (folders.length > 1) {
            dialogContent.appendChild(new Coral.Alert().set({
                variant: "warning",
                header: {
                    innerHTML: Granite.I18n.get("Notice")
                },
                content: {
                    innerHTML: Granite.I18n.get("Process job could only take at most one folder, " +
                        "only one folder as below will be submitted")
                }
            }));
        }

        dialogContent.appendChild(function() {
            var processArray = [];
            if (folders.length > 0) {
                processArray.push(folders[0]);
            }
            processArray = processArray.concat(assets);
            var para = document.createElement("p");
            processArray.forEach(function(item) {
                if (item !== undefined) {
                    item = item.substring(item.lastIndexOf("/") + 1);
                    para.appendChild(document.createTextNode(item));
                    para.appendChild(document.createElement("br"));
                }
            });
            return para;
        }());
    }

    function addProcessTypeOptions(contentForm) {
        contentForm.appendChild(function() {
            var radio = new Coral.Radio().set({
                label: {
                    innerHTML: "Full Process"
                },
                name: "processType",
                value: "full",
                checked: true
            });
            radio.on("change", validateAllOptions);
            return radio;
        }());

        contentForm.appendChild(function() {
            var radio = new Coral.Radio().set({
                label: {
                    innerHTML: "Advanced"
                },
                name: "processType",
                value: "advanced"
            });
            radio.dataset["trackingelement"] = "reprocess-assets-advanced";
            radio.on("change", validateAllOptions);
            return radio;
        }());
    }

    function addAdvancedOptions(contentForm) {
        // 1. Default preview renditions
        addCheckbox(contentForm, "category-preview", "profileCategory", Granite.I18n.get("Default Preview Renditions")
            , "standard-preview");

        // 2. Default metadata renditions
        addCheckbox(contentForm, "category-metadata", "profileCategory", Granite.I18n.get("Metadata")
            , "standard-metadata");

        // 3. custom processing profile checkbox
        var customDiv = document.createElement("div");
        addCheckbox(customDiv, "category-custom", "", Granite.I18n.get("Processing Profiles"), "true");
        // profile select
        var profileSelect = new Coral.Select().set({
            id: "profile-select",
            name: "profileCategory",
            disabled: true,
            style: "width: 180px;"
        });
        customDiv.appendChild(profileSelect);

        contentForm.appendChild(customDiv);

        $.ajax({
            url: "/content/dam.nuiprofiles.json?all=true",
            cache: false
        }).done(function(data) {
            data.forEach(function(item) {
                var category = item.category;
                if (category !== "standard" && !categoryArr.includes(category)) {
                    categoryArr.push(category);
                }
            });
            categoryArr.forEach(function(item) {
                profileSelect.items.add({
                    content: {
                        innerHTML: item
                    },
                    value: item,
                    disabled: false
                });
            });
            // enable the select box after the profile data is loaded
        });

        // 4. dm process checkbox
        if ($("input[name=dynamic-media-enabled]")[0]) {
            var dmDiv = document.createElement("div");

            addCheckbox(dmDiv, "run-dm-process", "runDMProcess", Granite.I18n.get("Dynamic Media Process")
                , "true");

            dmDiv.appendChild(function() {
                return new Coral.Tooltip().set({
                    content: {
                        innerHTML: Granite.I18n.get("Checking this box does not override the Dynamic Media sync " +
                            "setting set at the folder level")
                    },
                    variant: "info",
                    target: "[name='runDMProcess']",
                    placement: "right",
                    interaction: "on"
                });
            }());

            contentForm.appendChild(dmDiv);
        }

        // 5. post process workflow checkbox
        addCheckbox(contentForm, "run-post-process", "runPostProcess", Granite.I18n.get("Post-processing Workflow")
            , "true");
    }

    function addHiddenValues(contentForm, assets, folders) {
        addHidden(contentForm, "operation", "PROCESS", false);

        var description = "Process-";
        if (folders.length > 0) {
            description += folders[0];
        } else if (assets.length > 0) {
            description += assets[0];
        }
        description += "-" + new Date().getTime();

        addHidden(contentForm, "description", description, false);

        if (folders.length > 0) {
            addHidden(contentForm, "folder", folders[0], false);
        }

        assets.forEach(function(item) {
            addHidden(contentForm, "asset", item, false);
        });
    }

    function addFooter(dialog, contentForm) {
        var footer = dialog.footer;
        footer.appendChild(function() {
            var cancel = new Coral.Button();
            cancel.id = "reprocess-cancel";
            cancel.label.textContent = Granite.I18n.get("Cancel");
            cancel.on("click", function() {
                dialog.hide();
            });
            return cancel;
        }());

        footer.appendChild(function() {
            var reprocessButton = new Coral.Button();
            reprocessButton.id = "reprocess-confirm";
            reprocessButton.label.textContent = Granite.I18n.get("Reprocess");
            reprocessButton.variant = "warning";
            reprocessButton.on("click", function() {
                onSubmit(dialog, contentForm);
            });
            return reprocessButton;
        }());
    }

    function addCheckbox(contentForm, id, name, label, value) {
        contentForm.appendChild(function() {
            var checkbox = new Coral.Checkbox();
            checkbox.id = id;
            checkbox.name = name;
            checkbox.value = value;
            checkbox.label.innerHTML = label;
            checkbox.style = "padding-left: 22px;";
            checkbox.on("change", validateAllOptions);
            return checkbox;
        }());
    }

    function addHidden(contentForm, name, value, disabled) {
        contentForm.appendChild(function() {
            var hiddenInput = document.createElement("input");
            hiddenInput.type = "hidden";
            hiddenInput.name = name;
            hiddenInput.value = value;
            if (disabled) {
                hiddenInput.disabled = true;
            }
            return hiddenInput;
        }());
    }

    function validateAllOptions() {
        var advancedOptions = [
            $("#category-preview")[0],
            $("#category-metadata")[0],
            $("#run-dm-process")[0],
            $("#run-post-process")[0]
        ];

        if ($("coral-radio[name=processType] :checked")[0].value === "full") {
            toggleInputList(advancedOptions, false);
            toggleInputList([ $("#category-custom")[0], $("#profile-select")[0] ], false);
        } else {
            toggleInputList(advancedOptions, true);
            if (categoryArr.length > 0) {
                toggleInputList([ $("#category-custom")[0] ], true);
                toggleInputList([ $("#profile-select")[0] ], $("#category-custom")[0].checked);
            } else {
                toggleInputList([ $("#category-custom")[0], $("#profile-select")[0] ], false);
            }
        }

        validateSubmitButton();
    }

    function validateSubmitButton() {
        if ($("coral-radio[name=processType] :checked")[0].value === "advanced" &&
            !$("#category-preview")[0].checked &&
            !$("#category-metadata")[0].checked &&
            !$("#category-custom")[0].checked &&
            !$("#run-post-process")[0].checked) {
            if ($("#run-dm-process")[0]) {
                if ($("#run-dm-process")[0].checked) {
                    $("#reprocess-confirm")[0].disabled = false;
                } else {
                    $("#reprocess-confirm")[0].disabled = true;
                }
            } else {
                $("#reprocess-confirm")[0].disabled = true;
            }
        } else {
            $("#reprocess-confirm")[0].disabled = false;
        }
    }

    function toggleInputList(inputList, enable) {
        for (var i = 0; i < inputList.length; i++) {
            if (inputList[i]) {
                if (enable) {
                    inputList[i].show();
                    inputList[i].disabled = false;
                } else {
                    inputList[i].hide();
                    inputList[i].disabled = true;
                }
            }
        }
    }

    function onSubmit(dialog, contentForm) {
        submitAsyncProcessRequest($(contentForm).serialize());
        dialog.hide();
    }

    function submitAsyncProcessRequest(data) {
        var ui = $(window).adaptTo("foundation-ui");
        ui.wait();
        $.ajax({
            url: "/bin/asynccommand",
            type: "post",
            data: data,
            success: function() {
                ui.clearWait();
                var successMessage = Granite.I18n.get("Your async process task has been initiated. " +
                    "You will be notified on successful completion.");
                ui.prompt(Granite.I18n.get("Success"), successMessage, "success", [{
                    text: Granite.I18n.get("OK"),
                    primary: true
                }]);
            },
            error: function() {
                ui.clearWait();
                new Coral.Dialog().set({
                    id: "reprocessAssetErrorDialog",
                    variant: "error",
                    header: {
                        innerHTML: Granite.I18n.get("Error")
                    },
                    content: {
                        innerHTML: "<p>" + Granite.I18n.get("Failed to submit reprocess job.") + "</p>"
                    },
                    footer: {
                        innerHTML: "<button is='coral-button' variant='primary' " +
                            "coral-close size='M'>" + Granite.I18n.get("Ok") + "</button>"
                    }
                }).show();
            }
        });
    }
})(document, Granite.$);

/*************************************************************************
 * ADOBE CONFIDENTIAL
 * __________________
 *
 *  Copyright 2019 Adobe Systems Incorporated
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

    var events = {
        foundationContentReady: "foundation-contentloaded",
        nofeatures: "granite-omnisearch-asset-similaritysearch-nofeatures",
        externalOmnisearch: "granite-omnisearch-external-search"
    };
    var strings = {
        dialogHeader: Granite.I18n.get("Action requires Smart Tags"),
        dialogBody: Granite.I18n.get("You must apply smart-tags to the asset before using it for finding similar images."), // eslint-disable-line max-len
        dialogButton: Granite.I18n.get("Ok")
    };

    var ui = (function() {
        function showAlert() {
            $("coral-dialog[id='noSimSearchDialog']").each(function() {
                $(this).hide();
                $(this).remove();
            });
            var dialog = new Coral.Dialog().set({
                id: "noSimSearchDialog",
                header: { innerHTML: strings.dialogHeader }
            });
            document.body.appendChild(dialog);

            var footer = dialog.footer;
            var okButton = new Coral.Button();
            okButton.label.textContent = strings.dialogButton;
            footer.appendChild(okButton).on("click", function() {
                dialog.hide();
            });

            var para = document.createElement("p");
            para.innerHTML = strings.dialogBody;
            dialog.content.innerHTML = "";
            dialog.content.appendChild(para);

            dialog.show();
        }

        function getSelectedItems() {
            return $(".foundation-selections-item");
        }

        function deselectItems(items) {
            $("[data-granite-collection-deselect-target='.cq-damadmin-admin-childpages']").click();
            items.toggleClass("foundation-selections-item");
            items.trigger("foundation-selections-change");
        }

        return {
            noFeaturesAlert: showAlert,
            selectedItems: getSelectedItems,
            deselectItems: deselectItems
        };
    })();

    var controller = (function() {
        function AssetItem(item) {
            var hasFeatures = (item.data("hasFeatures") === true);
            item.children().each(function(idx, obj) {
                if ($(obj).attr("has-features") === "true") {
                    hasFeatures = true;
                }
            });
            this.hasFeatures = hasFeatures;

            var hasPredictedTags = (item.data("hasPredictedTags") === true);
            item.children().each(function(idx, obj) {
                if ($(obj).attr("has-predicted-tags") === "true") {
                    hasPredictedTags = true;
                }
            });
            this.hasPredictedTags = hasPredictedTags;

            this.path = item.data("foundation-collection-item-id");
        }

        function doSearch(forPath) {
            $(document).trigger({
                type: events.externalOmnisearch,
                detail: {
                    queryParams: {
                        similar: forPath
                    }
                }
            });
        }

        function itemSearch(items) {
            if (items.length === 1) {
                items.each(function(i, elem) {
                    ui.deselectItems(items);
                    var item = new AssetItem($(elem));
                    if (item.hasPredictedTags) {
                        doSearch(item.path);
                    } else {
                        ui.noFeaturesAlert();
                    }
                });
            }
        }

        function noFeaturesAlert() {
            ui.noFeaturesAlert();
        }

        function qaItemSearch(imagePath) {
            $(document).trigger({
                type: "granite-omnisearch-external-search",
                detail: {
                    queryParams: {
                        similar: imagePath
                    }
                }
            });
        }

        return {
            itemSearch: itemSearch,
            noFeaturesAlert: noFeaturesAlert,
            qaSearch: qaItemSearch
        };
    })();

    // entry points
    $(document).one(events.foundationContentReady, function(e) {
        var activator = ".cq-damadmin-admin-actions-findsimilar-activator";
        // // item selection - action button click
        $(document).off("click", activator).on("click", activator, function(e) {
            e.preventDefault();
            var items = $(".foundation-selections-item");
            controller.itemSearch(items);
        });
    });

    $(document).on(events.foundationContentReady, function(e) {
        $(".image-search-quickaction-button[data-vis-search-features='true']").off("click").click(function() {
            var mItem = $(this).closest("coral-masonry-item");
            if (mItem) {
                var sanitized = Granite.UI.Foundation.Utils.sanitizeHtml(mItem.data("foundation-collection-item-id"));
                if (sanitized) {
                    controller.qaSearch(sanitized);
                }
            }
        });
        $(".image-search-quickaction-button[data-vis-search-features='false']").off("click").click(
            controller.noFeaturesAlert);
    });

    // // item selection - no-features present
    $(document).on(events.nofeatures, controller.noFeaturesAlert);
})(document, Granite.$);

/*
 * ADOBE CONFIDENTIAL
 *
 *
 * Copyright 2020 Adobe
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
 *
 */
(function(document, $) {
    "use strict";
    var FT_ASSET_TREE_ACTIVATION = "ft-sites-115";
    var managePublishWizardURL = "/mnt/overlay/dam/gui/content/commons/managepublicationwizard.external.html";
    var assetManagePublishWizard = "/mnt/override/libs/dam/gui/content/commons/assetmanagepublicationwizard";

    $(document).on("foundation-contentloaded", function(e) {
        var managePublishAssetsActivator = ".cq-damadmin-admin-managepublish";

        var managePublicationButton = $(managePublishAssetsActivator);
        var foundationCollectionAction = managePublicationButton.data("foundation-collection-action");

        if (Granite.Toggles.isEnabled(FT_ASSET_TREE_ACTIVATION) && foundationCollectionAction &&
            foundationCollectionAction.data.href &&
            foundationCollectionAction.data.href.includes(assetManagePublishWizard)) {
            managePublishWizardURL = assetManagePublishWizard + ".external.html";
        }

        $(document).off("click", managePublishAssetsActivator).on("click", managePublishAssetsActivator, function(e) {
            var items = $(".foundation-selections-item");
            var ui = $(window).adaptTo("foundation-ui");
            var patharr = [];
            if (ui !== undefined) {
                ui.wait();
            }

            if (items.length) {
                items.each(function(i) {
                    var item = $(this);
                    var itemPath = item.data("foundation-collection-item-id");
                    patharr.push(itemPath);
                });

                var url = Granite.HTTP.externalize(managePublishWizardURL);

                if (url) {
                    var data = {
                        "item": patharr,
                        "wizardtype": "assets",
                        "_charset_": "utf-8"
                    };
                    post(url, data);
                }
            }
        });
        function post(path, parameters) {
            var form = $("<form></form>");
            form.attr("method", "post");
            form.attr("action", path);
            $.each(parameters, function(key, value) {
                if ($.isArray(value)) {
                    $.each(value, function(keyArray, valueArray) {
                        var field = $("<input></input>");
                        field.attr("type", "hidden");
                        field.attr("name", key);
                        field.attr("value", valueArray);
                        form.append(field);
                    }
                    );
                } else {
                    var field = $("<input></input>");
                    field.attr("type", "hidden");
                    field.attr("name", key);
                    field.attr("value", value);
                    form.append(field);
                }
            });
            $(document.body).append(form);
            var ui = $(window).adaptTo("foundation-ui");
            if (ui !== undefined) {
                ui.clearWait();
            }
            form.submit();
        }
    });
})(document, Granite.$);

/* eslint-disable no-console */
/* eslint-disable max-len */
/*************************************************************************
* ADOBE CONFIDENTIAL
* ___________________
*
* Copyright 2019 Adobe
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
(function(window, $, URITemplate) {
    "use strict";

    $(window).adaptTo("foundation-registry").register("foundation.collection.action.action", {
        name: "showfilelocation.link",
        handler: function(_name, _el, config, collection, selections) {
            var url = URITemplate.expand(config.data.href, {
                id: collection.dataset.foundationCollectionId,
                item: selections.map(function(item) {
                    var itemId = item.dataset.foundationCollectionItemId;
                    if (itemId) {
                        if (itemId.length > 0 && itemId.substring(1).indexOf("/") >= 0) {
                            return itemId.substring(0, itemId.lastIndexOf("/"));
                        } else if (itemId.startsWith("/")) {
                            return "/";
                        }
                    }
                    return itemId;
                })
            });

            if (Granite.UI.Foundation.XSS.validUrlWithPrefix(url, "/")) {
                if (config.data.target) {
                    window.open(url, config.data.target);
                } else {
                    window.location = url;
                }
            }
        }
    });
})(window, Granite.$, Granite.URITemplate);

/*! jQuery UI - v1.13.2 - 2022-07-14
* http://jqueryui.com
* Includes: widget.js, position.js, data.js, disable-selection.js, focusable.js, form-reset-mixin.js, jquery-patch.js, keycode.js, labels.js, scroll-parent.js, tabbable.js, unique-id.js, widgets/draggable.js, widgets/droppable.js, widgets/mouse.js, widgets/selectable.js, widgets/sortable.js
* Copyright jQuery Foundation and other contributors; Licensed MIT */

( function( factory ) {
	"use strict";
	
	if ( typeof define === "function" && define.amd ) {

		// AMD. Register as an anonymous module.
		define( [ "jquery" ], factory );
	} else {

		// Browser globals
		factory( jQuery );
	}
} )( function( $ ) {
"use strict";

$.ui = $.ui || {};

$.ui.version = "1.13.2";

/*!
 * jQuery UI Widget 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Widget
//>>group: Core
//>>description: Provides a factory for creating stateful widgets with a common API.
//>>docs: http://api.jqueryui.com/jQuery.widget/
//>>demos: http://jqueryui.com/widget/


var widgetUuid = 0;
var widgetHasOwnProperty = Array.prototype.hasOwnProperty;
var widgetSlice = Array.prototype.slice;

$.cleanData = ( function( orig ) {
	return function( elems ) {
		var events, elem, i;
		for ( i = 0; ( elem = elems[ i ] ) != null; i++ ) {

			// Only trigger remove when necessary to save time
			events = $._data( elem, "events" );
			if ( events && events.remove ) {
				$( elem ).triggerHandler( "remove" );
			}
		}
		orig( elems );
	};
} )( $.cleanData );

$.widget = function( name, base, prototype ) {
	var existingConstructor, constructor, basePrototype;

	// ProxiedPrototype allows the provided prototype to remain unmodified
	// so that it can be used as a mixin for multiple widgets (#8876)
	var proxiedPrototype = {};

	var namespace = name.split( "." )[ 0 ];
	name = name.split( "." )[ 1 ];
	var fullName = namespace + "-" + name;

	if ( !prototype ) {
		prototype = base;
		base = $.Widget;
	}

	if ( Array.isArray( prototype ) ) {
		prototype = $.extend.apply( null, [ {} ].concat( prototype ) );
	}

	// Create selector for plugin
	$.expr.pseudos[ fullName.toLowerCase() ] = function( elem ) {
		return !!$.data( elem, fullName );
	};

	$[ namespace ] = $[ namespace ] || {};
	existingConstructor = $[ namespace ][ name ];
	constructor = $[ namespace ][ name ] = function( options, element ) {

		// Allow instantiation without "new" keyword
		if ( !this || !this._createWidget ) {
			return new constructor( options, element );
		}

		// Allow instantiation without initializing for simple inheritance
		// must use "new" keyword (the code above always passes args)
		if ( arguments.length ) {
			this._createWidget( options, element );
		}
	};

	// Extend with the existing constructor to carry over any static properties
	$.extend( constructor, existingConstructor, {
		version: prototype.version,

		// Copy the object used to create the prototype in case we need to
		// redefine the widget later
		_proto: $.extend( {}, prototype ),

		// Track widgets that inherit from this widget in case this widget is
		// redefined after a widget inherits from it
		_childConstructors: []
	} );

	basePrototype = new base();

	// We need to make the options hash a property directly on the new instance
	// otherwise we'll modify the options hash on the prototype that we're
	// inheriting from
	basePrototype.options = $.widget.extend( {}, basePrototype.options );
	$.each( prototype, function( prop, value ) {
		if ( typeof value !== "function" ) {
			proxiedPrototype[ prop ] = value;
			return;
		}
		proxiedPrototype[ prop ] = ( function() {
			function _super() {
				return base.prototype[ prop ].apply( this, arguments );
			}

			function _superApply( args ) {
				return base.prototype[ prop ].apply( this, args );
			}

			return function() {
				var __super = this._super;
				var __superApply = this._superApply;
				var returnValue;

				this._super = _super;
				this._superApply = _superApply;

				returnValue = value.apply( this, arguments );

				this._super = __super;
				this._superApply = __superApply;

				return returnValue;
			};
		} )();
	} );
	constructor.prototype = $.widget.extend( basePrototype, {

		// TODO: remove support for widgetEventPrefix
		// always use the name + a colon as the prefix, e.g., draggable:start
		// don't prefix for widgets that aren't DOM-based
		widgetEventPrefix: existingConstructor ? ( basePrototype.widgetEventPrefix || name ) : name
	}, proxiedPrototype, {
		constructor: constructor,
		namespace: namespace,
		widgetName: name,
		widgetFullName: fullName
	} );

	// If this widget is being redefined then we need to find all widgets that
	// are inheriting from it and redefine all of them so that they inherit from
	// the new version of this widget. We're essentially trying to replace one
	// level in the prototype chain.
	if ( existingConstructor ) {
		$.each( existingConstructor._childConstructors, function( i, child ) {
			var childPrototype = child.prototype;

			// Redefine the child widget using the same prototype that was
			// originally used, but inherit from the new version of the base
			$.widget( childPrototype.namespace + "." + childPrototype.widgetName, constructor,
				child._proto );
		} );

		// Remove the list of existing child constructors from the old constructor
		// so the old child constructors can be garbage collected
		delete existingConstructor._childConstructors;
	} else {
		base._childConstructors.push( constructor );
	}

	$.widget.bridge( name, constructor );

	return constructor;
};

$.widget.extend = function( target ) {
	var input = widgetSlice.call( arguments, 1 );
	var inputIndex = 0;
	var inputLength = input.length;
	var key;
	var value;

	for ( ; inputIndex < inputLength; inputIndex++ ) {
		for ( key in input[ inputIndex ] ) {
			value = input[ inputIndex ][ key ];
			if ( widgetHasOwnProperty.call( input[ inputIndex ], key ) && value !== undefined ) {

				// Clone objects
				if ( $.isPlainObject( value ) ) {
					target[ key ] = $.isPlainObject( target[ key ] ) ?
						$.widget.extend( {}, target[ key ], value ) :

						// Don't extend strings, arrays, etc. with objects
						$.widget.extend( {}, value );

				// Copy everything else by reference
				} else {
					target[ key ] = value;
				}
			}
		}
	}
	return target;
};

$.widget.bridge = function( name, object ) {
	var fullName = object.prototype.widgetFullName || name;
	$.fn[ name ] = function( options ) {
		var isMethodCall = typeof options === "string";
		var args = widgetSlice.call( arguments, 1 );
		var returnValue = this;

		if ( isMethodCall ) {

			// If this is an empty collection, we need to have the instance method
			// return undefined instead of the jQuery instance
			if ( !this.length && options === "instance" ) {
				returnValue = undefined;
			} else {
				this.each( function() {
					var methodValue;
					var instance = $.data( this, fullName );

					if ( options === "instance" ) {
						returnValue = instance;
						return false;
					}

					if ( !instance ) {
						return $.error( "cannot call methods on " + name +
							" prior to initialization; " +
							"attempted to call method '" + options + "'" );
					}

					if ( typeof instance[ options ] !== "function" ||
						options.charAt( 0 ) === "_" ) {
						return $.error( "no such method '" + options + "' for " + name +
							" widget instance" );
					}

					methodValue = instance[ options ].apply( instance, args );

					if ( methodValue !== instance && methodValue !== undefined ) {
						returnValue = methodValue && methodValue.jquery ?
							returnValue.pushStack( methodValue.get() ) :
							methodValue;
						return false;
					}
				} );
			}
		} else {

			// Allow multiple hashes to be passed on init
			if ( args.length ) {
				options = $.widget.extend.apply( null, [ options ].concat( args ) );
			}

			this.each( function() {
				var instance = $.data( this, fullName );
				if ( instance ) {
					instance.option( options || {} );
					if ( instance._init ) {
						instance._init();
					}
				} else {
					$.data( this, fullName, new object( options, this ) );
				}
			} );
		}

		return returnValue;
	};
};

$.Widget = function( /* options, element */ ) {};
$.Widget._childConstructors = [];

$.Widget.prototype = {
	widgetName: "widget",
	widgetEventPrefix: "",
	defaultElement: "<div>",

	options: {
		classes: {},
		disabled: false,

		// Callbacks
		create: null
	},

	_createWidget: function( options, element ) {
		element = $( element || this.defaultElement || this )[ 0 ];
		this.element = $( element );
		this.uuid = widgetUuid++;
		this.eventNamespace = "." + this.widgetName + this.uuid;

		this.bindings = $();
		this.hoverable = $();
		this.focusable = $();
		this.classesElementLookup = {};

		if ( element !== this ) {
			$.data( element, this.widgetFullName, this );
			this._on( true, this.element, {
				remove: function( event ) {
					if ( event.target === element ) {
						this.destroy();
					}
				}
			} );
			this.document = $( element.style ?

				// Element within the document
				element.ownerDocument :

				// Element is window or document
				element.document || element );
			this.window = $( this.document[ 0 ].defaultView || this.document[ 0 ].parentWindow );
		}

		this.options = $.widget.extend( {},
			this.options,
			this._getCreateOptions(),
			options );

		this._create();

		if ( this.options.disabled ) {
			this._setOptionDisabled( this.options.disabled );
		}

		this._trigger( "create", null, this._getCreateEventData() );
		this._init();
	},

	_getCreateOptions: function() {
		return {};
	},

	_getCreateEventData: $.noop,

	_create: $.noop,

	_init: $.noop,

	destroy: function() {
		var that = this;

		this._destroy();
		$.each( this.classesElementLookup, function( key, value ) {
			that._removeClass( value, key );
		} );

		// We can probably remove the unbind calls in 2.0
		// all event bindings should go through this._on()
		this.element
			.off( this.eventNamespace )
			.removeData( this.widgetFullName );
		this.widget()
			.off( this.eventNamespace )
			.removeAttr( "aria-disabled" );

		// Clean up events and states
		this.bindings.off( this.eventNamespace );
	},

	_destroy: $.noop,

	widget: function() {
		return this.element;
	},

	option: function( key, value ) {
		var options = key;
		var parts;
		var curOption;
		var i;

		if ( arguments.length === 0 ) {

			// Don't return a reference to the internal hash
			return $.widget.extend( {}, this.options );
		}

		if ( typeof key === "string" ) {

			// Handle nested keys, e.g., "foo.bar" => { foo: { bar: ___ } }
			options = {};
			parts = key.split( "." );
			key = parts.shift();
			if ( parts.length ) {
				curOption = options[ key ] = $.widget.extend( {}, this.options[ key ] );
				for ( i = 0; i < parts.length - 1; i++ ) {
					curOption[ parts[ i ] ] = curOption[ parts[ i ] ] || {};
					curOption = curOption[ parts[ i ] ];
				}
				key = parts.pop();
				if ( arguments.length === 1 ) {
					return curOption[ key ] === undefined ? null : curOption[ key ];
				}
				curOption[ key ] = value;
			} else {
				if ( arguments.length === 1 ) {
					return this.options[ key ] === undefined ? null : this.options[ key ];
				}
				options[ key ] = value;
			}
		}

		this._setOptions( options );

		return this;
	},

	_setOptions: function( options ) {
		var key;

		for ( key in options ) {
			this._setOption( key, options[ key ] );
		}

		return this;
	},

	_setOption: function( key, value ) {
		if ( key === "classes" ) {
			this._setOptionClasses( value );
		}

		this.options[ key ] = value;

		if ( key === "disabled" ) {
			this._setOptionDisabled( value );
		}

		return this;
	},

	_setOptionClasses: function( value ) {
		var classKey, elements, currentElements;

		for ( classKey in value ) {
			currentElements = this.classesElementLookup[ classKey ];
			if ( value[ classKey ] === this.options.classes[ classKey ] ||
					!currentElements ||
					!currentElements.length ) {
				continue;
			}

			// We are doing this to create a new jQuery object because the _removeClass() call
			// on the next line is going to destroy the reference to the current elements being
			// tracked. We need to save a copy of this collection so that we can add the new classes
			// below.
			elements = $( currentElements.get() );
			this._removeClass( currentElements, classKey );

			// We don't use _addClass() here, because that uses this.options.classes
			// for generating the string of classes. We want to use the value passed in from
			// _setOption(), this is the new value of the classes option which was passed to
			// _setOption(). We pass this value directly to _classes().
			elements.addClass( this._classes( {
				element: elements,
				keys: classKey,
				classes: value,
				add: true
			} ) );
		}
	},

	_setOptionDisabled: function( value ) {
		this._toggleClass( this.widget(), this.widgetFullName + "-disabled", null, !!value );

		// If the widget is becoming disabled, then nothing is interactive
		if ( value ) {
			this._removeClass( this.hoverable, null, "ui-state-hover" );
			this._removeClass( this.focusable, null, "ui-state-focus" );
		}
	},

	enable: function() {
		return this._setOptions( { disabled: false } );
	},

	disable: function() {
		return this._setOptions( { disabled: true } );
	},

	_classes: function( options ) {
		var full = [];
		var that = this;

		options = $.extend( {
			element: this.element,
			classes: this.options.classes || {}
		}, options );

		function bindRemoveEvent() {
			var nodesToBind = [];

			options.element.each( function( _, element ) {
				var isTracked = $.map( that.classesElementLookup, function( elements ) {
					return elements;
				} )
					.some( function( elements ) {
						return elements.is( element );
					} );

				if ( !isTracked ) {
					nodesToBind.push( element );
				}
			} );

			that._on( $( nodesToBind ), {
				remove: "_untrackClassesElement"
			} );
		}

		function processClassString( classes, checkOption ) {
			var current, i;
			for ( i = 0; i < classes.length; i++ ) {
				current = that.classesElementLookup[ classes[ i ] ] || $();
				if ( options.add ) {
					bindRemoveEvent();
					current = $( $.uniqueSort( current.get().concat( options.element.get() ) ) );
				} else {
					current = $( current.not( options.element ).get() );
				}
				that.classesElementLookup[ classes[ i ] ] = current;
				full.push( classes[ i ] );
				if ( checkOption && options.classes[ classes[ i ] ] ) {
					full.push( options.classes[ classes[ i ] ] );
				}
			}
		}

		if ( options.keys ) {
			processClassString( options.keys.match( /\S+/g ) || [], true );
		}
		if ( options.extra ) {
			processClassString( options.extra.match( /\S+/g ) || [] );
		}

		return full.join( " " );
	},

	_untrackClassesElement: function( event ) {
		var that = this;
		$.each( that.classesElementLookup, function( key, value ) {
			if ( $.inArray( event.target, value ) !== -1 ) {
				that.classesElementLookup[ key ] = $( value.not( event.target ).get() );
			}
		} );

		this._off( $( event.target ) );
	},

	_removeClass: function( element, keys, extra ) {
		return this._toggleClass( element, keys, extra, false );
	},

	_addClass: function( element, keys, extra ) {
		return this._toggleClass( element, keys, extra, true );
	},

	_toggleClass: function( element, keys, extra, add ) {
		add = ( typeof add === "boolean" ) ? add : extra;
		var shift = ( typeof element === "string" || element === null ),
			options = {
				extra: shift ? keys : extra,
				keys: shift ? element : keys,
				element: shift ? this.element : element,
				add: add
			};
		options.element.toggleClass( this._classes( options ), add );
		return this;
	},

	_on: function( suppressDisabledCheck, element, handlers ) {
		var delegateElement;
		var instance = this;

		// No suppressDisabledCheck flag, shuffle arguments
		if ( typeof suppressDisabledCheck !== "boolean" ) {
			handlers = element;
			element = suppressDisabledCheck;
			suppressDisabledCheck = false;
		}

		// No element argument, shuffle and use this.element
		if ( !handlers ) {
			handlers = element;
			element = this.element;
			delegateElement = this.widget();
		} else {
			element = delegateElement = $( element );
			this.bindings = this.bindings.add( element );
		}

		$.each( handlers, function( event, handler ) {
			function handlerProxy() {

				// Allow widgets to customize the disabled handling
				// - disabled as an array instead of boolean
				// - disabled class as method for disabling individual parts
				if ( !suppressDisabledCheck &&
						( instance.options.disabled === true ||
						$( this ).hasClass( "ui-state-disabled" ) ) ) {
					return;
				}
				return ( typeof handler === "string" ? instance[ handler ] : handler )
					.apply( instance, arguments );
			}

			// Copy the guid so direct unbinding works
			if ( typeof handler !== "string" ) {
				handlerProxy.guid = handler.guid =
					handler.guid || handlerProxy.guid || $.guid++;
			}

			var match = event.match( /^([\w:-]*)\s*(.*)$/ );
			var eventName = match[ 1 ] + instance.eventNamespace;
			var selector = match[ 2 ];

			if ( selector ) {
				delegateElement.on( eventName, selector, handlerProxy );
			} else {
				element.on( eventName, handlerProxy );
			}
		} );
	},

	_off: function( element, eventName ) {
		eventName = ( eventName || "" ).split( " " ).join( this.eventNamespace + " " ) +
			this.eventNamespace;
		element.off( eventName );

		// Clear the stack to avoid memory leaks (#10056)
		this.bindings = $( this.bindings.not( element ).get() );
		this.focusable = $( this.focusable.not( element ).get() );
		this.hoverable = $( this.hoverable.not( element ).get() );
	},

	_delay: function( handler, delay ) {
		function handlerProxy() {
			return ( typeof handler === "string" ? instance[ handler ] : handler )
				.apply( instance, arguments );
		}
		var instance = this;
		return setTimeout( handlerProxy, delay || 0 );
	},

	_hoverable: function( element ) {
		this.hoverable = this.hoverable.add( element );
		this._on( element, {
			mouseenter: function( event ) {
				this._addClass( $( event.currentTarget ), null, "ui-state-hover" );
			},
			mouseleave: function( event ) {
				this._removeClass( $( event.currentTarget ), null, "ui-state-hover" );
			}
		} );
	},

	_focusable: function( element ) {
		this.focusable = this.focusable.add( element );
		this._on( element, {
			focusin: function( event ) {
				this._addClass( $( event.currentTarget ), null, "ui-state-focus" );
			},
			focusout: function( event ) {
				this._removeClass( $( event.currentTarget ), null, "ui-state-focus" );
			}
		} );
	},

	_trigger: function( type, event, data ) {
		var prop, orig;
		var callback = this.options[ type ];

		data = data || {};
		event = $.Event( event );
		event.type = ( type === this.widgetEventPrefix ?
			type :
			this.widgetEventPrefix + type ).toLowerCase();

		// The original event may come from any element
		// so we need to reset the target on the new event
		event.target = this.element[ 0 ];

		// Copy original event properties over to the new event
		orig = event.originalEvent;
		if ( orig ) {
			for ( prop in orig ) {
				if ( !( prop in event ) ) {
					event[ prop ] = orig[ prop ];
				}
			}
		}

		this.element.trigger( event, data );
		return !( typeof callback === "function" &&
			callback.apply( this.element[ 0 ], [ event ].concat( data ) ) === false ||
			event.isDefaultPrevented() );
	}
};

$.each( { show: "fadeIn", hide: "fadeOut" }, function( method, defaultEffect ) {
	$.Widget.prototype[ "_" + method ] = function( element, options, callback ) {
		if ( typeof options === "string" ) {
			options = { effect: options };
		}

		var hasOptions;
		var effectName = !options ?
			method :
			options === true || typeof options === "number" ?
				defaultEffect :
				options.effect || defaultEffect;

		options = options || {};
		if ( typeof options === "number" ) {
			options = { duration: options };
		} else if ( options === true ) {
			options = {};
		}

		hasOptions = !$.isEmptyObject( options );
		options.complete = callback;

		if ( options.delay ) {
			element.delay( options.delay );
		}

		if ( hasOptions && $.effects && $.effects.effect[ effectName ] ) {
			element[ method ]( options );
		} else if ( effectName !== method && element[ effectName ] ) {
			element[ effectName ]( options.duration, options.easing, callback );
		} else {
			element.queue( function( next ) {
				$( this )[ method ]();
				if ( callback ) {
					callback.call( element[ 0 ] );
				}
				next();
			} );
		}
	};
} );

/*!
 * jQuery UI Position 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 *
 * http://api.jqueryui.com/position/
 */

//>>label: Position
//>>group: Core
//>>description: Positions elements relative to other elements.
//>>docs: http://api.jqueryui.com/position/
//>>demos: http://jqueryui.com/position/


( function() {
    var cachedScrollbarWidth,
        max = Math.max,
        abs = Math.abs,
        rhorizontal = /left|center|right/,
        rvertical = /top|center|bottom/,
        roffset = /[\+\-]\d+(\.[\d]+)?%?/,
        rposition = /^\w+/,
        rpercent = /%$/,
        _position = $.fn.position;
    
    function getOffsets( offsets, width, height ) {
        return [
            parseFloat( offsets[ 0 ] ) * ( rpercent.test( offsets[ 0 ] ) ? width / 100 : 1 ),
            parseFloat( offsets[ 1 ] ) * ( rpercent.test( offsets[ 1 ] ) ? height / 100 : 1 )
        ];
    }
    
    function parseCss( element, property ) {
        return parseInt( $.css( element, property ), 10 ) || 0;
    }
    
    function isWindow( obj ) {
        return obj != null && obj === obj.window;
    }
    
    function getDimensions( elem ) {
        var raw = elem[ 0 ];
        if ( raw.nodeType === 9 ) {
            return {
                width: elem.width(),
                height: elem.height(),
                offset: { top: 0, left: 0 }
            };
        }
        if ( isWindow( raw ) ) {
            return {
                width: elem.width(),
                height: elem.height(),
                offset: { top: elem.scrollTop(), left: elem.scrollLeft() }
            };
        }
        if ( raw.preventDefault ) {
            return {
                width: 0,
                height: 0,
                offset: { top: raw.pageY, left: raw.pageX }
            };
        }
        return {
            width: elem.outerWidth(),
            height: elem.outerHeight(),
            offset: elem.offset()
        };
    }
    
    $.position = {
        scrollbarWidth: function() {
            if ( cachedScrollbarWidth !== undefined ) {
                return cachedScrollbarWidth;
            }
            var w1, w2,
                div = $( "<div style=" +
                    "'display:block;position:absolute;width:200px;height:200px;overflow:hidden;'>" +
                    "<div style='height:300px;width:auto;'></div></div>" ),
                innerDiv = div.children()[ 0 ];
    
            $( "body" ).append( div );
            w1 = innerDiv.offsetWidth;
            div.css( "overflow", "scroll" );
    
            w2 = innerDiv.offsetWidth;
    
            if ( w1 === w2 ) {
                w2 = div[ 0 ].clientWidth;
            }
    
            div.remove();
    
            return ( cachedScrollbarWidth = w1 - w2 );
        },
        getScrollInfo: function( within ) {
            var overflowX = within.isWindow || within.isDocument ? "" :
                    within.element.css( "overflow-x" ),
                overflowY = within.isWindow || within.isDocument ? "" :
                    within.element.css( "overflow-y" ),
                hasOverflowX = overflowX === "scroll" ||
                    ( overflowX === "auto" && within.width < within.element[ 0 ].scrollWidth ),
                hasOverflowY = overflowY === "scroll" ||
                    ( overflowY === "auto" && within.height < within.element[ 0 ].scrollHeight );
            return {
                width: hasOverflowY ? $.position.scrollbarWidth() : 0,
                height: hasOverflowX ? $.position.scrollbarWidth() : 0
            };
        },
        getWithinInfo: function( element ) {
            var withinElement = $( element || window ),
                isElemWindow = isWindow( withinElement[ 0 ] ),
                isDocument = !!withinElement[ 0 ] && withinElement[ 0 ].nodeType === 9,
                hasOffset = !isElemWindow && !isDocument;
            return {
                element: withinElement,
                isWindow: isElemWindow,
                isDocument: isDocument,
                offset: hasOffset ? $( element ).offset() : { left: 0, top: 0 },
                scrollLeft: withinElement.scrollLeft(),
                scrollTop: withinElement.scrollTop(),
                width: withinElement.outerWidth(),
                height: withinElement.outerHeight()
            };
        }
    };
    
    $.fn.position = function( options ) {
        if ( !options || !options.of ) {
            return _position.apply( this, arguments );
        }
    
        // Make a copy, we don't want to modify arguments
        options = $.extend( {}, options );
    
        var atOffset, targetWidth, targetHeight, targetOffset, basePosition, dimensions,
    
            // Make sure string options are treated as CSS selectors
            target = typeof options.of === "string" ?
                $( document ).find( options.of ) :
                $( options.of ),
    
            within = $.position.getWithinInfo( options.within ),
            scrollInfo = $.position.getScrollInfo( within ),
            collision = ( options.collision || "flip" ).split( " " ),
            offsets = {};
    
        dimensions = getDimensions( target );
        if ( target[ 0 ].preventDefault ) {
    
            // Force left top to allow flipping
            options.at = "left top";
        }
        targetWidth = dimensions.width;
        targetHeight = dimensions.height;
        targetOffset = dimensions.offset;
    
        // Clone to reuse original targetOffset later
        basePosition = $.extend( {}, targetOffset );
    
        // Force my and at to have valid horizontal and vertical positions
        // if a value is missing or invalid, it will be converted to center
        $.each( [ "my", "at" ], function() {
            var pos = ( options[ this ] || "" ).split( " " ),
                horizontalOffset,
                verticalOffset;
    
            if ( pos.length === 1 ) {
                pos = rhorizontal.test( pos[ 0 ] ) ?
                    pos.concat( [ "center" ] ) :
                    rvertical.test( pos[ 0 ] ) ?
                        [ "center" ].concat( pos ) :
                        [ "center", "center" ];
            }
            pos[ 0 ] = rhorizontal.test( pos[ 0 ] ) ? pos[ 0 ] : "center";
            pos[ 1 ] = rvertical.test( pos[ 1 ] ) ? pos[ 1 ] : "center";
    
            // Calculate offsets
            horizontalOffset = roffset.exec( pos[ 0 ] );
            verticalOffset = roffset.exec( pos[ 1 ] );
            offsets[ this ] = [
                horizontalOffset ? horizontalOffset[ 0 ] : 0,
                verticalOffset ? verticalOffset[ 0 ] : 0
            ];
    
            // Reduce to just the positions without the offsets
            options[ this ] = [
                rposition.exec( pos[ 0 ] )[ 0 ],
                rposition.exec( pos[ 1 ] )[ 0 ]
            ];
        } );
    
        // Normalize collision option
        if ( collision.length === 1 ) {
            collision[ 1 ] = collision[ 0 ];
        }
    
        if ( options.at[ 0 ] === "right" ) {
            basePosition.left += targetWidth;
        } else if ( options.at[ 0 ] === "center" ) {
            basePosition.left += targetWidth / 2;
        }
    
        if ( options.at[ 1 ] === "bottom" ) {
            basePosition.top += targetHeight;
        } else if ( options.at[ 1 ] === "center" ) {
            basePosition.top += targetHeight / 2;
        }
    
        atOffset = getOffsets( offsets.at, targetWidth, targetHeight );
        basePosition.left += atOffset[ 0 ];
        basePosition.top += atOffset[ 1 ];
    
        return this.each( function() {
            var collisionPosition, using,
                elem = $( this ),
                elemWidth = elem.outerWidth(),
                elemHeight = elem.outerHeight(),
                marginLeft = parseCss( this, "marginLeft" ),
                marginTop = parseCss( this, "marginTop" ),
                collisionWidth = elemWidth + marginLeft + parseCss( this, "marginRight" ) +
                    scrollInfo.width,
                collisionHeight = elemHeight + marginTop + parseCss( this, "marginBottom" ) +
                    scrollInfo.height,
                position = $.extend( {}, basePosition ),
                myOffset = getOffsets( offsets.my, elem.outerWidth(), elem.outerHeight() );
    
            if ( options.my[ 0 ] === "right" ) {
                position.left -= elemWidth;
            } else if ( options.my[ 0 ] === "center" ) {
                position.left -= elemWidth / 2;
            }
    
            if ( options.my[ 1 ] === "bottom" ) {
                position.top -= elemHeight;
            } else if ( options.my[ 1 ] === "center" ) {
                position.top -= elemHeight / 2;
            }
    
            position.left += myOffset[ 0 ];
            position.top += myOffset[ 1 ];
    
            collisionPosition = {
                marginLeft: marginLeft,
                marginTop: marginTop
            };
    
            $.each( [ "left", "top" ], function( i, dir ) {
                if ( $.ui.position[ collision[ i ] ] ) {
                    $.ui.position[ collision[ i ] ][ dir ]( position, {
                        targetWidth: targetWidth,
                        targetHeight: targetHeight,
                        elemWidth: elemWidth,
                        elemHeight: elemHeight,
                        collisionPosition: collisionPosition,
                        collisionWidth: collisionWidth,
                        collisionHeight: collisionHeight,
                        offset: [ atOffset[ 0 ] + myOffset[ 0 ], atOffset [ 1 ] + myOffset[ 1 ] ],
                        my: options.my,
                        at: options.at,
                        within: within,
                        elem: elem
                    } );
                }
            } );
    
            if ( options.using ) {
    
                // Adds feedback as second argument to using callback, if present
                using = function( props ) {
                    var left = targetOffset.left - position.left,
                        right = left + targetWidth - elemWidth,
                        top = targetOffset.top - position.top,
                        bottom = top + targetHeight - elemHeight,
                        feedback = {
                            target: {
                                element: target,
                                left: targetOffset.left,
                                top: targetOffset.top,
                                width: targetWidth,
                                height: targetHeight
                            },
                            element: {
                                element: elem,
                                left: position.left,
                                top: position.top,
                                width: elemWidth,
                                height: elemHeight
                            },
                            horizontal: right < 0 ? "left" : left > 0 ? "right" : "center",
                            vertical: bottom < 0 ? "top" : top > 0 ? "bottom" : "middle"
                        };
                    if ( targetWidth < elemWidth && abs( left + right ) < targetWidth ) {
                        feedback.horizontal = "center";
                    }
                    if ( targetHeight < elemHeight && abs( top + bottom ) < targetHeight ) {
                        feedback.vertical = "middle";
                    }
                    if ( max( abs( left ), abs( right ) ) > max( abs( top ), abs( bottom ) ) ) {
                        feedback.important = "horizontal";
                    } else {
                        feedback.important = "vertical";
                    }
                    options.using.call( this, props, feedback );
                };
            }
    
            elem.offset( $.extend( position, { using: using } ) );
        } );
    };
    
    $.ui.position = {
        fit: {
            left: function( position, data ) {
                var within = data.within,
                    withinOffset = within.isWindow ? within.scrollLeft : within.offset.left,
                    outerWidth = within.width,
                    collisionPosLeft = position.left - data.collisionPosition.marginLeft,
                    overLeft = withinOffset - collisionPosLeft,
                    overRight = collisionPosLeft + data.collisionWidth - outerWidth - withinOffset,
                    newOverRight;
    
                // Element is wider than within
                if ( data.collisionWidth > outerWidth ) {
    
                    // Element is initially over the left side of within
                    if ( overLeft > 0 && overRight <= 0 ) {
                        newOverRight = position.left + overLeft + data.collisionWidth - outerWidth -
                            withinOffset;
                        position.left += overLeft - newOverRight;
    
                    // Element is initially over right side of within
                    } else if ( overRight > 0 && overLeft <= 0 ) {
                        position.left = withinOffset;
    
                    // Element is initially over both left and right sides of within
                    } else {
                        if ( overLeft > overRight ) {
                            position.left = withinOffset + outerWidth - data.collisionWidth;
                        } else {
                            position.left = withinOffset;
                        }
                    }
    
                // Too far left -> align with left edge
                } else if ( overLeft > 0 ) {
                    position.left += overLeft;
    
                // Too far right -> align with right edge
                } else if ( overRight > 0 ) {
                    position.left -= overRight;
    
                // Adjust based on position and margin
                } else {
                    position.left = max( position.left - collisionPosLeft, position.left );
                }
            },
            top: function( position, data ) {
                var within = data.within,
                    withinOffset = within.isWindow ? within.scrollTop : within.offset.top,
                    outerHeight = data.within.height,
                    collisionPosTop = position.top - data.collisionPosition.marginTop,
                    overTop = withinOffset - collisionPosTop,
                    overBottom = collisionPosTop + data.collisionHeight - outerHeight - withinOffset,
                    newOverBottom;
    
                // Element is taller than within
                if ( data.collisionHeight > outerHeight ) {
    
                    // Element is initially over the top of within
                    if ( overTop > 0 && overBottom <= 0 ) {
                        newOverBottom = position.top + overTop + data.collisionHeight - outerHeight -
                            withinOffset;
                        position.top += overTop - newOverBottom;
    
                    // Element is initially over bottom of within
                    } else if ( overBottom > 0 && overTop <= 0 ) {
                        position.top = withinOffset;
    
                    // Element is initially over both top and bottom of within
                    } else {
                        if ( overTop > overBottom ) {
                            position.top = withinOffset + outerHeight - data.collisionHeight;
                        } else {
                            position.top = withinOffset;
                        }
                    }
    
                // Too far up -> align with top
                } else if ( overTop > 0 ) {
                    position.top += overTop;
    
                // Too far down -> align with bottom edge
                } else if ( overBottom > 0 ) {
                    position.top -= overBottom;
    
                // Adjust based on position and margin
                } else {
                    position.top = max( position.top - collisionPosTop, position.top );
                }
            }
        },
        flip: {
            left: function( position, data ) {
                var within = data.within,
                    withinOffset = within.offset.left + within.scrollLeft,
                    outerWidth = within.width,
                    offsetLeft = within.isWindow ? within.scrollLeft : within.offset.left,
                    collisionPosLeft = position.left - data.collisionPosition.marginLeft,
                    overLeft = collisionPosLeft - offsetLeft,
                    overRight = collisionPosLeft + data.collisionWidth - outerWidth - offsetLeft,
                    myOffset = data.my[ 0 ] === "left" ?
                        -data.elemWidth :
                        data.my[ 0 ] === "right" ?
                            data.elemWidth :
                            0,
                    atOffset = data.at[ 0 ] === "left" ?
                        data.targetWidth :
                        data.at[ 0 ] === "right" ?
                            -data.targetWidth :
                            0,
                    offset = -2 * data.offset[ 0 ],
                    newOverRight,
                    newOverLeft;
    
                if ( overLeft < 0 ) {
                    newOverRight = position.left + myOffset + atOffset + offset + data.collisionWidth -
                        outerWidth - withinOffset;
                    if ( newOverRight < 0 || newOverRight < abs( overLeft ) ) {
                        position.left += myOffset + atOffset + offset;
                    }
                } else if ( overRight > 0 ) {
                    newOverLeft = position.left - data.collisionPosition.marginLeft + myOffset +
                        atOffset + offset - offsetLeft;
                    if ( newOverLeft > 0 || abs( newOverLeft ) < overRight ) {
                        position.left += myOffset + atOffset + offset;
                    }
                }
            },
            top: function( position, data ) {
                var within = data.within,
                    withinOffset = within.offset.top + within.scrollTop,
                    outerHeight = within.height,
                    offsetTop = within.isWindow ? within.scrollTop : within.offset.top,
                    collisionPosTop = position.top - data.collisionPosition.marginTop,
                    overTop = collisionPosTop - offsetTop,
                    overBottom = collisionPosTop + data.collisionHeight - outerHeight - offsetTop,
                    top = data.my[ 1 ] === "top",
                    myOffset = top ?
                        -data.elemHeight :
                        data.my[ 1 ] === "bottom" ?
                            data.elemHeight :
                            0,
                    atOffset = data.at[ 1 ] === "top" ?
                        data.targetHeight :
                        data.at[ 1 ] === "bottom" ?
                            -data.targetHeight :
                            0,
                    offset = -2 * data.offset[ 1 ],
                    newOverTop,
                    newOverBottom;
                if ( overTop < 0 ) {
                    newOverBottom = position.top + myOffset + atOffset + offset + data.collisionHeight -
                        outerHeight - withinOffset;
                    if ( newOverBottom < 0 || newOverBottom < abs( overTop ) ) {
                        position.top += myOffset + atOffset + offset;
                    }
                } else if ( overBottom > 0 ) {
                    newOverTop = position.top - data.collisionPosition.marginTop + myOffset + atOffset +
                        offset - offsetTop;
                    if ( newOverTop > 0 || abs( newOverTop ) < overBottom ) {
                        position.top += myOffset + atOffset + offset;
                    }
                }
            }
        },
        flipfit: {
            left: function() {
                $.ui.position.flip.left.apply( this, arguments );
                $.ui.position.fit.left.apply( this, arguments );
            },
            top: function() {
                $.ui.position.flip.top.apply( this, arguments );
                $.ui.position.fit.top.apply( this, arguments );
            }
        }
    };
    
} )();
    
    
/*!
 * jQuery UI :data 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: :data Selector
//>>group: Core
//>>description: Selects elements which have data stored under the specified key.
//>>docs: http://api.jqueryui.com/data-selector/


$.extend( $.expr.pseudos, {
    data: $.expr.createPseudo ?
        $.expr.createPseudo( function( dataName ) {
            return function( elem ) {
                return !!$.data( elem, dataName );
            };
        } ) :

        // Support: jQuery <1.8
        function( elem, i, match ) {
            return !!$.data( elem, match[ 3 ] );
        }
} );
    
/*!
 * jQuery UI Disable Selection 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */
    
//>>label: disableSelection
//>>group: Core
//>>description: Disable selection of text content within the set of matched elements.
//>>docs: http://api.jqueryui.com/disableSelection/

// This file is deprecated

$.fn.extend( {
    disableSelection: ( function() {
        var eventType = "onselectstart" in document.createElement( "div" ) ?
            "selectstart" :
            "mousedown";

        return function() {
            return this.on( eventType + ".ui-disableSelection", function( event ) {
                event.preventDefault();
            } );
        };
    } )(),

    enableSelection: function() {
        return this.off( ".ui-disableSelection" );
    }
} );
    
/*!
 * jQuery UI Focusable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: :focusable Selector
//>>group: Core
//>>description: Selects elements which can be focused.
//>>docs: http://api.jqueryui.com/focusable-selector/


// Selectors
$.ui.focusable = function( element, hasTabindex ) {
	var map, mapName, img, focusableIfVisible, fieldset,
		nodeName = element.nodeName.toLowerCase();

	if ( "area" === nodeName ) {
		map = element.parentNode;
		mapName = map.name;
		if ( !element.href || !mapName || map.nodeName.toLowerCase() !== "map" ) {
			return false;
		}
		img = $( "img[usemap='#" + mapName + "']" );
		return img.length > 0 && img.is( ":visible" );
	}

	if ( /^(input|select|textarea|button|object)$/.test( nodeName ) ) {
		focusableIfVisible = !element.disabled;

		if ( focusableIfVisible ) {

			// Form controls within a disabled fieldset are disabled.
			// However, controls within the fieldset's legend do not get disabled.
			// Since controls generally aren't placed inside legends, we skip
			// this portion of the check.
			fieldset = $( element ).closest( "fieldset" )[ 0 ];
			if ( fieldset ) {
				focusableIfVisible = !fieldset.disabled;
			}
		}
	} else if ( "a" === nodeName ) {
		focusableIfVisible = element.href || hasTabindex;
	} else {
		focusableIfVisible = hasTabindex;
	}

	return focusableIfVisible && $( element ).is( ":visible" ) && visible( $( element ) );
};

// Support: IE 8 only
// IE 8 doesn't resolve inherit to visible/hidden for computed values
function visible( element ) {
	var visibility = element.css( "visibility" );
	while ( visibility === "inherit" ) {
		element = element.parent();
		visibility = element.css( "visibility" );
	}
	return visibility === "visible";
}

$.extend( $.expr.pseudos, {
	focusable: function( element ) {
		return $.ui.focusable( element, $.attr( element, "tabindex" ) != null );
	}
} );

/*!
 * jQuery UI Form Reset Mixin 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Form Reset Mixin
//>>group: Core
//>>description: Refresh input widgets when their form is reset
//>>docs: http://api.jqueryui.com/form-reset-mixin/


$.ui.formResetMixin = {
	_formResetHandler: function() {
		var form = $( this );

		// Wait for the form reset to actually happen before refreshing
		setTimeout( function() {
			var instances = form.data( "ui-form-reset-instances" );
			$.each( instances, function() {
				this.refresh();
			} );
		} );
	},

	_bindFormResetHandler: function() {
		this.form = this.element._form();
		if ( !this.form.length ) {
			return;
		}

		var instances = this.form.data( "ui-form-reset-instances" ) || [];
		if ( !instances.length ) {

			// We don't use _on() here because we use a single event handler per form
			this.form.on( "reset.ui-form-reset", this._formResetHandler );
		}
		instances.push( this );
		this.form.data( "ui-form-reset-instances", instances );
	},

	_unbindFormResetHandler: function() {
		if ( !this.form.length ) {
			return;
		}

		var instances = this.form.data( "ui-form-reset-instances" );
		instances.splice( $.inArray( this, instances ), 1 );
		if ( instances.length ) {
			this.form.data( "ui-form-reset-instances", instances );
		} else {
			this.form
				.removeData( "ui-form-reset-instances" )
				.off( "reset.ui-form-reset" );
		}
	}
};


/*!
 * jQuery UI Support for jQuery core 1.8.x and newer 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 *
 */

//>>label: jQuery 1.8+ Support
//>>group: Core
//>>description: Support version 1.8.x and newer of jQuery core


// Support: jQuery 1.9.x or older
// $.expr[ ":" ] is deprecated.
if ( !$.expr.pseudos ) {
	$.expr.pseudos = $.expr[ ":" ];
}

// Support: jQuery 1.11.x or older
// $.unique has been renamed to $.uniqueSort
if ( !$.uniqueSort ) {
	$.uniqueSort = $.unique;
}

// Support: jQuery 2.2.x or older.
// This method has been defined in jQuery 3.0.0.
// Code from https://github.com/jquery/jquery/blob/e539bac79e666bba95bba86d690b4e609dca2286/src/selector/escapeSelector.js
if ( !$.escapeSelector ) {

	// CSS string/identifier serialization
	// https://drafts.csswg.org/cssom/#common-serializing-idioms
	var rcssescape = /([\0-\x1f\x7f]|^-?\d)|^-$|[^\x80-\uFFFF\w-]/g;

	var fcssescape = function( ch, asCodePoint ) {
		if ( asCodePoint ) {

			// U+0000 NULL becomes U+FFFD REPLACEMENT CHARACTER
			if ( ch === "\0" ) {
				return "\uFFFD";
			}

			// Control characters and (dependent upon position) numbers get escaped as code points
			return ch.slice( 0, -1 ) + "\\" + ch.charCodeAt( ch.length - 1 ).toString( 16 ) + " ";
		}

		// Other potentially-special ASCII characters get backslash-escaped
		return "\\" + ch;
	};

	$.escapeSelector = function( sel ) {
		return ( sel + "" ).replace( rcssescape, fcssescape );
	};
}

// Support: jQuery 3.4.x or older
// These methods have been defined in jQuery 3.5.0.
if ( !$.fn.even || !$.fn.odd ) {
	$.fn.extend( {
		even: function() {
			return this.filter( function( i ) {
				return i % 2 === 0;
			} );
		},
		odd: function() {
			return this.filter( function( i ) {
				return i % 2 === 1;
			} );
		}
	} );
}

;
/*!
 * jQuery UI Keycode 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Keycode
//>>group: Core
//>>description: Provide keycodes as keynames
//>>docs: http://api.jqueryui.com/jQuery.ui.keyCode/


$.ui.keyCode = {
	BACKSPACE: 8,
	COMMA: 188,
	DELETE: 46,
	DOWN: 40,
	END: 35,
	ENTER: 13,
	ESCAPE: 27,
	HOME: 36,
	LEFT: 37,
	PAGE_DOWN: 34,
	PAGE_UP: 33,
	PERIOD: 190,
	RIGHT: 39,
	SPACE: 32,
	TAB: 9,
	UP: 38
};


/*!
 * jQuery UI Labels 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: labels
//>>group: Core
//>>description: Find all the labels associated with a given input
//>>docs: http://api.jqueryui.com/labels/


$.fn.labels = function() {
	var ancestor, selector, id, labels, ancestors;

	if ( !this.length ) {
		return this.pushStack( [] );
	}

	// Check control.labels first
	if ( this[ 0 ].labels && this[ 0 ].labels.length ) {
		return this.pushStack( this[ 0 ].labels );
	}

	// Support: IE <= 11, FF <= 37, Android <= 2.3 only
	// Above browsers do not support control.labels. Everything below is to support them
	// as well as document fragments. control.labels does not work on document fragments
	labels = this.eq( 0 ).parents( "label" );

	// Look for the label based on the id
	id = this.attr( "id" );
	if ( id ) {

		// We don't search against the document in case the element
		// is disconnected from the DOM
		ancestor = this.eq( 0 ).parents().last();

		// Get a full set of top level ancestors
		ancestors = ancestor.add( ancestor.length ? ancestor.siblings() : this.siblings() );

		// Create a selector for the label based on the id
		selector = "label[for='" + $.escapeSelector( id ) + "']";

		labels = labels.add( ancestors.find( selector ).addBack( selector ) );

	}

	// Return whatever we have found for labels
	return this.pushStack( labels );
};


/*!
 * jQuery UI Scroll Parent 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: scrollParent
//>>group: Core
//>>description: Get the closest ancestor element that is scrollable.
//>>docs: http://api.jqueryui.com/scrollParent/


$.fn.scrollParent = function( includeHidden ) {
	var position = this.css( "position" ),
		excludeStaticParent = position === "absolute",
		overflowRegex = includeHidden ? /(auto|scroll|hidden)/ : /(auto|scroll)/,
		scrollParent = this.parents().filter( function() {
			var parent = $( this );
			if ( excludeStaticParent && parent.css( "position" ) === "static" ) {
				return false;
			}
			return overflowRegex.test( parent.css( "overflow" ) + parent.css( "overflow-y" ) +
				parent.css( "overflow-x" ) );
		} ).eq( 0 );

	return position === "fixed" || !scrollParent.length ?
		$( this[ 0 ].ownerDocument || document ) :
		scrollParent;
};


/*!
 * jQuery UI Tabbable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: :tabbable Selector
//>>group: Core
//>>description: Selects elements which can be tabbed to.
//>>docs: http://api.jqueryui.com/tabbable-selector/


$.extend( $.expr.pseudos, {
	tabbable: function( element ) {
		var tabIndex = $.attr( element, "tabindex" ),
			hasTabindex = tabIndex != null;
		return ( !hasTabindex || tabIndex >= 0 ) && $.ui.focusable( element, hasTabindex );
	}
} );


/*!
 * jQuery UI Unique ID 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: uniqueId
//>>group: Core
//>>description: Functions to generate and remove uniqueId's
//>>docs: http://api.jqueryui.com/uniqueId/


$.fn.extend( {
	uniqueId: ( function() {
		var uuid = 0;

		return function() {
			return this.each( function() {
				if ( !this.id ) {
					this.id = "ui-id-" + ( ++uuid );
				}
			} );
		};
	} )(),

	removeUniqueId: function() {
		return this.each( function() {
			if ( /^ui-id-\d+$/.test( this.id ) ) {
				$( this ).removeAttr( "id" );
			}
		} );
	}
} );

// This file is deprecated
$.ui.ie = !!/msie [\w.]+/.exec( navigator.userAgent.toLowerCase() );

/*!
 * jQuery UI Mouse 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Mouse
//>>group: Widgets
//>>description: Abstracts mouse-based interactions to assist in creating certain widgets.
//>>docs: http://api.jqueryui.com/mouse/


var mouseHandled = false;
$( document ).on( "mouseup", function() {
	mouseHandled = false;
} );

$.widget( "ui.mouse", {
	version: "1.13.2",
	options: {
		cancel: "input, textarea, button, select, option",
		distance: 1,
		delay: 0
	},
	_mouseInit: function() {
		var that = this;

		this.element
			.on( "mousedown." + this.widgetName, function( event ) {
				return that._mouseDown( event );
			} )
			.on( "click." + this.widgetName, function( event ) {
				if ( true === $.data( event.target, that.widgetName + ".preventClickEvent" ) ) {
					$.removeData( event.target, that.widgetName + ".preventClickEvent" );
					event.stopImmediatePropagation();
					return false;
				}
			} );

		this.started = false;
	},

	// TODO: make sure destroying one instance of mouse doesn't mess with
	// other instances of mouse
	_mouseDestroy: function() {
		this.element.off( "." + this.widgetName );
		if ( this._mouseMoveDelegate ) {
			this.document
				.off( "mousemove." + this.widgetName, this._mouseMoveDelegate )
				.off( "mouseup." + this.widgetName, this._mouseUpDelegate );
		}
	},

	_mouseDown: function( event ) {

		// don't let more than one widget handle mouseStart
		if ( mouseHandled ) {
			return;
		}

		this._mouseMoved = false;

		// We may have missed mouseup (out of window)
		if ( this._mouseStarted ) {
			this._mouseUp( event );
		}

		this._mouseDownEvent = event;

		var that = this,
			btnIsLeft = ( event.which === 1 ),

			// event.target.nodeName works around a bug in IE 8 with
			// disabled inputs (#7620)
			elIsCancel = ( typeof this.options.cancel === "string" && event.target.nodeName ?
				$( event.target ).closest( this.options.cancel ).length : false );
		if ( !btnIsLeft || elIsCancel || !this._mouseCapture( event ) ) {
			return true;
		}

		this.mouseDelayMet = !this.options.delay;
		if ( !this.mouseDelayMet ) {
			this._mouseDelayTimer = setTimeout( function() {
				that.mouseDelayMet = true;
			}, this.options.delay );
		}

		if ( this._mouseDistanceMet( event ) && this._mouseDelayMet( event ) ) {
			this._mouseStarted = ( this._mouseStart( event ) !== false );
			if ( !this._mouseStarted ) {
				event.preventDefault();
				return true;
			}
		}

		// Click event may never have fired (Gecko & Opera)
		if ( true === $.data( event.target, this.widgetName + ".preventClickEvent" ) ) {
			$.removeData( event.target, this.widgetName + ".preventClickEvent" );
		}

		// These delegates are required to keep context
		this._mouseMoveDelegate = function( event ) {
			return that._mouseMove( event );
		};
		this._mouseUpDelegate = function( event ) {
			return that._mouseUp( event );
		};

		this.document
			.on( "mousemove." + this.widgetName, this._mouseMoveDelegate )
			.on( "mouseup." + this.widgetName, this._mouseUpDelegate );

		event.preventDefault();

		mouseHandled = true;
		return true;
	},

	_mouseMove: function( event ) {

		// Only check for mouseups outside the document if you've moved inside the document
		// at least once. This prevents the firing of mouseup in the case of IE<9, which will
		// fire a mousemove event if content is placed under the cursor. See #7778
		// Support: IE <9
		if ( this._mouseMoved ) {

			// IE mouseup check - mouseup happened when mouse was out of window
			if ( $.ui.ie && ( !document.documentMode || document.documentMode < 9 ) &&
					!event.button ) {
				return this._mouseUp( event );

			// Iframe mouseup check - mouseup occurred in another document
			} else if ( !event.which ) {

				// Support: Safari <=8 - 9
				// Safari sets which to 0 if you press any of the following keys
				// during a drag (#14461)
				if ( event.originalEvent.altKey || event.originalEvent.ctrlKey ||
						event.originalEvent.metaKey || event.originalEvent.shiftKey ) {
					this.ignoreMissingWhich = true;
				} else if ( !this.ignoreMissingWhich ) {
					return this._mouseUp( event );
				}
			}
		}

		if ( event.which || event.button ) {
			this._mouseMoved = true;
		}

		if ( this._mouseStarted ) {
			this._mouseDrag( event );
			return event.preventDefault();
		}

		if ( this._mouseDistanceMet( event ) && this._mouseDelayMet( event ) ) {
			this._mouseStarted =
				( this._mouseStart( this._mouseDownEvent, event ) !== false );
			if ( this._mouseStarted ) {
				this._mouseDrag( event );
			} else {
				this._mouseUp( event );
			}
		}

		return !this._mouseStarted;
	},

	_mouseUp: function( event ) {
		this.document
			.off( "mousemove." + this.widgetName, this._mouseMoveDelegate )
			.off( "mouseup." + this.widgetName, this._mouseUpDelegate );

		if ( this._mouseStarted ) {
			this._mouseStarted = false;

			if ( event.target === this._mouseDownEvent.target ) {
				$.data( event.target, this.widgetName + ".preventClickEvent", true );
			}

			this._mouseStop( event );
		}

		if ( this._mouseDelayTimer ) {
			clearTimeout( this._mouseDelayTimer );
			delete this._mouseDelayTimer;
		}

		this.ignoreMissingWhich = false;
		mouseHandled = false;
		event.preventDefault();
	},

	_mouseDistanceMet: function( event ) {
		return ( Math.max(
				Math.abs( this._mouseDownEvent.pageX - event.pageX ),
				Math.abs( this._mouseDownEvent.pageY - event.pageY )
			) >= this.options.distance
		);
	},

	_mouseDelayMet: function( /* event */ ) {
		return this.mouseDelayMet;
	},

	// These are placeholder methods, to be overriden by extending plugin
	_mouseStart: function( /* event */ ) {},
	_mouseDrag: function( /* event */ ) {},
	_mouseStop: function( /* event */ ) {},
	_mouseCapture: function( /* event */ ) {
		return true;
	}
} );



// $.ui.plugin is deprecated. Use $.widget() extensions instead.
$.ui.plugin = {
	add: function( module, option, set ) {
		var i,
			proto = $.ui[ module ].prototype;
		for ( i in set ) {
			proto.plugins[ i ] = proto.plugins[ i ] || [];
			proto.plugins[ i ].push( [ option, set[ i ] ] );
		}
	},
	call: function( instance, name, args, allowDisconnected ) {
		var i,
			set = instance.plugins[ name ];

		if ( !set ) {
			return;
		}

		if ( !allowDisconnected && ( !instance.element[ 0 ].parentNode ||
				instance.element[ 0 ].parentNode.nodeType === 11 ) ) {
			return;
		}

		for ( i = 0; i < set.length; i++ ) {
			if ( instance.options[ set[ i ][ 0 ] ] ) {
				set[ i ][ 1 ].apply( instance.element, args );
			}
		}
	}
};



$.ui.safeBlur = function( element ) {

	// Support: IE9 - 10 only
	// If the <body> is blurred, IE will switch windows, see #9420
	if ( element && element.nodeName.toLowerCase() !== "body" ) {
		$( element ).trigger( "blur" );
	}
};


/*!
 * jQuery UI Draggable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Draggable
//>>group: Interactions
//>>description: Enables dragging functionality for any element.
//>>docs: http://api.jqueryui.com/draggable/
//>>demos: http://jqueryui.com/draggable/
//>>css.structure: ../../themes/base/draggable.css


$.widget( "ui.draggable", $.ui.mouse, {
	version: "1.13.2",
	widgetEventPrefix: "drag",
	options: {
		addClasses: true,
		appendTo: "parent",
		axis: false,
		connectToSortable: false,
		containment: false,
		cursor: "auto",
		cursorAt: false,
		grid: false,
		handle: false,
		helper: "original",
		iframeFix: false,
		opacity: false,
		refreshPositions: false,
		revert: false,
		revertDuration: 500,
		scope: "default",
		scroll: true,
		scrollSensitivity: 20,
		scrollSpeed: 20,
		snap: false,
		snapMode: "both",
		snapTolerance: 20,
		stack: false,
		zIndex: false,

		// Callbacks
		drag: null,
		start: null,
		stop: null
	},
	_create: function() {

		if ( this.options.helper === "original" ) {
			this._setPositionRelative();
		}
		if ( this.options.addClasses ) {
			this._addClass( "ui-draggable" );
		}
		this._setHandleClassName();

		this._mouseInit();
	},

	_setOption: function( key, value ) {
		this._super( key, value );
		if ( key === "handle" ) {
			this._removeHandleClassName();
			this._setHandleClassName();
		}
	},

	_destroy: function() {
		if ( ( this.helper || this.element ).is( ".ui-draggable-dragging" ) ) {
			this.destroyOnClear = true;
			return;
		}
		this._removeHandleClassName();
		this._mouseDestroy();
	},

	_mouseCapture: function( event ) {
		var o = this.options;

		// Among others, prevent a drag on a resizable-handle
		if ( this.helper || o.disabled ||
				$( event.target ).closest( ".ui-resizable-handle" ).length > 0 ) {
			return false;
		}

		//Quit if we're not on a valid handle
		this.handle = this._getHandle( event );
		if ( !this.handle ) {
			return false;
		}

		this._blurActiveElement( event );

		this._blockFrames( o.iframeFix === true ? "iframe" : o.iframeFix );

		return true;

	},

	_blockFrames: function( selector ) {
		this.iframeBlocks = this.document.find( selector ).map( function() {
			var iframe = $( this );

			return $( "<div>" )
				.css( "position", "absolute" )
				.appendTo( iframe.parent() )
				.outerWidth( iframe.outerWidth() )
				.outerHeight( iframe.outerHeight() )
				.offset( iframe.offset() )[ 0 ];
		} );
	},

	_unblockFrames: function() {
		if ( this.iframeBlocks ) {
			this.iframeBlocks.remove();
			delete this.iframeBlocks;
		}
	},

	_blurActiveElement: function( event ) {
		var activeElement = $.ui.safeActiveElement( this.document[ 0 ] ),
			target = $( event.target );

		// Don't blur if the event occurred on an element that is within
		// the currently focused element
		// See #10527, #12472
		if ( target.closest( activeElement ).length ) {
			return;
		}

		// Blur any element that currently has focus, see #4261
		$.ui.safeBlur( activeElement );
	},

	_mouseStart: function( event ) {

		var o = this.options;

		//Create and append the visible helper
		this.helper = this._createHelper( event );

		this._addClass( this.helper, "ui-draggable-dragging" );

		//Cache the helper size
		this._cacheHelperProportions();

		//If ddmanager is used for droppables, set the global draggable
		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.current = this;
		}

		/*
		 * - Position generation -
		 * This block generates everything position related - it's the core of draggables.
		 */

		//Cache the margins of the original element
		this._cacheMargins();

		//Store the helper's css position
		this.cssPosition = this.helper.css( "position" );
		this.scrollParent = this.helper.scrollParent( true );
		this.offsetParent = this.helper.offsetParent();
		this.hasFixedAncestor = this.helper.parents().filter( function() {
				return $( this ).css( "position" ) === "fixed";
			} ).length > 0;

		//The element's absolute position on the page minus margins
		this.positionAbs = this.element.offset();
		this._refreshOffsets( event );

		//Generate the original position
		this.originalPosition = this.position = this._generatePosition( event, false );
		this.originalPageX = event.pageX;
		this.originalPageY = event.pageY;

		//Adjust the mouse offset relative to the helper if "cursorAt" is supplied
		if ( o.cursorAt ) {
			this._adjustOffsetFromHelper( o.cursorAt );
		}

		//Set a containment if given in the options
		this._setContainment();

		//Trigger event + callbacks
		if ( this._trigger( "start", event ) === false ) {
			this._clear();
			return false;
		}

		//Recache the helper size
		this._cacheHelperProportions();

		//Prepare the droppable offsets
		if ( $.ui.ddmanager && !o.dropBehaviour ) {
			$.ui.ddmanager.prepareOffsets( this, event );
		}

		// Execute the drag once - this causes the helper not to be visible before getting its
		// correct position
		this._mouseDrag( event, true );

		// If the ddmanager is used for droppables, inform the manager that dragging has started
		// (see #5003)
		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.dragStart( this, event );
		}

		return true;
	},

	_refreshOffsets: function( event ) {
		this.offset = {
			top: this.positionAbs.top - this.margins.top,
			left: this.positionAbs.left - this.margins.left,
			scroll: false,
			parent: this._getParentOffset(),
			relative: this._getRelativeOffset()
		};

		this.offset.click = {
			left: event.pageX - this.offset.left,
			top: event.pageY - this.offset.top
		};
	},

	_mouseDrag: function( event, noPropagation ) {

		// reset any necessary cached properties (see #5009)
		if ( this.hasFixedAncestor ) {
			this.offset.parent = this._getParentOffset();
		}

		//Compute the helpers position
		this.position = this._generatePosition( event, true );
		this.positionAbs = this._convertPositionTo( "absolute" );

		//Call plugins and callbacks and use the resulting position if something is returned
		if ( !noPropagation ) {
			var ui = this._uiHash();
			if ( this._trigger( "drag", event, ui ) === false ) {
				this._mouseUp( new $.Event( "mouseup", event ) );
				return false;
			}
			this.position = ui.position;
		}

		this.helper[ 0 ].style.left = this.position.left + "px";
		this.helper[ 0 ].style.top = this.position.top + "px";

		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.drag( this, event );
		}

		return false;
	},

	_mouseStop: function( event ) {

		//If we are using droppables, inform the manager about the drop
		var that = this,
			dropped = false;
		if ( $.ui.ddmanager && !this.options.dropBehaviour ) {
			dropped = $.ui.ddmanager.drop( this, event );
		}

		//if a drop comes from outside (a sortable)
		if ( this.dropped ) {
			dropped = this.dropped;
			this.dropped = false;
		}

		if ( ( this.options.revert === "invalid" && !dropped ) ||
				( this.options.revert === "valid" && dropped ) ||
				this.options.revert === true || ( typeof this.options.revert === "function" &&
				this.options.revert.call( this.element, dropped ) )
		) {
			$( this.helper ).animate(
				this.originalPosition,
				parseInt( this.options.revertDuration, 10 ),
				function() {
					if ( that._trigger( "stop", event ) !== false ) {
						that._clear();
					}
				}
			);
		} else {
			if ( this._trigger( "stop", event ) !== false ) {
				this._clear();
			}
		}

		return false;
	},

	_mouseUp: function( event ) {
		this._unblockFrames();

		// If the ddmanager is used for droppables, inform the manager that dragging has stopped
		// (see #5003)
		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.dragStop( this, event );
		}

		// Only need to focus if the event occurred on the draggable itself, see #10527
		if ( this.handleElement.is( event.target ) ) {

			// The interaction is over; whether or not the click resulted in a drag,
			// focus the element
			this.element.trigger( "focus" );
		}

		return $.ui.mouse.prototype._mouseUp.call( this, event );
	},

	cancel: function() {

		if ( this.helper.is( ".ui-draggable-dragging" ) ) {
			this._mouseUp( new $.Event( "mouseup", { target: this.element[ 0 ] } ) );
		} else {
			this._clear();
		}

		return this;

	},

	_getHandle: function( event ) {
		return this.options.handle ?
			!!$( event.target ).closest( this.element.find( this.options.handle ) ).length :
			true;
	},

	_setHandleClassName: function() {
		this.handleElement = this.options.handle ?
			this.element.find( this.options.handle ) : this.element;
		this._addClass( this.handleElement, "ui-draggable-handle" );
	},

	_removeHandleClassName: function() {
		this._removeClass( this.handleElement, "ui-draggable-handle" );
	},

	_createHelper: function( event ) {

		var o = this.options,
			helperIsFunction = typeof o.helper === "function",
			helper = helperIsFunction ?
				$( o.helper.apply( this.element[ 0 ], [ event ] ) ) :
				( o.helper === "clone" ?
					this.element.clone().removeAttr( "id" ) :
					this.element );

		if ( !helper.parents( "body" ).length ) {
			helper.appendTo( ( o.appendTo === "parent" ?
				this.element[ 0 ].parentNode :
				o.appendTo ) );
		}

		// Http://bugs.jqueryui.com/ticket/9446
		// a helper function can return the original element
		// which wouldn't have been set to relative in _create
		if ( helperIsFunction && helper[ 0 ] === this.element[ 0 ] ) {
			this._setPositionRelative();
		}

		if ( helper[ 0 ] !== this.element[ 0 ] &&
				!( /(fixed|absolute)/ ).test( helper.css( "position" ) ) ) {
			helper.css( "position", "absolute" );
		}

		return helper;

	},

	_setPositionRelative: function() {
		if ( !( /^(?:r|a|f)/ ).test( this.element.css( "position" ) ) ) {
			this.element[ 0 ].style.position = "relative";
		}
	},

	_adjustOffsetFromHelper: function( obj ) {
		if ( typeof obj === "string" ) {
			obj = obj.split( " " );
		}
		if ( Array.isArray( obj ) ) {
			obj = { left: +obj[ 0 ], top: +obj[ 1 ] || 0 };
		}
		if ( "left" in obj ) {
			this.offset.click.left = obj.left + this.margins.left;
		}
		if ( "right" in obj ) {
			this.offset.click.left = this.helperProportions.width - obj.right + this.margins.left;
		}
		if ( "top" in obj ) {
			this.offset.click.top = obj.top + this.margins.top;
		}
		if ( "bottom" in obj ) {
			this.offset.click.top = this.helperProportions.height - obj.bottom + this.margins.top;
		}
	},

	_isRootNode: function( element ) {
		return ( /(html|body)/i ).test( element.tagName ) || element === this.document[ 0 ];
	},

	_getParentOffset: function() {

		//Get the offsetParent and cache its position
		var po = this.offsetParent.offset(),
			document = this.document[ 0 ];

		// This is a special case where we need to modify a offset calculated on start, since the
		// following happened:
		// 1. The position of the helper is absolute, so it's position is calculated based on the
		// next positioned parent
		// 2. The actual offset parent is a child of the scroll parent, and the scroll parent isn't
		// the document, which means that the scroll is included in the initial calculation of the
		// offset of the parent, and never recalculated upon drag
		if ( this.cssPosition === "absolute" && this.scrollParent[ 0 ] !== document &&
				$.contains( this.scrollParent[ 0 ], this.offsetParent[ 0 ] ) ) {
			po.left += this.scrollParent.scrollLeft();
			po.top += this.scrollParent.scrollTop();
		}

		if ( this._isRootNode( this.offsetParent[ 0 ] ) ) {
			po = { top: 0, left: 0 };
		}

		return {
			top: po.top + ( parseInt( this.offsetParent.css( "borderTopWidth" ), 10 ) || 0 ),
			left: po.left + ( parseInt( this.offsetParent.css( "borderLeftWidth" ), 10 ) || 0 )
		};

	},

	_getRelativeOffset: function() {
		if ( this.cssPosition !== "relative" ) {
			return { top: 0, left: 0 };
		}

		var p = this.element.position(),
			scrollIsRootNode = this._isRootNode( this.scrollParent[ 0 ] );

		return {
			top: p.top - ( parseInt( this.helper.css( "top" ), 10 ) || 0 ) +
				( !scrollIsRootNode ? this.scrollParent.scrollTop() : 0 ),
			left: p.left - ( parseInt( this.helper.css( "left" ), 10 ) || 0 ) +
				( !scrollIsRootNode ? this.scrollParent.scrollLeft() : 0 )
		};

	},

	_cacheMargins: function() {
		this.margins = {
			left: ( parseInt( this.element.css( "marginLeft" ), 10 ) || 0 ),
			top: ( parseInt( this.element.css( "marginTop" ), 10 ) || 0 ),
			right: ( parseInt( this.element.css( "marginRight" ), 10 ) || 0 ),
			bottom: ( parseInt( this.element.css( "marginBottom" ), 10 ) || 0 )
		};
	},

	_cacheHelperProportions: function() {
		this.helperProportions = {
			width: this.helper.outerWidth(),
			height: this.helper.outerHeight()
		};
	},

	_setContainment: function() {

		var isUserScrollable, c, ce,
			o = this.options,
			document = this.document[ 0 ];

		this.relativeContainer = null;

		if ( !o.containment ) {
			this.containment = null;
			return;
		}

		if ( o.containment === "window" ) {
			this.containment = [
				$( window ).scrollLeft() - this.offset.relative.left - this.offset.parent.left,
				$( window ).scrollTop() - this.offset.relative.top - this.offset.parent.top,
				$( window ).scrollLeft() + $( window ).width() -
					this.helperProportions.width - this.margins.left,
				$( window ).scrollTop() +
					( $( window ).height() || document.body.parentNode.scrollHeight ) -
					this.helperProportions.height - this.margins.top
			];
			return;
		}

		if ( o.containment === "document" ) {
			this.containment = [
				0,
				0,
				$( document ).width() - this.helperProportions.width - this.margins.left,
				( $( document ).height() || document.body.parentNode.scrollHeight ) -
					this.helperProportions.height - this.margins.top
			];
			return;
		}

		if ( o.containment.constructor === Array ) {
			this.containment = o.containment;
			return;
		}

		if ( o.containment === "parent" ) {
			o.containment = this.helper[ 0 ].parentNode;
		}

		c = $( o.containment );
		ce = c[ 0 ];

		if ( !ce ) {
			return;
		}

		isUserScrollable = /(scroll|auto)/.test( c.css( "overflow" ) );

		this.containment = [
			( parseInt( c.css( "borderLeftWidth" ), 10 ) || 0 ) +
				( parseInt( c.css( "paddingLeft" ), 10 ) || 0 ),
			( parseInt( c.css( "borderTopWidth" ), 10 ) || 0 ) +
				( parseInt( c.css( "paddingTop" ), 10 ) || 0 ),
			( isUserScrollable ? Math.max( ce.scrollWidth, ce.offsetWidth ) : ce.offsetWidth ) -
				( parseInt( c.css( "borderRightWidth" ), 10 ) || 0 ) -
				( parseInt( c.css( "paddingRight" ), 10 ) || 0 ) -
				this.helperProportions.width -
				this.margins.left -
				this.margins.right,
			( (c.css( "overflow" ) !== "hidden") ? Math.max(  
				Math.max(ce.scrollHeight, document.documentElement.scrollHeight),
				Math.max(ce.offsetHeight, document.documentElement.offsetHeight),
				Math.max(ce.clientHeight, document.documentElement.clientHeight) 
			) : ce.offsetHeight ) - ( parseInt( c.css( "borderBottomWidth" ), 10 ) || 0 ) -
				( parseInt( c.css( "paddingBottom" ), 10 ) || 0 ) -
				this.helperProportions.height - this.margins.top - this.margins.bottom
		];
		this.relativeContainer = c;
	},

	_convertPositionTo: function( d, pos ) {

		if ( !pos ) {
			pos = this.position;
		}

		var mod = d === "absolute" ? 1 : -1,
			scrollIsRootNode = this._isRootNode( this.scrollParent[ 0 ] );

		return {
			top: (

				// The absolute mouse position
				pos.top	+

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.top * mod +

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.top * mod -
				( ( this.cssPosition === "fixed" ?
					-this.offset.scroll.top :
					( scrollIsRootNode ? 0 : this.offset.scroll.top ) ) * mod )
			),
			left: (

				// The absolute mouse position
				pos.left +

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.left * mod +

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.left * mod	-
				( ( this.cssPosition === "fixed" ?
					-this.offset.scroll.left :
					( scrollIsRootNode ? 0 : this.offset.scroll.left ) ) * mod )
			)
		};

	},

	_generatePosition: function( event, constrainPosition ) {

		var containment, co, top, left,
			o = this.options,
			scrollIsRootNode = this._isRootNode( this.scrollParent[ 0 ] ),
			pageX = event.pageX,
			pageY = event.pageY;

		// Cache the scroll
		if ( !scrollIsRootNode || !this.offset.scroll ) {
			this.offset.scroll = {
				top: this.scrollParent.scrollTop(),
				left: this.scrollParent.scrollLeft()
			};
		}

		/*
		 * - Position constraining -
		 * Constrain the position to a mix of grid, containment.
		 */

		// If we are not dragging yet, we won't check for options
		if ( constrainPosition ) {
			if ( this.containment ) {
				if ( this.relativeContainer ) {
					co = this.relativeContainer.offset();
					containment = [
						this.containment[ 0 ] + co.left,
						this.containment[ 1 ] + co.top,
						this.containment[ 2 ] + co.left,
						this.containment[ 3 ] + co.top
					];
				} else {
					containment = this.containment;
				}

				if ( event.pageX - this.offset.click.left < containment[ 0 ] ) {
					pageX = containment[ 0 ] + this.offset.click.left;
				}
				if ( event.pageY - this.offset.click.top < containment[ 1 ] ) {
					pageY = containment[ 1 ] + this.offset.click.top;
				}
				if ( event.pageX - this.offset.click.left > containment[ 2 ] ) {
					pageX = containment[ 2 ] + this.offset.click.left;
				}
				if ( event.pageY - this.offset.click.top > containment[ 3 ] ) {
					pageY = containment[ 3 ] + this.offset.click.top;
				}
			}

			if ( o.grid ) {

				//Check for grid elements set to 0 to prevent divide by 0 error causing invalid
				// argument errors in IE (see ticket #6950)
				top = o.grid[ 1 ] ? this.originalPageY + Math.round( ( pageY -
					this.originalPageY ) / o.grid[ 1 ] ) * o.grid[ 1 ] : this.originalPageY;
				pageY = containment ? ( ( top - this.offset.click.top >= containment[ 1 ] ||
					top - this.offset.click.top > containment[ 3 ] ) ?
						top :
						( ( top - this.offset.click.top >= containment[ 1 ] ) ?
							top - o.grid[ 1 ] : top + o.grid[ 1 ] ) ) : top;

				left = o.grid[ 0 ] ? this.originalPageX +
					Math.round( ( pageX - this.originalPageX ) / o.grid[ 0 ] ) * o.grid[ 0 ] :
					this.originalPageX;
				pageX = containment ? ( ( left - this.offset.click.left >= containment[ 0 ] ||
					left - this.offset.click.left > containment[ 2 ] ) ?
						left :
						( ( left - this.offset.click.left >= containment[ 0 ] ) ?
							left - o.grid[ 0 ] : left + o.grid[ 0 ] ) ) : left;
			}

			if ( o.axis === "y" ) {
				pageX = this.originalPageX;
			}

			if ( o.axis === "x" ) {
				pageY = this.originalPageY;
			}
		}

		return {
			top: (

				// The absolute mouse position
				pageY -

				// Click offset (relative to the element)
				this.offset.click.top -

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.top -

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.top +
				( this.cssPosition === "fixed" ?
					-this.offset.scroll.top :
					( scrollIsRootNode ? 0 : this.offset.scroll.top ) )
			),
			left: (

				// The absolute mouse position
				pageX -

				// Click offset (relative to the element)
				this.offset.click.left -

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.left -

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.left +
				( this.cssPosition === "fixed" ?
					-this.offset.scroll.left :
					( scrollIsRootNode ? 0 : this.offset.scroll.left ) )
			)
		};

	},

	_clear: function() {
		this._removeClass( this.helper, "ui-draggable-dragging" );
		if ( this.helper[ 0 ] !== this.element[ 0 ] && !this.cancelHelperRemoval ) {
			this.helper.remove();
		}
		this.helper = null;
		this.cancelHelperRemoval = false;
		if ( this.destroyOnClear ) {
			this.destroy();
		}
	},

	// From now on bulk stuff - mainly helpers

	_trigger: function( type, event, ui ) {
		ui = ui || this._uiHash();
		$.ui.plugin.call( this, type, [ event, ui, this ], true );

		// Absolute position and offset (see #6884 ) have to be recalculated after plugins
		if ( /^(drag|start|stop)/.test( type ) ) {
			this.positionAbs = this._convertPositionTo( "absolute" );
			ui.offset = this.positionAbs;
		}
		return $.Widget.prototype._trigger.call( this, type, event, ui );
	},

	plugins: {},

	_uiHash: function() {
		return {
			helper: this.helper,
			position: this.position,
			originalPosition: this.originalPosition,
			offset: this.positionAbs
		};
	}

} );

$.ui.plugin.add( "draggable", "connectToSortable", {
	start: function( event, ui, draggable ) {
		var uiSortable = $.extend( {}, ui, {
			item: draggable.element
		} );

		draggable.sortables = [];
		$( draggable.options.connectToSortable ).each( function() {
			var sortable = $( this ).sortable( "instance" );

			if ( sortable && !sortable.options.disabled ) {
				draggable.sortables.push( sortable );

				// RefreshPositions is called at drag start to refresh the containerCache
				// which is used in drag. This ensures it's initialized and synchronized
				// with any changes that might have happened on the page since initialization.
				sortable.refreshPositions();
				sortable._trigger( "activate", event, uiSortable );
			}
		} );
	},
	stop: function( event, ui, draggable ) {
		var uiSortable = $.extend( {}, ui, {
			item: draggable.element
		} );

		draggable.cancelHelperRemoval = false;

		$.each( draggable.sortables, function() {
			var sortable = this;

			if ( sortable.isOver ) {
				sortable.isOver = 0;

				// Allow this sortable to handle removing the helper
				draggable.cancelHelperRemoval = true;
				sortable.cancelHelperRemoval = false;

				// Use _storedCSS To restore properties in the sortable,
				// as this also handles revert (#9675) since the draggable
				// may have modified them in unexpected ways (#8809)
				sortable._storedCSS = {
					position: sortable.placeholder.css( "position" ),
					top: sortable.placeholder.css( "top" ),
					left: sortable.placeholder.css( "left" )
				};

				sortable._mouseStop( event );

				// Once drag has ended, the sortable should return to using
				// its original helper, not the shared helper from draggable
				sortable.options.helper = sortable.options._helper;
			} else {

				// Prevent this Sortable from removing the helper.
				// However, don't set the draggable to remove the helper
				// either as another connected Sortable may yet handle the removal.
				sortable.cancelHelperRemoval = true;

				sortable._trigger( "deactivate", event, uiSortable );
			}
		} );
	},
	drag: function( event, ui, draggable ) {
		$.each( draggable.sortables, function() {
			var innermostIntersecting = false,
				sortable = this;

			// Copy over variables that sortable's _intersectsWith uses
			sortable.positionAbs = draggable.positionAbs;
			sortable.helperProportions = draggable.helperProportions;
			sortable.offset.click = draggable.offset.click;

			if ( sortable._intersectsWith( sortable.containerCache ) ) {
				innermostIntersecting = true;

				$.each( draggable.sortables, function() {

					// Copy over variables that sortable's _intersectsWith uses
					this.positionAbs = draggable.positionAbs;
					this.helperProportions = draggable.helperProportions;
					this.offset.click = draggable.offset.click;

					if ( this !== sortable &&
							this._intersectsWith( this.containerCache ) &&
							$.contains( sortable.element[ 0 ], this.element[ 0 ] ) ) {
						innermostIntersecting = false;
					}

					return innermostIntersecting;
				} );
			}

			if ( innermostIntersecting ) {

				// If it intersects, we use a little isOver variable and set it once,
				// so that the move-in stuff gets fired only once.
				if ( !sortable.isOver ) {
					sortable.isOver = 1;

					// Store draggable's parent in case we need to reappend to it later.
					draggable._parent = ui.helper.parent();

					sortable.currentItem = ui.helper
						.appendTo( sortable.element )
						.data( "ui-sortable-item", true );

					// Store helper option to later restore it
					sortable.options._helper = sortable.options.helper;

					sortable.options.helper = function() {
						return ui.helper[ 0 ];
					};

					// Fire the start events of the sortable with our passed browser event,
					// and our own helper (so it doesn't create a new one)
					event.target = sortable.currentItem[ 0 ];
					sortable._mouseCapture( event, true );
					sortable._mouseStart( event, true, true );

					// Because the browser event is way off the new appended portlet,
					// modify necessary variables to reflect the changes
					sortable.offset.click.top = draggable.offset.click.top;
					sortable.offset.click.left = draggable.offset.click.left;
					sortable.offset.parent.left -= draggable.offset.parent.left -
						sortable.offset.parent.left;
					sortable.offset.parent.top -= draggable.offset.parent.top -
						sortable.offset.parent.top;

					draggable._trigger( "toSortable", event );

					// Inform draggable that the helper is in a valid drop zone,
					// used solely in the revert option to handle "valid/invalid".
					draggable.dropped = sortable.element;

					// Need to refreshPositions of all sortables in the case that
					// adding to one sortable changes the location of the other sortables (#9675)
					$.each( draggable.sortables, function() {
						this.refreshPositions();
					} );

					// Hack so receive/update callbacks work (mostly)
					draggable.currentItem = draggable.element;
					sortable.fromOutside = draggable;
				}

				if ( sortable.currentItem ) {
					sortable._mouseDrag( event );

					// Copy the sortable's position because the draggable's can potentially reflect
					// a relative position, while sortable is always absolute, which the dragged
					// element has now become. (#8809)
					ui.position = sortable.position;
				}
			} else {

				// If it doesn't intersect with the sortable, and it intersected before,
				// we fake the drag stop of the sortable, but make sure it doesn't remove
				// the helper by using cancelHelperRemoval.
				if ( sortable.isOver ) {

					sortable.isOver = 0;
					sortable.cancelHelperRemoval = true;

					// Calling sortable's mouseStop would trigger a revert,
					// so revert must be temporarily false until after mouseStop is called.
					sortable.options._revert = sortable.options.revert;
					sortable.options.revert = false;

					sortable._trigger( "out", event, sortable._uiHash( sortable ) );
					sortable._mouseStop( event, true );

					// Restore sortable behaviors that were modfied
					// when the draggable entered the sortable area (#9481)
					sortable.options.revert = sortable.options._revert;
					sortable.options.helper = sortable.options._helper;

					if ( sortable.placeholder ) {
						sortable.placeholder.remove();
					}

					// Restore and recalculate the draggable's offset considering the sortable
					// may have modified them in unexpected ways. (#8809, #10669)
					ui.helper.appendTo( draggable._parent );
					draggable._refreshOffsets( event );
					ui.position = draggable._generatePosition( event, true );

					draggable._trigger( "fromSortable", event );

					// Inform draggable that the helper is no longer in a valid drop zone
					draggable.dropped = false;

					// Need to refreshPositions of all sortables just in case removing
					// from one sortable changes the location of other sortables (#9675)
					$.each( draggable.sortables, function() {
						this.refreshPositions();
					} );
				}
			}
		} );
	}
} );

$.ui.plugin.add( "draggable", "cursor", {
	start: function( event, ui, instance ) {
		var t = $( "body" ),
			o = instance.options;

		if ( t.css( "cursor" ) ) {
			o._cursor = t.css( "cursor" );
		}
		t.css( "cursor", o.cursor );
	},
	stop: function( event, ui, instance ) {
		var o = instance.options;
		if ( o._cursor ) {
			$( "body" ).css( "cursor", o._cursor );
		}
	}
} );

$.ui.plugin.add( "draggable", "opacity", {
	start: function( event, ui, instance ) {
		var t = $( ui.helper ),
			o = instance.options;
		if ( t.css( "opacity" ) ) {
			o._opacity = t.css( "opacity" );
		}
		t.css( "opacity", o.opacity );
	},
	stop: function( event, ui, instance ) {
		var o = instance.options;
		if ( o._opacity ) {
			$( ui.helper ).css( "opacity", o._opacity );
		}
	}
} );

$.ui.plugin.add( "draggable", "scroll", {
	start: function( event, ui, i ) {
		if ( !i.scrollParentNotHidden ) {
			i.scrollParentNotHidden = i.helper.scrollParent( false );
		}

		if ( i.scrollParentNotHidden[ 0 ] !== i.document[ 0 ] &&
				i.scrollParentNotHidden[ 0 ].tagName !== "HTML" ) {
			i.overflowOffset = i.scrollParentNotHidden.offset();
		}
	},
	drag: function( event, ui, i  ) {

		var o = i.options,
			scrolled = false,
			scrollParent = i.scrollParentNotHidden[ 0 ],
			document = i.document[ 0 ];

		if ( scrollParent !== document && scrollParent.tagName !== "HTML" ) {
			if ( !o.axis || o.axis !== "x" ) {
				if ( ( i.overflowOffset.top + scrollParent.offsetHeight ) - event.pageY <
						o.scrollSensitivity ) {
					scrollParent.scrollTop = scrolled = scrollParent.scrollTop + o.scrollSpeed;
				} else if ( event.pageY - i.overflowOffset.top < o.scrollSensitivity ) {
					scrollParent.scrollTop = scrolled = scrollParent.scrollTop - o.scrollSpeed;
				}
			}

			if ( !o.axis || o.axis !== "y" ) {
				if ( ( i.overflowOffset.left + scrollParent.offsetWidth ) - event.pageX <
						o.scrollSensitivity ) {
					scrollParent.scrollLeft = scrolled = scrollParent.scrollLeft + o.scrollSpeed;
				} else if ( event.pageX - i.overflowOffset.left < o.scrollSensitivity ) {
					scrollParent.scrollLeft = scrolled = scrollParent.scrollLeft - o.scrollSpeed;
				}
			}

		} else {

			if ( !o.axis || o.axis !== "x" ) {
				if ( event.pageY - $( document ).scrollTop() < o.scrollSensitivity ) {
					scrolled = $( document ).scrollTop( $( document ).scrollTop() - o.scrollSpeed );
				} else if ( $( window ).height() - ( event.pageY - $( document ).scrollTop() ) <
						o.scrollSensitivity ) {
					scrolled = $( document ).scrollTop( $( document ).scrollTop() + o.scrollSpeed );
				}
			}

			if ( !o.axis || o.axis !== "y" ) {
				if ( event.pageX - $( document ).scrollLeft() < o.scrollSensitivity ) {
					scrolled = $( document ).scrollLeft(
						$( document ).scrollLeft() - o.scrollSpeed
					);
				} else if ( $( window ).width() - ( event.pageX - $( document ).scrollLeft() ) <
						o.scrollSensitivity ) {
					scrolled = $( document ).scrollLeft(
						$( document ).scrollLeft() + o.scrollSpeed
					);
				}
			}

		}

		if ( scrolled !== false && $.ui.ddmanager && !o.dropBehaviour ) {
			$.ui.ddmanager.prepareOffsets( i, event );
		}

	}
} );

$.ui.plugin.add( "draggable", "snap", {
	start: function( event, ui, i ) {

		var o = i.options;

		i.snapElements = [];

		$( o.snap.constructor !== String ? ( o.snap.items || ":data(ui-draggable)" ) : o.snap )
			.each( function() {
				var $t = $( this ),
					$o = $t.offset();
				if ( this !== i.element[ 0 ] ) {
					i.snapElements.push( {
						item: this,
						width: $t.outerWidth(), height: $t.outerHeight(),
						top: $o.top, left: $o.left
					} );
				}
			} );

	},
	drag: function( event, ui, inst ) {

		var ts, bs, ls, rs, l, r, t, b, i, first,
			o = inst.options,
			d = o.snapTolerance,
			x1 = ui.offset.left, x2 = x1 + inst.helperProportions.width,
			y1 = ui.offset.top, y2 = y1 + inst.helperProportions.height;

		for ( i = inst.snapElements.length - 1; i >= 0; i-- ) {

			l = inst.snapElements[ i ].left - inst.margins.left;
			r = l + inst.snapElements[ i ].width;
			t = inst.snapElements[ i ].top - inst.margins.top;
			b = t + inst.snapElements[ i ].height;

			if ( x2 < l - d || x1 > r + d || y2 < t - d || y1 > b + d ||
					!$.contains( inst.snapElements[ i ].item.ownerDocument,
					inst.snapElements[ i ].item ) ) {
				if ( inst.snapElements[ i ].snapping ) {
					if ( inst.options.snap.release ) {
						inst.options.snap.release.call(
							inst.element,
							event,
							$.extend( inst._uiHash(), { snapItem: inst.snapElements[ i ].item } )
						);
					}
				}
				inst.snapElements[ i ].snapping = false;
				continue;
			}

			if ( o.snapMode !== "inner" ) {
				ts = Math.abs( t - y2 ) <= d;
				bs = Math.abs( b - y1 ) <= d;
				ls = Math.abs( l - x2 ) <= d;
				rs = Math.abs( r - x1 ) <= d;
				if ( ts ) {
					ui.position.top = inst._convertPositionTo( "relative", {
						top: t - inst.helperProportions.height,
						left: 0
					} ).top;
				}
				if ( bs ) {
					ui.position.top = inst._convertPositionTo( "relative", {
						top: b,
						left: 0
					} ).top;
				}
				if ( ls ) {
					ui.position.left = inst._convertPositionTo( "relative", {
						top: 0,
						left: l - inst.helperProportions.width
					} ).left;
				}
				if ( rs ) {
					ui.position.left = inst._convertPositionTo( "relative", {
						top: 0,
						left: r
					} ).left;
				}
			}

			first = ( ts || bs || ls || rs );

			if ( o.snapMode !== "outer" ) {
				ts = Math.abs( t - y1 ) <= d;
				bs = Math.abs( b - y2 ) <= d;
				ls = Math.abs( l - x1 ) <= d;
				rs = Math.abs( r - x2 ) <= d;
				if ( ts ) {
					ui.position.top = inst._convertPositionTo( "relative", {
						top: t,
						left: 0
					} ).top;
				}
				if ( bs ) {
					ui.position.top = inst._convertPositionTo( "relative", {
						top: b - inst.helperProportions.height,
						left: 0
					} ).top;
				}
				if ( ls ) {
					ui.position.left = inst._convertPositionTo( "relative", {
						top: 0,
						left: l
					} ).left;
				}
				if ( rs ) {
					ui.position.left = inst._convertPositionTo( "relative", {
						top: 0,
						left: r - inst.helperProportions.width
					} ).left;
				}
			}

			if ( !inst.snapElements[ i ].snapping && ( ts || bs || ls || rs || first ) ) {
				if ( inst.options.snap.snap ) {
					inst.options.snap.snap.call(
						inst.element,
						event,
						$.extend( inst._uiHash(), {
							snapItem: inst.snapElements[ i ].item
						} ) );
				}
			}
			inst.snapElements[ i ].snapping = ( ts || bs || ls || rs || first );

		}

	}
} );

$.ui.plugin.add( "draggable", "stack", {
	start: function( event, ui, instance ) {
		var min,
			o = instance.options,
			group = $.makeArray( $( o.stack ) ).sort( function( a, b ) {
				return ( parseInt( $( a ).css( "zIndex" ), 10 ) || 0 ) -
					( parseInt( $( b ).css( "zIndex" ), 10 ) || 0 );
			} );

		if ( !group.length ) {
			return;
		}

		min = parseInt( $( group[ 0 ] ).css( "zIndex" ), 10 ) || 0;
		$( group ).each( function( i ) {
			$( this ).css( "zIndex", min + i );
		} );
		this.css( "zIndex", ( min + group.length ) );
	}
} );

$.ui.plugin.add( "draggable", "zIndex", {
	start: function( event, ui, instance ) {
		var t = $( ui.helper ),
			o = instance.options;

		if ( t.css( "zIndex" ) ) {
			o._zIndex = t.css( "zIndex" );
		}
		t.css( "zIndex", o.zIndex );
	},
	stop: function( event, ui, instance ) {
		var o = instance.options;

		if ( o._zIndex ) {
			$( ui.helper ).css( "zIndex", o._zIndex );
		}
	}
} );

/*!
 * jQuery UI Droppable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Droppable
//>>group: Interactions
//>>description: Enables drop targets for draggable elements.
//>>docs: http://api.jqueryui.com/droppable/
//>>demos: http://jqueryui.com/droppable/


$.widget( "ui.droppable", {
	version: "1.13.2",
	widgetEventPrefix: "drop",
	options: {
		accept: "*",
		addClasses: true,
		greedy: false,
		scope: "default",
		tolerance: "intersect",

		// Callbacks
		activate: null,
		deactivate: null,
		drop: null,
		out: null,
		over: null
	},
	_create: function() {

		var proportions,
			o = this.options,
			accept = o.accept;

		this.isover = false;
		this.isout = true;

		this.accept = typeof accept === "function" ? accept : function( d ) {
			return d.is( accept );
		};

		this.proportions = function( /* valueToWrite */ ) {
			if ( arguments.length ) {

				// Store the droppable's proportions
				proportions = arguments[ 0 ];
			} else {

				// Retrieve or derive the droppable's proportions
				return proportions ?
					proportions :
					proportions = {
						width: this.element[ 0 ].offsetWidth,
						height: this.element[ 0 ].offsetHeight
					};
			}
		};

		this._addToManager( o.scope );

		if ( o.addClasses ) {
			this._addClass( "ui-droppable" );
		}

	},

	_addToManager: function( scope ) {

		// Add the reference and positions to the manager
		$.ui.ddmanager.droppables[ scope ] = $.ui.ddmanager.droppables[ scope ] || [];
		$.ui.ddmanager.droppables[ scope ].push( this );
	},

	_splice: function( drop ) {
		var i = 0;
		for ( ; i < drop.length; i++ ) {
			if ( drop[ i ] === this ) {
				drop.splice( i, 1 );
			}
		}
	},

	_destroy: function() {
		var drop = $.ui.ddmanager.droppables[ this.options.scope ];

		this._splice( drop );
	},

	_setOption: function( key, value ) {

		if ( key === "accept" ) {
			this.accept = typeof value === "function" ? value : function( d ) {
				return d.is( value );
			};
		} else if ( key === "scope" ) {
			var drop = $.ui.ddmanager.droppables[ this.options.scope ];

			this._splice( drop );
			this._addToManager( value );
		}

		this._super( key, value );
	},

	_activate: function( event ) {
		var draggable = $.ui.ddmanager.current;

		this._addActiveClass();
		if ( draggable ) {
			this._trigger( "activate", event, this.ui( draggable ) );
		}
	},

	_deactivate: function( event ) {
		var draggable = $.ui.ddmanager.current;

		this._removeActiveClass();
		if ( draggable ) {
			this._trigger( "deactivate", event, this.ui( draggable ) );
		}
	},

	_over: function( event ) {

		var draggable = $.ui.ddmanager.current;

		// Bail if draggable and droppable are same element
		if ( !draggable || ( draggable.currentItem ||
				draggable.element )[ 0 ] === this.element[ 0 ] ) {
			return;
		}

		if ( this.accept.call( this.element[ 0 ], ( draggable.currentItem ||
				draggable.element ) ) ) {
			this._addHoverClass();
			this._trigger( "over", event, this.ui( draggable ) );
		}

	},

	_out: function( event ) {

		var draggable = $.ui.ddmanager.current;

		// Bail if draggable and droppable are same element
		if ( !draggable || ( draggable.currentItem ||
				draggable.element )[ 0 ] === this.element[ 0 ] ) {
			return;
		}

		if ( this.accept.call( this.element[ 0 ], ( draggable.currentItem ||
				draggable.element ) ) ) {
			this._removeHoverClass();
			this._trigger( "out", event, this.ui( draggable ) );
		}

	},

	_drop: function( event, custom ) {

		var draggable = custom || $.ui.ddmanager.current,
			childrenIntersection = false;

		// Bail if draggable and droppable are same element
		if ( !draggable || ( draggable.currentItem ||
				draggable.element )[ 0 ] === this.element[ 0 ] ) {
			return false;
		}

		this.element
			.find( ":data(ui-droppable)" )
			.not( ".ui-draggable-dragging" )
			.each( function() {
				var inst = $( this ).droppable( "instance" );
				if (
					inst.options.greedy &&
					!inst.options.disabled &&
					inst.options.scope === draggable.options.scope &&
					inst.accept.call(
						inst.element[ 0 ], ( draggable.currentItem || draggable.element )
					) &&
					$.ui.intersect(
						draggable,
						$.extend( inst, { offset: inst.element.offset() } ),
						inst.options.tolerance, event
					)
				) {
					childrenIntersection = true;
					return false;
				}
			} );
		if ( childrenIntersection ) {
			return false;
		}

		if ( this.accept.call( this.element[ 0 ],
				( draggable.currentItem || draggable.element ) ) ) {
			this._removeActiveClass();
			this._removeHoverClass();

			this._trigger( "drop", event, this.ui( draggable ) );
			return this.element;
		}

		return false;

	},

	ui: function( c ) {
		return {
			draggable: ( c.currentItem || c.element ),
			helper: c.helper,
			position: c.position,
			offset: c.positionAbs
		};
	},

	// Extension points just to make backcompat sane and avoid duplicating logic
	// TODO: Remove in 1.14 along with call to it below
	_addHoverClass: function() {
		this._addClass( "ui-droppable-hover" );
	},

	_removeHoverClass: function() {
		this._removeClass( "ui-droppable-hover" );
	},

	_addActiveClass: function() {
		this._addClass( "ui-droppable-active" );
	},

	_removeActiveClass: function() {
		this._removeClass( "ui-droppable-active" );
	}
} );

$.ui.intersect = ( function() {
	function isOverAxis( x, reference, size ) {
		return ( x >= reference ) && ( x < ( reference + size ) );
	}

	return function( draggable, droppable, toleranceMode, event ) {

		if ( !droppable.offset ) {
			return false;
		}

		var x1 = ( draggable.positionAbs ||
				draggable.position.absolute ).left + draggable.margins.left,
			y1 = ( draggable.positionAbs ||
				draggable.position.absolute ).top + draggable.margins.top,
			x2 = x1 + draggable.helperProportions.width,
			y2 = y1 + draggable.helperProportions.height,
			l = droppable.offset.left,
			t = droppable.offset.top,
			r = l + droppable.proportions().width,
			b = t + droppable.proportions().height;

		switch ( toleranceMode ) {
		case "fit":
			return ( l <= x1 && x2 <= r && t <= y1 && y2 <= b );
		case "intersect":
			return ( l < x1 + ( draggable.helperProportions.width / 2 ) && // Right Half
				x2 - ( draggable.helperProportions.width / 2 ) < r && // Left Half
				t < y1 + ( draggable.helperProportions.height / 2 ) && // Bottom Half
				y2 - ( draggable.helperProportions.height / 2 ) < b ); // Top Half
		case "pointer":
			return isOverAxis( event.pageY, t, droppable.proportions().height ) &&
				isOverAxis( event.pageX, l, droppable.proportions().width );
		case "touch":
			return (
				( y1 >= t && y1 <= b ) || // Top edge touching
				( y2 >= t && y2 <= b ) || // Bottom edge touching
				( y1 < t && y2 > b ) // Surrounded vertically
			) && (
				( x1 >= l && x1 <= r ) || // Left edge touching
				( x2 >= l && x2 <= r ) || // Right edge touching
				( x1 < l && x2 > r ) // Surrounded horizontally
			);
		default:
			return false;
		}
	};
} )();

/*
	This manager tracks offsets of draggables and droppables
*/
$.ui.ddmanager = {
	current: null,
	droppables: { "default": [] },
	prepareOffsets: function( t, event ) {

		var i, j,
			m = $.ui.ddmanager.droppables[ t.options.scope ] || [],
			type = event ? event.type : null, // workaround for #2317
			list = ( t.currentItem || t.element ).find( ":data(ui-droppable)" ).addBack();

		droppablesLoop: for ( i = 0; i < m.length; i++ ) {

			// No disabled and non-accepted
			if ( m[ i ].options.disabled || ( t && !m[ i ].accept.call( m[ i ].element[ 0 ],
					( t.currentItem || t.element ) ) ) ) {
				continue;
			}

			// Filter out elements in the current dragged item
			for ( j = 0; j < list.length; j++ ) {
				if ( list[ j ] === m[ i ].element[ 0 ] ) {
					m[ i ].proportions().height = 0;
					continue droppablesLoop;
				}
			}

			m[ i ].visible = m[ i ].element.css( "display" ) !== "none";
			if ( !m[ i ].visible ) {
				continue;
			}

			// Activate the droppable if used directly from draggables
			if ( type === "mousedown" ) {
				m[ i ]._activate.call( m[ i ], event );
			}

			m[ i ].offset = m[ i ].element.offset();
			m[ i ].proportions( {
				width: m[ i ].element[ 0 ].offsetWidth,
				height: m[ i ].element[ 0 ].offsetHeight
			} );

		}

	},
	drop: function( draggable, event ) {

		var dropped = false;

		// Create a copy of the droppables in case the list changes during the drop (#9116)
		$.each( ( $.ui.ddmanager.droppables[ draggable.options.scope ] || [] ).slice(), function() {

			if ( !this.options ) {
				return;
			}
			if ( !this.options.disabled && this.visible &&
					$.ui.intersect( draggable, this, this.options.tolerance, event ) ) {
				dropped = this._drop.call( this, event ) || dropped;
			}

			if ( !this.options.disabled && this.visible && this.accept.call( this.element[ 0 ],
					( draggable.currentItem || draggable.element ) ) ) {
				this.isout = true;
				this.isover = false;
				this._deactivate.call( this, event );
			}

		} );
		return dropped;

	},
	dragStart: function( draggable, event ) {

		// Listen for scrolling so that if the dragging causes scrolling the position of the
		// droppables can be recalculated (see #5003)
		draggable.element.parentsUntil( "body" ).on( "scroll.droppable", function() {
			if ( !draggable.options.refreshPositions ) {
				$.ui.ddmanager.prepareOffsets( draggable, event );
			}
		} );
	},
	drag: function( draggable, event ) {

		// If you have a highly dynamic page, you might try this option. It renders positions
		// every time you move the mouse.
		if ( draggable.options.refreshPositions ) {
			$.ui.ddmanager.prepareOffsets( draggable, event );
		}

		// Run through all droppables and check their positions based on specific tolerance options
		$.each( $.ui.ddmanager.droppables[ draggable.options.scope ] || [], function() {

			if ( this.options.disabled || this.greedyChild || !this.visible ) {
				return;
			}

			var parentInstance, scope, parent,
				intersects = $.ui.intersect( draggable, this, this.options.tolerance, event ),
				c = !intersects && this.isover ?
					"isout" :
					( intersects && !this.isover ? "isover" : null );
			if ( !c ) {
				return;
			}

			if ( this.options.greedy ) {

				// find droppable parents with same scope
				scope = this.options.scope;
				parent = this.element.parents( ":data(ui-droppable)" ).filter( function() {
					return $( this ).droppable( "instance" ).options.scope === scope;
				} );

				if ( parent.length ) {
					parentInstance = $( parent[ 0 ] ).droppable( "instance" );
					parentInstance.greedyChild = ( c === "isover" );
				}
			}

			// We just moved into a greedy child
			if ( parentInstance && c === "isover" ) {
				parentInstance.isover = false;
				parentInstance.isout = true;
				parentInstance._out.call( parentInstance, event );
			}

			this[ c ] = true;
			this[ c === "isout" ? "isover" : "isout" ] = false;
			this[ c === "isover" ? "_over" : "_out" ].call( this, event );

			// We just moved out of a greedy child
			if ( parentInstance && c === "isout" ) {
				parentInstance.isout = false;
				parentInstance.isover = true;
				parentInstance._over.call( parentInstance, event );
			}
		} );

	},
	dragStop: function( draggable, event ) {
		draggable.element.parentsUntil( "body" ).off( "scroll.droppable" );

		// Call prepareOffsets one final time since IE does not fire return scroll events when
		// overflow was caused by drag (see #5003)
		if ( !draggable.options.refreshPositions ) {
			$.ui.ddmanager.prepareOffsets( draggable, event );
		}
	}
};

// DEPRECATED
// TODO: switch return back to widget declaration at top of file when this is removed
if ( $.uiBackCompat !== false ) {

	// Backcompat for activeClass and hoverClass options
	$.widget( "ui.droppable", $.ui.droppable, {
		options: {
			hoverClass: false,
			activeClass: false
		},
		_addActiveClass: function() {
			this._super();
			if ( this.options.activeClass ) {
				this.element.addClass( this.options.activeClass );
			}
		},
		_removeActiveClass: function() {
			this._super();
			if ( this.options.activeClass ) {
				this.element.removeClass( this.options.activeClass );
			}
		},
		_addHoverClass: function() {
			this._super();
			if ( this.options.hoverClass ) {
				this.element.addClass( this.options.hoverClass );
			}
		},
		_removeHoverClass: function() {
			this._super();
			if ( this.options.hoverClass ) {
				this.element.removeClass( this.options.hoverClass );
			}
		}
	} );
}

/*!
 * jQuery UI Selectable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Selectable
//>>group: Interactions
//>>description: Allows groups of elements to be selected with the mouse.
//>>docs: http://api.jqueryui.com/selectable/
//>>demos: http://jqueryui.com/selectable/
//>>css.structure: ../../themes/base/selectable.css


$.widget( "ui.selectable", $.ui.mouse, {
	version: "1.13.2",
	options: {
		appendTo: "body",
		autoRefresh: true,
		distance: 0,
		filter: "*",
		tolerance: "touch",

		// Callbacks
		selected: null,
		selecting: null,
		start: null,
		stop: null,
		unselected: null,
		unselecting: null
	},
	_create: function() {
		var that = this;

		this._addClass( "ui-selectable" );

		this.dragged = false;

		// Cache selectee children based on filter
		this.refresh = function() {
			that.elementPos = $( that.element[ 0 ] ).offset();
			that.selectees = $( that.options.filter, that.element[ 0 ] );
			that._addClass( that.selectees, "ui-selectee" );
			that.selectees.each( function() {
				var $this = $( this ),
					selecteeOffset = $this.offset(),
					pos = {
						left: selecteeOffset.left - that.elementPos.left,
						top: selecteeOffset.top - that.elementPos.top
					};
				$.data( this, "selectable-item", {
					element: this,
					$element: $this,
					left: pos.left,
					top: pos.top,
					right: pos.left + $this.outerWidth(),
					bottom: pos.top + $this.outerHeight(),
					startselected: false,
					selected: $this.hasClass( "ui-selected" ),
					selecting: $this.hasClass( "ui-selecting" ),
					unselecting: $this.hasClass( "ui-unselecting" )
				} );
			} );
		};
		this.refresh();

		this._mouseInit();

		this.helper = $( "<div>" );
		this._addClass( this.helper, "ui-selectable-helper" );
	},

	_destroy: function() {
		this.selectees.removeData( "selectable-item" );
		this._mouseDestroy();
	},

	_mouseStart: function( event ) {
		var that = this,
			options = this.options;

		this.opos = [ event.pageX, event.pageY ];
		this.elementPos = $( this.element[ 0 ] ).offset();

		if ( this.options.disabled ) {
			return;
		}

		this.selectees = $( options.filter, this.element[ 0 ] );

		this._trigger( "start", event );

		$( options.appendTo ).append( this.helper );

		// position helper (lasso)
		this.helper.css( {
			"left": event.pageX,
			"top": event.pageY,
			"width": 0,
			"height": 0
		} );

		if ( options.autoRefresh ) {
			this.refresh();
		}

		this.selectees.filter( ".ui-selected" ).each( function() {
			var selectee = $.data( this, "selectable-item" );
			selectee.startselected = true;
			if ( !event.metaKey && !event.ctrlKey ) {
				that._removeClass( selectee.$element, "ui-selected" );
				selectee.selected = false;
				that._addClass( selectee.$element, "ui-unselecting" );
				selectee.unselecting = true;

				// selectable UNSELECTING callback
				that._trigger( "unselecting", event, {
					unselecting: selectee.element
				} );
			}
		} );

		$( event.target ).parents().addBack().each( function() {
			var doSelect,
				selectee = $.data( this, "selectable-item" );
			if ( selectee ) {
				doSelect = ( !event.metaKey && !event.ctrlKey ) ||
					!selectee.$element.hasClass( "ui-selected" );
				that._removeClass( selectee.$element, doSelect ? "ui-unselecting" : "ui-selected" )
					._addClass( selectee.$element, doSelect ? "ui-selecting" : "ui-unselecting" );
				selectee.unselecting = !doSelect;
				selectee.selecting = doSelect;
				selectee.selected = doSelect;

				// selectable (UN)SELECTING callback
				if ( doSelect ) {
					that._trigger( "selecting", event, {
						selecting: selectee.element
					} );
				} else {
					that._trigger( "unselecting", event, {
						unselecting: selectee.element
					} );
				}
				return false;
			}
		} );

	},

	_mouseDrag: function( event ) {

		this.dragged = true;

		if ( this.options.disabled ) {
			return;
		}

		var tmp,
			that = this,
			options = this.options,
			x1 = this.opos[ 0 ],
			y1 = this.opos[ 1 ],
			x2 = event.pageX,
			y2 = event.pageY;

		if ( x1 > x2 ) {
			tmp = x2; x2 = x1; x1 = tmp;
		}
		if ( y1 > y2 ) {
			tmp = y2; y2 = y1; y1 = tmp;
		}
		this.helper.css( { left: x1, top: y1, width: x2 - x1, height: y2 - y1 } );

		this.selectees.each( function() {
			var selectee = $.data( this, "selectable-item" ),
				hit = false,
				offset = {};

			//prevent helper from being selected if appendTo: selectable
			if ( !selectee || selectee.element === that.element[ 0 ] ) {
				return;
			}

			offset.left   = selectee.left   + that.elementPos.left;
			offset.right  = selectee.right  + that.elementPos.left;
			offset.top    = selectee.top    + that.elementPos.top;
			offset.bottom = selectee.bottom + that.elementPos.top;

			if ( options.tolerance === "touch" ) {
				hit = ( !( offset.left > x2 || offset.right < x1 || offset.top > y2 ||
                    offset.bottom < y1 ) );
			} else if ( options.tolerance === "fit" ) {
				hit = ( offset.left > x1 && offset.right < x2 && offset.top > y1 &&
                    offset.bottom < y2 );
			}

			if ( hit ) {

				// SELECT
				if ( selectee.selected ) {
					that._removeClass( selectee.$element, "ui-selected" );
					selectee.selected = false;
				}
				if ( selectee.unselecting ) {
					that._removeClass( selectee.$element, "ui-unselecting" );
					selectee.unselecting = false;
				}
				if ( !selectee.selecting ) {
					that._addClass( selectee.$element, "ui-selecting" );
					selectee.selecting = true;

					// selectable SELECTING callback
					that._trigger( "selecting", event, {
						selecting: selectee.element
					} );
				}
			} else {

				// UNSELECT
				if ( selectee.selecting ) {
					if ( ( event.metaKey || event.ctrlKey ) && selectee.startselected ) {
						that._removeClass( selectee.$element, "ui-selecting" );
						selectee.selecting = false;
						that._addClass( selectee.$element, "ui-selected" );
						selectee.selected = true;
					} else {
						that._removeClass( selectee.$element, "ui-selecting" );
						selectee.selecting = false;
						if ( selectee.startselected ) {
							that._addClass( selectee.$element, "ui-unselecting" );
							selectee.unselecting = true;
						}

						// selectable UNSELECTING callback
						that._trigger( "unselecting", event, {
							unselecting: selectee.element
						} );
					}
				}
				if ( selectee.selected ) {
					if ( !event.metaKey && !event.ctrlKey && !selectee.startselected ) {
						that._removeClass( selectee.$element, "ui-selected" );
						selectee.selected = false;

						that._addClass( selectee.$element, "ui-unselecting" );
						selectee.unselecting = true;

						// selectable UNSELECTING callback
						that._trigger( "unselecting", event, {
							unselecting: selectee.element
						} );
					}
				}
			}
		} );

		return false;
	},

	_mouseStop: function( event ) {
		var that = this;

		this.dragged = false;

		$( ".ui-unselecting", this.element[ 0 ] ).each( function() {
			var selectee = $.data( this, "selectable-item" );
			that._removeClass( selectee.$element, "ui-unselecting" );
			selectee.unselecting = false;
			selectee.startselected = false;
			that._trigger( "unselected", event, {
				unselected: selectee.element
			} );
		} );
		$( ".ui-selecting", this.element[ 0 ] ).each( function() {
			var selectee = $.data( this, "selectable-item" );
			that._removeClass( selectee.$element, "ui-selecting" )
				._addClass( selectee.$element, "ui-selected" );
			selectee.selecting = false;
			selectee.selected = true;
			selectee.startselected = true;
			that._trigger( "selected", event, {
				selected: selectee.element
			} );
		} );
		this._trigger( "stop", event );

		this.helper.remove();

		return false;
	}

} );

/*!
 * jQuery UI Sortable 1.13.2
 * http://jqueryui.com
 *
 * Copyright jQuery Foundation and other contributors
 * Released under the MIT license.
 * http://jquery.org/license
 */

//>>label: Sortable
//>>group: Interactions
//>>description: Enables items in a list to be sorted using the mouse.
//>>docs: http://api.jqueryui.com/sortable/
//>>demos: http://jqueryui.com/sortable/
//>>css.structure: ../../themes/base/sortable.css


$.widget( "ui.sortable", $.ui.mouse, {
	version: "1.13.2",
	widgetEventPrefix: "sort",
	ready: false,
	options: {
		appendTo: "parent",
		axis: false,
		connectWith: false,
		containment: false,
		cursor: "auto",
		cursorAt: false,
		dropOnEmpty: true,
		forcePlaceholderSize: false,
		forceHelperSize: false,
		grid: false,
		handle: false,
		helper: "original",
		items: "> *",
		opacity: false,
		placeholder: false,
		revert: false,
		scroll: true,
		scrollSensitivity: 20,
		scrollSpeed: 20,
		scope: "default",
		tolerance: "intersect",
		zIndex: 1000,

		// Callbacks
		activate: null,
		beforeStop: null,
		change: null,
		deactivate: null,
		out: null,
		over: null,
		receive: null,
		remove: null,
		sort: null,
		start: null,
		stop: null,
		update: null
	},

	_isOverAxis: function( x, reference, size ) {
		return ( x >= reference ) && ( x < ( reference + size ) );
	},

	_isFloating: function( item ) {
		return ( /left|right/ ).test( item.css( "float" ) ) ||
			( /inline|table-cell/ ).test( item.css( "display" ) );
	},

	_create: function() {
		this.containerCache = {};
		this._addClass( "ui-sortable" );

		//Get the items
		this.refresh();

		//Let's determine the parent's offset
		this.offset = this.element.offset();

		//Initialize mouse events for interaction
		this._mouseInit();

		this._setHandleClassName();

		//We're ready to go
		this.ready = true;

	},

	_setOption: function( key, value ) {
		this._super( key, value );

		if ( key === "handle" ) {
			this._setHandleClassName();
		}
	},

	_setHandleClassName: function() {
		var that = this;
		this._removeClass( this.element.find( ".ui-sortable-handle" ), "ui-sortable-handle" );
		$.each( this.items, function() {
			that._addClass(
				this.instance.options.handle ?
					this.item.find( this.instance.options.handle ) :
					this.item,
				"ui-sortable-handle"
			);
		} );
	},

	_destroy: function() {
		this._mouseDestroy();

		for ( var i = this.items.length - 1; i >= 0; i-- ) {
			this.items[ i ].item.removeData( this.widgetName + "-item" );
		}

		return this;
	},

	_mouseCapture: function( event, overrideHandle ) {
		var currentItem = null,
			validHandle = false,
			that = this;

		if ( this.reverting ) {
			return false;
		}

		if ( this.options.disabled || this.options.type === "static" ) {
			return false;
		}

		//We have to refresh the items data once first
		this._refreshItems( event );

		//Find out if the clicked node (or one of its parents) is a actual item in this.items
		$( event.target ).parents().each( function() {
			if ( $.data( this, that.widgetName + "-item" ) === that ) {
				currentItem = $( this );
				return false;
			}
		} );
		if ( $.data( event.target, that.widgetName + "-item" ) === that ) {
			currentItem = $( event.target );
		}

		if ( !currentItem ) {
			return false;
		}
		if ( this.options.handle && !overrideHandle ) {
			$( this.options.handle, currentItem ).find( "*" ).addBack().each( function() {
				if ( this === event.target ) {
					validHandle = true;
				}
			} );
			if ( !validHandle ) {
				return false;
			}
		}

		this.currentItem = currentItem;
		this._removeCurrentsFromItems();
		return true;

	},

	_mouseStart: function( event, overrideHandle, noActivation ) {

		var i, body,
			o = this.options;

		this.currentContainer = this;

		//We only need to call refreshPositions, because the refreshItems call has been moved to
		// mouseCapture
		this.refreshPositions();

		//Prepare the dragged items parent
		this.appendTo = $( o.appendTo !== "parent" ?
				o.appendTo :
				this.currentItem.parent() );

		//Create and append the visible helper
		this.helper = this._createHelper( event );

		//Cache the helper size
		this._cacheHelperProportions();

		/*
		 * - Position generation -
		 * This block generates everything position related - it's the core of draggables.
		 */

		//Cache the margins of the original element
		this._cacheMargins();

		//The element's absolute position on the page minus margins
		this.offset = this.currentItem.offset();
		this.offset = {
			top: this.offset.top - this.margins.top,
			left: this.offset.left - this.margins.left
		};

		$.extend( this.offset, {
			click: { //Where the click happened, relative to the element
				left: event.pageX - this.offset.left,
				top: event.pageY - this.offset.top
			},

			// This is a relative to absolute position minus the actual position calculation -
			// only used for relative positioned helper
			relative: this._getRelativeOffset()
		} );

		// After we get the helper offset, but before we get the parent offset we can
		// change the helper's position to absolute
		// TODO: Still need to figure out a way to make relative sorting possible
		this.helper.css( "position", "absolute" );
		this.cssPosition = this.helper.css( "position" );

		//Adjust the mouse offset relative to the helper if "cursorAt" is supplied
		if ( o.cursorAt ) {
			this._adjustOffsetFromHelper( o.cursorAt );
		}

		//Cache the former DOM position
		this.domPosition = {
			prev: this.currentItem.prev()[ 0 ],
			parent: this.currentItem.parent()[ 0 ]
		};

		// If the helper is not the original, hide the original so it's not playing any role during
		// the drag, won't cause anything bad this way
		if ( this.helper[ 0 ] !== this.currentItem[ 0 ] ) {
			this.currentItem.hide();
		}

		//Create the placeholder
		this._createPlaceholder();

		//Get the next scrolling parent
		this.scrollParent = this.placeholder.scrollParent();

		$.extend( this.offset, {
			parent: this._getParentOffset()
		} );

		//Set a containment if given in the options
		if ( o.containment ) {
			this._setContainment();
		}

		if ( o.cursor && o.cursor !== "auto" ) { // cursor option
			body = this.document.find( "body" );

			// Support: IE
			this.storedCursor = body.css( "cursor" );
			body.css( "cursor", o.cursor );

			this.storedStylesheet =
				$( "<style>*{ cursor: " + o.cursor + " !important; }</style>" ).appendTo( body );
		}

		// We need to make sure to grab the zIndex before setting the
		// opacity, because setting the opacity to anything lower than 1
		// causes the zIndex to change from "auto" to 0.
		if ( o.zIndex ) { // zIndex option
			if ( this.helper.css( "zIndex" ) ) {
				this._storedZIndex = this.helper.css( "zIndex" );
			}
			this.helper.css( "zIndex", o.zIndex );
		}

		if ( o.opacity ) { // opacity option
			if ( this.helper.css( "opacity" ) ) {
				this._storedOpacity = this.helper.css( "opacity" );
			}
			this.helper.css( "opacity", o.opacity );
		}

		//Prepare scrolling
		if ( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				this.scrollParent[ 0 ].tagName !== "HTML" ) {
			this.overflowOffset = this.scrollParent.offset();
		}

		//Call callbacks
		this._trigger( "start", event, this._uiHash() );

		//Recache the helper size
		if ( !this._preserveHelperProportions ) {
			this._cacheHelperProportions();
		}

		//Post "activate" events to possible containers
		if ( !noActivation ) {
			for ( i = this.containers.length - 1; i >= 0; i-- ) {
				this.containers[ i ]._trigger( "activate", event, this._uiHash( this ) );
			}
		}

		//Prepare possible droppables
		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.current = this;
		}

		if ( $.ui.ddmanager && !o.dropBehaviour ) {
			$.ui.ddmanager.prepareOffsets( this, event );
		}

		this.dragging = true;

		this._addClass( this.helper, "ui-sortable-helper" );

		//Move the helper, if needed
		if ( !this.helper.parent().is( this.appendTo ) ) {
			this.helper.detach().appendTo( this.appendTo );

			//Update position
			this.offset.parent = this._getParentOffset();
		}

		//Generate the original position
		this.position = this.originalPosition = this._generatePosition( event );
		this.originalPageX = event.pageX;
		this.originalPageY = event.pageY;
		this.lastPositionAbs = this.positionAbs = this._convertPositionTo( "absolute" );

		this._mouseDrag( event );

		return true;

	},

	_scroll: function( event ) {
		var o = this.options,
			scrolled = false;

		if ( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				this.scrollParent[ 0 ].tagName !== "HTML" ) {

			if ( ( this.overflowOffset.top + this.scrollParent[ 0 ].offsetHeight ) -
					event.pageY < o.scrollSensitivity ) {
				this.scrollParent[ 0 ].scrollTop =
					scrolled = this.scrollParent[ 0 ].scrollTop + o.scrollSpeed;
			} else if ( event.pageY - this.overflowOffset.top < o.scrollSensitivity ) {
				this.scrollParent[ 0 ].scrollTop =
					scrolled = this.scrollParent[ 0 ].scrollTop - o.scrollSpeed;
			}

			if ( ( this.overflowOffset.left + this.scrollParent[ 0 ].offsetWidth ) -
					event.pageX < o.scrollSensitivity ) {
				this.scrollParent[ 0 ].scrollLeft = scrolled =
					this.scrollParent[ 0 ].scrollLeft + o.scrollSpeed;
			} else if ( event.pageX - this.overflowOffset.left < o.scrollSensitivity ) {
				this.scrollParent[ 0 ].scrollLeft = scrolled =
					this.scrollParent[ 0 ].scrollLeft - o.scrollSpeed;
			}

		} else {

			if ( event.pageY - this.document.scrollTop() < o.scrollSensitivity ) {
				scrolled = this.document.scrollTop( this.document.scrollTop() - o.scrollSpeed );
			} else if ( this.window.height() - ( event.pageY - this.document.scrollTop() ) <
					o.scrollSensitivity ) {
				scrolled = this.document.scrollTop( this.document.scrollTop() + o.scrollSpeed );
			}

			if ( event.pageX - this.document.scrollLeft() < o.scrollSensitivity ) {
				scrolled = this.document.scrollLeft(
					this.document.scrollLeft() - o.scrollSpeed
				);
			} else if ( this.window.width() - ( event.pageX - this.document.scrollLeft() ) <
					o.scrollSensitivity ) {
				scrolled = this.document.scrollLeft(
					this.document.scrollLeft() + o.scrollSpeed
				);
			}

		}

		return scrolled;
	},

	_mouseDrag: function( event ) {
		var i, item, itemElement, intersection,
			o = this.options;

		//Compute the helpers position
		this.position = this._generatePosition( event );
		this.positionAbs = this._convertPositionTo( "absolute" );

		//Set the helper position
		if ( !this.options.axis || this.options.axis !== "y" ) {
			this.helper[ 0 ].style.left = this.position.left + "px";
		}
		if ( !this.options.axis || this.options.axis !== "x" ) {
			this.helper[ 0 ].style.top = this.position.top + "px";
		}

		//Do scrolling
		if ( o.scroll ) {
			if ( this._scroll( event ) !== false ) {

				//Update item positions used in position checks
				this._refreshItemPositions( true );

				if ( $.ui.ddmanager && !o.dropBehaviour ) {
					$.ui.ddmanager.prepareOffsets( this, event );
				}
			}
		}

		this.dragDirection = {
			vertical: this._getDragVerticalDirection(),
			horizontal: this._getDragHorizontalDirection()
		};

		//Rearrange
		for ( i = this.items.length - 1; i >= 0; i-- ) {

			//Cache variables and intersection, continue if no intersection
			item = this.items[ i ];
			itemElement = item.item[ 0 ];
			intersection = this._intersectsWithPointer( item );
			if ( !intersection ) {
				continue;
			}

			// Only put the placeholder inside the current Container, skip all
			// items from other containers. This works because when moving
			// an item from one container to another the
			// currentContainer is switched before the placeholder is moved.
			//
			// Without this, moving items in "sub-sortables" can cause
			// the placeholder to jitter between the outer and inner container.
			if ( item.instance !== this.currentContainer ) {
				continue;
			}

			// Cannot intersect with itself
			// no useless actions that have been done before
			// no action if the item moved is the parent of the item checked
			if ( itemElement !== this.currentItem[ 0 ] &&
				this.placeholder[ intersection === 1 ?
				"next" : "prev" ]()[ 0 ] !== itemElement &&
				!$.contains( this.placeholder[ 0 ], itemElement ) &&
				( this.options.type === "semi-dynamic" ?
					!$.contains( this.element[ 0 ], itemElement ) :
					true
				)
			) {

				this.direction = intersection === 1 ? "down" : "up";

				if ( this.options.tolerance === "pointer" ||
						this._intersectsWithSides( item ) ) {
					this._rearrange( event, item );
				} else {
					break;
				}

				this._trigger( "change", event, this._uiHash() );
				break;
			}
		}

		//Post events to containers
		this._contactContainers( event );

		//Interconnect with droppables
		if ( $.ui.ddmanager ) {
			$.ui.ddmanager.drag( this, event );
		}

		//Call callbacks
		this._trigger( "sort", event, this._uiHash() );

		this.lastPositionAbs = this.positionAbs;
		return false;

	},

	_mouseStop: function( event, noPropagation ) {

		if ( !event ) {
			return;
		}

		//If we are using droppables, inform the manager about the drop
		if ( $.ui.ddmanager && !this.options.dropBehaviour ) {
			$.ui.ddmanager.drop( this, event );
		}

		if ( this.options.revert ) {
			var that = this,
				cur = this.placeholder.offset(),
				axis = this.options.axis,
				animation = {};

			if ( !axis || axis === "x" ) {
				animation.left = cur.left - this.offset.parent.left - this.margins.left +
					( this.offsetParent[ 0 ] === this.document[ 0 ].body ?
						0 :
						this.offsetParent[ 0 ].scrollLeft
					);
			}
			if ( !axis || axis === "y" ) {
				animation.top = cur.top - this.offset.parent.top - this.margins.top +
					( this.offsetParent[ 0 ] === this.document[ 0 ].body ?
						0 :
						this.offsetParent[ 0 ].scrollTop
					);
			}
			this.reverting = true;
			$( this.helper ).animate(
				animation,
				parseInt( this.options.revert, 10 ) || 500,
				function() {
					that._clear( event );
				}
			);
		} else {
			this._clear( event, noPropagation );
		}

		return false;

	},

	cancel: function() {

		if ( this.dragging ) {

			this._mouseUp( new $.Event( "mouseup", { target: null } ) );

			if ( this.options.helper === "original" ) {
				this.currentItem.css( this._storedCSS );
				this._removeClass( this.currentItem, "ui-sortable-helper" );
			} else {
				this.currentItem.show();
			}

			//Post deactivating events to containers
			for ( var i = this.containers.length - 1; i >= 0; i-- ) {
				this.containers[ i ]._trigger( "deactivate", null, this._uiHash( this ) );
				if ( this.containers[ i ].containerCache.over ) {
					this.containers[ i ]._trigger( "out", null, this._uiHash( this ) );
					this.containers[ i ].containerCache.over = 0;
				}
			}

		}

		if ( this.placeholder ) {

			//$(this.placeholder[0]).remove(); would have been the jQuery way - unfortunately,
			// it unbinds ALL events from the original node!
			if ( this.placeholder[ 0 ].parentNode ) {
				this.placeholder[ 0 ].parentNode.removeChild( this.placeholder[ 0 ] );
			}
			if ( this.options.helper !== "original" && this.helper &&
					this.helper[ 0 ].parentNode ) {
				this.helper.remove();
			}

			$.extend( this, {
				helper: null,
				dragging: false,
				reverting: false,
				_noFinalSort: null
			} );

			if ( this.domPosition.prev ) {
				$( this.domPosition.prev ).after( this.currentItem );
			} else {
				$( this.domPosition.parent ).prepend( this.currentItem );
			}
		}

		return this;

	},

	serialize: function( o ) {

		var items = this._getItemsAsjQuery( o && o.connected ),
			str = [];
		o = o || {};

		$( items ).each( function() {
			var res = ( $( o.item || this ).attr( o.attribute || "id" ) || "" )
				.match( o.expression || ( /(.+)[\-=_](.+)/ ) );
			if ( res ) {
				str.push(
					( o.key || res[ 1 ] + "[]" ) +
					"=" + ( o.key && o.expression ? res[ 1 ] : res[ 2 ] ) );
			}
		} );

		if ( !str.length && o.key ) {
			str.push( o.key + "=" );
		}

		return str.join( "&" );

	},

	toArray: function( o ) {

		var items = this._getItemsAsjQuery( o && o.connected ),
			ret = [];

		o = o || {};

		items.each( function() {
			ret.push( $( o.item || this ).attr( o.attribute || "id" ) || "" );
		} );
		return ret;

	},

	/* Be careful with the following core functions */
	_intersectsWith: function( item ) {

		var x1 = this.positionAbs.left,
			x2 = x1 + this.helperProportions.width,
			y1 = this.positionAbs.top,
			y2 = y1 + this.helperProportions.height,
			l = item.left,
			r = l + item.width,
			t = item.top,
			b = t + item.height,
			dyClick = this.offset.click.top,
			dxClick = this.offset.click.left,
			isOverElementHeight = ( this.options.axis === "x" ) || ( ( y1 + dyClick ) > t &&
				( y1 + dyClick ) < b ),
			isOverElementWidth = ( this.options.axis === "y" ) || ( ( x1 + dxClick ) > l &&
				( x1 + dxClick ) < r ),
			isOverElement = isOverElementHeight && isOverElementWidth;

		if ( this.options.tolerance === "pointer" ||
			this.options.forcePointerForContainers ||
			( this.options.tolerance !== "pointer" &&
				this.helperProportions[ this.floating ? "width" : "height" ] >
				item[ this.floating ? "width" : "height" ] )
		) {
			return isOverElement;
		} else {

			return ( l < x1 + ( this.helperProportions.width / 2 ) && // Right Half
				x2 - ( this.helperProportions.width / 2 ) < r && // Left Half
				t < y1 + ( this.helperProportions.height / 2 ) && // Bottom Half
				y2 - ( this.helperProportions.height / 2 ) < b ); // Top Half

		}
	},

	_intersectsWithPointer: function( item ) {
		var verticalDirection, horizontalDirection,
			isOverElementHeight = ( this.options.axis === "x" ) ||
				this._isOverAxis(
					this.positionAbs.top + this.offset.click.top, item.top, item.height ),
			isOverElementWidth = ( this.options.axis === "y" ) ||
				this._isOverAxis(
					this.positionAbs.left + this.offset.click.left, item.left, item.width ),
			isOverElement = isOverElementHeight && isOverElementWidth;

		if ( !isOverElement ) {
			return false;
		}

		verticalDirection = this.dragDirection.vertical;
		horizontalDirection = this.dragDirection.horizontal;

		return this.floating ?
			( ( horizontalDirection === "right" || verticalDirection === "down" ) ? 2 : 1 ) :
			( verticalDirection && ( verticalDirection === "down" ? 2 : 1 ) );

	},

	_intersectsWithSides: function( item ) {

		var isOverBottomHalf = this._isOverAxis( this.positionAbs.top +
				this.offset.click.top, item.top + ( item.height / 2 ), item.height ),
			isOverRightHalf = this._isOverAxis( this.positionAbs.left +
				this.offset.click.left, item.left + ( item.width / 2 ), item.width ),
			verticalDirection = this.dragDirection.vertical,
			horizontalDirection = this.dragDirection.horizontal;

		if ( this.floating && horizontalDirection ) {
			return ( ( horizontalDirection === "right" && isOverRightHalf ) ||
				( horizontalDirection === "left" && !isOverRightHalf ) );
		} else {
			return verticalDirection && ( ( verticalDirection === "down" && isOverBottomHalf ) ||
				( verticalDirection === "up" && !isOverBottomHalf ) );
		}

	},

	_getDragVerticalDirection: function() {
		var delta = this.positionAbs.top - this.lastPositionAbs.top;
		return delta !== 0 && ( delta > 0 ? "down" : "up" );
	},

	_getDragHorizontalDirection: function() {
		var delta = this.positionAbs.left - this.lastPositionAbs.left;
		return delta !== 0 && ( delta > 0 ? "right" : "left" );
	},

	refresh: function( event ) {
		this._refreshItems( event );
		this._setHandleClassName();
		this.refreshPositions();
		return this;
	},

	_connectWith: function() {
		var options = this.options;
		return options.connectWith.constructor === String ?
			[ options.connectWith ] :
			options.connectWith;
	},

	_getItemsAsjQuery: function( connected ) {

		var i, j, cur, inst,
			items = [],
			queries = [],
			connectWith = this._connectWith();

		if ( connectWith && connected ) {
			for ( i = connectWith.length - 1; i >= 0; i-- ) {
				cur = $( connectWith[ i ], this.document[ 0 ] );
				for ( j = cur.length - 1; j >= 0; j-- ) {
					inst = $.data( cur[ j ], this.widgetFullName );
					if ( inst && inst !== this && !inst.options.disabled ) {
						queries.push( [ typeof inst.options.items === "function" ?
							inst.options.items.call( inst.element ) :
							$( inst.options.items, inst.element )
								.not( ".ui-sortable-helper" )
								.not( ".ui-sortable-placeholder" ), inst ] );
					}
				}
			}
		}

		queries.push( [ typeof this.options.items === "function" ?
			this.options.items
				.call( this.element, null, { options: this.options, item: this.currentItem } ) :
			$( this.options.items, this.element )
				.not( ".ui-sortable-helper" )
				.not( ".ui-sortable-placeholder" ), this ] );

		function addItems() {
			items.push( this );
		}
		for ( i = queries.length - 1; i >= 0; i-- ) {
			queries[ i ][ 0 ].each( addItems );
		}

		return $( items );

	},

	_removeCurrentsFromItems: function() {

		var list = this.currentItem.find( ":data(" + this.widgetName + "-item)" );

		this.items = $.grep( this.items, function( item ) {
			for ( var j = 0; j < list.length; j++ ) {
				if ( list[ j ] === item.item[ 0 ] ) {
					return false;
				}
			}
			return true;
		} );

	},

	_refreshItems: function( event ) {

		this.items = [];
		this.containers = [ this ];

		var i, j, cur, inst, targetData, _queries, item, queriesLength,
			items = this.items,
			queries = [ [ typeof this.options.items === "function" ?
				this.options.items.call( this.element[ 0 ], event, { item: this.currentItem } ) :
				$( this.options.items, this.element ), this ] ],
			connectWith = this._connectWith();

		//Shouldn't be run the first time through due to massive slow-down
		if ( connectWith && this.ready ) {
			for ( i = connectWith.length - 1; i >= 0; i-- ) {
				cur = $( connectWith[ i ], this.document[ 0 ] );
				for ( j = cur.length - 1; j >= 0; j-- ) {
					inst = $.data( cur[ j ], this.widgetFullName );
					if ( inst && inst !== this && !inst.options.disabled ) {
						queries.push( [ typeof inst.options.items === "function" ?
							inst.options.items
								.call( inst.element[ 0 ], event, { item: this.currentItem } ) :
							$( inst.options.items, inst.element ), inst ] );
						this.containers.push( inst );
					}
				}
			}
		}

		for ( i = queries.length - 1; i >= 0; i-- ) {
			targetData = queries[ i ][ 1 ];
			_queries = queries[ i ][ 0 ];

			for ( j = 0, queriesLength = _queries.length; j < queriesLength; j++ ) {
				item = $( _queries[ j ] );

				// Data for target checking (mouse manager)
				item.data( this.widgetName + "-item", targetData );

				items.push( {
					item: item,
					instance: targetData,
					width: 0, height: 0,
					left: 0, top: 0
				} );
			}
		}

	},

	_refreshItemPositions: function( fast ) {
		var i, item, t, p;

		for ( i = this.items.length - 1; i >= 0; i-- ) {
			item = this.items[ i ];

			//We ignore calculating positions of all connected containers when we're not over them
			if ( this.currentContainer && item.instance !== this.currentContainer &&
					item.item[ 0 ] !== this.currentItem[ 0 ] ) {
				continue;
			}

			t = this.options.toleranceElement ?
				$( this.options.toleranceElement, item.item ) :
				item.item;

			if ( !fast ) {
				item.width = t.outerWidth();
				item.height = t.outerHeight();
			}

			p = t.offset();
			item.left = p.left;
			item.top = p.top;
		}
	},

	refreshPositions: function( fast ) {

		// Determine whether items are being displayed horizontally
		this.floating = this.items.length ?
			this.options.axis === "x" || this._isFloating( this.items[ 0 ].item ) :
			false;

		// This has to be redone because due to the item being moved out/into the offsetParent,
		// the offsetParent's position will change
		if ( this.offsetParent && this.helper ) {
			this.offset.parent = this._getParentOffset();
		}

		this._refreshItemPositions( fast );

		var i, p;

		if ( this.options.custom && this.options.custom.refreshContainers ) {
			this.options.custom.refreshContainers.call( this );
		} else {
			for ( i = this.containers.length - 1; i >= 0; i-- ) {
				p = this.containers[ i ].element.offset();
				this.containers[ i ].containerCache.left = p.left;
				this.containers[ i ].containerCache.top = p.top;
				this.containers[ i ].containerCache.width =
					this.containers[ i ].element.outerWidth();
				this.containers[ i ].containerCache.height =
					this.containers[ i ].element.outerHeight();
			}
		}

		return this;
	},

	_createPlaceholder: function( that ) {
		that = that || this;
		var className, nodeName,
			o = that.options;

		if ( !o.placeholder || o.placeholder.constructor === String ) {
			className = o.placeholder;
			nodeName = that.currentItem[ 0 ].nodeName.toLowerCase();
			o.placeholder = {
				element: function() {

					var element = $( "<" + nodeName + ">", that.document[ 0 ] );

					that._addClass( element, "ui-sortable-placeholder",
							className || that.currentItem[ 0 ].className )
						._removeClass( element, "ui-sortable-helper" );

					if ( nodeName === "tbody" ) {
						that._createTrPlaceholder(
							that.currentItem.find( "tr" ).eq( 0 ),
							$( "<tr>", that.document[ 0 ] ).appendTo( element )
						);
					} else if ( nodeName === "tr" ) {
						that._createTrPlaceholder( that.currentItem, element );
					} else if ( nodeName === "img" ) {
						element.attr( "src", that.currentItem.attr( "src" ) );
					}

					if ( !className ) {
						element.css( "visibility", "hidden" );
					}

					return element;
				},
				update: function( container, p ) {

					// 1. If a className is set as 'placeholder option, we don't force sizes -
					// the class is responsible for that
					// 2. The option 'forcePlaceholderSize can be enabled to force it even if a
					// class name is specified
					if ( className && !o.forcePlaceholderSize ) {
						return;
					}

					// If the element doesn't have a actual height or width by itself (without
					// styles coming from a stylesheet), it receives the inline height and width
					// from the dragged item. Or, if it's a tbody or tr, it's going to have a height
					// anyway since we're populating them with <td>s above, but they're unlikely to
					// be the correct height on their own if the row heights are dynamic, so we'll
					// always assign the height of the dragged item given forcePlaceholderSize
					// is true.
					if ( !p.height() || ( o.forcePlaceholderSize &&
							( nodeName === "tbody" || nodeName === "tr" ) ) ) {
						p.height(
							that.currentItem.innerHeight() -
							parseInt( that.currentItem.css( "paddingTop" ) || 0, 10 ) -
							parseInt( that.currentItem.css( "paddingBottom" ) || 0, 10 ) );
					}
					if ( !p.width() ) {
						p.width(
							that.currentItem.innerWidth() -
							parseInt( that.currentItem.css( "paddingLeft" ) || 0, 10 ) -
							parseInt( that.currentItem.css( "paddingRight" ) || 0, 10 ) );
					}
				}
			};
		}

		//Create the placeholder
		that.placeholder = $( o.placeholder.element.call( that.element, that.currentItem ) );

		//Append it after the actual current item
		that.currentItem.after( that.placeholder );

		//Update the size of the placeholder (TODO: Logic to fuzzy, see line 316/317)
		o.placeholder.update( that, that.placeholder );

	},

	_createTrPlaceholder: function( sourceTr, targetTr ) {
		var that = this;

		sourceTr.children().each( function() {
			$( "<td>&#160;</td>", that.document[ 0 ] )
				.attr( "colspan", $( this ).attr( "colspan" ) || 1 )
				.appendTo( targetTr );
		} );
	},

	_contactContainers: function( event ) {
		var i, j, dist, itemWithLeastDistance, posProperty, sizeProperty, cur, nearBottom,
			floating, axis,
			innermostContainer = null,
			innermostIndex = null;

		// Get innermost container that intersects with item
		for ( i = this.containers.length - 1; i >= 0; i-- ) {

			// Never consider a container that's located within the item itself
			if ( $.contains( this.currentItem[ 0 ], this.containers[ i ].element[ 0 ] ) ) {
				continue;
			}

			if ( this._intersectsWith( this.containers[ i ].containerCache ) ) {

				// If we've already found a container and it's more "inner" than this, then continue
				if ( innermostContainer &&
						$.contains(
							this.containers[ i ].element[ 0 ],
							innermostContainer.element[ 0 ] ) ) {
					continue;
				}

				innermostContainer = this.containers[ i ];
				innermostIndex = i;

			} else {

				// container doesn't intersect. trigger "out" event if necessary
				if ( this.containers[ i ].containerCache.over ) {
					this.containers[ i ]._trigger( "out", event, this._uiHash( this ) );
					this.containers[ i ].containerCache.over = 0;
				}
			}

		}

		// If no intersecting containers found, return
		if ( !innermostContainer ) {
			return;
		}

		// Move the item into the container if it's not there already
		if ( this.containers.length === 1 ) {
			if ( !this.containers[ innermostIndex ].containerCache.over ) {
				this.containers[ innermostIndex ]._trigger( "over", event, this._uiHash( this ) );
				this.containers[ innermostIndex ].containerCache.over = 1;
			}
		} else {

			// When entering a new container, we will find the item with the least distance and
			// append our item near it
			dist = 10000;
			itemWithLeastDistance = null;
			floating = innermostContainer.floating || this._isFloating( this.currentItem );
			posProperty = floating ? "left" : "top";
			sizeProperty = floating ? "width" : "height";
			axis = floating ? "pageX" : "pageY";

			for ( j = this.items.length - 1; j >= 0; j-- ) {
				if ( !$.contains(
						this.containers[ innermostIndex ].element[ 0 ], this.items[ j ].item[ 0 ] )
				) {
					continue;
				}
				if ( this.items[ j ].item[ 0 ] === this.currentItem[ 0 ] ) {
					continue;
				}

				cur = this.items[ j ].item.offset()[ posProperty ];
				nearBottom = false;
				if ( event[ axis ] - cur > this.items[ j ][ sizeProperty ] / 2 ) {
					nearBottom = true;
				}

				if ( Math.abs( event[ axis ] - cur ) < dist ) {
					dist = Math.abs( event[ axis ] - cur );
					itemWithLeastDistance = this.items[ j ];
					this.direction = nearBottom ? "up" : "down";
				}
			}

			//Check if dropOnEmpty is enabled
			if ( !itemWithLeastDistance && !this.options.dropOnEmpty ) {
				return;
			}

			if ( this.currentContainer === this.containers[ innermostIndex ] ) {
				if ( !this.currentContainer.containerCache.over ) {
					this.containers[ innermostIndex ]._trigger( "over", event, this._uiHash() );
					this.currentContainer.containerCache.over = 1;
				}
				return;
			}

			if ( itemWithLeastDistance ) {
				this._rearrange( event, itemWithLeastDistance, null, true );
			} else {
				this._rearrange( event, null, this.containers[ innermostIndex ].element, true );
			}
			this._trigger( "change", event, this._uiHash() );
			this.containers[ innermostIndex ]._trigger( "change", event, this._uiHash( this ) );
			this.currentContainer = this.containers[ innermostIndex ];

			//Update the placeholder
			this.options.placeholder.update( this.currentContainer, this.placeholder );

			//Update scrollParent
			this.scrollParent = this.placeholder.scrollParent();

			//Update overflowOffset
			if ( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
					this.scrollParent[ 0 ].tagName !== "HTML" ) {
				this.overflowOffset = this.scrollParent.offset();
			}

			this.containers[ innermostIndex ]._trigger( "over", event, this._uiHash( this ) );
			this.containers[ innermostIndex ].containerCache.over = 1;
		}

	},

	_createHelper: function( event ) {

		var o = this.options,
			helper = typeof o.helper === "function" ?
				$( o.helper.apply( this.element[ 0 ], [ event, this.currentItem ] ) ) :
				( o.helper === "clone" ? this.currentItem.clone() : this.currentItem );

		//Add the helper to the DOM if that didn't happen already
		if ( !helper.parents( "body" ).length ) {
			this.appendTo[ 0 ].appendChild( helper[ 0 ] );
		}

		if ( helper[ 0 ] === this.currentItem[ 0 ] ) {
			this._storedCSS = {
				width: this.currentItem[ 0 ].style.width,
				height: this.currentItem[ 0 ].style.height,
				position: this.currentItem.css( "position" ),
				top: this.currentItem.css( "top" ),
				left: this.currentItem.css( "left" )
			};
		}

		if ( !helper[ 0 ].style.width || o.forceHelperSize ) {
			helper.width( this.currentItem.width() );
		}
		if ( !helper[ 0 ].style.height || o.forceHelperSize ) {
			helper.height( this.currentItem.height() );
		}

		return helper;

	},

	_adjustOffsetFromHelper: function( obj ) {
		if ( typeof obj === "string" ) {
			obj = obj.split( " " );
		}
		if ( Array.isArray( obj ) ) {
			obj = { left: +obj[ 0 ], top: +obj[ 1 ] || 0 };
		}
		if ( "left" in obj ) {
			this.offset.click.left = obj.left + this.margins.left;
		}
		if ( "right" in obj ) {
			this.offset.click.left = this.helperProportions.width - obj.right + this.margins.left;
		}
		if ( "top" in obj ) {
			this.offset.click.top = obj.top + this.margins.top;
		}
		if ( "bottom" in obj ) {
			this.offset.click.top = this.helperProportions.height - obj.bottom + this.margins.top;
		}
	},

	_getParentOffset: function() {

		//Get the offsetParent and cache its position
		this.offsetParent = this.helper.offsetParent();
		var po = this.offsetParent.offset();

		// This is a special case where we need to modify a offset calculated on start, since the
		// following happened:
		// 1. The position of the helper is absolute, so it's position is calculated based on the
		// next positioned parent
		// 2. The actual offset parent is a child of the scroll parent, and the scroll parent isn't
		// the document, which means that the scroll is included in the initial calculation of the
		// offset of the parent, and never recalculated upon drag
		if ( this.cssPosition === "absolute" && this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				$.contains( this.scrollParent[ 0 ], this.offsetParent[ 0 ] ) ) {
			po.left += this.scrollParent.scrollLeft();
			po.top += this.scrollParent.scrollTop();
		}

		// This needs to be actually done for all browsers, since pageX/pageY includes this
		// information with an ugly IE fix
		if ( this.offsetParent[ 0 ] === this.document[ 0 ].body ||
				( this.offsetParent[ 0 ].tagName &&
				this.offsetParent[ 0 ].tagName.toLowerCase() === "html" && $.ui.ie ) ) {
			po = { top: 0, left: 0 };
		}

		return {
			top: po.top + ( parseInt( this.offsetParent.css( "borderTopWidth" ), 10 ) || 0 ),
			left: po.left + ( parseInt( this.offsetParent.css( "borderLeftWidth" ), 10 ) || 0 )
		};

	},

	_getRelativeOffset: function() {

		if ( this.cssPosition === "relative" ) {
			var p = this.currentItem.position();
			return {
				top: p.top - ( parseInt( this.helper.css( "top" ), 10 ) || 0 ) +
					this.scrollParent.scrollTop(),
				left: p.left - ( parseInt( this.helper.css( "left" ), 10 ) || 0 ) +
					this.scrollParent.scrollLeft()
			};
		} else {
			return { top: 0, left: 0 };
		}

	},

	_cacheMargins: function() {
		this.margins = {
			left: ( parseInt( this.currentItem.css( "marginLeft" ), 10 ) || 0 ),
			top: ( parseInt( this.currentItem.css( "marginTop" ), 10 ) || 0 )
		};
	},

	_cacheHelperProportions: function() {
		this.helperProportions = {
			width: this.helper.outerWidth(),
			height: this.helper.outerHeight()
		};
	},

	_setContainment: function() {

		var ce, co, over,
			o = this.options;
		if ( o.containment === "parent" ) {
			o.containment = this.helper[ 0 ].parentNode;
		}
		if ( o.containment === "document" || o.containment === "window" ) {
			this.containment = [
				0 - this.offset.relative.left - this.offset.parent.left,
				0 - this.offset.relative.top - this.offset.parent.top,
				o.containment === "document" ?
					this.document.width() :
					this.window.width() - this.helperProportions.width - this.margins.left,
				( o.containment === "document" ?
					( this.document.height() || document.body.parentNode.scrollHeight ) :
					this.window.height() || this.document[ 0 ].body.parentNode.scrollHeight
				) - this.helperProportions.height - this.margins.top
			];
		}

		if ( !( /^(document|window|parent)$/ ).test( o.containment ) ) {
			ce = $( o.containment )[ 0 ];
			co = $( o.containment ).offset();
			over = ( $( ce ).css( "overflow" ) !== "hidden" );

			this.containment = [
				co.left + ( parseInt( $( ce ).css( "borderLeftWidth" ), 10 ) || 0 ) +
					( parseInt( $( ce ).css( "paddingLeft" ), 10 ) || 0 ) - this.margins.left,
				co.top + ( parseInt( $( ce ).css( "borderTopWidth" ), 10 ) || 0 ) +
					( parseInt( $( ce ).css( "paddingTop" ), 10 ) || 0 ) - this.margins.top,
				co.left + ( over ? Math.max( ce.scrollWidth, ce.offsetWidth ) : ce.offsetWidth ) -
					( parseInt( $( ce ).css( "borderLeftWidth" ), 10 ) || 0 ) -
					( parseInt( $( ce ).css( "paddingRight" ), 10 ) || 0 ) -
					this.helperProportions.width - this.margins.left,
				co.top + ( over ? Math.max( ce.scrollHeight, ce.offsetHeight ) : ce.offsetHeight ) -
					( parseInt( $( ce ).css( "borderTopWidth" ), 10 ) || 0 ) -
					( parseInt( $( ce ).css( "paddingBottom" ), 10 ) || 0 ) -
					this.helperProportions.height - this.margins.top
			];
		}

	},

	_convertPositionTo: function( d, pos ) {

		if ( !pos ) {
			pos = this.position;
		}
		var mod = d === "absolute" ? 1 : -1,
			scroll = this.cssPosition === "absolute" &&
				!( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				$.contains( this.scrollParent[ 0 ], this.offsetParent[ 0 ] ) ) ?
					this.offsetParent :
					this.scrollParent,
			scrollIsRootNode = ( /(html|body)/i ).test( scroll[ 0 ].tagName );

		return {
			top: (

				// The absolute mouse position
				pos.top	+

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.top * mod +

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.top * mod -
				( ( this.cssPosition === "fixed" ?
					-this.scrollParent.scrollTop() :
					( scrollIsRootNode ? 0 : scroll.scrollTop() ) ) * mod )
			),
			left: (

				// The absolute mouse position
				pos.left +

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.left * mod +

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.left * mod	-
				( ( this.cssPosition === "fixed" ?
					-this.scrollParent.scrollLeft() : scrollIsRootNode ? 0 :
					scroll.scrollLeft() ) * mod )
			)
		};

	},

	_generatePosition: function( event ) {

		var top, left,
			o = this.options,
			pageX = event.pageX,
			pageY = event.pageY,
			scroll = this.cssPosition === "absolute" &&
				!( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				$.contains( this.scrollParent[ 0 ], this.offsetParent[ 0 ] ) ) ?
					this.offsetParent :
					this.scrollParent,
				scrollIsRootNode = ( /(html|body)/i ).test( scroll[ 0 ].tagName );

		// This is another very weird special case that only happens for relative elements:
		// 1. If the css position is relative
		// 2. and the scroll parent is the document or similar to the offset parent
		// we have to refresh the relative offset during the scroll so there are no jumps
		if ( this.cssPosition === "relative" && !( this.scrollParent[ 0 ] !== this.document[ 0 ] &&
				this.scrollParent[ 0 ] !== this.offsetParent[ 0 ] ) ) {
			this.offset.relative = this._getRelativeOffset();
		}

		/*
		 * - Position constraining -
		 * Constrain the position to a mix of grid, containment.
		 */

		if ( this.originalPosition ) { //If we are not dragging yet, we won't check for options

			if ( this.containment ) {
				if ( event.pageX - this.offset.click.left < this.containment[ 0 ] ) {
					pageX = this.containment[ 0 ] + this.offset.click.left;
				}
				if ( event.pageY - this.offset.click.top < this.containment[ 1 ] ) {
					pageY = this.containment[ 1 ] + this.offset.click.top;
				}
				if ( event.pageX - this.offset.click.left > this.containment[ 2 ] ) {
					pageX = this.containment[ 2 ] + this.offset.click.left;
				}
				if ( event.pageY - this.offset.click.top > this.containment[ 3 ] ) {
					pageY = this.containment[ 3 ] + this.offset.click.top;
				}
			}

			if ( o.grid ) {
				top = this.originalPageY + Math.round( ( pageY - this.originalPageY ) /
					o.grid[ 1 ] ) * o.grid[ 1 ];
				pageY = this.containment ?
					( ( top - this.offset.click.top >= this.containment[ 1 ] &&
						top - this.offset.click.top <= this.containment[ 3 ] ) ?
							top :
							( ( top - this.offset.click.top >= this.containment[ 1 ] ) ?
								top - o.grid[ 1 ] : top + o.grid[ 1 ] ) ) :
								top;

				left = this.originalPageX + Math.round( ( pageX - this.originalPageX ) /
					o.grid[ 0 ] ) * o.grid[ 0 ];
				pageX = this.containment ?
					( ( left - this.offset.click.left >= this.containment[ 0 ] &&
						left - this.offset.click.left <= this.containment[ 2 ] ) ?
							left :
							( ( left - this.offset.click.left >= this.containment[ 0 ] ) ?
								left - o.grid[ 0 ] : left + o.grid[ 0 ] ) ) :
								left;
			}

		}

		return {
			top: (

				// The absolute mouse position
				pageY -

				// Click offset (relative to the element)
				this.offset.click.top -

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.top -

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.top +
				( ( this.cssPosition === "fixed" ?
					-this.scrollParent.scrollTop() :
					( scrollIsRootNode ? 0 : scroll.scrollTop() ) ) )
			),
			left: (

				// The absolute mouse position
				pageX -

				// Click offset (relative to the element)
				this.offset.click.left -

				// Only for relative positioned nodes: Relative offset from element to offset parent
				this.offset.relative.left -

				// The offsetParent's offset without borders (offset + border)
				this.offset.parent.left +
				( ( this.cssPosition === "fixed" ?
					-this.scrollParent.scrollLeft() :
					scrollIsRootNode ? 0 : scroll.scrollLeft() ) )
			)
		};

	},

	_rearrange: function( event, i, a, hardRefresh ) {

		if ( a ) {
			a[ 0 ].appendChild( this.placeholder[ 0 ] );
		} else {
			i.item[ 0 ].parentNode.insertBefore( this.placeholder[ 0 ],
				( this.direction === "down" ? i.item[ 0 ] : i.item[ 0 ].nextSibling ) );
		}

		//Various things done here to improve the performance:
		// 1. we create a setTimeout, that calls refreshPositions
		// 2. on the instance, we have a counter variable, that get's higher after every append
		// 3. on the local scope, we copy the counter variable, and check in the timeout,
		// if it's still the same
		// 4. this lets only the last addition to the timeout stack through
		this.counter = this.counter ? ++this.counter : 1;
		var counter = this.counter;

		this._delay( function() {
			if ( counter === this.counter ) {

				//Precompute after each DOM insertion, NOT on mousemove
				this.refreshPositions( !hardRefresh );
			}
		} );

	},

	_clear: function( event, noPropagation ) {

		this.reverting = false;

		// We delay all events that have to be triggered to after the point where the placeholder
		// has been removed and everything else normalized again
		var i,
			delayedTriggers = [];

		// We first have to update the dom position of the actual currentItem
		// Note: don't do it if the current item is already removed (by a user), or it gets
		// reappended (see #4088)
		if ( !this._noFinalSort && this.currentItem.parent().length ) {
			this.placeholder.before( this.currentItem );
		}
		this._noFinalSort = null;

		if ( this.helper[ 0 ] === this.currentItem[ 0 ] ) {
			for ( i in this._storedCSS ) {
				if ( this._storedCSS[ i ] === "auto" || this._storedCSS[ i ] === "static" ) {
					this._storedCSS[ i ] = "";
				}
			}
			this.currentItem.css( this._storedCSS );
			this._removeClass( this.currentItem, "ui-sortable-helper" );
		} else {
			this.currentItem.show();
		}

		if ( this.fromOutside && !noPropagation ) {
			delayedTriggers.push( function( event ) {
				this._trigger( "receive", event, this._uiHash( this.fromOutside ) );
			} );
		}
		if ( ( this.fromOutside ||
				this.domPosition.prev !==
				this.currentItem.prev().not( ".ui-sortable-helper" )[ 0 ] ||
				this.domPosition.parent !== this.currentItem.parent()[ 0 ] ) && !noPropagation ) {

			// Trigger update callback if the DOM position has changed
			delayedTriggers.push( function( event ) {
				this._trigger( "update", event, this._uiHash() );
			} );
		}

		// Check if the items Container has Changed and trigger appropriate
		// events.
		if ( this !== this.currentContainer ) {
			if ( !noPropagation ) {
				delayedTriggers.push( function( event ) {
					this._trigger( "remove", event, this._uiHash() );
				} );
				delayedTriggers.push( ( function( c ) {
					return function( event ) {
						c._trigger( "receive", event, this._uiHash( this ) );
					};
				} ).call( this, this.currentContainer ) );
				delayedTriggers.push( ( function( c ) {
					return function( event ) {
						c._trigger( "update", event, this._uiHash( this ) );
					};
				} ).call( this, this.currentContainer ) );
			}
		}

		//Post events to containers
		function delayEvent( type, instance, container ) {
			return function( event ) {
				container._trigger( type, event, instance._uiHash( instance ) );
			};
		}
		for ( i = this.containers.length - 1; i >= 0; i-- ) {
			if ( !noPropagation ) {
				delayedTriggers.push( delayEvent( "deactivate", this, this.containers[ i ] ) );
			}
			if ( this.containers[ i ].containerCache.over ) {
				delayedTriggers.push( delayEvent( "out", this, this.containers[ i ] ) );
				this.containers[ i ].containerCache.over = 0;
			}
		}

		//Do what was originally in plugins
		if ( this.storedCursor ) {
			this.document.find( "body" ).css( "cursor", this.storedCursor );
			this.storedStylesheet.remove();
		}
		if ( this._storedOpacity ) {
			this.helper.css( "opacity", this._storedOpacity );
		}
		if ( this._storedZIndex ) {
			this.helper.css( "zIndex", this._storedZIndex === "auto" ? "" : this._storedZIndex );
		}

		this.dragging = false;

		if ( !noPropagation ) {
			this._trigger( "beforeStop", event, this._uiHash() );
		}

		//$(this.placeholder[0]).remove(); would have been the jQuery way - unfortunately,
		// it unbinds ALL events from the original node!
		this.placeholder[ 0 ].parentNode.removeChild( this.placeholder[ 0 ] );

		if ( !this.cancelHelperRemoval ) {
			if ( this.helper[ 0 ] !== this.currentItem[ 0 ] ) {
				this.helper.remove();
			}
			this.helper = null;
		}

		if ( !noPropagation ) {
			for ( i = 0; i < delayedTriggers.length; i++ ) {

				// Trigger all delayed events
				delayedTriggers[ i ].call( this, event );
			}
			this._trigger( "stop", event, this._uiHash() );
		}

		this.fromOutside = false;
		return !this.cancelHelperRemoval;

	},

	_trigger: function() {
		if ( $.Widget.prototype._trigger.apply( this, arguments ) === false ) {
			this.cancel();
		}
	},

	_uiHash: function( _inst ) {
		var inst = _inst || this;
		return {
			helper: inst.helper,
			placeholder: inst.placeholder || $( [] ),
			position: inst.position,
			originalPosition: inst.originalPosition,
			offset: inst.positionAbs,
			item: inst.currentItem,
			sender: _inst ? _inst.element : null
		};
	}

} );

$.ui.safeActiveElement = function( document ) {
	var activeElement;

	// Support: IE 9 only
	// IE9 throws an "Unspecified error" accessing document.activeElement from an <iframe>
	try {
		activeElement = document.activeElement;
	} catch ( error ) {
		activeElement = document.body;
	}

	// Support: IE 9 - 11 only
	// IE may return null instead of an element
	// Interestingly, this only seems to occur when NOT in an iframe
	if ( !activeElement ) {
		activeElement = document.body;
	}

	// Support: IE 11 only
	// IE11 returns a seemingly empty object in some cases when accessing
	// document.activeElement from an <iframe>
	if ( !activeElement.nodeName ) {
		activeElement = document.body;
	}

	return activeElement;
};
} );

//Enables Mobile Touch
(function ($) {

    $.support.touch = "ontouchend" in document;
    if (!$.support.touch) {
        return;
    }
    var c = $.ui.mouse.prototype, e = c._mouseInit, a;

    function d(g, h) {
        if (g.originalEvent.touches.length > 1) {
            return;
        }
        g.preventDefault();
        var i = g.originalEvent.changedTouches[0], f = document.createEvent("MouseEvents");
        f.initMouseEvent(h, true, true, window, 1, i.screenX, i.screenY, i.clientX, i.clientY, false, false, false, false, 0, null);
        g.target.dispatchEvent(f);
    }

    c._touchStart = function (g) {
        var f = this;
        if (a || !f._mouseCapture(g.originalEvent.changedTouches[0])) {
            return;
        }
        a = true;
        f._touchMoved = false;
        d(g, "mouseover");
        d(g, "mousemove");
        d(g, "mousedown");
    };
    c._touchMove = function (f) {
        if (!a) {
            return;
        }
        this._touchMoved = true;
        d(f, "mousemove");
    };
    c._touchEnd = function (f) {
        if (!a) {
            return;
        }
        d(f, "mouseup");
        d(f, "mouseout");
        if (!this._touchMoved) {
            d(f, "click");
        }
        a = false;
    };
    c._mouseInit = function () {
        var f = this;
        f.element.bind("touchstart", $.proxy(f, "_touchStart")).bind("touchmove", $.proxy(f, "_touchMove")).bind("touchend", $.proxy(f, "_touchEnd"));
        e.call(f);
    };
})(jQuery);
