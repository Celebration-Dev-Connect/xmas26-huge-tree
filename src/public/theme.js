// The old quick toggle saved a permanent override. Only explicit choices made
// in the footer now opt out of following the browser on subsequent visits.
const pathwayTheme = (() => {
  const key = 'pilgrim-appearance';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let choice = 'system';
  let preview = null;
  let lastSystemDark = system.matches;
  try { choice = normalize(localStorage.getItem(key)); } catch { /* Storage is optional. */ }

  function syncControls() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const button = document.querySelector('[data-act="theme"]');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = preview ? 'Restore preferred theme' : 'Try ' + (dark ? 'light' : 'dark') + ' mode until reload';
    }
    const selector = document.getElementById('theme-choice');
    if (selector) {
      const temporary = selector.querySelector('[value="preview"]');
      if (preview) {
        const label = (dark ? 'Dark' : 'Light') + ' (temporary)';
        if (!temporary) selector.add(new Option(label, 'preview'));
        selector.value = 'preview';
      } else {
        temporary?.remove();
        selector.value = choice;
      }
      selector.options[0].textContent = system.matches ? 'System (dark)' : 'System (light)';
    }
  }

  function apply() {
    lastSystemDark = system.matches;
    document.documentElement.dataset.theme = preview ?? (choice === 'system' ? (system.matches ? 'dark' : 'light') : choice);
    syncControls();
  }

  function select(value) {
    preview = null;
    choice = normalize(value);
    apply();
    try {
      if (choice === 'system') localStorage.removeItem(key);
      else localStorage.setItem(key, choice);
    } catch { /* Keep this tab's choice. */ }
  }

  function restore() {
    preview = null;
    apply();
  }

  // A suspended tab can miss a media change. Keep a temporary preview when
  // returning to the app unless the device actually changed appearance.
  function checkSystem() {
    if (lastSystemDark !== system.matches) restore();
  }

  apply();
  if (system.addEventListener) system.addEventListener('change', checkSystem);
  else system.addListener(checkSystem);
  window.addEventListener('focus', checkSystem);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkSystem();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { choice = normalize(localStorage.getItem(key)); } catch { /* Keep this tab's choice. */ }
      restore();
    } else checkSystem();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = normalize(event.newValue);
      restore();
    }
  });
  return {
    get dark() { return document.documentElement.dataset.theme === 'dark'; },
    syncControls,
    select,
    toggle() {
      preview = preview ? null : this.dark ? 'light' : 'dark';
      apply();
      return preview;
    }
  };
})();
