;(function ($, ns, channel, window, document, undefined) {
    "use strict";

    // when a dialog shows up, initialize the Scene7 parameters
    $(document).on("foundation-contentloaded", function (event) {
        var $container = $(event.target);
        if ($container.hasClass("cq-Dialog")) {
            $container.find(".ac-Scene7-parameters").each(function () {
                // get the elements
                var $element = $(this);
                var $substitutionsField = $element.find('.js-ac-scene7-substitutions');
                var $parameters = $element.find('.coral-Form-fieldwrapper');

                function updateSubstitutions() {
                    // assemble the substitutions
                    var substitutions = $parameters.map(function () {
                        var name = $(this).find('.coral-Form-fieldlabel').text();
                        var value = $(this).find('.js-ac-scene7-input').val();
                        return name + '=' + value;
                    }).get().join('&');
                    // update the value of the hidden field
                    $substitutionsField.val(substitutions);
                }

                // loop through each parameter
                $parameters.each(function () {
                    // get the elements
                    var $inputField = $(this).find('.js-ac-scene7-input');
                    var $resetBtn = $(this).find('.js-ac-scene7-reset');

                    // update substitutions when the text changes
                    $inputField.on('change keyup', updateSubstitutions);
                    // initialize the reset button
                    $resetBtn.click(function () {
                        $inputField.val(decodeURIComponent($(this).attr('data-original-value')));
                        updateSubstitutions();
                    });
                });
            });
        }
    });

}(jQuery, Granite, jQuery(document), this, document));
