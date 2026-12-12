// Apply the theme before the stylesheet loads, including on a slow connection.
const pathwayTheme = (() => {
  const key = 'pilgrim-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Storage is optional. */ }

  function apply() {
    const dark = choice === 'dark' || (choice !== 'light' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('[data-act="theme"]');
    if (button) button.setAttribute('aria-pressed', String(dark));
  }

  apply();
  system.addEventListener('change', apply);
  return {
    get dark() { return document.documentElement.dataset.theme === 'dark'; },
    toggle() {
      choice = this.dark ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, choice); } catch { /* Keep this tab's choice. */ }
    }
  };
})();
