(function () {
    const d = PORTFOLIO;
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    // Escape, then turn **text** into <strong>text</strong>
    const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const list = (items, cls) => items && items.length ? `<ul class="${cls}">${items.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>` : '';
    const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : ''), d);
    const icon = (v) => /^(https?:|\/|assets\/)/.test(v)
        ? `<img src="${esc(v)}" alt="" loading="lazy">`
        : `<i class="fa ${esc(v || 'fa-certificate')}" aria-hidden="true"></i>`;
    // Real brand logo from assets/icons by short name, e.g. logo('react')
    const logo = (n, cls = 'tech-logo') =>
        `<img class="${cls}" src="assets/icons/${esc(n)}.svg" alt="${esc(n)}" title="${esc(n)}" loading="lazy">`;

    // Simple text bindings
    document.querySelectorAll('[data-bind]').forEach((el) => {
        const key = el.dataset.bind;
        // Honorific keeps its own case ("Er.") while the name stays uppercase
        const prefix = d.honorific ? `<span class="honorific">${esc(d.honorific)}</span> ` : '';
        if (key === 'name-upper') el.innerHTML = prefix + esc(d.name.toUpperCase());
        else if (key === 'fullName') {
            // Last word in its own span so themes can highlight the surname
            const parts = d.fullName.trim().split(' '), last = parts.pop();
            el.innerHTML = prefix + (parts.length ? esc(parts.join(' ')) + ' ' : '') + '<span class="name-last">' + esc(last) + '</span>';
        }
        else el.textContent = get(key);
    });
    document.title = `${d.name} | Portfolio`;

    // Section titles: wrap the last word so themes can emphasise it (Azure Cloud makes it bold azure)
    document.querySelectorAll('.section-heading h2').forEach((h) => {
        const words = h.textContent.trim().split(/\s+/);
        if (words.length < 2) return;
        const last = words.pop();
        h.innerHTML = `${esc(words.join(' '))} <span class="h2-accent">${esc(last)}</span>`;
    });
    $('resumeBtn').href = d.resume;
    $('resumeDl').href = d.resume;
    $('footerText').textContent = `${d.footerText} | Developed By ${d.name}`;

    // Hero availability badge + social links
    if (d.availability) $('heroStatusText').textContent = d.availability;
    else $('heroStatus').remove();
    const ct = d.contact;
    const socials = [
        { icon: 'fa-github', label: 'GitHub', href: (d.projects.find((p) => /github\.com/.test(p.url || '')) || {}).url },
        { icon: 'fa-linkedin', label: 'LinkedIn', href: ct.linkedin },
        { icon: 'fa-envelope', label: 'Email', href: `mailto:${ct.email}` },
        { icon: 'fa-whatsapp', label: 'WhatsApp', href: `https://wa.me/${ct.whatsapp.replace(/\D/g, '')}` }
    ].filter((s) => s.href);
    $('heroSocials').innerHTML = socials.map((s) =>
        `<a href="${esc(s.href)}" ${/^https?:/.test(s.href) ? 'target="_blank" rel="noopener"' : ''} aria-label="${s.label}" title="${s.label}"><i class="fa ${s.icon}" aria-hidden="true"></i></a>`).join('');


    // Hero terminal: each line appears after the one before it
    $("terminalBody").innerHTML = (d.terminal || []).map((t, n) => `
        <div class="term-line" style="--d:${(n * 0.9 + 0.6).toFixed(1)}s"><span class="term-prompt">$</span> ${esc(t.cmd)}</div>
        <div class="term-out" style="--d:${(n * 0.9 + 1.0).toFixed(1)}s">${esc(t.out)}</div>`).join("") +
        `<div class="term-line" style="--d:${((d.terminal || []).length * 0.9 + 0.6).toFixed(1)}s"><span class="term-prompt">$</span> <span class="term-caret"></span></div>`;

    // Hero chips + typing animation
    $('heroChips').innerHTML = d.heroChips.map((c, n) =>
        `<span style="--i:${n}">${/^(https?:|assets\/)/.test(c.icon)
            ? `<img src="${esc(c.icon)}" alt="" aria-hidden="true">`
            : `<i class="fa ${esc(c.icon)}" aria-hidden="true"></i>`}${esc(c.label)}</span>`).join('');
    (function typeLoop(i = 0, len = 0, deleting = false) {
        const word = d.typedRoles[i % d.typedRoles.length];
        $('typed').textContent = word.slice(0, len);
        let next = deleting ? 40 : 80;
        if (!deleting && len === word.length) { deleting = true; next = 1600; }
        else if (deleting && len === 0) { deleting = false; i++; next = 300; }
        else len += deleting ? -1 : 1;
        setTimeout(() => typeLoop(i, len, deleting), next);
    })();

    // What I Do
    $('focusList').innerHTML = d.focus.map((f, n) => `
        <div class="focus-card" data-aos="fade-up" data-aos-delay="${n * 100}">
            <div class="focus-head">
                <div class="focus-logos">${f.logos.map((l) => `<span>${logo(l)}</span>`).join('')}</div>
                <h3>${esc(f.title)}</h3>
            </div>
            <p>${esc(f.text)}</p>
            <div class="focus-tags">${f.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        </div>`).join('');

    $('aboutDetails').innerHTML = d.about.details.map((x, n) => `
        <div class="detail-card" data-aos="flip-left" data-aos-delay="${200 + n * 100}">
            <span class="detail-icon"><i class="fa ${esc(x.icon || 'fa-info')}" aria-hidden="true"></i></span>
            <div class="detail-text">
                <span class="detail-label">${esc(x.label)}</span>
                <p class="detail-value">${esc(x.value)}</p>
                ${x.sub ? `<span class="detail-sub">${esc(x.sub)}</span>` : ''}
            </div>
        </div>`).join('');

    // Profile photo with initials fallback
    const photo = $('profilePhoto');
    const fallback = $('photoFallback');
    fallback.textContent = d.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    photo.alt = `${d.name} Professional Photo`;
    photo.onerror = () => { photo.hidden = true; fallback.hidden = false; };
    photo.src = d.about.photo;

    // Skills
    $('skillsList').innerHTML = d.skills.map((s, n) => `
        <div class="barWrapper" data-aos="fade-up" data-aos-delay="${(n % 2) * 100}">
            <div class="skill-info">
                <span class="progressText"><span class="skill-logos">${(s.logos || []).map((l) => logo(l, 'skill-logo')).join('')}</span>${esc(s.name)}</span>
                <span class="percentText">${Number(s.level)}%</span>
            </div>
            <div class="progress">
                <div class="progress-bar" role="progressbar" data-level="${Number(s.level)}"
                     aria-valuenow="${Number(s.level)}" aria-valuemin="0" aria-valuemax="100"
                     aria-label="${esc(s.name)} Proficiency"></div>
            </div>
        </div>`).join('');

    // Experience
    $('experienceList').innerHTML = d.experience.map((e, n) => `
        <div class="exp-item" data-aos="fade-up" data-aos-delay="${n * 80}">
            <div class="exp-dot${/present/i.test(e.date) ? ' current' : ''}" aria-hidden="true"></div>
            <div class="card-box">
                <div class="exp-top">
                    ${e.logo ? `<span class="co-logo"><img src="${esc(e.logo)}" alt="${esc(e.company.split(',')[0])} logo" loading="lazy"></span>` : ''}
                    <div class="exp-head">
                        <span class="card-date">${esc(e.date)}${/present/i.test(e.date) ? ' <span class="now-badge">Current</span>' : ''}</span>
                        <h3>${esc(e.title)}</h3>
                        <h4>${esc(e.company)}</h4>
                    </div>
                </div>
                <p class="exp-summary">${rich(e.description)}</p>
                ${list(e.points, 'exp-points')}
                ${e.tags ? `<div class="focus-tags exp-tags">${e.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
                ${e.letter ? `<button type="button" class="letter-btn" data-pdf="${esc(e.letter)}" data-title="Experience Letter: ${esc(e.company.split(',')[0])}">
                    <i class="fa fa-file-text-o" aria-hidden="true"></i> View Experience Letter</button>` : ''}
            </div>
        </div>`).join('');

    // Education
    const ring = (sc) => {
        const pct = Math.round((sc.value / sc.max) * 1000) / 10;
        return `<div class="edu-ring" data-pct="${pct}" style="--pct:0">
            <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle class="ring-bg" cx="60" cy="60" r="52"></circle>
                <circle class="ring-fg" cx="60" cy="60" r="52"></circle>
            </svg>
            <div class="ring-text"><strong data-count="${sc.value}" data-dec="${String(sc.value).includes('.') ? 2 : 0}" data-suffix="${esc(sc.suffix || '')}">0</strong><span>${esc(sc.label)}</span></div>
        </div>`;
    };
    $('educationList').innerHTML = d.education.map((ed, n) => `
        <div class="edu-item" data-aos="fade-up" data-aos-delay="${n * 100}">
            <div class="edu-dot" aria-hidden="true"></div>
            <div class="edu-card">
                <div class="edu-top">
                    <img class="edu-logo" src="${esc(ed.logo)}" alt="${esc(ed.board)} logo" loading="lazy">
                    <div class="edu-head">
                        <span class="card-date">${esc(ed.date)}</span>
                        <h3>${esc(ed.degree)}</h3>
                        <h4>${esc(ed.institute)}</h4>
                        <span class="edu-board">${esc(ed.board)}</span>
                        <div class="edu-results">${ed.results.map((r) => `<span><i class="fa fa-check-circle" aria-hidden="true"></i> ${esc(r)}</span>`).join('')}</div>
                    </div>
                    ${ring(ed.score)}
                </div>
                ${ed.subjects ? `<div class="edu-subjects">
                    <h5>Subjects</h5>
                    <div class="edu-subject-list">${ed.subjects.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
                </div>` : ''}
                <div class="edu-docs">${ed.docs.map((doc) => `
                    <button type="button" class="letter-btn" data-pdf="${esc(doc.file)}" data-title="${esc(doc.label)}: ${esc(ed.degree)}">
                        <i class="fa ${/\.pdf$/i.test(doc.file) ? 'fa-file-pdf-o' : 'fa-file-image-o'}" aria-hidden="true"></i> ${esc(doc.label)}</button>`).join('')}
                </div>
            </div>
        </div>`).join('');

    // Education animations: score ring and number count when visible
    const eduObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const card = en.target;
            const r = card.querySelector('.edu-ring');
            if (r) {
                r.style.setProperty('--pct', r.dataset.pct);
                const num = r.querySelector('strong');
                const target = Number(num.dataset.count), dec = Number(num.dataset.dec), suf = num.dataset.suffix;
                let start = null;
                const step = (now) => {
                    if (start === null) start = now;
                    const t = Math.min((now - start) / 1500, 1);
                    num.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(dec) + suf;
                    if (t < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
                setTimeout(() => { num.textContent = target.toFixed(dec) + suf; }, 1650);
            }
            eduObserver.unobserve(card);
        });
    }, { threshold: 0.3 });
    document.querySelectorAll('.edu-card').forEach((c) => eduObserver.observe(c));

    // Achievements (hidden when empty)
    if (d.achievements.length) {
        $('achievementsList').innerHTML = d.achievements.map((src) => `
            <div class="achievement-item" data-aos="zoom-in">
                <a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="Achievement Screenshot" loading="lazy"></a>
            </div>`).join('');
    } else {
        $('achievements').remove();
        document.querySelector('[data-section="achievements"]').remove();
    }

    // Certifications
    $('certList').innerHTML = d.certifications.map((c, n) => `
        <div class="cert-card${c.pdf ? ' has-pdf' : c.link ? ' has-link' : ''}" data-aos="flip-left" data-aos-delay="${200 + (n % 3) * 100}"
             ${c.pdf ? `data-pdf="${esc(c.pdf)}" data-title="${esc(c.title)}" role="button" tabindex="0" aria-label="View ${esc(c.title)} certificate"`
                : c.link ? `data-link="${esc(c.link)}" role="link" tabindex="0" aria-label="Verify ${esc(c.title)} badge"` : ''}>
            <div class="cert-top">
                <div class="card-icon">${icon(c.icon)}</div>
                ${c.tag ? `<span class="cert-tag">${esc(c.tag)}</span>` : ''}
            </div>
            <h4>${esc(c.title)}</h4>
            <p class="cert-provider"><i class="fa fa-check-circle" aria-hidden="true"></i> ${esc(c.provider)}</p>
            <div class="cert-actions">
                ${c.pdf ? '<span class="cert-btn"><i class="fa fa-eye" aria-hidden="true"></i> View Certificate</span>' : ''}
                ${c.link ? `<a class="cert-btn${c.pdf ? ' ghost' : ''}" href="${esc(c.link)}" target="_blank" rel="noopener">Verify <i class="fa fa-external-link" aria-hidden="true"></i></a>` : ''}
            </div>
        </div>`).join('');

    // Certificate PDF viewer (popup on desktop, new tab on phones)
    const modal = $('pdfModal');
    const frame = $('pdfFrame');
    const closeModal = () => { modal.hidden = true; frame.src = 'about:blank'; document.body.style.overflow = ''; };
    const openPdf = (card) => {
        const pdf = card.dataset.pdf;
        if (window.matchMedia('(max-width: 768px)').matches) { window.open(pdf, '_blank', 'noopener'); return; }
        $('pdfTitle').textContent = card.dataset.title;
        $('pdfOpen').href = pdf;
        frame.src = /\.pdf$/i.test(pdf) ? pdf + '#view=FitH' : pdf;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        $('pdfClose').focus();
    };
    // Cards with a PDF open the viewer; badge-only cards open their verification page
    const openCert = (card) => card.dataset.pdf ? openPdf(card) : window.open(card.dataset.link, '_blank', 'noopener');
    $('certList').addEventListener('click', (e) => {
        const card = e.target.closest('.has-pdf, .has-link');
        if (card && !e.target.closest('a')) openCert(card);
    });
    $('certList').addEventListener('keydown', (e) => {
        const card = e.target.closest('.has-pdf, .has-link');
        if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openCert(card); }
    });
    ['experienceList', 'educationList'].forEach((id) => $(id).addEventListener('click', (e) => {
        const btn = e.target.closest('.letter-btn');
        if (btn) openPdf(btn);
    }));
    $('pdfClose').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

    // Projects
    $('projectList').innerHTML = d.projects.map((p, n) => `
        <article class="project-card" data-aos="flip-left" data-aos-delay="${200 + (n % 2) * 100}">
            <div class="project-head">
                <img class="project-icon" src="${esc(p.icon)}" alt="" loading="lazy">
                <div>
                    <h3>${esc(p.title)}</h3>
                    <span class="project-sub">${esc(p.subtitle)}${p.date ? ` | ${esc(p.date)}` : ''}</span>
                </div>
            </div>
            <p>${rich(p.description)}</p>
            ${list(p.highlights, 'project-points')}
            <div class="focus-tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
            ${p.url ? `<a class="project-link" href="${esc(p.url)}" target="_blank" rel="noopener"><i class="fa ${esc(p.ctaIcon || 'fa-github')}" aria-hidden="true"></i> ${esc(p.cta || 'View Code')} <i class="fa fa-arrow-right" aria-hidden="true"></i></a>` : ''}
        </article>`).join('');

    // Stats counter (counts up when visible)
    $('statsList').innerHTML = d.stats.map((s) => `
        <div class="stat">
            <span class="stat-num" data-target="${Number(s.value)}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</span>
            <span class="stat-label">${esc(s.label)}</span>
        </div>`).join('');
    const countUp = (el) => {
        const target = Number(el.dataset.target), suffix = el.dataset.suffix, dur = 1600;
        let start = null;
        const tick = (now) => {
            if (start === null) start = now;
            const t = Math.min(Math.max((now - start) / dur, 0), 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
            if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        // Guarantee the exact final number even if the last frame is skipped
        setTimeout(() => { el.textContent = target + suffix; }, dur + 150);
    };
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { countUp(en.target); statObserver.unobserve(en.target); } });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-num').forEach((el) => statObserver.observe(el));

    // Contact
    const c = d.contact;
    $('cPhoneText').textContent = c.phone;
    $('cPhone').href = `tel:${c.phone.replace(/\s+/g, '')}`;
    $('cEmailText').textContent = c.email;
    $('cEmail').href = `mailto:${c.email}`;
    $('cLocationText').textContent = c.location;
    $('cLocation').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapAddress || c.location)}`;
    $('cWhatsapp').href = `https://wa.me/${c.whatsapp.replace(/\D/g, '')}`;
    $('cLinkedin').href = c.linkedin;

    // Mobile nav
    const links = $('navLinks');
    $('navToggle').addEventListener('click', () => links.classList.toggle('open'));
    links.addEventListener('click', (e) => { if (e.target.tagName === 'A') links.classList.remove('open'); });

    // Animate skill bars when visible
    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (en.isIntersecting) {
                en.target.style.width = en.target.dataset.level + '%';
                barObserver.unobserve(en.target);
            }
        });
    }, { threshold: 0.3 });
    document.querySelectorAll('.progress-bar').forEach((b) => barObserver.observe(b));

    // Highlight active nav link on scroll
    const navAnchors = [...links.querySelectorAll('a')];
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (en.isIntersecting) {
                navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

    // Scroll progress bar, compact navbar and back-to-top button
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    document.body.appendChild(progress);
    const toTop = document.createElement('button');
    toTop.className = 'to-top';
    toTop.type = 'button';
    toTop.setAttribute('aria-label', 'Back to top');
    toTop.innerHTML = '<i class="fa fa-arrow-up" aria-hidden="true"></i>';
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(toTop);
    const navbar = $('navbar');
    const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        navbar.classList.toggle('scrolled', window.scrollY > 40);
        toTop.classList.toggle('show', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Section heading underline grows in when the heading comes into view
    const headObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in-view'); headObserver.unobserve(en.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll('.section-heading').forEach((h) => headObserver.observe(h));

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Design switcher in the header: Mono (default) + 2 colour themes from themes.css
    const themes = [
        { id: 'mono', name: 'Mono', color: '#ffffff', sw: 'linear-gradient(135deg, #0a0a0a 50%, #ffffff 50%)' },
        { id: 'dark', name: 'Original Dark', color: '#070b12', sw: 'linear-gradient(135deg, #070b12 50%, #ff9900 50%)' },
        { id: 'editorial', name: 'Editorial Ivory', color: '#faf7f2', sw: 'linear-gradient(135deg, #1f3a2e 50%, #c2410c 50%)' }
    ];
    const root = document.documentElement;
    const currentTheme = () => root.getAttribute('data-theme') || 'mono';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const syncThemeMeta = () => { const t = themes.find((x) => x.id === currentTheme()); if (themeMeta && t) themeMeta.content = t.color; };
    syncThemeMeta();
    const menu = document.getElementById('themeMenu');
    if (menu && !root.hasAttribute('data-locked')) {
        menu.innerHTML =
            '<button type="button" class="theme-trigger" aria-haspopup="true" aria-expanded="false" aria-label="Change design" title="Change design">' +
            '<span class="theme-dot"></span><i class="fa fa-angle-down" aria-hidden="true"></i></button>' +
            '<div class="theme-list" role="menu" hidden><p class="theme-list-title">Choose design</p>' + themes.map((t) =>
                `<button type="button" role="menuitemradio" data-theme-id="${t.id}"><span class="theme-dot" style="--sw:${t.sw}"></span>${t.name}<i class="fa fa-check" aria-hidden="true"></i></button>`).join('') +
            '</div>';
        const trigger = menu.querySelector('.theme-trigger');
        const list = menu.querySelector('.theme-list');
        const paint = () => {
            const cur = themes.find((t) => t.id === currentTheme()) || themes[0];
            trigger.querySelector('.theme-dot').style.setProperty('--sw', cur.sw);
            trigger.title = `Design: ${cur.name}`;
            list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', b.dataset.themeId === cur.id));
        };
        const setOpen = (open) => { list.hidden = !open; trigger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
        paint();
        trigger.addEventListener('click', (e) => { e.stopPropagation(); setOpen(list.hidden); });
        document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setOpen(false); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { setOpen(false); trigger.focus(); } });
        list.addEventListener('click', (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            setOpen(false);
            if (b.dataset.themeId === currentTheme()) return;
            const apply = () => {
                if (b.dataset.themeId === 'mono') root.removeAttribute('data-theme');
                else root.setAttribute('data-theme', b.dataset.themeId);
                try { localStorage.setItem('portfolio-theme', b.dataset.themeId); } catch (err) { /* private mode */ }
                paint(); syncThemeMeta();
                document.dispatchEvent(new Event('themechange'));
            };
            // Smooth cross-fade where the browser supports it
            if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
            else apply();
        });
    } else if (menu) menu.remove();

    // Tech logo strip: every logo used in Skills and What I Do, shown twice for a seamless loop
    const techNames = {
        gemini: 'Gemini API', python: 'Python', opencv: 'OpenCV', aws: 'AWS', docker: 'Docker', git: 'Git',
        github: 'GitHub', githubactions: 'GitHub Actions', openai: 'ChatGPT', claude: 'Claude', java: 'Java',
        spring: 'Spring Boot', hibernate: 'Hibernate', react: 'React', nextjs: 'Next.js', nodejs: 'Node.js',
        graphql: 'GraphQL', javascript: 'JavaScript', html5: 'HTML5', css3: 'CSS3', postgresql: 'PostgreSQL',
        mysql: 'MySQL', typescript: 'TypeScript', tailwind: 'Tailwind CSS', postman: 'Postman'
    };
    const techLogos = [...new Set([...d.focus.flatMap((f) => f.logos), ...d.skills.flatMap((s) => s.logos || [])])];
    const pills = techLogos.map((l) =>
        `<span class="tech-pill">${logo(l)}${esc(techNames[l] || l)}</span>`).join('');
    $('techTrack').innerHTML = pills + pills.replace(/class="tech-pill"/g, 'class="tech-pill" aria-hidden="true"');

    // Cards: glow follows the mouse
    const glowCards = '.focus-card, .project-card, .cert-card, .edu-card, .exp-item .card-box, .contact-item, .detail-card';
    document.addEventListener('pointermove', (e) => {
        const card = e.target.closest && e.target.closest(glowCards);
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });

    // Project cards: gentle 3D tilt (mouse only, after the scroll-in animation)
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('.project-card').forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                if (card.hasAttribute('data-aos') && !card.classList.contains('aos-animate')) return;
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                card.classList.add('tilting');
                card.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-8px)`;
            });
            card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.transform = ''; });
        });
    }

    // Hero particle network (pauses when the hero is off screen)
    const canvas = $('heroParticles');
    if (canvas && !reduceMotion) {
        const ctx = canvas.getContext('2d');
        const hero = $('welcome-hero');
        let w = 0, h = 0, dots = [], running = false, raf = 0;
        const mouse = { x: -9999, y: -9999 };
        // Particle colours come from the active theme (themes.css)
        let pRGB = '13, 148, 136', hRGB = '255, 153, 0';
        const readColors = () => {
            const cs = getComputedStyle(root);
            pRGB = cs.getPropertyValue('--particle-rgb').trim() || pRGB;
            hRGB = cs.getPropertyValue('--particle-hot-rgb').trim() || hRGB;
        };
        readColors();
        document.addEventListener('themechange', readColors);
        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = hero.clientWidth; h = hero.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(80, Math.round((w * h) / 16000));
            dots = Array.from({ length: count }, () => ({
                x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.8 + 0.6
            }));
        };
        const frame = () => {
            ctx.clearRect(0, 0, w, h);
            for (const p of dots) {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${pRGB}, 0.5)`; ctx.fill();
            }
            for (let i = 0; i < dots.length; i++) {
                const a = dots[i];
                for (let j = i + 1; j < dots.length; j++) {
                    const b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < 120) {
                        ctx.strokeStyle = `rgba(${pRGB}, ${0.18 * (1 - dist / 120)})`;
                        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                    }
                }
                const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
                if (md < 160) {
                    ctx.strokeStyle = `rgba(${hRGB}, ${0.45 * (1 - md / 160)})`;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                }
            }
            raf = requestAnimationFrame(frame);
        };
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        }, { passive: true });
        hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
        resize();
        let resizeTimer;
        window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); });
        new IntersectionObserver(([en]) => {
            if (en.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); }
            else if (!en.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
        }).observe(hero);
    }
    // Mouse-only micro-interactions: inverting cursor + magnetic buttons
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const dot = document.createElement('div'); dot.className = 'cursor-dot';
        const ringEl = document.createElement('div'); ringEl.className = 'cursor-ring';
        document.body.append(dot, ringEl);
        let mx = -100, my = -100, rx = -100, ry = -100, moving = false;
        const follow = () => {
            rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
            ringEl.style.transform = `translate(${rx}px, ${ry}px)`;
            if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(follow);
            else moving = false;
        };
        document.addEventListener('pointermove', (e) => {
            mx = e.clientX; my = e.clientY;
            dot.style.transform = `translate(${mx}px, ${my}px)`;
            document.body.classList.add('cursor-on');
            if (!moving) { moving = true; requestAnimationFrame(follow); }
        }, { passive: true });
        document.documentElement.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));
        const hoverSel = 'a, button, [role="button"], [role="link"], .tech-pill';
        document.addEventListener('pointerover', (e) => {
            const on = !!(e.target.closest && e.target.closest(hoverSel));
            ringEl.classList.toggle('is-hover', on);
            dot.classList.toggle('is-hidden', on);
        });
        document.addEventListener('pointerdown', () => ringEl.classList.add('is-down'));
        document.addEventListener('pointerup', () => ringEl.classList.remove('is-down'));
        // The PDF iframe swallows pointer events, so hide the cursor while the viewer is open
        new MutationObserver(() => document.body.classList.toggle('cursor-on', modal.hidden && document.body.classList.contains('cursor-on')))
            .observe(modal, { attributes: true, attributeFilter: ['hidden'] });

        document.querySelectorAll('.btn-primary, .btn-ghost, .hero-socials a, .cta-row a, .to-top').forEach((el) => {
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
                el.style.transform = `translate(${(x * 0.2).toFixed(1)}px, ${(y * 0.3).toFixed(1)}px)`;
            });
            el.addEventListener('pointerleave', () => { el.style.transform = ''; });
        });
    }

    // Code Studio: code typed live, line by line, behind the hero only
    (function codeBackdrop() {
        const hero = $('welcome-hero');
        const cv = document.createElement('canvas');
        cv.className = 'code-bg';
        cv.setAttribute('aria-hidden', 'true');
        hero.prepend(cv);
        const ctx = cv.getContext('2d');
        // Each column types one snippet top to bottom, then the next one
        const SNIPPETS = [
            ['@RestController', '@RequestMapping("/api/projects")', 'public class ProjectController {', '    private final ProjectService service;', '', '    @GetMapping("/{id}")', '    public ResponseEntity<Project> get(@PathVariable Long id) {', '        return ResponseEntity.ok(service.findById(id));', '    }', '}'],
            ['import google.generativeai as genai', '', 'model = genai.GenerativeModel("gemini-pro")', '', 'def answer(question: str) -> str:', '    # ground the reply in your own documents', '    context = retriever.search(question, k=4)', '    reply = model.generate_content(prompt(context, question))', '    return reply.text'],
            ['export default function Projects({ items }) {', '  const [active, setActive] = useState(0);', '', '  useEffect(() => {', '    track("view", items.length);', '  }, [items]);', '', '  return <Grid cards={items} onSelect={setActive} />;', '}'],
            ['FROM eclipse-temurin:17-jre', 'WORKDIR /app', 'COPY target/app.jar app.jar', 'EXPOSE 8080', 'CMD ["java", "-jar", "app.jar"]', '', '$ docker compose up -d --build', '$ aws s3 sync ./build s3://portfolio --delete', '$ git commit -m "feat: ship voice assistant"'],
            ['SELECT p.title, COUNT(t.id) AS tasks', 'FROM projects p', 'JOIN tasks t ON t.project_id = p.id', 'WHERE p.status = \'LIVE\'', 'ORDER BY tasks DESC;'],
            ['@Transactional', 'public Invoice pay(Long id) throws PaymentException {', '    Invoice inv = repo.findById(id).orElseThrow();', '    return repo.save(inv.markPaid(LocalDate.now()));', '}']
        ];
        // One Light syntax colours: the same token palette the Code Studio theme uses
        const COL = { kw: '#a626a4', str: '#50a14f', num: '#986801', fn: '#4078f2', com: '#a0a1a7', ann: '#c18401', type: '#c18401', punc: '#383a42', base: '#383a42' };
        const KW = new Set('public private class return new import from def async await const let function export default if else for in try catch throws static void final as with SELECT FROM WHERE JOIN ON ORDER BY AS DESC RUN COPY CMD EXPOSE WORKDIR true false null None'.split(' '));
        const tokenize = (line) => {
            const out = [];
            const re = /("[^"]*"|'[^']*')|(\/\/.*$|#.*$)|(@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\w\s])/g;
            let m;
            while ((m = re.exec(line))) {
                let c = 'base';
                if (m[1]) c = 'str'; else if (m[2]) c = 'com'; else if (m[3]) c = 'ann'; else if (m[4]) c = 'num';
                else if (m[5]) {
                    if (KW.has(m[5])) c = 'kw';
                    else if (line.slice(re.lastIndex).trimStart()[0] === '(') c = 'fn';
                    else if (/^[A-Z]/.test(m[5])) c = 'type';
                } else if (m[7]) c = 'punc';
                out.push({ t: m[0], c: COL[c] });
            }
            return out;
        };
        const LINES = SNIPPETS.flatMap((s) => [...s, '']).map((l) => ({ tokens: tokenize(l), len: l.length }));
        const N = LINES.length, LH = 23, COLW = 600, TOP = 96;
        let w = 0, h = 0, dpr = 1, cw = 8.4, rows = 0, cols = [], raf = 0, running = false, last = 0, visible = true;
        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            w = hero.clientWidth; h = hero.clientHeight;
            cv.width = w * dpr; cv.height = h * dpr;
            cv.style.width = w + 'px'; cv.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.font = '14px "JetBrains Mono", Consolas, monospace';
            ctx.textBaseline = 'top';
            cw = ctx.measureText('M').width;
            rows = Math.max(4, Math.floor((h - TOP - 40) / LH));
            const n = Math.max(1, Math.ceil(w / COLW));
            cols = Array.from({ length: n }, (_, i) => ({
                x: i * COLW + 28,
                lines: [],                                  // indices already typed
                cur: Math.floor((i * N) / n),               // line being typed
                typed: 0, wait: i * 0.6,                    // staggered start
                cps: 30 + Math.random() * 14,               // characters per second
                shift: 0
            }));
        };
        const step = (c, dt) => {
            c.shift = Math.max(0, c.shift - dt * LH * 6);
            if (c.wait > 0) { c.wait -= dt; return; }
            const line = LINES[c.cur];
            c.typed += c.cps * dt;
            if (c.typed >= line.len) {
                c.lines.push(c.cur);
                if (c.lines.length >= rows) { c.lines.shift(); c.shift = LH; }   // editor auto-scroll
                c.cur = (c.cur + 1) % N; c.typed = 0;
                c.wait = line.len ? 0.18 : 0.5;              // short pause per line, longer between snippets
            }
        };
        const drawLine = (c, idx, row, chars) => {
            const y = TOP + row * LH + c.shift, line = LINES[idx];
            ctx.fillStyle = '#9d9d9f';
            ctx.fillText(String(idx + 1).padStart(3, ' '), c.x, y);
            let x = c.x + cw * 5, budget = chars;
            for (const tk of line.tokens) {
                if (budget <= 0) break;
                const txt = tk.t.length > budget ? tk.t.slice(0, budget) : tk.t;
                ctx.fillStyle = tk.c;
                ctx.fillText(txt, x, y);
                x += txt.length * cw; budget -= txt.length;
            }
            return x;
        };
        const draw = (dt) => {
            ctx.clearRect(0, 0, w, h);
            const caretOn = Math.floor(performance.now() / 530) % 2 === 0;
            for (const c of cols) {
                step(c, dt);
                // Keep each editor column inside its own lane so long lines never run into the next one
                ctx.save(); ctx.beginPath(); ctx.rect(c.x - 10, 0, COLW - 24, h); ctx.clip();
                c.lines.forEach((idx, r) => drawLine(c, idx, r, LINES[idx].len));
                const row = c.lines.length;
                // Highlight the active line like an editor, then the typed text and caret
                ctx.fillStyle = 'rgba(56, 58, 66, 0.05)';
                ctx.fillRect(c.x - 8, TOP + row * LH + c.shift - 3, COLW - 36, LH);
                const x = drawLine(c, c.cur, row, Math.floor(c.typed));
                if (caretOn || c.wait <= 0) { ctx.fillStyle = '#526eff'; ctx.fillRect(x + 1, TOP + row * LH + c.shift, 2, 17); }
                ctx.restore();
            }
            // Behind the hero text the code fades to a soft watermark (feathered edges, no box):
            // only a blurred shadow is drawn, its shape kept off-canvas, and it erases the code it covers
            const tx = hero.querySelector('.header-text');
            if (tx) {
                const hr = hero.getBoundingClientRect(), r = tx.getBoundingClientRect(), p = 22, off = 10000;
                ctx.save();
                ctx.globalCompositeOperation = 'destination-out';
                ctx.fillStyle = '#000'; ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
                ctx.shadowBlur = 46 * dpr; ctx.shadowOffsetX = off;
                ctx.fillRect(r.left - hr.left - p - off / dpr, r.top - hr.top - p, r.width + p * 2, r.height + p * 2);
                ctx.restore();
            }
        };
        const loop = (now) => {
            if (!running) return;
            const dt = Math.min((now - last) / 1000, 0.1); last = now;
            draw(dt);
            raf = requestAnimationFrame(loop);
        };
        // Reduced motion: one still frame with every column already written out
        const drawStill = () => {
            cols.forEach((c) => { for (let k = 0; k < rows - 1; k++) { c.lines.push((c.cur + k) % N); } c.cur = (c.cur + rows - 1) % N; c.wait = 1; });
            draw(0);
        };
        const sync = () => {
            const want = root.getAttribute('data-theme') === 'code';
            if (want && !w) { resize(); if (reduceMotion) drawStill(); }
            if (reduceMotion) return;
            const go = want && visible && !document.hidden;
            if (go && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
            else if (!go && running) { running = false; cancelAnimationFrame(raf); }
        };
        new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }).observe(hero);
        let rt;
        const refit = () => { if (!w) return; resize(); if (reduceMotion) drawStill(); };
        window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(refit, 200); });
        document.addEventListener('visibilitychange', sync);
        document.addEventListener('themechange', sync);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
        sync();
    })();

    // Azure Cloud motion: hero parallax, hero spotlight, self-drawing timeline, button ripples
    const isAzure = () => root.getAttribute('data-theme') === 'azure';
    // Failsafe: the intro loader never stays longer than 1.5 s, even if CSS animations are throttled
    if (root.classList.contains('az-loading')) setTimeout(() => root.classList.remove('az-loading'), 1500);
    const heroSection = $('welcome-hero');
    const heroText = document.querySelector('.header-text');
    const heroTerm = document.querySelector('.terminal');
    const expList = $('experienceList');
    let fxQueued = false, fxWasOn = false;
    const runFx = () => {
        fxQueued = false;
        const on = isAzure() && !reduceMotion;
        if (!on) {
            if (fxWasOn) { heroText.style.translate = heroTerm.style.translate = heroText.style.opacity = ''; fxWasOn = false; }
            return;
        }
        fxWasOn = true;
        const y = window.scrollY, vh = window.innerHeight;
        if (y < vh * 1.2) {
            // Text drifts down and fades, terminal rises: depth as the hero scrolls away
            heroText.style.translate = `0 ${(y * 0.18).toFixed(1)}px`;
            heroText.style.opacity = Math.max(0, 1 - y / (vh * 0.85)).toFixed(3);
            heroTerm.style.translate = `0 ${(y * -0.08).toFixed(1)}px`;
        }
        const r = expList.getBoundingClientRect();
        const p = (vh * 0.7 - r.top) / Math.max(r.height, 1);
        expList.style.setProperty('--tl', Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const queueFx = () => { if (!fxQueued) { fxQueued = true; requestAnimationFrame(runFx); } };
    window.addEventListener('scroll', queueFx, { passive: true });
    window.addEventListener('resize', queueFx);
    document.addEventListener('themechange', queueFx);
    queueFx();
    heroSection.addEventListener('pointermove', (e) => {
        if (!isAzure()) return;
        const r = heroSection.getBoundingClientRect();
        heroSection.style.setProperty('--hx', `${e.clientX - r.left}px`);
        heroSection.style.setProperty('--hy', `${e.clientY - r.top}px`);
        // Mouse parallax: orbs and grid drift (CSS reads --px / --py), terminal tilts towards the pointer
        if (reduceMotion || e.pointerType !== 'mouse') return;
        const px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
        heroSection.style.setProperty('--px', px.toFixed(3));
        heroSection.style.setProperty('--py', py.toFixed(3));
        const mag = Math.min(1, Math.hypot(px, py));
        heroTerm.style.rotate = mag > 0.02 ? `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${(mag * 5).toFixed(2)}deg` : '';
    }, { passive: true });
    heroSection.addEventListener('pointerleave', () => {
        heroSection.style.setProperty('--px', '0'); heroSection.style.setProperty('--py', '0');
        heroTerm.style.rotate = '';
    });
    document.addEventListener('themechange', () => { if (!isAzure()) heroTerm.style.rotate = ''; });
    document.addEventListener('pointerdown', (e) => {
        if (!isAzure() || reduceMotion) return;
        const b = e.target.closest && e.target.closest('.btn-primary, .btn-ghost, .project-link, .cta-row a, .cert-btn, .letter-btn');
        if (!b) return;
        const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
        const rip = document.createElement('span');
        rip.className = 'az-ripple';
        rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
        b.appendChild(rip);
        rip.addEventListener('animationend', () => rip.remove());
    });

    if (window.AOS) AOS.init({ once: true, duration: 900, easing: 'ease-out-cubic', disable: reduceMotion });
})();
