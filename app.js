(() => {
  const tabs = {
    download: document.getElementById('download'),
    changelog: document.getElementById('changelog'),
    about: document.getElementById('about'),
  };
  const buttons = Array.from(document.querySelectorAll('.nav-btn'));
  const listEl = document.getElementById('changelog-list');
  const statusEl = document.getElementById('changelog-status');
  const API_URLS = [
    'https://swemory.tailf08c43.ts.net/api/changelog',
    'https://swemory.rf.gd/api/changelog',
  ];
  const FALLBACK = [
    {
      version: '2.5',
      title: 'Solar Linear, тактильность и порядок',
      body: '• Все иконки переведены на Solar Icons Linear (1.9)\n• Тактильные нажатия: кнопки и карточки мягко откликаются\n• Док-бар: удержание и свайп для переключения экранов\n• #DevLarp доскролливается до конца, исправлены отступы магазина и «Моих безделушек»\n• MemoryCam: кнопка съёмки больше не сжимается\n• Уведомление об обновлении ведёт на сайт Swemory',
      created_at: 1798138800000,
    },
    {
      version: '2.4',
      title: 'Кролы, Серии и карта выпадения',
      body: '• Новый баннер «Кролы» и коллекция «Серийные»\n• Экран «Серии» с ежедневными наградами и подарками\n• Новая анимация выпадения карты\n• #DevLarp: индикатор новых постов\n• +100 монет всем аккаунтам',
      created_at: 1798052400000,
    },
  ];
  let changelogLoading = false;

  function showTab(name) {
    if (!tabs[name]) return;
    Object.entries(tabs).forEach(([key, section]) => {
      if (key === name) {
        section.hidden = false;
        section.classList.remove('pop');
        void section.offsetWidth;
        section.classList.add('pop');
      } else {
        section.hidden = true;
      }
    });
    buttons.forEach((button) => {
      const active = button.dataset.tab === name;
      button.classList.toggle('active', active);
      button.setAttribute('aria-current', active ? 'page' : 'false');
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (name === 'changelog') loadChangelog();
  }

  function formatDate(ms) {
    if (!ms) return '';
    try {
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(Number(ms)));
    } catch (e) {
      return '';
    }
  }

  function renderChangelog(entries, isFallback) {
    if (!listEl) return;
    listEl.innerHTML = '';
    if (!Array.isArray(entries) || entries.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'changelog-empty';
      empty.textContent = 'Пока нет записей в ченжлоге.';
      listEl.appendChild(empty);
      return;
    }
    entries.forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'changelog-card';

      const head = document.createElement('div');
      head.className = 'changelog-head';
      if (entry.version) {
        const version = document.createElement('span');
        version.className = 'changelog-version';
        version.textContent = 'v' + entry.version;
        head.appendChild(version);
      }
      const date = document.createElement('span');
      date.className = 'changelog-date';
      date.textContent = formatDate(entry.updated_at || entry.created_at);
      head.appendChild(date);
      card.appendChild(head);

      const title = document.createElement('h2');
      title.className = 'changelog-title';
      title.textContent = entry.title || '';
      card.appendChild(title);

      const body = document.createElement('div');
      body.className = 'changelog-body';
      body.textContent = entry.body || '';
      card.appendChild(body);

      listEl.appendChild(card);
    });
    if (isFallback && statusEl) {
      statusEl.remove();
    }
  }

  async function loadChangelog() {
    if (changelogLoading || !listEl) return;
    changelogLoading = true;
    if (statusEl) statusEl.textContent = 'Загружаем изменения…';
    for (const url of API_URLS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        clearTimeout(timer);
        if (!response.ok) continue;
        const data = await response.json();
        if (data && Array.isArray(data.entries)) {
          renderChangelog(data.entries, false);
          changelogLoading = false;
          return;
        }
      } catch (e) {
        clearTimeout(timer);
      }
    }
    changelogLoading = false;
    renderChangelog(FALLBACK, true);
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => showTab(button.dataset.tab));
  });

  if (location.hash === '#about') showTab('about');
  else if (location.hash === '#changelog') showTab('changelog');
})();
