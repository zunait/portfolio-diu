/**
 * main.js — Vanilla JS for Zunait Hossain Ratul's Portfolio
 *
 * Features:
 *  1. Mobile navbar hamburger toggle
 *  2. Top scroll progress bar
 *  3. Scroll-reveal animation (IntersectionObserver)
 *  4. Active nav link highlighting based on scroll position
 *  5. Project category filter tabs
 *  6. One-click email copy button
 *  7. Footer year auto-update
 */

/* ─────────────────────────────────────────────
   WAIT FOR THE DOM TO BE FULLY LOADED
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  /* ═══════════════════════════════════════════
     1. MOBILE MENU / NAV TOGGLE
     Shows / hides the .nav-links list on mobile.
  ═══════════════════════════════════════════ */

  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    const closeMobileMenu = () => {
      navLinks.classList.remove('active');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close the mobile menu when any navigation anchor link is clicked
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
     2. SCROLL PROGRESS HAIRLINE
  ═══════════════════════════════════════════ */

  const progressBar = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();


  /* ═══════════════════════════════════════════
     3. SCROLL-REVEAL ANIMATION
     All elements with class .reveal start hidden
     (opacity: 0, translated down) in CSS.
     An IntersectionObserver adds .revealed when
     they enter the viewport, triggering the CSS
     transition back to visible.
  ═══════════════════════════════════════════ */

  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      {
        threshold: 0,
        rootMargin: '0px',
      }
    );

    const revealVisibleOrPassed = () => {
      revealElements.forEach(el => {
        if (el.classList.contains('revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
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
     5. ACTIVE NAV LINK HIGHLIGHTING
     As the user scrolls, we determine which
     section is currently most visible and add
     the .active class to its matching nav link.
  ═══════════════════════════════════════════ */

  // All sections that have matching nav links
  const sections = document.querySelectorAll('section[id]');
  const allNavLinks = document.querySelectorAll('a.nav-link');

  /**
   * Find which section is currently in the viewport
   * and highlight the matching nav link.
   */
  function updateActiveNav() {
    if (!sections.length) return;

    let currentSectionId = '';
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

    if (atBottom) {
      currentSectionId = sections[sections.length - 1].getAttribute('id');
    } else {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;

      sections.forEach(section => {
        const sectionTop    = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
          currentSectionId = section.getAttribute('id');
        }
      });
    }

    // Update nav links
    allNavLinks.forEach(link => {
      const href = link.getAttribute('href'); // e.g. "#about"
      if (href === '#' + currentSectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav(); // Run once on load


  /* ═══════════════════════════════════════════
     5. PROJECT CATEGORY FILTER
  ═══════════════════════════════════════════ */

  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectCards = document.querySelectorAll('.project-card[data-category]');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        filterBtns.forEach(b => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-pressed', String(isMatch));
        });

        projectCards.forEach(card => {
          const categories = (card.getAttribute('data-category') || '').split(' ');
          const show = filter === 'all' || categories.includes(filter);
          card.classList.toggle('is-hidden', !show);
          if (show) card.classList.add('revealed');
        });

        updateActiveNav();
        updateScrollProgress();
      });
    });
  }


  /* ═══════════════════════════════════════════
     6. EMAIL COPY TO CLIPBOARD
  ═══════════════════════════════════════════ */

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    let resetTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'COPIED';
        copyEmailBtn.classList.add('copied');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyEmailBtn.textContent = 'COPY';
          copyEmailBtn.classList.remove('copied');
        }, 1800);
      } catch {
        copyEmailBtn.textContent = '251-35-362@diu.edu.bd';
      }
    });
  }


  /* ═══════════════════════════════════════════
     7. FOOTER — AUTO YEAR
     Keeps the copyright year always current
     without having to manually edit the HTML.
  ═══════════════════════════════════════════ */

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }


}); // end DOMContentLoaded
