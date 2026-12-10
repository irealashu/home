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
  const coarsePointerMql = window.matchMedia('(pointer: coarse)');

  function isValidHostname(hostname) {
    if (!hostname) return false;
    if (hostname === 'localhost') return true;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) return true;
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(hostname);
  }

  function normalizeUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed || /\s/.test(trimmed)) return null;
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(trimmed)
        ? `http://${trimmed}`
        : `https://${trimmed}`);
    try {
      const parsed = new URL(withProto);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      if (!isValidHostname(parsed.hostname)) return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function looksLikeDirectUrl(raw) {
    if (/\s/.test(raw)) return false;
    if (/^https?:\/\//i.test(raw)) return Boolean(normalizeUrl(raw));
    const hostPattern = /^([a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}|localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#].*)?$/i;
    if (!hostPattern.test(raw)) return false;
    return Boolean(normalizeUrl(raw));
  }

  function clearValidityOnInput(inputEl) {
    inputEl.addEventListener('input', () => inputEl.setCustomValidity(''));
  }

  function flagInvalidUrl(inputEl) {
    inputEl.setCustomValidity('Enter a valid URL (e.g. example.com or https://example.com)');
    inputEl.reportValidity();
    inputEl.focus();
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
    if (coarsePointerMql.matches) {
      el.draggable = false;
      return;
    }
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
    el.addEventListener('dragleave', (e) => {
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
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
  const clockEl = document.getElementById('clock');
  const dateLineEl = document.getElementById('dateLine');
  let lastTimeStr = '';
  let lastDateStr = '';

  function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const dateStr = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (timeStr !== lastTimeStr) {
      lastTimeStr = timeStr;
      clockEl.textContent = timeStr;
      clockEl.setAttribute('datetime', now.toISOString());
    }
    if (dateStr !== lastDateStr) {
      lastDateStr = dateStr;
      dateLineEl.textContent = dateStr;
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 2. Search Bar (Google search + direct URL)
  const searchInput = document.getElementById('searchInput');
  if (!coarsePointerMql.matches && document.activeElement === document.body) {
    searchInput.focus({ preventScroll: true });
  }

  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = searchInput.value.trim();
    if (!raw) return;

    if (looksLikeDirectUrl(raw)) {
      const normalized = normalizeUrl(raw);
      if (normalized) {
        window.location.href = normalized;
        return;
      }
    }

    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(raw)}`;
  });

  // 3. Quick Links (drag-and-drop + inline edit + reorder)
  function sanitizeShortcutList(list) {
    if (!Array.isArray(list)) return null;
    const valid = [];
    for (const item of list) {
      if (!item || typeof item.name !== 'string' || typeof item.url !== 'string') continue;
      const name = item.name.trim();
      const url = normalizeUrl(item.url);
      if (name && url) valid.push({ name: name.slice(0, 28), url });
    }
    return valid;
  }

  function loadShortcuts() {
    try {
      const raw = storage.get(STORAGE_KEYS.shortcuts, null);
      if (raw !== null) {
        const parsed = sanitizeShortcutList(JSON.parse(raw));
        if (parsed !== null) return parsed;
      }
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
      if (parsed.hostname === 'localhost' || /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname)) {
        return null;
      }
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

    if (shortcuts.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No quick links yet. Click + Customize to add one.';
      grid.appendChild(empty);
      renderManageList();
      return;
    }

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
        img.width = 19;
        img.height = 19;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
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

    if (shortcuts.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No quick links saved. Use the form above to add one.';
      list.appendChild(empty);
      return;
    }

    shortcuts.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'manage-item';

      if (editingShortcutIdx === idx) {
        const form = document.createElement('form');
        form.className = 'inline-edit-form';

        const row = document.createElement('div');
        row.className = 'inline-edit-row';

        const nameInput = document.createElement('input');
        nameInput.className = 'clay-input-sm';
        nameInput.type = 'text';
        nameInput.value = item.name;
        nameInput.required = true;
        nameInput.maxLength = 28;
        nameInput.placeholder = 'Label';
        nameInput.setAttribute('aria-label', 'Edit label');

        const urlInput = document.createElement('input');
        urlInput.className = 'clay-input-sm';
        urlInput.type = 'text';
        urlInput.inputMode = 'url';
        urlInput.value = item.url;
        urlInput.required = true;
        urlInput.placeholder = 'example.com or https://...';
        urlInput.setAttribute('aria-label', 'Edit URL');
        clearValidityOnInput(urlInput);

        row.append(nameInput, urlInput);

        const actions = document.createElement('div');
        actions.className = 'inline-edit-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'clay-chip-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          editingShortcutIdx = null;
          renderManageList();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'submit';
        saveBtn.className = 'clay-btn clay-btn-accent';
        saveBtn.textContent = 'Save';

        actions.append(cancelBtn, saveBtn);
        form.append(row, actions);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = nameInput.value.trim();
          const url = normalizeUrl(urlInput.value);
          if (!name) {
            nameInput.focus();
            return;
          }
          if (!url) {
            flagInvalidUrl(urlInput);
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
      strong.className = 'manage-name';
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
      upBtn.setAttribute('aria-label', `Move ${item.name} up`);
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => moveShortcut(idx, idx - 1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'mini-move-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Move down';
      downBtn.setAttribute('aria-label', `Move ${item.name} down`);
      downBtn.disabled = idx === shortcuts.length - 1;
      downBtn.addEventListener('click', () => moveShortcut(idx, idx + 1));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'clay-chip-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        editingShortcutIdx = idx;
        renderManageList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'clay-chip-btn danger-text';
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

  const shortcutNameEl = document.getElementById('shortcutName');
  const shortcutUrlEl = document.getElementById('shortcutUrl');
  clearValidityOnInput(shortcutUrlEl);

  document.getElementById('addShortcutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = shortcutNameEl.value.trim();
    const url = normalizeUrl(shortcutUrlEl.value);
    if (!name) {
      shortcutNameEl.focus();
      return;
    }
    if (!url) {
      flagInvalidUrl(shortcutUrlEl);
      return;
    }

    editingShortcutIdx = null;
    shortcuts.push({ name, url });
    saveShortcuts();
    shortcutNameEl.value = '';
    shortcutUrlEl.value = '';
    renderShortcuts();
  });

  // 4. Published Sites (Show Top 4 / Show All + Drag-Reorder + Inline Edit)
  function sanitizeSiteList(list) {
    if (!Array.isArray(list)) return null;
    const valid = [];
    for (const item of list) {
      if (!item || typeof item.name !== 'string' || typeof item.url !== 'string') continue;
      const name = item.name.trim();
      const url = normalizeUrl(item.url);
      if (!name || !url) continue;
      const description = typeof item.description === 'string' && item.description.trim()
        ? item.description.trim().slice(0, 120)
        : 'Published web application';
      valid.push({ name: name.slice(0, 36), url, description });
    }
    return valid;
  }

  function loadPublishedSites() {
    try {
      const raw = storage.get(STORAGE_KEYS.sitesCustom, null);
      if (raw !== null) {
        const custom = sanitizeSiteList(JSON.parse(raw));
        if (custom !== null) return { sites: custom, isCustom: true };
      }
    } catch {}
    return { sites: [...SEED_PUBLISHED_SITES], isCustom: false };
  }

  let { sites: publishedSites, isCustom: sitesCustomized } = loadPublishedSites();
  let sitesExpanded = storage.get(STORAGE_KEYS.sitesExpanded, '0') === '1';
  let editingSiteIdx = null;

  const siteCountPill = document.getElementById('siteCountPill');
  const toggleAllSitesBtn = document.getElementById('toggleAllSitesBtn');
  const resyncSitesBtn = document.getElementById('resyncSitesBtn');
  let resyncTimer = null;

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
      toggleAllSitesBtn.setAttribute('aria-expanded', String(sitesExpanded));
    }

    const visible = sitesExpanded ? publishedSites : publishedSites.slice(0, VISIBLE_SITES_DEFAULT);
    grid.replaceChildren();

    if (visible.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No published sites yet. Click + Customize to add one or sync from GitHub.';
      grid.appendChild(empty);
      renderSiteManageList();
      return;
    }

    visible.forEach((site, idx) => {
      const card = document.createElement('a');
      card.className = 'site-card';
      card.href = site.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      const top = document.createElement('div');
      top.className = 'site-top';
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

    if (publishedSites.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No sites saved. Add one above or click Sync GitHub.';
      list.appendChild(empty);
      return;
    }

    publishedSites.forEach((site, idx) => {
      const li = document.createElement('li');
      li.className = 'manage-item';

      if (editingSiteIdx === idx) {
        const form = document.createElement('form');
        form.className = 'inline-edit-form';

        const row = document.createElement('div');
        row.className = 'inline-edit-row';

        const nameInput = document.createElement('input');
        nameInput.className = 'clay-input-sm';
        nameInput.type = 'text';
        nameInput.value = site.name;
        nameInput.required = true;
        nameInput.maxLength = 36;
        nameInput.placeholder = 'Site name';
        nameInput.setAttribute('aria-label', 'Edit site name');

        const urlInput = document.createElement('input');
        urlInput.className = 'clay-input-sm';
        urlInput.type = 'text';
        urlInput.inputMode = 'url';
        urlInput.value = site.url;
        urlInput.required = true;
        urlInput.placeholder = 'example.com or https://...';
        urlInput.setAttribute('aria-label', 'Edit site URL');
        clearValidityOnInput(urlInput);

        row.append(nameInput, urlInput);

        const descInput = document.createElement('input');
        descInput.className = 'clay-input-sm';
        descInput.type = 'text';
        descInput.value = site.description || '';
        descInput.maxLength = 120;
        descInput.placeholder = 'Short description (optional)';
        descInput.setAttribute('aria-label', 'Edit short description');

        const actions = document.createElement('div');
        actions.className = 'inline-edit-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'clay-chip-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          editingSiteIdx = null;
          renderSiteManageList();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'submit';
        saveBtn.className = 'clay-btn clay-btn-accent';
        saveBtn.textContent = 'Save';

        actions.append(cancelBtn, saveBtn);
        form.append(row, descInput, actions);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = nameInput.value.trim();
          const url = normalizeUrl(urlInput.value);
          const description = descInput.value.trim() || 'Published web application';
          if (!name) {
            nameInput.focus();
            return;
          }
          if (!url) {
            flagInvalidUrl(urlInput);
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
      strong.className = 'manage-name';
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
      upBtn.setAttribute('aria-label', `Move ${site.name} up`);
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => moveSite(idx, idx - 1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'mini-move-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Move down';
      downBtn.setAttribute('aria-label', `Move ${site.name} down`);
      downBtn.disabled = idx === publishedSites.length - 1;
      downBtn.addEventListener('click', () => moveSite(idx, idx + 1));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'clay-chip-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        editingSiteIdx = idx;
        renderSiteManageList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'clay-chip-btn danger-text';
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

  const siteNameEl = document.getElementById('siteNameInput');
  const siteUrlEl = document.getElementById('siteUrlInput');
  const siteDescEl = document.getElementById('siteDescInput');
  clearValidityOnInput(siteUrlEl);

  document.getElementById('addSiteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = siteNameEl.value.trim();
    const url = normalizeUrl(siteUrlEl.value);
    const description = siteDescEl.value.trim() || 'Published web application';
    if (!name) {
      siteNameEl.focus();
      return;
    }
    if (!url) {
      flagInvalidUrl(siteUrlEl);
      return;
    }

    editingSiteIdx = null;
    publishedSites.unshift({ name, url, description });
    saveCustomSites();
    siteNameEl.value = '';
    siteUrlEl.value = '';
    siteDescEl.value = '';
    renderSites();
  });

  function setResyncLabel(label, restoreAfterMs = 0) {
    if (resyncTimer) {
      clearTimeout(resyncTimer);
      resyncTimer = null;
    }
    resyncSitesBtn.textContent = label;
    if (restoreAfterMs > 0) {
      resyncTimer = setTimeout(() => {
        resyncSitesBtn.textContent = 'Sync GitHub';
        resyncTimer = null;
      }, restoreAfterMs);
    }
  }

  async function syncPublishedSites(force = false) {
    if (sitesCustomized && !force) return;
    try {
      const cachedRaw = storage.get(STORAGE_KEYS.sitesCache, null);
      if (cachedRaw && !force) {
        const cached = JSON.parse(cachedRaw);
        const validCached = sanitizeSiteList(cached?.sites);
        if (validCached && validCached.length > 0) {
          publishedSites = validCached;
          renderSites();
          if (Date.now() - cached.ts < 30 * 60 * 1000) return;
        }
      }
    } catch {}

    if (force) {
      resyncSitesBtn.disabled = true;
      setResyncLabel('Syncing…');
    }

    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);
      if (!res.ok) {
        if (force) setResyncLabel('Sync failed', 2400);
        return;
      }
      const repos = await res.json();
      if (!Array.isArray(repos)) {
        if (force) setResyncLabel('Sync failed', 2400);
        return;
      }

      // Abort background overwrite if user customized sites while fetch was in flight
      if (!force && (sitesCustomized || editingSiteIdx !== null)) return;

      const liveSites = repos
        .filter((r) => {
          if (!r || typeof r.name !== 'string') return false;
          if (r.name.toLowerCase() === GITHUB_USER) return false;
          const hp = (r.homepage || '').trim();
          const hasLiveHomepage = /^https?:\/\//i.test(hp) && !/^https?:\/\/github\.com\//i.test(hp);
          return hasLiveHomepage || Boolean(r.has_pages);
        })
        .map((r) => {
          const hp = (r.homepage || '').trim();
          const rawUrl = /^https?:\/\//i.test(hp) && !/^https?:\/\/github\.com\//i.test(hp)
            ? hp
            : `https://${GITHUB_USER}.github.io/${r.name}/`;
          const url = normalizeUrl(rawUrl);
          if (!url) return null;
          return {
            name: formatDisplayTitle(r.name),
            url,
            description: r.description || 'Published web application',
          };
        })
        .filter(Boolean);

      if (liveSites.length > 0) {
        const portIdx = liveSites.findIndex((s) => /irealashu\.in/i.test(s.url));
        if (portIdx > 0) reorderArray(liveSites, portIdx, 0);
        publishedSites = liveSites;
        sitesCustomized = false;
        editingSiteIdx = null;
        storage.remove(STORAGE_KEYS.sitesCustom);
        storage.set(STORAGE_KEYS.sitesCache, JSON.stringify({ ts: Date.now(), sites: liveSites }));
        renderSites();
        if (force) setResyncLabel('Synced', 2000);
      } else if (force) {
        setResyncLabel('No sites found', 2400);
      }
    } catch {
      if (force) setResyncLabel('Offline', 2400);
      renderSites();
    } finally {
      if (force) resyncSitesBtn.disabled = false;
    }
  }

  resyncSitesBtn.addEventListener('click', () => syncPublishedSites(true));
  renderShortcuts();
  renderSites();
  syncPublishedSites(false);

  // 5. 4 Curated Claymorphic Themes
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeRadios = document.querySelectorAll('input[name="theme"]');
  const darkMql = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(theme) {
    if (theme && THEME_SCHEMES[theme]) {
      document.documentElement.dataset.theme = theme;
      if (colorSchemeMeta) colorSchemeMeta.content = THEME_SCHEMES[theme];
      storage.set(STORAGE_KEYS.theme, theme);
    } else {
      delete document.documentElement.dataset.theme;
      if (colorSchemeMeta) colorSchemeMeta.content = 'light dark';
      storage.remove(STORAGE_KEYS.theme);
    }
    syncThemeUI();
  }

  function syncThemeUI() {
    const stored = storage.get(STORAGE_KEYS.theme, null);
    const active = stored && THEME_SCHEMES[stored] ? stored : (darkMql.matches ? 'obsidian' : 'clay');
    if (stored && THEME_SCHEMES[stored]) {
      document.documentElement.dataset.theme = stored;
      if (colorSchemeMeta) colorSchemeMeta.content = THEME_SCHEMES[stored];
    } else {
      delete document.documentElement.dataset.theme;
      if (colorSchemeMeta) colorSchemeMeta.content = 'light dark';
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

  darkMql.addEventListener('change', syncThemeUI);
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.theme) syncThemeUI();
  });
  syncThemeUI();

  // 6. Tabbed Settings Dialog (light-dismiss + keyboard navigation + top-layer exit fallback)
  const settingsDialog = document.getElementById('settingsDialog');
  const tabList = document.querySelector('.dialog-tabs');
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  function selectTab(tabName, moveFocus = false) {
    editingShortcutIdx = null;
    editingSiteIdx = null;
    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active && moveFocus) btn.focus();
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

  tabList.addEventListener('keydown', (e) => {
    const currentIdx = tabBtns.indexOf(document.activeElement);
    if (currentIdx === -1) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabBtns.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabBtns.length) % tabBtns.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabBtns.length - 1;
    if (nextIdx !== -1) {
      e.preventDefault();
      selectTab(tabBtns[nextIdx].dataset.tab, true);
    }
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
    if (!element.open || element.hasAttribute('data-closing')) return;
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
    if (element.open) element.close();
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
    if (!settingsDialog.open) settingsDialog.showModal();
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
    shortcutNameEl.value = '';
    shortcutUrlEl.value = '';
    siteNameEl.value = '';
    siteUrlEl.value = '';
    siteDescEl.value = '';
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
    if (e.ctrlKey || e.metaKey || e.altKey) return;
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
