// /news-redirect/?id=<key> — the counted short link.
//
// Why this exists: a link handed straight to a PDF or a third-party page fires
// no GA4 hit on amirulcyber.com, so a share passed around WhatsApp or X cannot
// be counted. This page is what the reader loads; it records the open and then
// forwards to the real target in _data/redirects.yml.
//
// Two layers of measurement, on purpose:
//   1. The automatic GA4 page_view for /news-redirect/?id=123 (page_location
//      keeps the query string) — works with no GTM change at all.
//   2. A `news_redirect` event pushed to the dataLayer with redirect_id,
//      redirect_target, and redirect_title. That needs a matching GTM trigger
//      and GA4 event tag (Custom Event = news_redirect) to be recorded.
//      Until that tag exists, eventCallback never fires and the hard cap below
//      does the leaving.
//
// The target table arrives as JSON in #news-redirect-map, so adding a link is a
// YAML edit, never a change to this file.

(function () {
  'use strict';

  // gtm.js is loaded immediately on this page (see gtm-head.html). Stop waiting
  // for it after this: an ad-blocked or hung container must not hold the reader.
  var GTM_SETTLE_CAP_MS = 1500;
  // Longest we wait for the GA4 tag's eventCallback before leaving anyway.
  var EVENT_CALLBACK_CAP_MS = 900;
  // Grace for the queued hit to leave the browser before the navigation.
  var LEAVE_DELAY_MS = 250;

  var mapEl = document.getElementById('news-redirect-map');
  var titleEl = document.getElementById('news-redirect-title');
  var statusEl = document.getElementById('news-redirect-status');
  var hintEl = document.getElementById('news-redirect-hint');
  var linkEl = document.getElementById('news-redirect-link');

  var targets = {};
  try {
    targets = JSON.parse((mapEl && mapEl.textContent) || '{}') || {};
  } catch (err) {
    targets = {};
  }

  var id = (new URLSearchParams(window.location.search).get('id') || '').trim();
  var entry = Object.prototype.hasOwnProperty.call(targets, id) ? targets[id] : null;
  var url = entry && typeof entry.url === 'string' ? entry.url : '';

  // The table is hand-edited YAML, so refuse anything that is not http(s)
  // rather than handing a javascript: URL to location.replace.
  if (url && !/^https?:\/\//i.test(url)) url = '';

  function setText(el, value) {
    if (el) el.textContent = value;
  }

  if (!url) {
    setText(titleEl, id ? 'That link is not active' : 'No link specified');
    setText(
      statusEl,
      id
        ? 'The id "' + id + '" is not in the redirect table. Check the link you were given.'
        : 'This page forwards short links of the form /news-redirect/?id=<key>.'
    );
    if (linkEl) {
      linkEl.textContent = 'Browse the blog';
      linkEl.hidden = false;
    }
    return;
  }

  var label = entry.title ? String(entry.title) : url;
  setText(titleEl, 'Redirecting you now…');
  setText(statusEl, label);
  if (linkEl) {
    linkEl.href = url;
    // The URL is its own clickable text: if the forward stalls, the reader
    // still has somewhere to go without waiting for the script.
    linkEl.textContent = url;
    linkEl.hidden = false;
  }
  if (hintEl) hintEl.hidden = false;

  var left = false;
  function leave() {
    if (left) return;
    left = true;
    setTimeout(function () {
      window.location.replace(url);
    }, LEAVE_DELAY_MS);
  }

  function record(containerUp) {
    var dataLayer = (window.dataLayer = window.dataLayer || []);
    dataLayer.push({
      event: 'news_redirect',
      redirect_id: id,
      redirect_target: url,
      redirect_title: label,
      eventCallback: leave,
      eventTimeout: EVENT_CALLBACK_CAP_MS
    });
    // With no container, or none listening for news_redirect, eventCallback
    // never runs — and when the container itself failed there is nothing to
    // flush, so leave at once instead of holding a blank page open.
    setTimeout(leave, containerUp ? EVENT_CALLBACK_CAP_MS : 0);
  }

  if (window.__gtmSettled) {
    record(window.__gtmSettled === 'load');
  } else {
    var started = false;
    function once() {
      if (started) return;
      started = true;
      record(window.__gtmSettled === 'load');
    }
    document.addEventListener('gtm:settled', once);
    setTimeout(once, GTM_SETTLE_CAP_MS);
  }
})();
