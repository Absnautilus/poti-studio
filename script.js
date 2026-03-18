/* ═══════════════════════════════════════
   POTI STUDIO — script.js
════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Element refs ─────────────────────── */
  const backdrop         = document.getElementById('overlayBackdrop');
  const panel            = document.getElementById('overlayPanel');
  const overlayClose     = document.getElementById('overlayClose');
  const btnAbout         = document.getElementById('btnAbout');
  const btnContact       = document.getElementById('btnContact');
  const productsTrigger  = document.getElementById('productsTrigger');
  const productsDropdown = document.getElementById('productsDropdown');
  const productsWrap     = document.getElementById('productsWrap');

  /* ── State ────────────────────────────── */
  let activePanel  = null;
  let dropdownOpen = false;

  /* ══════════════════════════════════════════
     OVERLAY
  ══════════════════════════════════════════ */

  function openPanel(panelId) {
    if (activePanel) {
      document.getElementById(activePanel).classList.remove('is-active');
    }
    activePanel = panelId;
    document.getElementById(panelId).classList.add('is-active');
    panel.classList.add('is-open');
    backdrop.classList.add('is-open');
    [btnAbout, btnContact].forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.panel === panelId);
    });
  }

  function closePanel() {
    if (activePanel) {
      document.getElementById(activePanel).classList.remove('is-active');
      activePanel = null;
    }
    panel.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    [btnAbout, btnContact].forEach(btn => btn.classList.remove('is-active'));
  }

  btnAbout.addEventListener('click', function (e) {
    e.stopPropagation();
    activePanel === 'panelAbout' ? closePanel() : openPanel('panelAbout');
    closeDropdown();
  });

  btnContact.addEventListener('click', function (e) {
    e.stopPropagation();
    activePanel === 'panelContact' ? closePanel() : openPanel('panelContact');
    closeDropdown();
  });

  overlayClose.addEventListener('click', function (e) {
    e.stopPropagation();
    closePanel();
  });

  /* Clic sul backdrop → chiudi */
  backdrop.addEventListener('click', function () {
    closePanel();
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

  productsTrigger.addEventListener('click', function (e) {
    e.stopPropagation();
    dropdownOpen ? closeDropdown() : openDropdown();
    closePanel();
  });

  /* Hover desktop */
  productsWrap.addEventListener('mouseenter', function () {
    if (window.matchMedia('(hover: hover)').matches) openDropdown();
  });
  productsWrap.addEventListener('mouseleave', function () {
    if (window.matchMedia('(hover: hover)').matches) closeDropdown();
  });

  /* Click outside dropdown */
  document.addEventListener('click', function (e) {
    if (dropdownOpen && !productsWrap.contains(e.target)) {
      closeDropdown();
    }
  });

  /* Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePanel(); closeDropdown(); }
  });

})();
