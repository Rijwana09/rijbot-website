const publicConfig = {
    "siteUrl": null,
    "contactEmail": null,
    "linkedinUrl": "https://www.linkedin.com/company/rijbot/",
    "socialUrl": null,
    "privacyUrl": null,
    "termsUrl": null
};


function initializeSite(root = document, config = publicConfig) {
    const abort = new AbortController();
    const { signal } = abort;
    const drawer = root.querySelector('#mobile-navigation');
    const toggle = root.querySelector('.menu-toggle');
    const close = root.querySelector('.drawer-close');
    const openDrawer = () => { if (drawer && !drawer.open) {
        drawer.showModal();
        toggle?.setAttribute('aria-expanded', 'true');
        close?.focus();
    } };
    let drawerNavigating = false;
    const closeDrawer = () => { if (drawer?.open)
        drawer.close(); };
    toggle?.addEventListener('click', openDrawer, { signal });
    close?.addEventListener('click', closeDrawer, { signal });
    drawer?.addEventListener('close', () => { toggle?.setAttribute('aria-expanded', 'false'); if (!drawerNavigating && toggle?.getClientRects().length)
        toggle.focus({ preventScroll: true }); drawerNavigating = false; }, { signal });
    drawer?.addEventListener('click', (event) => { if (event.target === drawer) {
        const rect = drawer.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)
            closeDrawer();
    } }, { signal });
    root.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', (event) => { const hash = a.getAttribute('href') ?? ''; const section = root.getElementById(hash.slice(1)); if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return; event.preventDefault(); if (drawer?.open) {
        drawerNavigating = true;
        closeDrawer();
    } try {
        if (location.hash !== hash)
            history.pushState(null, '', hash);
    }
    catch { /* Embedded previews may restrict history. */ } section.setAttribute('tabindex', '-1'); section.focus({ preventScroll: true }); section.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); requestSync(); }, { signal }));
    const desktop = matchMedia('(min-width: 1024px)');
    desktop.addEventListener('change', () => { if (desktop.matches)
        closeDrawer(); }, { signal });
    const navLinks = Array.from(root.querySelectorAll('.desktop-nav a, .mobile-drawer a'));
    const sections = Array.from(root.querySelectorAll('main section[id]'));
    const syncActive = () => { let id = 'home'; for (const section of sections) {
        if (section.getBoundingClientRect().top <= 160)
            id = section.id;
        else
            break;
    } if (window.innerHeight + window.scrollY >= root.documentElement.scrollHeight - 10)
        id = 'connect'; for (const a of navLinks) {
        if (a.getAttribute('href') === '#' + id)
            a.setAttribute('aria-current', 'location');
        else
            a.removeAttribute('aria-current');
    } };
    let frame = 0;
    const requestSync = () => { if (!frame)
        frame = requestAnimationFrame(() => { frame = 0; syncActive(); }); };
    window.addEventListener('scroll', requestSync, { passive: true, signal });
    window.addEventListener('resize', requestSync, { passive: true, signal });
    syncActive();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const motionToggle = root.querySelector('.motion-toggle');
    const hero = root.querySelector('.hero');
    const syncMotionPreference = () => { if (motionToggle)
        motionToggle.hidden = reduced.matches; };
    syncMotionPreference();
    reduced.addEventListener('change', syncMotionPreference, { signal });
    motionToggle?.addEventListener('click', () => { const paused = motionToggle.getAttribute('aria-pressed') !== 'true'; motionToggle.setAttribute('aria-pressed', String(paused)); hero?.classList.toggle('motion-paused', paused); motionToggle.textContent = paused ? 'Resume motion' : 'Pause motion'; }, { signal });
    let observer;
    if (!reduced.matches && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => { for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
                observer?.unobserve(entry.target);
            }
        } }, { threshold: .12 });
        root.querySelectorAll('.section-heading,.intro-copy,.about-copy,.pillar,.research-card,.principle').forEach(el => observer?.observe(el));
    }
    const contactKeys = ['contactEmail', 'linkedinUrl', 'socialUrl'];
    root.querySelectorAll('[data-public-link]').forEach(a => { const key = a.dataset['publicLink']; let value = config[key]; if (!value)
        return; if (key === 'contactEmail') {
        if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value))
            return;
        value = 'mailto:' + value;
    }
    else {
        try {
            const url = new URL(value);
            if (url.protocol !== 'https:' || url.username || url.password)
                return;
            value = url.href;
        }
        catch {
            return;
        }
    } if (key === 'socialUrl' && config.linkedinUrl && a.closest('[data-contact-actions]'))
        return; a.href = value; a.hidden = false; });
    const contact = root.querySelector('[data-contact-actions]');
    const fallback = root.querySelector('[data-contact-fallback]');
    const hasContact = contactKeys.some(k => config[k]) && !!contact?.querySelector('a:not([hidden])');
    if (contact)
        contact.hidden = !hasContact;
    if (fallback)
        fallback.hidden = hasContact;
    const legal = root.querySelector('[data-legal-group]');
    if (legal)
        legal.hidden = !legal.querySelector('a:not([hidden])');
    root.querySelectorAll('[data-current-year]').forEach(el => el.textContent = String(new Date().getFullYear()));
    return () => { abort.abort(); observer?.disconnect(); if (frame)
        cancelAnimationFrame(frame); };
}

initializeSite();