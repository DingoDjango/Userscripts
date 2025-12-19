// ==UserScript==
// @name         Twitch Auto Mute Once (Button Click)
// @namespace    http://tampermonkey.net/
// @version      1.6
// @description  Click the mute button once when the channel page player loads
// @match        https://www.twitch.tv/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  let mutedAlready = false;

  function tryMute() {
    if (mutedAlready) return;

    // Find the mute button by its label text
    const muteBtn = [...document.querySelectorAll('[data-a-target="tw-core-button-label-text"]')]
      .find(el => el.textContent.trim().toLowerCase() === "mute");

    if (muteBtn) {
      // The clickable element is the parent <button>
      const button = muteBtn.closest('button');
      if (button) {
        button.click();
        mutedAlready = true;
        console.log("Twitch AutoMute: clicked mute button once");
      }
    }
  }

  // Run once after load
  window.addEventListener("load", () => {
    setTimeout(tryMute, 1500);
  });

  // Watch for player overlay being added (SPA navigation)
  const observer = new MutationObserver(() => {
    tryMute();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Also rescan after Twitch SPA navigation events
  const origPushState = history.pushState;
  history.pushState = function () {
    const ret = origPushState.apply(this, arguments);
    setTimeout(tryMute, 1000);
    return ret;
  };
  window.addEventListener('popstate', () => setTimeout(tryMute, 1000));
})();
