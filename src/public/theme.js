// Apply the theme before the stylesheet loads, including on a slow connection.
const pathwayTheme = (() => {
  const key = 'pilgrim-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let choice = 'system';
  try { choice = normalize(localStorage.getItem(key)); } catch { /* Storage is optional. */ }

  function apply() {
    const dark = choice === 'system' ? system.matches : choice === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('[data-act="theme"]');
    if (button) button.setAttribute('aria-pressed', String(dark));
    const selector = document.getElementById('theme-choice');
    if (selector) selector.value = choice;
  }

  function select(value) {
    choice = normalize(value);
    apply();
    try {
      if (choice === 'system') localStorage.removeItem(key);
      else localStorage.setItem(key, choice);
    } catch { /* Keep this tab's choice. */ }
  }

  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = normalize(event.newValue);
      apply();
    }
  });
  return {
    get dark() { return document.documentElement.dataset.theme === 'dark'; },
    get preference() { return choice; },
    select,
    toggle() { select(this.dark ? 'light' : 'dark'); }
  };
})();
