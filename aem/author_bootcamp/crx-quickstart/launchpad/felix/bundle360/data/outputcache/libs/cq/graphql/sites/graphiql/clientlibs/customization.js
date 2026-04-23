(function (window, document, $) {
  "use strict";

  $(document).on("change", ".endpoint-select", function (e) {
    const event = new CustomEvent("urlchange", { detail: this.selectedItem.value });
    window.dispatchEvent(event);
  });
})(window, document, Granite.$);
