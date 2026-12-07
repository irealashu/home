(() => {
  'use strict';

  const GITHUB_USER = 'irealashu';
  const VISIBLE_SITES_DEFAULT = 4;
  const STORAGE_KEYS = {
    theme: 'ashu_theme_v1',
    shortcuts: 'ashu_shortcuts_v5',
    sitesCache: 'ashu_published_sites_v1',
    sitesCustom: 'ashu_published_sites_custom_v1',
    sitesExpanded: 'ashu_sites_expanded_v1',
  };

  const THEME_SCHEMES = {
    clay: 'light',
    sand: 'light',
    obsidian: 'dark',
    moss: 'dark',
  };

  const DEFAULT_SHORTCUTS = [
    { name: 'Portfolio', url: 'https://irealashu.in/' },
    { name: 'GitHub', url: 'https://github.com/irealashu?tab=repositories' },
    { name: 'Gmail', url: 'https://mail.google.com/' },
    { name: 'AI Studio', url: 'https://aistudio.google.com/apps?source=user&tag=created-by-you' },
    { name: 'Gemini', url: 'https://gemini.google.com/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/' },
  ];

  const SEED_PUBLISHED_SITES = [
    {
      name: 'Portfolio',
      url: 'https://irealashu.in/',
      description: 'Personal portfolio — Cyber & Digital Risk Advisory.',
    },
    {
      name: 'Astralis Sky',
      url: 'https://irealashu.github.io/Astralis-Sky/',
      description: 'Interactive browser planetarium with real-time star map, planets, and constellations.',
    },
    {
      name: 'CertStudio',
      url: 'https://irealashu.github.io/CertStudio/',
      description: 'Browser-based X.509 certificate generator, decoder, and local PKI CA toolkit.',
    },
    {
      name: 'APK Editor',
      url: 'https://irealashu.github.io/APK-Editor/',
      description: 'Inspect, modify, and rebuild signed Android APKs directly in the browser.',
    },
    {
      name: 'PyW Studio',
      url: 'https://irealashu.github.io/PyW_Studio/',
      description: 'IDE and lifecycle workspace for packaging Python apps into Windows executables.',
    },
    {
      name: 'Subatomic',
      url: 'https://irealashu.github.io/Subatomic/',
      description: 'Interactive Standard Model, elementary particles, and quantum forces explorer.',
    },
    {
      name: 'Excel Toolkit',
      url: 'https://irealashu.github.io/Excel_Toolkit/',
      description: 'Browser-based Excel utilities and spreadsheet helpers.',
    },
    {
      name: 'PDF Toolkit',
      url: 'https://irealashu.github.io/PDF_Toolkit/',
      description: 'Client-side PDF utilities right in the browser.',
    },
    {
      name: 'WebCode',
      url: 'https://irealashu.github.io/WebCode/',
      description: 'Universal in-browser IDE and code playground.',
    },
    {
      name: 'Netvok Tools',
      url: 'https://irealashu.github.io/Netvok-Tools/',
      description: 'IPv4 subnet calculator and networking utility.',
    },
    {
      name: 'Axil',
      url: 'https://irealashu.github.io/Axil/',
      description: 'Keyword-free, zero-dependency language compiling to Linux x86-64 ELF binaries.',
    },
    {
      name: 'Periodic Table',
      url: 'https://irealashu.github.io/Periodic-Table/',
      description: 'Interactive Periodic Table of Elements.',
    },
    {
      name: 'Color Encyclopedia',
      url: 'https://irealashu.github.io/Color-Encyclopedia/',
      description: 'Color reference and visual palette explorer.',
    },
    {
      name: 'CalcMate',
      url: 'https://irealashu.github.io/CalcMate/',
      description: 'Quick web calculator toolkit.',
    },
    {
      name: 'Sudoku',
      url: 'https://irealashu.github.io/Sudoku/',
      description: 'Classic Sudoku puzzle game in HTML, CSS, and JS.',
    },
  ];

  const storage = {
    get(key, fallback = null) {
      try {
        const val = localStorage.getItem(key);
        return val === null ? fallback : val;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {}
    },
  };

  const DRAG_MIME = 'application/x-ashu-reorder';

  function normalizeUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : (/^localhost(:\d+)?(\/|$)/i.test(trimmed) ? `http://${trimmed}` : `https://${trimmed}`);
    try {
      const parsed = new URL(withProto);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function reorderArray(arr, fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= arr.length || toIdx >= arr.length) {
      return false;
    }
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    return true;
  }

  function wireDragReorder(el, group, index, onReorder) {
    el.draggable = true;
    el.addEventListener('dragstart', (e) => {
      el.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.clearData();
      e.dataTransfer.setData(DRAG_MIME, JSON.stringify({ group, index }));
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('is-dragging');
      document.querySelectorAll('.is-drop-target').forEach((n) => n.classList.remove('is-drop-target'));
    });
    el.addEventListener('dragover', (e) => {
      if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      el.classList.add('is-drop-target');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('is-drop-target');
    });
    el.addEventListener('drop', (e) => {
      if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
      e.preventDefault();
      el.classList.remove('is-drop-target');
      try {
        const payload = JSON.parse(e.dataTransfer.getData(DRAG_MIME));
        if (payload.group === group && payload.index !== index) {
          onReorder(payload.index, index);
        }
      } catch {}
    });
  }

  // 1. Live Clock & Date
  function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const dateStr = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const clockEl = document.getElementById('clock');
    clockEl.textContent = timeStr;
    clockEl.setAttribute('datetime', now.toISOString());
    document.getElementById('dateLine').textContent = dateStr;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 2. Search Bar (Google search + direct URL)
  const searchInput = document.getElementById('searchInput');

  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = searchInput.value.trim();
    if (!raw) return;

    if (/^https?:\/\//i.test(raw)) {
      window.location.href = raw;
      return;
    }
    if (/^[a-z0-9-]+(\.[a-z]{2,})(\/.*)?$/i.test(raw) || /^localhost(:\d+)?(\/.*)?$/i.test(raw)) {
      const protocol = /^localhost/i.test(raw) ? 'http://' : 'https://';
      window.location.href = protocol + raw;
      return;
    }

    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(raw)}`;
  });

  // 3. Quick Links (drag-and-drop + inline edit + reorder)
  function loadShortcuts() {
    try {
      const parsed = JSON.parse(storage.get(STORAGE_KEYS.shortcuts, 'null'));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
    return [...DEFAULT_SHORTCUTS];
  }

  let shortcuts = loadShortcuts();
  let editingShortcutIdx = null;

  function saveShortcuts() {
    storage.set(STORAGE_KEYS.shortcuts, JSON.stringify(shortcuts));
  }

  function getFaviconUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname === 'localhost') return null;
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=32`;
    } catch {
      return null;
    }
  }

  function moveShortcut(fromIdx, toIdx) {
    if (!reorderArray(shortcuts, fromIdx, toIdx)) return;
    editingShortcutIdx = null;
    saveShortcuts();
    renderShortcuts();
  }

  function renderShortcuts() {
    const grid = document.getElementById('shortcutsGrid');
    grid.replaceChildren();

    shortcuts.forEach((item, idx) => {
      const a = document.createElement('a');
      a.className = 'shortcut-card';
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const badge = document.createElement('span');
      badge.className = 'shortcut-badge';

      const favicon = getFaviconUrl(item.url);
      if (favicon) {
        const img = document.createElement('img');
        img.src = favicon;
        img.alt = '';
        img.width = 18;
        img.height = 18;
        img.loading = 'lazy';
        img.draggable = false;
        img.addEventListener('error', () => {
          badge.textContent = item.name.slice(0, 2).toUpperCase();
        });
        badge.appendChild(img);
      } else {
        badge.textContent = item.name.slice(0, 2).toUpperCase();
      }

      const label = document.createElement('span');
      label.className = 'shortcut-label';
      label.textContent = item.name;

      a.append(badge, label);
      wireDragReorder(a, 'shortcuts', idx, moveShortcut);
      grid.appendChild(a);
    });

    renderManageList();
  }

  function renderManageList() {
    const list = document.getElementById('shortcutManageList');
    list.replaceChildren();
    shortcuts.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'manage-item';

      if (editingShortcutIdx === idx) {
        const form = document.createElement('form');
        form.className = 'inline-edit-form';

        const row = document.createElement('div');
        row.className = 'inline-edit-row';

        const nameInput = document.createElement('input');
        nameInput.className = 'neu-input-sm';
        nameInput.type = 'text';
        nameInput.value = item.name;
        nameInput.required = true;
        nameInput.maxLength = 28;
        nameInput.placeholder = 'Label';

        const urlInput = document.createElement('input');
        urlInput.className = 'neu-input-sm';
        urlInput.type = 'text';
        urlInput.inputMode = 'url';
        urlInput.value = item.url;
        urlInput.required = true;
        urlInput.placeholder = 'example.com or https://...';

        row.append(nameInput, urlInput);

        const actions = document.createElement('div');
        actions.className = 'inline-edit-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'text-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          editingShortcutIdx = null;
          renderManageList();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'submit';
        saveBtn.className = 'neu-btn neu-btn-accent';
        saveBtn.textContent = 'Save';

        actions.append(cancelBtn, saveBtn);
        form.append(row, actions);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = nameInput.value.trim();
          const url = normalizeUrl(urlInput.value);
          if (!name || !url) {
            urlInput.focus();
            return;
          }
          shortcuts[idx] = { name, url };
          editingShortcutIdx = null;
          saveShortcuts();
          renderShortcuts();
        });

        li.appendChild(form);
        list.appendChild(li);
        return;
      }

      const meta = document.createElement('div');
      meta.className = 'manage-meta';
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      const urlSpan = document.createElement('span');
      urlSpan.className = 'manage-url';
      urlSpan.textContent = formatDisplayDomain(item.url);
      meta.append(strong, urlSpan);

      const actions = document.createElement('div');
      actions.className = 'manage-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'mini-move-btn';
      upBtn.textContent = '↑';
      upBtn.title = 'Move up';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => moveShortcut(idx, idx - 1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'mini-move-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Move down';
      downBtn.disabled = idx === shortcuts.length - 1;
      downBtn.addEventListener('click', () => moveShortcut(idx, idx + 1));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'text-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        editingShortcutIdx = idx;
        renderManageList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'text-btn danger-text';
      delBtn.textContent = '×';
      delBtn.title = 'Remove';
      delBtn.setAttribute('aria-label', `Remove ${item.name}`);
      delBtn.addEventListener('click', () => {
        shortcuts.splice(idx, 1);
        editingShortcutIdx = null;
        saveShortcuts();
        renderShortcuts();
      });

      actions.append(upBtn, downBtn, editBtn, delBtn);
      li.append(meta, actions);
      wireDragReorder(li, 'shortcuts-list', idx, moveShortcut);
      list.appendChild(li);
    });
  }

  document.getElementById('addShortcutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('shortcutName');
    const urlInput = document.getElementById('shortcutUrl');
    const name = nameInput.value.trim();
    const url = normalizeUrl(urlInput.value);
    if (!name || !url) {
      urlInput.focus();
      return;
    }

    shortcuts.push({ name, url });
    saveShortcuts();
    nameInput.value = '';
    urlInput.value = '';
    renderShortcuts();
  });

  // 4. Published Sites (Show Top 8 / Show All + Drag-Reorder + Inline Edit)
  function loadPublishedSites() {
    try {
      const custom = JSON.parse(storage.get(STORAGE_KEYS.sitesCustom, 'null'));
      if (Array.isArray(custom)) return { sites: custom, isCustom: true };
    } catch {}
    return { sites: [...SEED_PUBLISHED_SITES], isCustom: false };
  }

  let { sites: publishedSites, isCustom: sitesCustomized } = loadPublishedSites();
  let sitesExpanded = storage.get(STORAGE_KEYS.sitesExpanded, '0') === '1';
  let editingSiteIdx = null;

  const siteCountPill = document.getElementById('siteCountPill');
  const toggleAllSitesBtn = document.getElementById('toggleAllSitesBtn');

  function saveCustomSites() {
    sitesCustomized = true;
    storage.set(STORAGE_KEYS.sitesCustom, JSON.stringify(publishedSites));
  }

  function formatDisplayTitle(rawName) {
    return rawName.replace(/[_-]+/g, ' ');
  }

  function formatDisplayDomain(url) {
    try {
      const u = new URL(url);
      const path = u.pathname === '/' ? '' : u.pathname.replace(/\/$/, '');
      return u.hostname + path;
    } catch {
      return url;
    }
  }

  function moveSite(fromIdx, toIdx) {
    if (!reorderArray(publishedSites, fromIdx, toIdx)) return;
    editingSiteIdx = null;
    saveCustomSites();
    renderSites();
  }

  function renderSites() {
    const grid = document.getElementById('sitesGrid');
    const total = publishedSites.length;
    siteCountPill.textContent = String(total);

    const hasMore = total > VISIBLE_SITES_DEFAULT;
    toggleAllSitesBtn.hidden = !hasMore;
    if (hasMore) {
      toggleAllSitesBtn.textContent = sitesExpanded
        ? 'Show less'
        : `Show all (${total})`;
    }

    const visible = sitesExpanded ? publishedSites : publishedSites.slice(0, VISIBLE_SITES_DEFAULT);
    grid.replaceChildren();

    visible.forEach((site, idx) => {
      const card = document.createElement('a');
      card.className = 'site-card';
      card.href = site.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      const top = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'site-head';

      const title = document.createElement('h3');
      title.className = 'site-title';
      title.textContent = site.name;

      const arrow = document.createElement('span');
      arrow.className = 'site-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      head.append(title, arrow);

      const desc = document.createElement('p');
      desc.className = 'site-desc';
      desc.textContent = site.description || 'Published web application';
      top.append(head, desc);

      const domain = document.createElement('div');
      domain.className = 'site-domain';
      domain.textContent = formatDisplayDomain(site.url);

      card.append(top, domain);
      wireDragReorder(card, 'sites', idx, moveSite);
      grid.appendChild(card);
    });

    renderSiteManageList();
  }

  toggleAllSitesBtn.addEventListener('click', () => {
    sitesExpanded = !sitesExpanded;
    storage.set(STORAGE_KEYS.sitesExpanded, sitesExpanded ? '1' : '0');
    renderSites();
  });

  function renderSiteManageList() {
    const list = document.getElementById('siteManageList');
    list.replaceChildren();
    publishedSites.forEach((site, idx) => {
      const li = document.createElement('li');
      li.className = 'manage-item';

      if (editingSiteIdx === idx) {
        const form = document.createElement('form');
        form.className = 'inline-edit-form';

        const row = document.createElement('div');
        row.className = 'inline-edit-row';

        const nameInput = document.createElement('input');
        nameInput.className = 'neu-input-sm';
        nameInput.type = 'text';
        nameInput.value = site.name;
        nameInput.required = true;
        nameInput.maxLength = 36;
        nameInput.placeholder = 'Site name';

        const urlInput = document.createElement('input');
        urlInput.className = 'neu-input-sm';
        urlInput.type = 'text';
        urlInput.inputMode = 'url';
        urlInput.value = site.url;
        urlInput.required = true;
        urlInput.placeholder = 'example.com or https://...';

        row.append(nameInput, urlInput);

        const descInput = document.createElement('input');
        descInput.className = 'neu-input-sm';
        descInput.type = 'text';
        descInput.value = site.description || '';
        descInput.maxLength = 120;
        descInput.placeholder = 'Short description (optional)';

        const actions = document.createElement('div');
        actions.className = 'inline-edit-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'text-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          editingSiteIdx = null;
          renderSiteManageList();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'submit';
        saveBtn.className = 'neu-btn neu-btn-accent';
        saveBtn.textContent = 'Save';

        actions.append(cancelBtn, saveBtn);
        form.append(row, descInput, actions);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = nameInput.value.trim();
          const url = normalizeUrl(urlInput.value);
          const description = descInput.value.trim() || 'Published web application';
          if (!name || !url) {
            urlInput.focus();
            return;
          }
          publishedSites[idx] = { name, url, description };
          editingSiteIdx = null;
          saveCustomSites();
          renderSites();
        });

        li.appendChild(form);
        list.appendChild(li);
        return;
      }

      const meta = document.createElement('div');
      meta.className = 'manage-meta';
      const strong = document.createElement('strong');
      strong.textContent = site.name;
      const urlSpan = document.createElement('span');
      urlSpan.className = 'manage-url';
      urlSpan.textContent = formatDisplayDomain(site.url);
      meta.append(strong, urlSpan);

      const actions = document.createElement('div');
      actions.className = 'manage-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'mini-move-btn';
      upBtn.textContent = '↑';
      upBtn.title = 'Move up';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => moveSite(idx, idx - 1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'mini-move-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Move down';
      downBtn.disabled = idx === publishedSites.length - 1;
      downBtn.addEventListener('click', () => moveSite(idx, idx + 1));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'text-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        editingSiteIdx = idx;
        renderSiteManageList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'text-btn danger-text';
      delBtn.textContent = '×';
      delBtn.title = 'Remove';
      delBtn.setAttribute('aria-label', `Remove ${site.name}`);
      delBtn.addEventListener('click', () => {
        publishedSites.splice(idx, 1);
        editingSiteIdx = null;
        saveCustomSites();
        renderSites();
      });

      actions.append(upBtn, downBtn, editBtn, delBtn);
      li.append(meta, actions);
      wireDragReorder(li, 'sites-list', idx, moveSite);
      list.appendChild(li);
    });
  }

  document.getElementById('addSiteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('siteNameInput');
    const urlInput = document.getElementById('siteUrlInput');
    const descInput = document.getElementById('siteDescInput');
    const name = nameInput.value.trim();
    const url = normalizeUrl(urlInput.value);
    const description = descInput.value.trim() || 'Published web application';
    if (!name || !url) {
      urlInput.focus();
      return;
    }

    publishedSites.unshift({ name, url, description });
    saveCustomSites();
    nameInput.value = '';
    urlInput.value = '';
    descInput.value = '';
    renderSites();
  });

  async function syncPublishedSites(force = false) {
    if (sitesCustomized && !force) return;
    try {
      const cachedRaw = storage.get(STORAGE_KEYS.sitesCache, null);
      if (cachedRaw && !force) {
        const cached = JSON.parse(cachedRaw);
        if (Array.isArray(cached.sites) && cached.sites.length > 0) {
          publishedSites = cached.sites;
          renderSites();
          if (Date.now() - cached.ts < 30 * 60 * 1000) return;
        }
      }
    } catch {}

    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);
      if (!res.ok) return;
      const repos = await res.json();

      const liveSites = repos
        .filter((r) => {
          if (r.name.toLowerCase() === GITHUB_USER) return false;
          const hp = (r.homepage || '').trim();
          const hasLiveHomepage = /^https?:\/\//i.test(hp) && !/^https?:\/\/github\.com\//i.test(hp);
          return hasLiveHomepage || Boolean(r.has_pages);
        })
        .map((r) => {
          const hp = (r.homepage || '').trim();
          const url = /^https?:\/\//i.test(hp) && !/^https?:\/\/github\.com\//i.test(hp)
            ? hp
            : `https://${GITHUB_USER}.github.io/${r.name}/`;
          return {
            name: formatDisplayTitle(r.name),
            url,
            description: r.description || 'Published web application',
          };
        });

      if (liveSites.length > 0) {
        // Keep primary portfolio site first so it stays in the default 4
        const portIdx = liveSites.findIndex((s) => /irealashu\.in/i.test(s.url));
        if (portIdx > 0) reorderArray(liveSites, portIdx, 0);
        publishedSites = liveSites;
        sitesCustomized = false;
        storage.remove(STORAGE_KEYS.sitesCustom);
        storage.set(STORAGE_KEYS.sitesCache, JSON.stringify({ ts: Date.now(), sites: liveSites }));
        renderSites();
      }
    } catch {
      renderSites();
    }
  }

  document.getElementById('resyncSitesBtn').addEventListener('click', () => syncPublishedSites(true));
  renderShortcuts();
  renderSites();
  syncPublishedSites(false);

  // 5. 4 Curated Neumorphic Themes
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeRadios = document.querySelectorAll('input[name="theme"]');
  const darkMql = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(theme) {
    if (theme && THEME_SCHEMES[theme]) {
      document.documentElement.dataset.theme = theme;
      colorSchemeMeta.content = THEME_SCHEMES[theme];
      storage.set(STORAGE_KEYS.theme, theme);
    } else {
      delete document.documentElement.dataset.theme;
      colorSchemeMeta.content = 'light dark';
      storage.remove(STORAGE_KEYS.theme);
    }
    syncThemeUI();
  }

  function syncThemeUI() {
    const stored = storage.get(STORAGE_KEYS.theme, null);
    const active = stored && THEME_SCHEMES[stored] ? stored : (darkMql.matches ? 'obsidian' : 'clay');
    if (stored && THEME_SCHEMES[stored]) {
      document.documentElement.dataset.theme = stored;
      colorSchemeMeta.content = THEME_SCHEMES[stored];
    } else {
      delete document.documentElement.dataset.theme;
      colorSchemeMeta.content = 'light dark';
    }
    themeRadios.forEach((r) => {
      r.checked = r.value === active;
    });
  }

  themeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) applyTheme(radio.value);
    });
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.theme) syncThemeUI();
  });
  syncThemeUI();

  // 6. Tabbed Settings Dialog (light-dismiss + top-layer exit animation fallback)
  const settingsDialog = document.getElementById('settingsDialog');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function selectTab(tabName) {
    editingShortcutIdx = null;
    editingSiteIdx = null;
    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    tabPanels.forEach((panel) => {
      const active = panel.dataset.panel === tabName;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectTab(btn.dataset.tab));
  });

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
  }

  async function closeTopLayer(element) {
    if (!supportsTopLayerExit()) {
      element.setAttribute('data-closing', '');
      const animations = element.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 2000)),
        ]);
      }
      if (!element.hasAttribute('data-closing')) return;
      element.removeAttribute('data-closing');
    }
    element.close();
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    settingsDialog.addEventListener('click', (event) => {
      if (event.target !== settingsDialog) return;
      const rect = settingsDialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) closeTopLayer(settingsDialog);
    });
  }

  settingsDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(settingsDialog);
  });

  function openSettings(tab = 'themes') {
    syncThemeUI();
    selectTab(tab);
    renderManageList();
    renderSiteManageList();
    settingsDialog.showModal();
  }

  document.getElementById('openSettingsBtn').addEventListener('click', () => openSettings('themes'));
  document.getElementById('manageShortcutsBtn').addEventListener('click', () => openSettings('links'));
  document.getElementById('manageSitesBtn').addEventListener('click', () => openSettings('sites'));
  document.getElementById('closeSettingsBtn').addEventListener('click', () => closeTopLayer(settingsDialog));
  document.getElementById('doneSettingsBtn').addEventListener('click', () => closeTopLayer(settingsDialog));

  document.getElementById('resetDefaultsBtn').addEventListener('click', () => {
    shortcuts = [...DEFAULT_SHORTCUTS];
    publishedSites = [...SEED_PUBLISHED_SITES];
    sitesCustomized = false;
    sitesExpanded = false;
    editingShortcutIdx = null;
    editingSiteIdx = null;
    storage.remove(STORAGE_KEYS.shortcuts);
    storage.remove(STORAGE_KEYS.sitesCustom);
    storage.remove(STORAGE_KEYS.sitesCache);
    storage.remove(STORAGE_KEYS.sitesExpanded);
    applyTheme(null);
    renderShortcuts();
    renderSites();
  });

  // 7. Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || settingsDialog.open) return;
    if (e.key === '/') {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    } else if (e.key === ',') {
      e.preventDefault();
      openSettings('themes');
    }
  });
})();
