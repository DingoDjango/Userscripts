// ==UserScript==
// @name         Twitch Auto Mute (video-level)
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Always mute Twitch live player by forcing HTML5 video muted/volume=0
// @match        https://www.twitch.tv/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Re-apply mute to any video element we can find
  function muteAllVideos() {
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      try {
        // Force mute and lock it in
        v.muted = true;
        v.volume = 0;

        // If Twitch or ads try to unmute, put it back
        v.addEventListener('volumechange', () => {
          if (v.volume > 0 || !v.muted) {
            v.muted = true;
            v.volume = 0;
          }
        }, { passive: true });

        v.addEventListener('play', () => {
          v.muted = true;
          v.volume = 0;
        }, { passive: true });
      } catch (e) {}
    }
  }

  // Mute on key lifecycle points
  const applyMuteRepeatedly = () => {
    muteAllVideos();
  };

  // Run early and repeatedly for SPA transitions and dynamic player mounts
  const startInterval = () => {
    // Fast retries initially, then slower
    let count = 0;
    const interval = setInterval(() => {
      applyMuteRepeatedly();
      count++;
      if (count > 150) { // ~30s at 200ms, then stop
        clearInterval(interval);
      }
    }, 200);
  };

  // Observe DOM for added video nodes
  const observer = new MutationObserver((muts) => {
    for (const m of muts) {
      for (const node of m.addedNodes || []) {
        if (node && (node.tagName === 'VIDEO' || (node.querySelector && node.querySelector('video')))) {
          muteAllVideos();
        }
      }
    }
  });

  // Kick off on document start and when DOM is ready
  startInterval();
  document.addEventListener('DOMContentLoaded', () => {
    muteAllVideos();
    observer.observe(document.documentElement || document.body, { childList: true, subtree: true });
  });

  // Also handle SPA navigations (Twitch uses history API)
  window.addEventListener('popstate', startInterval);
  const origPushState = history.pushState;
  history.pushState = function () {
    const ret = origPushState.apply(this, arguments);
    startInterval();
    return ret;
  };
})();
