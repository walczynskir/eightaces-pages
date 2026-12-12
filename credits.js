(function () {
  'use strict';
  const language = document.documentElement.lang;
  const pl = Object.fromEntries([...document.querySelectorAll('[data-gc-credits-content] [data-text]')].map(node=>[node.dataset.text,node.textContent]));
  const en = {
    components:'Third-party libraries', none:'None — the app does not use additional libraries.', own:'The solitaire engine and interface are original parts of this project. The app uses system fonts; no third-party libraries or font files are bundled.', license:'Application license', licenseNote:'No license has been selected for the original application code yet. Public access to the game does not grant a license to the code.'
  };
  function render() {
    document.documentElement.lang = language;

    for (const node of document.querySelectorAll('[data-gc-credits-content] [data-text]')) node.textContent = (language === 'pl' ? pl : en)[node.dataset.text];
    DominoI18n.apply(document.querySelector('[data-gc-credits-content]'), language);
  }
  render();
})();
