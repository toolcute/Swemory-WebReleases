(() => {
  const tabs = {
    download: document.getElementById('download'),
    about: document.getElementById('about'),
  };
  const buttons = Array.from(document.querySelectorAll('.nav-btn'));

  function showTab(name) {
    if (!tabs[name]) return;
    Object.entries(tabs).forEach(([key, section]) => {
      if (key === name) {
        section.hidden = false;
        // restart pop animation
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
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => showTab(button.dataset.tab));
  });

  // Hash support (#about) for sharing the About tab directly.
  if (location.hash === '#about') showTab('about');
})();
