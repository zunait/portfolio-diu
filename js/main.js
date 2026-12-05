/**
 * main.js - Vanilla JS for Zunait Hossain Ratul's Portfolio
 *
 * Features:
 *  1. Mobile navbar hamburger toggle
 *  2. Scroll progress hairline & floating quick-dock
 *  3. Scroll-reveal animation (IntersectionObserver)
 *  4. Active nav & dock link highlighting
 *  5. Project category filters & skill-tag cross-highlight
 *  6. Tactile card spotlight sheen
 *  7. Command palette (Ctrl/Cmd+K or /)
 *  8. Project Quick-View modal & case-study screenshot lightbox
 *  9. Email copy button & footer auto year
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHomePage = Boolean(document.getElementById('hero'));

  /* ═══════════════════════════════════════════
     1. MOBILE MENU / NAV TOGGLE
  ═══════════════════════════════════════════ */

  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const quickDock = document.getElementById('quickDock');

  const closeMobileMenu = () => {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('active');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      if (quickDock && isOpen) quickDock.classList.remove('is-visible');
    });

    navLinks.querySelectorAll('a.nav-link').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        closeMobileMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && navLinks.classList.contains('active')) {
        closeMobileMenu();
      }
    });
  }


  /* ═══════════════════════════════════════════
     2. SCROLL PROGRESS HAIRLINE & QUICK DOCK
  ═══════════════════════════════════════════ */

  const progressBar = document.getElementById('scrollProgress');
  const footerEl    = document.getElementById('footer');

  function updateScrollChrome() {
    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    if (quickDock) {
      const menuOpen = navLinks && navLinks.classList.contains('active');
      const footerVisible = footerEl && footerEl.getBoundingClientRect().top < window.innerHeight - 40;
      const showDock = !menuOpen && !footerVisible && window.scrollY > 280;
      quickDock.classList.toggle('is-visible', showDock);
    }
  }

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  updateScrollChrome();


  /* ═══════════════════════════════════════════
     3. SCROLL-REVEAL ANIMATION
  ═══════════════════════════════════════════ */

  const revealElements = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px' }
    );

    const revealVisibleOrPassed = () => {
      revealElements.forEach(el => {
        if (el.classList.contains('revealed')) return;
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add('revealed');
          revealObserver.unobserve(el);
        }
      });
    };

    revealElements.forEach(el => revealObserver.observe(el));
    revealVisibleOrPassed();
    window.addEventListener('hashchange', () => setTimeout(revealVisibleOrPassed, 50));
  }


  /* ═══════════════════════════════════════════
     4. ACTIVE NAV & DOCK LINK HIGHLIGHTING
  ═══════════════════════════════════════════ */

  const sections     = document.querySelectorAll('section[id]');
  const allNavLinks  = document.querySelectorAll('a.nav-link');
  const allDockLinks = document.querySelectorAll('a.dock-link');

  function updateActiveNav() {
    if (!sections.length) return;

    let currentSectionId = '';
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

    if (atBottom) {
      currentSectionId = sections[sections.length - 1].getAttribute('id');
    } else {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      sections.forEach(section => {
        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;
        if (scrollPos >= top && scrollPos < bottom) {
          currentSectionId = section.getAttribute('id');
        }
      });
    }

    const activeHash = '#' + currentSectionId;
    allNavLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === activeHash));
    allDockLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === activeHash));
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();


  /* ═══════════════════════════════════════════
     5. PROJECT CATEGORY FILTER & SKILL TAGS
  ═══════════════════════════════════════════ */

  const filterBtns   = document.querySelectorAll('.filter-btn[data-filter]');
  const projectCards = document.querySelectorAll('.project-card[data-category]');

  function applyProjectFilter(filter, pulseMatches = false) {
    filterBtns.forEach(btn => {
      const isMatch = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    projectCards.forEach(card => {
      const categories = (card.getAttribute('data-category') || '').split(' ');
      const show = filter === 'all' || categories.includes(filter);
      card.classList.toggle('is-hidden', !show);
      if (show) {
        card.classList.add('revealed');
        if (pulseMatches) {
          card.classList.add('is-pulsing');
          setTimeout(() => card.classList.remove('is-pulsing'), 950);
        }
      }
    });

    updateActiveNav();
    updateScrollChrome();
  }

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => applyProjectFilter(btn.getAttribute('data-filter'), false));
    });
  }

  document.querySelectorAll('.tag-btn[data-skill-filter]').forEach(tagBtn => {
    tagBtn.addEventListener('click', () => {
      const filter = tagBtn.getAttribute('data-skill-filter');
      const projectsSection = document.getElementById('projects');
      applyProjectFilter(filter, true);
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });


  /* ═══════════════════════════════════════════
     6. TACTILE CARD SPOTLIGHT SHEEN
  ═══════════════════════════════════════════ */

  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.skill-card, .project-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }


  /* ═══════════════════════════════════════════
     7. EMAIL COPY TO CLIPBOARD
  ═══════════════════════════════════════════ */

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  async function copyEmailToClipboard(triggerEl) {
    const email = '251-35-362@diu.edu.bd';
    try {
      await navigator.clipboard.writeText(email);
      if (triggerEl) {
        triggerEl.textContent = 'COPIED';
        triggerEl.classList.add('copied');
        setTimeout(() => {
          triggerEl.textContent = 'COPY';
          triggerEl.classList.remove('copied');
        }, 1800);
      }
    } catch {
      if (triggerEl) triggerEl.textContent = email;
    }
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => copyEmailToClipboard(copyEmailBtn));
  }


  /* ═══════════════════════════════════════════
     8. PROJECT QUICK-VIEW MODAL (index.html)
  ═══════════════════════════════════════════ */

  const PROJECTS_DATA = [
    {
      id: 'hms',
      title: 'Healthcare Management System',
      desc: 'Console-based Hospital Management System written in C with binary file persistence (.dat), role-based portals for Admins, Doctors, and Receptionists, and color-coded ANSI CLI menus.',
      detailsUrl: 'projects/healthcare-management-system.html',
      githubUrl: 'https://github.com/zunait/Hospital-Management-System',
      tabs: [
        { label: 'Main Menu', img: 'assets/screenshots/hms/main_menu.png', alt: 'HMS Main Menu CLI' },
        { label: 'Admin Portal', img: 'assets/screenshots/hms/admin_portal.png', alt: 'HMS Admin Portal' },
        { label: 'CLI Usage', img: 'assets/screenshots/hms/cli_usage.png', alt: 'HMS CLI Navigation' }
      ]
    },
    {
      id: 'perfume',
      title: 'Perfume E-Commerce',
      desc: 'Minimalist luxury fragrance storefront built with semantic HTML5, responsive CSS3 layouts, and vanilla JavaScript micro-interactions without external frameworks.',
      detailsUrl: 'projects/perfume-ecommerce.html',
      liveUrl: 'https://zunait.github.io/Perfume-Project/',
      githubUrl: 'https://github.com/zunait/Perfume-Project',
      tabs: [
        { label: 'Homepage', img: 'assets/screenshots/perfume/Screenshot 2026-01-04 003142.png', alt: 'Perfume Homepage' },
        { label: 'Gallery', img: 'assets/screenshots/perfume/Screenshot 2026-01-04 003154.png', alt: 'Perfume Product Gallery' },
        { label: 'Details', img: 'assets/screenshots/perfume/Screenshot 2026-01-04 003202.png', alt: 'Perfume Product Details' }
      ]
    },
    {
      id: 'playerskills',
      title: 'Player Skills Reborn Again',
      desc: 'Modernized Spigot/Paper RPG skill progression plugin for Minecraft 1.20+ with custom chest GUIs, passive attribute buffs, and full YAML configuration.',
      detailsUrl: 'projects/player-skills-reborn.html',
      githubUrl: 'https://github.com/zunait/PlayerSkillsRebornAgain',
      tabs: [
        { label: 'Skills Menu', img: 'assets/screenshots/playerskills/playerskills_gui.png', alt: 'Skills Menu GUI' },
        { label: 'Archery', img: 'assets/screenshots/playerskills/playerskills_archery.png', alt: 'Archery Skill Details' },
        { label: 'Skill Books', img: 'assets/screenshots/playerskills/playerskills_books.png', alt: 'Skill Books System' }
      ]
    },
    {
      id: 'medbot',
      title: 'Medicine Reminder Bot',
      desc: 'Automated Telegram reminder service dispatching localized Bengali medication alerts (সকাল, দুপুর, রাত) with a password-protected Flask + SQLite admin panel running 24/7 via systemd.',
      detailsUrl: 'projects/medicine-bot.html',
      tabs: [
        {
          label: 'Schedule Flow',
          note: '$ systemctl status medbot -> active (running)\n08:00 সকাল   | Pre-meal + post-meal group dispatch\n13:30 দুপুর  | APScheduler cron job (non-blocking)\n21:00 রাত    | Telegram Bot API delivery'
        },
        {
          label: 'Architecture',
          note: 'Backend: Python + Flask + SQLite\nScheduler: APScheduler background worker\nAuth: Session-protected caregiver dashboard\nService: Linux systemd unit + journalctl logs'
        }
      ]
    },
    {
      id: 'quakebr',
      title: 'QuakeBR Plugin',
      desc: 'Minecraft Battle Royale plugin engineered in Java with 3D vector raycast sniper ballistics (Railgun), burst crossbow assault rifles (AK-47), and match-state queue management.',
      detailsUrl: 'projects/quakebr.html',
      tabs: [
        {
          label: 'Ballistics',
          note: 'Railgun: 0.25m step vector raytracing -> instant hitscan + particle beam\nAK-47: Tick-scheduled burst fire with recoil dispersion vectors\nBounding box collision checks without arrow travel lag'
        },
        {
          label: 'Match Engine',
          note: 'Commands: /qbr join, /qbr leave, /get <ak|railgun>\nStates: LOBBY -> COUNTDOWN -> ACTIVE -> VICTORY\nSpectator routing and automated arena reset'
        }
      ]
    },
    {
      id: 'smp',
      title: 'Dedicated Survival Multiplayer Infrastructure',
      desc: 'Self-hosted Linux PaperMC game server maintaining a steady 20.0 TPS with G1GC Aikar JVM flags, UFW + SSH hardening, custom survival mechanics, and hourly cron backups.',
      detailsUrl: 'projects/smp-infrastructure.html',
      tabs: [
        {
          label: 'Performance',
          note: 'Engine: PaperMC (20.0 consistent TPS)\nGC Tuning: G1GC Aikar flags + optimized chunk tick rates\nSecurity: Non-root user, SSH key auth, UFW rules'
        },
        {
          label: 'Backups & Ops',
          note: 'Daemon: Custom systemd unit with auto-restart\nBackups: Hourly cron compressed .tar.gz world snapshots\nCustom survival tweaks & anti-grief protections'
        }
      ]
    }
  ];

  function createDialog(className, id) {
    const dlg = document.createElement('dialog');
    dlg.className = className;
    dlg.id = id;
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    document.body.appendChild(dlg);
    return dlg;
  }

  let projectModal = null;
  let currentProjectIdx = 0;

  function renderProjectModal(idx, tabIdx = 0) {
    if (!projectModal) projectModal = createDialog('project-dialog', 'projectModal');
    currentProjectIdx = (idx + PROJECTS_DATA.length) % PROJECTS_DATA.length;
    const p = PROJECTS_DATA[currentProjectIdx];
    const activeTab = p.tabs[tabIdx] || p.tabs[0];

    const tabsHtml = p.tabs.map((t, i) =>
      `<button type="button" class="modal-tab ${i === tabIdx ? 'active' : ''}" data-tab-idx="${i}">${t.label}</button>`
    ).join('');

    const stageHtml = activeTab.img
      ? `<img src="${activeTab.img}" alt="${activeTab.alt || p.title}" />`
      : `<pre class="modal-stage-note">${activeTab.note}</pre>`;

    const ctas = [
      `<a href="${p.detailsUrl}" class="btn btn-primary">Full Case Study &rarr;</a>`
    ];
    if (p.liveUrl) {
      ctas.push(`<a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Live Demo &nearr;</a>`);
    }
    if (p.githubUrl) {
      ctas.push(`<a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">GitHub &nearr;</a>`);
    }

    projectModal.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">${p.title}</h3>
        <button type="button" class="modal-close" aria-label="Close modal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="modal-tabs">${tabsHtml}</div>
        <div class="modal-stage">${stageHtml}</div>
        <p class="modal-desc">${p.desc}</p>
      </div>
      <div class="modal-footer">
        <div class="modal-nav-group">
          <button type="button" class="btn btn-secondary" data-modal-nav="-1">&larr; Prev</button>
          <button type="button" class="btn btn-secondary" data-modal-nav="1">Next &rarr;</button>
        </div>
        <div class="modal-cta-group">${ctas.join('')}</div>
      </div>
    `;

    projectModal.querySelector('.modal-close').addEventListener('click', () => projectModal.close());
    projectModal.querySelectorAll('.modal-tab').forEach(btn => {
      btn.addEventListener('click', () => renderProjectModal(currentProjectIdx, Number(btn.dataset.tabIdx)));
    });
    projectModal.querySelectorAll('[data-modal-nav]').forEach(btn => {
      btn.addEventListener('click', () => renderProjectModal(currentProjectIdx + Number(btn.dataset.modalNav), 0));
    });

    if (!projectModal.open) projectModal.showModal();
  }

  if (isHomePage) {
    document.querySelectorAll('.project-card[data-project-id] .project-screenshot').forEach(el => {
      const card = el.closest('.project-card');
      const pid = card ? card.getAttribute('data-project-id') : null;
      const openHandler = () => {
        const idx = PROJECTS_DATA.findIndex(p => p.id === pid);
        if (idx !== -1) renderProjectModal(idx, 0);
      };
      el.addEventListener('click', openHandler);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });
    });
  }


  /* ═══════════════════════════════════════════
     9. CASE-STUDY SCREENSHOT LIGHTBOX
  ═══════════════════════════════════════════ */

  const caseShots = Array.from(document.querySelectorAll('.screenshot-card-frame img'));
  if (caseShots.length) {
    const lightbox = createDialog('lightbox-dialog', 'lightboxDialog');
    let shotIdx = 0;

    const renderLightbox = (idx) => {
      shotIdx = (idx + caseShots.length) % caseShots.length;
      const img = caseShots[shotIdx];
      const card = img.closest('.screenshot-card');
      const label = card && card.querySelector('.screenshot-card-header span')
        ? card.querySelector('.screenshot-card-header span').textContent.trim()
        : img.alt;

      lightbox.innerHTML = `
        <div class="modal-header">
          <h3 class="modal-title">${label}</h3>
          <button type="button" class="modal-close" aria-label="Close lightbox">&times;</button>
        </div>
        <div class="modal-body">
          <div class="modal-stage" style="margin-bottom: 0;">
            <img src="${img.src}" alt="${img.alt}" />
          </div>
        </div>
        <div class="modal-footer">
          <span class="mono" style="font-size: 0.78rem; color: var(--text-muted);">${shotIdx + 1} / ${caseShots.length}</span>
          <div class="modal-nav-group">
            <button type="button" class="btn btn-secondary" data-lb-nav="-1">&larr; Prev</button>
            <button type="button" class="btn btn-secondary" data-lb-nav="1">Next &rarr;</button>
          </div>
        </div>
      `;
      lightbox.querySelector('.modal-close').addEventListener('click', () => lightbox.close());
      lightbox.querySelectorAll('[data-lb-nav]').forEach(btn => {
        btn.addEventListener('click', () => renderLightbox(shotIdx + Number(btn.dataset.lbNav)));
      });
      if (!lightbox.open) lightbox.showModal();
    };

    caseShots.forEach((img, idx) => {
      img.addEventListener('click', () => renderLightbox(idx));
    });
  }


  /* ═══════════════════════════════════════════
     10. COMMAND PALETTE (Ctrl/Cmd+K or /)
  ═══════════════════════════════════════════ */

  const prefix = isHomePage ? '' : '../index.html';
  const CMD_ITEMS = [
    { label: 'About', meta: 'Section', href: `${prefix}#about` },
    { label: 'Skills & Expertise', meta: 'Section', href: `${prefix}#skills` },
    { label: 'Projects', meta: 'Section', href: `${prefix}#projects` },
    { label: 'Education', meta: 'Section', href: `${prefix}#education` },
    { label: 'Honors & Awards', meta: 'Section', href: `${prefix}#certifications` },
    { label: 'Contact', meta: 'Section', href: `${prefix}#contact` },
    { label: 'Healthcare Management System', meta: 'C / CLI', href: isHomePage ? 'projects/healthcare-management-system.html' : 'healthcare-management-system.html' },
    { label: 'Perfume E-Commerce', meta: 'HTML / CSS / JS', href: isHomePage ? 'projects/perfume-ecommerce.html' : 'perfume-ecommerce.html' },
    { label: 'Player Skills Reborn Again', meta: 'Java / Spigot', href: isHomePage ? 'projects/player-skills-reborn.html' : 'player-skills-reborn.html' },
    { label: 'Medicine Reminder Bot', meta: 'Python / Flask', href: isHomePage ? 'projects/medicine-bot.html' : 'medicine-bot.html' },
    { label: 'QuakeBR Plugin', meta: 'Java / Raycast', href: isHomePage ? 'projects/quakebr.html' : 'quakebr.html' },
    { label: 'Dedicated SMP Infrastructure', meta: 'Linux / PaperMC', href: isHomePage ? 'projects/smp-infrastructure.html' : 'smp-infrastructure.html' },
    { label: 'Code Farm Platform', meta: 'React / Node', href: isHomePage ? 'projects/code-farm.html' : 'code-farm.html' },
    { label: 'Copy Email (251-35-362@diu.edu.bd)', meta: 'Action', action: () => copyEmailToClipboard(copyEmailBtn) },
    { label: 'Open GitHub Profile', meta: 'External', href: 'https://github.com/zunait', external: true }
  ];

  let cmdDialog = null;
  let cmdSelected = 0;
  let cmdMatches = CMD_ITEMS;

  function openCmdPalette() {
    if (!cmdDialog) {
      cmdDialog = createDialog('cmd-dialog', 'cmdPalette');
      cmdDialog.innerHTML = `
        <div class="cmd-header">
          <input type="search" class="cmd-input" placeholder="Jump to section, project, or action..." aria-label="Search navigation" />
          <button type="button" class="cmd-close" aria-label="Close">ESC</button>
        </div>
        <div class="cmd-list" role="listbox"></div>
      `;

      const input = cmdDialog.querySelector('.cmd-input');
      const list = cmdDialog.querySelector('.cmd-list');
      cmdDialog.querySelector('.cmd-close').addEventListener('click', () => cmdDialog.close());

      const runItem = (item) => {
        if (!item) return;
        cmdDialog.close();
        if (item.action) {
          item.action();
        } else if (item.external) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = item.href;
        }
      };

      const renderList = (query = '') => {
        const q = query.trim().toLowerCase();
        cmdMatches = q ? CMD_ITEMS.filter(i => `${i.label} ${i.meta}`.toLowerCase().includes(q)) : CMD_ITEMS;
        cmdSelected = 0;

        if (!cmdMatches.length) {
          list.innerHTML = `<div class="cmd-empty">No matches for "${query}"</div>`;
          return;
        }

        list.innerHTML = cmdMatches.map((item, i) => `
          <button type="button" class="cmd-item ${i === 0 ? 'is-selected' : ''}" data-cmd-idx="${i}">
            <span>${item.label}</span>
            <span class="cmd-item-meta">${item.meta}</span>
          </button>
        `).join('');

        list.querySelectorAll('.cmd-item').forEach(btn => {
          btn.addEventListener('click', () => runItem(cmdMatches[Number(btn.dataset.cmdIdx)]));
        });
      };

      input.addEventListener('input', () => renderList(input.value));
      input.addEventListener('keydown', (e) => {
        if (!cmdMatches.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          cmdSelected = (cmdSelected + 1) % cmdMatches.length;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          cmdSelected = (cmdSelected - 1 + cmdMatches.length) % cmdMatches.length;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runItem(cmdMatches[cmdSelected]);
          return;
        } else {
          return;
        }
        list.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-selected', i === cmdSelected));
      });
    }

    const input = cmdDialog.querySelector('.cmd-input');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    if (!cmdDialog.open) cmdDialog.showModal();
    setTimeout(() => input.focus(), 20);
  }

  const cmdOpenBtn = document.getElementById('cmdOpenBtn');
  const dockCmdBtn = document.getElementById('dockCmdBtn');
  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmdPalette);
  if (dockCmdBtn) dockCmdBtn.addEventListener('click', openCmdPalette);

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      openCmdPalette();
    }
  });


  /* ═══════════════════════════════════════════
     11. FOOTER - AUTO YEAR
  ═══════════════════════════════════════════ */

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }
});
