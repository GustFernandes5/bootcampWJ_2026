/**
 * Upload using PUT, used for direct Azure / S3 transfer.
 * @private
 */
function putSlice(uploadUrl, blobOrFile, chunkData, self) {
    "use strict";
    var requestMethod = "PUT";
    var lastLoaded = 0;
    // Store the XHR on the item itself
    var xhr = new XMLHttpRequest();

    // Opening before being able to set response type to avoid IE11 InvalidStateError
    xhr.open(requestMethod, uploadUrl);

    var XHR_EVENT_NAMES = [
        "loadstart",
        "progress",
        "load",
        "error",
        "loadend",
        "abort",
        "timeout"
    ];
    XHR_EVENT_NAMES.forEach(function(name) {
        // Progress event is the only event among other ProgressEvents that can trigger multiple times.
        // Hence it's the only one that gives away usable progress information.
        var isProgressEvent = (name === "progress");
        (isProgressEvent ? xhr.upload : xhr).addEventListener(name, function(event) {
            var eventData = {
                messageType: name,
                chunkData: chunkData,
                args: []
            };
            if (isProgressEvent) {
                var loaded = event.loaded - lastLoaded;
                lastLoaded = event.loaded;
                eventData.args.push({
                    key: "lengthComputable",
                    value: event.lengthComputable
                });
                eventData.args.push({
                    key: "loaded",
                    value: loaded
                });
                eventData.args.push({
                    key: "total",
                    value: event.total
                });
            }
            self.postMessage(eventData);
        });
    });

    // slice to the storage
    xhr.send(blobOrFile);
}


self.addEventListener("message", function(e) {
    "use strict";
    switch (e.data.topic) {
        case "blob":
            // do work
            putSlice(
                e.data.url, new Blob([ e.data.aBuf ]), e.data.chunkData, self
            );
            break;
        default:
            // do nothing
            break;
    }
}, false);
