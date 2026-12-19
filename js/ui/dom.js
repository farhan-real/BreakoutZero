/* Cached DOM element selectors */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function queryDom() {
    return {
      shell: document.getElementById('appshell'),
      canvas: document.getElementById('gamecanvas'),
      btnMenu: document.getElementById('btnmenu'),
      btnScore: document.getElementById('btnscore'),
      hudLevel: document.getElementById('hudlevel'),
      hudStats: document.getElementById('hudstats'),
      hudScoreVal: document.getElementById('hudscoreval'),
      countdownRing: document.getElementById('countdownring'),
      pauseLabel: document.getElementById('pauselabel'),
      previewBanner: document.getElementById('previewbanner'),
      btnExitPreview: document.getElementById('btnexitpreview'),
      dialog: document.getElementById('maindialog'),
      toastRegion: document.getElementById('toastregion')
    };
  }

  Object.assign(BZ, { queryDom });
})();
