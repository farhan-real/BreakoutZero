/* Cached DOM element selectors and helper builders */

export function queryDom() {
  return {
    shell: document.getElementById('appshell'),
    canvas: document.getElementById('gamecanvas'),
    touchZone: document.getElementById('touchzone'),
    touchThumb: document.getElementById('touchthumb'),
    btnMenu: document.getElementById('btnmenu'),
    btnPause: document.getElementById('btnpause'),
    btnScore: document.getElementById('btnscore'),
    btnCombo: document.getElementById('btncombo'),
    btnBot: document.getElementById('btnbot'),
    btnFull: document.getElementById('btnfull'),
    hudLevel: document.getElementById('hudlevel'),
    hudScoreVal: document.getElementById('hudscoreval'),
    hudComboVal: document.getElementById('hudcomboval'),
    telemetryBar: document.getElementById('telemetrybar'),
    activePerksRail: document.getElementById('activeperksrail'),
    stagePrompt: document.getElementById('stageprompt'),
    countdownRing: document.getElementById('countdownring'),
    previewBanner: document.getElementById('previewbanner'),
    btnExitPreview: document.getElementById('btnexitpreview'),
    dialog: document.getElementById('maindialog'),
    toastRegion: document.getElementById('toastregion')
  };
}
