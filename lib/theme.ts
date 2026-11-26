export const themeKey = 'frameindex.theme.v1';
export const darkQuery = '(prefers-color-scheme: dark)';

// A saved preference must reach the document before the first paint of a static page.
export const initialThemeScript = `(() => {
  try {
    const theme = localStorage.getItem(${JSON.stringify(themeKey)});
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch {}
})();`;
