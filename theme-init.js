(() => {
  let theme = 'dark';

  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    theme = savedTheme === 'light' ? 'light' : 'dark';
  } catch (error) {
    console.warn('Unable to read the saved portfolio theme.', error);
  }

  document.documentElement.dataset.theme = theme;

  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (themeColor) {
    themeColor.content = '#09090A';
  }
})();
