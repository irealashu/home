try {
  const theme = localStorage.getItem('ashu_theme_v1');
  const schemes = { clay: 'light', sand: 'light', obsidian: 'dark', moss: 'dark' };
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (theme && schemes[theme]) {
    document.documentElement.dataset.theme = theme;
    if (meta) meta.content = schemes[theme];
  } else {
    delete document.documentElement.dataset.theme;
    if (meta) meta.content = 'light dark';
  }
} catch (e) {}
