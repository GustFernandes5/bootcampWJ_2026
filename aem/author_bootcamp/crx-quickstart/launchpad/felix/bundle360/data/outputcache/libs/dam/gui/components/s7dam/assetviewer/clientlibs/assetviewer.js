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

    /*
     Retrieve data members from $this to configure the object to be
     used in constructor initialization of the parameters and modifiers
     for the OOTB Basic Video Viewer.
     */
    function s7assetPreviewPrepareOptions ($this) {
        var asset = $this.data('s7asset');
        var s7host = $this.data('s7host');
        var s7type = $this.data('s7type');
        var s7playback = $this.data('s7playback');
        var contentUrl = "/is/content/";

        //from assetviewer.jsp - we use this to determine which mode the viewer sdk
        var isRemoteAsset = $('.foundation-content-path').data("isremoteasset");
        var aemmode = (isRemoteAsset ? "0" : "1");

        //check to make sure that s7asset and s7host are defined
        if( asset && s7host ) {
            $('.foundation-content-path').data('s7type', s7type.toUpperCase());
            var containerId = $this.attr('id');
            var videoServerUrl = $('.foundation-content-path').data('s7-preview-videoserverurl');
            if (typeof videoServerUrl == 'undefined') {
                videoServerUrl = $(this).data("s7-preview-videoserverurl");
            }

            // encode special characters in name
            // append cache=off to asset to disable caching in video preview in card
            // note: query string should not be encoded
            var separator = (asset.indexOf("?") === -1) ? "?" : "&";
            asset = encodeURI(asset) + separator + "cache=off";

            // object for constructor initialization of OOTB BasicVideoViewer
            var inObj = {
                containerId: containerId,
                params: {
                    'MediaSet.asset': asset,
                    videoserverurl: videoServerUrl,
                    serverUrl: Granite.HTTP.externalize("/is/image/"),
                    contentUrl: Granite.HTTP.externalize(contentUrl),
                    responsive: "constrain",
                    posterimage: asset,
                    singleclick: "none",
                    aemmode: aemmode
                }
            };

            if (s7playback) {
                inObj.params.playback = s7playback;
            }

            return inObj;
        }
        return null;
    }


    /*
      Register event handler on document for content-loaded event to register
      the event handler for the play/pause button click specifically for
      dynamic video asset.
     */
    $(document).one('foundation-contentloaded', function(e) {
        //capture our custom event and issue our code

        /*
          Register event handler for play/pause button click for dynamic video asset.
          The play/pause button icon has the dummy class 'dm-video-play' associated
          in order to distinguish from the to other videos that will be previewed by
          the <video> tag.
         */
        $(document).on('dm-video-play', function(e, icon) {

            // look up the parent of video player to determine if a video player has been setup
            var $parent = icon.parent().parent();
            var divVideo = $parent.find('div.video-preview')[0];

            var playableState = function(bPlay) {
                if (bPlay) {
                    // show play icon and reduce opacity of video player
                    $(divVideo).css("opacity","0.7");
                    icon[0].icon = "playCircle";
                } else {
                    // show pause icon and increase opacity of video player
                    $(divVideo).css("opacity","1.0");
                    icon[0].icon = "pauseCircle";
                }
            };

            // Define an event handler function to update the PlayPauseButton object when the VideoPlayer changes state
            function onNotifyVideoState(event){
                var cap = event.s7event.state;
                if (cap.hasCapability(s7viewers.s7sdk.VideoCapabilityState.PAUSE)) {
                    playableState(false);
                } else if (cap.hasCapability(s7viewers.s7sdk.VideoCapabilityState.PLAY) ||
                           cap.hasCapability(s7viewers.s7sdk.VideoCapabilityState.REPLAY) || 
                           cap.hasCapability(s7viewers.s7sdk.VideoCapabilityState.STOP)) {
                    playableState(true);
                }                
            }


            // if <div> has id then it has been initialized
            var playPauseHandler = function(icon) {
                var videoPlayer = $(divVideo).data("videoplayer");
                if (!videoPlayer)
                    return;
                if(icon[0] && "playCircle" == icon[0].icon) {
                    if (videoPlayer.getCapabilityState().hasCapability(s7viewers.s7sdk.VideoCapabilityState.REPLAY)) {
                        videoPlayer.seek(0);
                    }
                    videoPlayer.play();
                } else {
                    videoPlayer.pause();
                }
            }; // playPauseHandler;

            if (! divVideo) {
                var viewer = null;

                // initialize video viewer and register event listeners to buttons if not already setup
                var initCompleteHandler = function(event) {
                    if (viewer) {
                        var videoPlayer = viewer.getComponent("videoPlayer");

                        // store videoPlayer as data of the container div, 
                        // for subsequent clicks on the play/pause button
                        $(divVideo).data("videoplayer", videoPlayer);

                        // Add an event listener for VideoPlayer capability change events
                        videoPlayer.addEventListener(s7viewers.s7sdk.event.CapabilityStateEvent.NOTF_VIDEO_CAPABILITY_STATE, onNotifyVideoState, false);
                    } // if (viewer)
                } // initCompleteHandler

                // create the container <div> for BasicVideoViewer
                divVideo = $('<div class="video-preview" ></div>');
                $(divVideo).prependTo($parent);

                var img = $parent.find('img')[0];

                // copy data from <img> to <div>
                $(divVideo).attr('id', $(img).attr('id'));
                $(divVideo).attr('data-s7asset', $(img).attr('data-s7asset'));
                $(divVideo).attr('data-s7host', $(img).attr('data-s7host'));
                $(divVideo).attr('data-s7type', $(img).attr('data-s7type'));
                if ($(img).attr('data-s7playback')) {
                	$(divVideo).attr('data-s7playback', $(img).attr('data-s7playback'));
                }

                var inObj = s7assetPreviewPrepareOptions($(divVideo));
                inObj = inObj ? inObj : {};
                if (!inObj.params) inObj.params = {};
                if (!inObj.handlers) inObj.handlers = {};

                // additional parameters
                $.extend( inObj.params, {
                    autoplay: "1"
                } );

                // additional handlers
                $.extend( inObj.handlers, {
                    initComplete: initCompleteHandler
                } );

                // remove image
                $(img).remove();

                // instantiate the OOTB BasicVideoViewer with parameters and modifiers specified by inObj
                viewer = new s7viewers.BasicVideoViewer(inObj).init();


            } else { // if (divVideo.id == "")
                playPauseHandler(icon);
            }
        });
    });
})(document, Granite.$);
