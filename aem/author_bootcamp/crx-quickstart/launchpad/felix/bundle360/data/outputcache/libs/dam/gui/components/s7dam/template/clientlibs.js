/*
 * ADOBE CONFIDENTIAL
 *
 * Copyright 2017 Adobe Systems Incorporated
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
    failingValidation = [];
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: "[data-validation='createtemplate.txtinp']",
        validate: function(el) {
            return validateNameFn != null ? validateNameFn(el) : "";
        }
    });
    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: "[data-validation='createtemplate.dimensioninp']",
        validate: function(el) {
            return validateDimensionFn != null ? validateDimensionFn(el) : "";
        }
    });
    $(document).one("foundation-contentloaded", function (e) {

        $("#cq-dam-actions-create-templates").off("click");
        $("#create-template-submit").click("submit", submitNewTemplate);
        var formElement = document.getElementById("createtemplate");
        if (formElement) {
        	formElement.classList.add("createTemplateDialog");
    	} else {
        	console.log('Form with ID createtemplate not found.');
    	}
    });

    containsAny = function(str, charList){
        return charList.some(function(char) {
            return str.includes(char);
        });
    }

    validateNameFn = function(el) {
        var idx = failingValidation.indexOf(el);
        var submit = $("#createtemplate button[type=submit]");
        var $input = $(el);
        var value = $input.val();

        var _ILLEGAL_FILENAME_CHARS = [ "©", "/", ":", "[", "\\", "]", "|", "#", "%", "{", "}", "?", "&" ];
        invalidCharSet = _ILLEGAL_FILENAME_CHARS.join(", ");

        if (!value) {
            submit.attr("disabled", true);
            return Granite.I18n.get("Please enter a valid value");
        }
        var imagePath = $('#newtemplateform').data('imagepath');
        var folderPath = imagePath.substring(0, imagePath.lastIndexOf("/"));
        var templatePath = folderPath + "/" + value;
        
        if(checkExistence(templatePath)) {
            submit.attr("disabled", true);
            idx === -1 && failingValidation.push(el);
            return Granite.I18n.get("a template with same name already exists!");
        } else if(containsAny(value, _ILLEGAL_FILENAME_CHARS)) {
            submit.attr("disabled", true);
            idx === -1 && failingValidation.push(el);
            return Granite.I18n.get("Characters {0} are not allowed in the file name", invalidCharSet);
        } else {
            idx !== -1 && failingValidation.splice(idx, 1);
        }
        failingValidation.length == 0 && submit.attr("disabled", null);
        return "";
    }

    validateDimensionFn = function(el) {
        var idx = failingValidation.indexOf(el);
        var submit = $("#createtemplate button[type=submit]");
        var $input = $(el);
        var value = $input.val();
        if(value !== "" && (value < 50 || value > 5000)) {
            submit.attr("disabled", true);
            idx === -1 && failingValidation.push(el);
            return Granite.I18n.get("Please enter a valid value between 50 and 5000");
        } else {
            idx !== -1 && failingValidation.splice(idx, 1);
        }
        failingValidation.length === 0 && submit.attr("disabled", null);
        return "";
    }

    submitNewTemplate = function(event) {
        event.preventDefault();
        createTemplate();
    }

    createTemplate = function() {
        var imagePath = $('#newtemplateform').data('imagepath');
        var folderPath = imagePath.substring(0, imagePath.lastIndexOf("/"));
        var templateName = $('#newtemplatename').val();
        var canvasHeight = $('#templateHeight').val();
        var canvasWidth = $('#templateWidth').val();
        var templatePath = folderPath + "/" + templateName;
        getTemplateJCR(imagePath, canvasHeight, canvasWidth).then(function(templateJCR) {
            var formData = {
                ':operation': 'import',
                ':contentType': 'json',
                ':name': templateName,
                ':content': JSON.stringify(templateJCR)
            };
            $.ajax({
                url: Granite.HTTP.externalize(folderPath),
                type: "POST",
                data: formData,
                success: function (data) {
                    console.log("Template created successfully");
                    window.location = Granite.HTTP.externalize("/libs/dam/gui/components/s7dam/template/templateEditor.html" + templatePath)
                },
                error: function (xhr, status, error) {
                    console.log("Error in creating template");
                }
            });
        }, function(err) {
            console.log(err);
        });
    }

    checkExistence = function(contentPath) {
        var newContentPath = contentPath;
        if (contentPath !== undefined && contentPath.charAt(contentPath.length - 1) === "/") {
            newContentPath = contentPath.substr(0, contentPath.length - 1);
        }

        var result = $.ajax({
            type: "GET",
            url: Granite.HTTP.externalize(newContentPath + ".json"),
            cache: false,
            async: false
        })
        if (result.status === 200 && result.responseText) {
            var resultJSON = JSON.parse(result.responseText);
            if (resultJSON && resultJSON["jcr:primaryType"]) {
                return true;
            } else {
                return false;
            }
        }
    }

    getTemplateJCR = function(assetPath, canvasHeight, canvasWidth) {
        return $.ajax({
            type: "GET",
            url: Granite.HTTP.externalize(assetPath + "/jcr:content/metadata.json"),
            cache: false
        }).then(function (result) {
            return {
                "jcr:primaryType": "dam:Asset",
                "jcr:mixinTypes": ["mix:referenceable"],
                "jcr:content": {
                    "jcr:primaryType": "dam:AssetContent",
                    "dam:s7damType": "DMTemplate",
                    "metadata": {
                        "jcr:primaryType": "nt:unstructured",
                        "dc:format": "application/vnd.adobecloud.template+json",
                        "dam:scene7TemplateJSON":
                            JSON.stringify(getTemplateBaseJson(assetPath, canvasHeight, canvasWidth, result))
                    },
                    "renditions": {
                        "jcr:primaryType": "nt:folder",
                    },
                    "related": {
                        "jcr:primaryType": "nt:unstructured"
                    },
                }
            };
        }, function (xhr, status, error) {
            console.log(error);
        });
    }

    getTemplateBaseJson = function(assetPath, canvasHeight, canvasWidth, metadata) {
        var imageWidth = metadata["tiff:ImageWidth"];
        var imageHeight = metadata["tiff:ImageLength"];
        var maintainAspectRatio = canvasWidth == 0 && canvasHeight == 0;
        canvasHeight = canvasHeight == 0 ? imageHeight : canvasHeight;
        canvasWidth = canvasWidth == 0 ? imageWidth : canvasWidth;
        if(canvasHeight > 5000 || canvasWidth > 5000) {
            if(canvasWidth > canvasHeight) {
                var ratio = (canvasHeight / canvasWidth);
                canvasWidth = 5000;
                if(maintainAspectRatio) canvasHeight = 5000.0 * ratio;
            } else {
                var ratio = (canvasWidth / canvasHeight);
                canvasHeight = 5000;
                if (maintainAspectRatio) canvasWidth = 5000.0 * ratio;
            }
        }
        if ( imageWidth > canvasWidth || imageHeight > canvasHeight) {
            var widthRatio = canvasWidth / imageWidth;
            var heightRatio = canvasHeight / imageHeight;
            var scale = Math.min(widthRatio, heightRatio);
            imageWidth = imageWidth * scale;
            imageHeight = imageHeight * scale;
        }
        // var imagePosX = (canvasWidth - imageWidth) / 2;
        // var imagePosY = (canvasHeight - imageHeight) / 2;
        return {
            "layers": [
                {
                    "layer":0,
                    "type":"CANVAS",
                    "height": canvasHeight,
                    "width": canvasWidth,
                    "opacity": 0
                },
                {
                    "layer": 1,
                    "type":"IMAGE",
                    "scene7Src":metadata["dam:scene7File"],
                    "assetPath":assetPath,
                    "height": imageHeight,
                    "width": imageWidth,
                    "opacity": 100,
                    // "x": imagePosX,
                    // "y": imagePosY
                }
            ]
        }
    }

})(document, Granite.$);