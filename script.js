/* ═══════════════════════════════════════
   POTI STUDIO — script.js
════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Element refs ──────────────────────── */
  const overlay        = document.getElementById('overlay');
  const overlayClose   = document.getElementById('overlayClose');
  const btnAbout       = document.getElementById('btnAbout');
  const btnContact     = document.getElementById('btnContact');
  const productsTrigger = document.getElementById('productsTrigger');
  const productsDropdown = document.getElementById('productsDropdown');

  /* ── State ──────────────────────────────── */
  let activePanel = null;   // 'panelAbout' | 'panelContact' | null
  let dropdownOpen = false;

  /* ══════════════════════════════════════════
     OVERLAY HELPERS
  ══════════════════════════════════════════ */

  /** Open an overlay panel by its element id */
  function openPanel(panelId) {
    // Hide any currently active panel content
    if (activePanel) {
      document.getElementById(activePanel).classList.remove('is-active');
    }

    activePanel = panelId;
    document.getElementById(panelId).classList.add('is-active');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');

    // Mark the triggering nav button as active
    [btnAbout, btnContact].forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.panel === panelId);
    });
  }

  /** Close the overlay and reset state */
  function closePanel() {
    if (activePanel) {
      document.getElementById(activePanel).classList.remove('is-active');
      activePanel = null;
    }
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');

    [btnAbout, btnContact].forEach(btn => btn.classList.remove('is-active'));
  }

  /* ── Nav button clicks ──────────────────── */
  btnAbout.addEventListener('click', function (e) {
    e.stopPropagation();
    // Toggle: clicking same button again closes
    if (activePanel === 'panelAbout') {
      closePanel();
    } else {
      openPanel('panelAbout');
    }
    closeDropdown();
  });

  btnContact.addEventListener('click', function (e) {
    e.stopPropagation();
    if (activePanel === 'panelContact') {
      closePanel();
    } else {
      openPanel('panelContact');
    }
    closeDropdown();
  });

  /* ── Close button ───────────────────────── */
  overlayClose.addEventListener('click', function (e) {
    e.stopPropagation();
    closePanel();
  });

  /* ── Click outside overlay panel → close ── */
  overlay.addEventListener('click', function (e) {
    // Only close when clicking the dim background, not the panel itself
    const panelEl = activePanel ? document.getElementById(activePanel) : null;
    const closeEl = overlayClose;
    if (
      panelEl && !panelEl.contains(e.target) &&
      !closeEl.contains(e.target)
    ) {
      closePanel();
    }
  });

  /* ── Escape key ─────────────────────────── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closePanel();
      closeDropdown();
    }
  });

  /* ══════════════════════════════════════════
     PRODUCTS DROPDOWN
  ══════════════════════════════════════════ */

  function openDropdown() {
    dropdownOpen = true;
    productsDropdown.classList.add('is-open');
    productsTrigger.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    dropdownOpen = false;
    productsDropdown.classList.remove('is-open');
    productsTrigger.setAttribute('aria-expanded', 'false');
  }

  /* Toggle on trigger click (works for both mouse and touch) */
  productsTrigger.addEventListener('click', function (e) {
    e.stopPropagation();
    dropdownOpen ? closeDropdown() : openDropdown();
    // Close overlay panel if open
    closePanel();
  });

  /* Click outside → close dropdown */
  document.addEventListener('click', function (e) {
    if (
      dropdownOpen &&
      !productsTrigger.contains(e.target) &&
      !productsDropdown.contains(e.target)
    ) {
      closeDropdown();
    }
  });

  /* Hover open/close on desktop */
  const productsWrap = document.getElementById('productsWrap');

  productsWrap.addEventListener('mouseenter', function () {
    // Only use hover on pointer devices
    if (window.matchMedia('(hover: hover)').matches) {
      openDropdown();
    }
  });

  productsWrap.addEventListener('mouseleave', function () {
    if (window.matchMedia('(hover: hover)').matches) {
      closeDropdown();
    }
  });

})();