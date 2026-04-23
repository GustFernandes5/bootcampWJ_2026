
/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2023 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
(function() {
    "use strict";

    window.CQ = window.CQ || {};
    window.CQ.CoreComponents = window.CQ.CoreComponents || {};
    window.CQ.CoreComponents.image = window.CQ.CoreComponents.image || {};
    window.CQ.CoreComponents.image.v3 = window.CQ.CoreComponents.image.v3 || {};
    window.CQ.CoreComponents.image.v3.actions = {};
})();

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2023 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
(function($, ns, components, channel) {
    "use strict";

    components.image.v3.smartCropDialog = function(editable) {
        this.editable = editable;
    };

    ns.util.inherits(components.image.v3.smartCropDialog, ns.ui.Dialog);

    components.image.v3.smartCropDialog.prototype.getConfig = function() {
        return {
            src: `/mnt/overlay/core/wcm/components/image/v3/image/smartcropdialog.html${this.editable.path}`,
            loadingMode: this.editable.config.dialogLoadingMode,
            layout: this.editable.config.dialogLayout || "auto"
        };
    };

    components.image.v3.smartCropDialog.prototype.getRequestData = function() {
        return {
            resourceType: this.editable.type
        };
    };

    /**
     * Success handler.
     * @function Granite.author.edit.Dialog#onSuccess
     *
     * @fires Document#cq-persistence-after-update
     *
     * @param {jQuery} currentDialog The jQuery element representing the current dialog
     * @param {jQuery} currentFloatingDialog The jQuery element representing the current floating dialog
     */
    components.image.v3.smartCropDialog.prototype.onSuccess = function(currentDialog, currentFloatingDialog) {
        const self = this;
        let properties = {};

        if (currentFloatingDialog) {
            const propertiesArray = currentFloatingDialog.serializeArray();

            propertiesArray.forEach(function(propertyNameValue) {
                properties[propertyNameValue.name] = propertyNameValue.value;
            });
        }

        channel.trigger("cq-persistence-after-update", [this.editable,  properties]);

        const history = ns.history.Manager.getHistory();
        history && history.clear();

        // refresh the editable and recreate its overlay
        ns.edit.EditableActions.REFRESH.execute(this.editable)
            .then(function() {
                ns.selection.select(self.editable);
                self.editable.afterEdit();

                const editableParent = ns.editables.getParent(self.editable);
                editableParent && editableParent.afterChildEdit(self.editable);
            });
    };

    components.image.v3.smartCropDialog.prototype.onFocus = function() {
        if (ns.EditorFrame.editableToolbar && ns.EditorFrame.editableToolbar.close) {
            ns.EditorFrame.editableToolbar.close();
        }
    };

    components.image.v3.smartCropDialog.prototype.onOpen = function() {
        ns.history.Manager.setBlocked(true);

    };

    components.image.v3.smartCropDialog.prototype.onClose = function() {
        if (this.editable && this.editable.overlay && this.editable.overlay.dom) {
            this.editable.overlay.dom.focus();
        }
        ns.history.Manager.setBlocked(false);
    };
}(jQuery, Granite.author, window.CQ.CoreComponents, jQuery(document)));

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2023 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
/* global CQ */
(function($, ns, authorNs) {
    "use strict";
    ns.image.v3.actions.smartCrop = function() {
        const editable = this;
        if (this.authorNs) {
            authorNs.DialogFrame.openDialog(new ns.image.v3.smartCropDialog(editable));
        }
    };

    ns.image.v3.actions.smartCrop.condition = function(editable) {
        if (this.authorNs) {
            return authorNs.pageInfoHelper.canModify() && hasNGDMSmartCropAction(editable) && isNGDMImage(editable);
        }
    };

    function hasNGDMSmartCropAction(editable) {
        return editable.config.editConfig.actions.some((action) => (typeof action === "object" && action.name === "ngdm-smartcrop"));
    }

    function isNGDMImage(editable) {
        return ($(editable.dom).find(".cq-dd-image[data-cmp-filereference^='/urn:']").length > 0);
    }
})(jQuery, CQ.CoreComponents, Granite.author);

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2023 Adobe
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
(function($, channel) {
    "use strict";

    const selectorLeftInput = ".smartcrop-ratio-left";
    const selectorRightInput = ".smartcrop-ratio-right";
    const selectorSmartCropSelect = ".image-v3-dialog-smartcrop-select";

    channel.on("change", ".image-v3-dialog-smartcrop-select", function(event, from) {
        let newUrl;
        const value = this.value;
        const $dialog = $(this).closest("coral-dialog.cq-Dialog");
        const $ele = $dialog.find(".ngdm-smartcrop-thumbnail");
        const src = $ele.attr("src");
        if (src) {
            const cropStr = value === "" ? "" : `&crop=${value},smart`;
            if (src.search(/crop=.+,smart/g) > -1) {
                newUrl = src.replaceAll(/&crop=.+,smart/g, cropStr);
            } else if (value !== "") {
                newUrl = src + "&" + cropStr;
            }
            $("coral-dialog.cq-Dialog .ngdm-smartcrop-thumbnail").attr("src", newUrl);
        }

        if (!(from && from === "from-input-fields")) {
            const newLeft = value !== "" ? value.split(":")[0]  : "";
            const newRight = value !== "" ? value.split(":")[1] : "";

            const $left = $(selectorLeftInput);
            const $right = $(selectorRightInput);
            const leftValue = $left.val();
            const rightValue = $right.val();
            if (newLeft !== leftValue || newRight !== rightValue) {
                $left.val(newLeft);
                $right.val(newRight);
            }
        }
    });

    channel.on("click", "button.smartcrop-ratio-swap", function() {
        const $left = $(selectorLeftInput);
        const $right = $(selectorRightInput);
        const leftValue = $left.val();
        const rightValue = $right.val();
        $left.val(rightValue);
        $right.val(leftValue);
        Coral.commons.nextFrame(function() {
            $(selectorRightInput).trigger("change");
        });

    });

    function setValueToSelect(value) {
        const $smartCropSelect = $(selectorSmartCropSelect);
        $smartCropSelect.val(value);
        // set custom value
        if ($smartCropSelect.val() === "") {
            $smartCropSelect[0].items.getAll()[0].value = value;
            $smartCropSelect.val(value);
        }
    }

    channel.on("change", `${selectorLeftInput}, ${selectorRightInput}`, function() {
        const leftValue = $(selectorLeftInput).val();
        const rightValue = $(selectorRightInput).val();
        let value = "";
        if (leftValue !== "" && rightValue !== "" && leftValue > 0 && rightValue > 0) {
            value = leftValue + ":" + rightValue;
            setValueToSelect(value);
        } else if (leftValue === "" && rightValue === "") {
            // clear crop and show original
            setValueToSelect("");
        }
        Coral.commons.nextFrame(function() {
            $(selectorSmartCropSelect).trigger("change", ["from-input-fields"]);
        });
    });

    channel.on("foundation-contentloaded", function() {
        Coral.commons.ready($(".smartcrop-ratio-field"), function() {
            const $smartCropVal = $(".smartcrop-ratio-value");
            let value = $smartCropVal.val();
            $smartCropVal.removeAttr("name");
            if (value && value !== "") {
                $(selectorLeftInput).attr("value", value.split(":")[0]);
                $(selectorRightInput).attr("value", value.split(":")[1]);
            }
            setValueToSelect(value);
        });
    });

})(jQuery, jQuery(document));

