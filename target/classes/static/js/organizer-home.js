(() => {
    const main = document.querySelector('.main-content');
    if (window.self !== window.top) {
        document.querySelector('.sidebar').hidden = true;
        main.querySelector('.top-bar').hidden = true;
        return;
    }

    const embeddedLinks = Array.from(document.querySelectorAll('.sidebar-menu a[data-embedded-page]'));
    const sectionLink = document.querySelector('.sidebar-menu a.active');
    const content = main.querySelector('.content-body');
    const panel = document.createElement('div');
    panel.className = 'dashboard-home';
    const frame = document.createElement('iframe');
    panel.append(frame);
    main.append(panel);

    function updateView() {
        const activeLink = embeddedLinks.find(link => link.hash === window.location.hash && link !== sectionLink);
        const viewingEmbeddedPage = Boolean(activeLink);
        content.hidden = viewingEmbeddedPage;
        panel.classList.toggle('active', viewingEmbeddedPage);
        embeddedLinks.forEach(link => link.classList.toggle('active', link === activeLink));
        sectionLink?.classList.toggle('active', !activeLink);

        if (activeLink) {
            frame.title = activeLink.textContent.trim();
            frame.src = activeLink.dataset.embeddedPage;
        }
    }

    function updateUserName() {
        const user = getUser();
        if (user) {
            document.getElementById('user-name-display').textContent = `Ban Tổ Chức: ${user.fullName || user.username || ''}`;
        }
    }

    window.addEventListener('hashchange', updateView);
    window.addEventListener('storage', (event) => {
        if (event.key === 'user') updateUserName();
    });
    updateView();
    updateUserName();
})();
