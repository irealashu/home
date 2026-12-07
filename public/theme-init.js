try {
  const theme = localStorage.getItem('ashu_theme_v1');
  const schemes = { clay: 'light', sand: 'light', obsidian: 'dark', moss: 'dark' };
  if (theme && schemes[theme]) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="color-scheme"]').content = schemes[theme];
  } else {
    document.querySelector('meta[name="color-scheme"]').content = 'light dark';
  }
} catch (e) {}
