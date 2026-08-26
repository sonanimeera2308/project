/* =====================================================================
   PAWS OF HOPE — SHARED SITE SCRIPT
   Handles: mobile nav, scroll effects, reveal animations, animated
   counters, back-to-top, toasts, and all form interactions
   (contact / donate / newsletter / volunteer registration + admin).

   V2 additions (kept isolated at the top so they run first and never
   block the rest of the script if something below throws):
   page-transition curtain, scroll progress bar, image shimmer-reveal,
   card tilt/glow, button ripple.
   ===================================================================== */

/* ---------------- Page transition curtain ---------------- */
/* Runs immediately (not gated on the big DOMContentLoaded handler)
   so the curtain retracts as early as possible and reacts instantly
   to link clicks, independent of everything else on the page. */
(function () {
  try {
    var overlay = document.querySelector('.page-transition-overlay');
    if (!overlay) return;

    function reveal() {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          overlay.classList.remove('active');
        });
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', reveal);
    } else {
      reveal();
    }

    // Safety net: if anything stalls, never leave the curtain stuck.
    setTimeout(function () { overlay.classList.remove('active'); }, 1500);

    // Restore instantly when navigating back/forward via bfcache.
    window.addEventListener('pageshow', function (e) {
      overlay.classList.remove('active');
    });

    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      if (/^(mailto:|tel:|https?:\/\/|\/\/)/i.test(href)) return; // external / special links pass through
      if (!/\.html($|\?|#)/i.test(href)) return; // only intercept internal .html page links

      e.preventDefault();
      overlay.classList.add('active');
      setTimeout(function () { window.location.href = href; }, 420);
    });
  } catch (err) {
    // Fail silently — navigation must always keep working even if this breaks.
  }
})();

/* ---------------- Scroll progress bar ---------------- */
(function () {
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(bar);
  });
  function update() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop;
    var height = (doc.scrollHeight - doc.clientHeight) || 1;
    var pct = Math.min(100, Math.max(0, (scrollTop / height) * 100));
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ---------------- Image shimmer-reveal ---------------- */
(function () {
  function markLoaded(img) { img.classList.add('img-loaded'); }
  function initImages() {
    document.querySelectorAll('img').forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) {
        markLoaded(img);
      } else {
        img.addEventListener('load', function () { markLoaded(img); });
        img.addEventListener('error', function () { markLoaded(img); });
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initImages);
  } else {
    initImages();
  }
})();

/* ---------------- Card tilt + glow ---------------- */
(function () {
  var supportsHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (!supportsHover) return;

  function attachTilt(el) {
    el.addEventListener('mousemove', function (e) {
      var rect = el.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width;
      var y = (e.clientY - rect.top) / rect.height;
      var tiltY = (x - 0.5) * 8;   // rotateY
      var tiltX = (0.5 - y) * 6;   // rotateX
      el.style.setProperty('--tiltX', tiltX.toFixed(2) + 'deg');
      el.style.setProperty('--tiltY', tiltY.toFixed(2) + 'deg');
      el.style.setProperty('--glowX', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--glowY', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('mouseleave', function () {
      el.style.setProperty('--tiltX', '0deg');
      el.style.setProperty('--tiltY', '0deg');
    });
  }

  function initTilt() {
    document.querySelectorAll('.value-card, .card, .team-card, .counter, .donor-stat-card')
      .forEach(attachTilt);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTilt);
  } else {
    initTilt();
  }
})();

/* ---------------- Button ripple ---------------- */
(function () {
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn) return;
    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 650);
  });
})();

document.addEventListener('DOMContentLoaded', function () {



  /* ---------------- Cursor spotlight on atmospheric sections ---------------- */
  (function () {
    const supportsHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (!supportsHover) return;
    const sections = document.querySelectorAll('.hero, .page-banner, .join');
    sections.forEach(function (sec) {
      sec.addEventListener('mousemove', function (e) {
        const rect = sec.getBoundingClientRect();
        sec.style.setProperty('--spotX', ((e.clientX - rect.left) / rect.width * 100) + '%');
        sec.style.setProperty('--spotY', ((e.clientY - rect.top) / rect.height * 100) + '%');
      });
    });
  })();

  /* ---------------- Gentle scroll parallax for hero/banner content ---------------- */
  (function () {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('.hero-content, .banner-content');
    if (!targets.length || reduceMotion) return;
    let ticking = false;
    function update() {
      targets.forEach(function (el) {
        const rect = el.getBoundingClientRect();
        const offset = rect.top * -0.06;
        const clamped = Math.max(-24, Math.min(24, offset));
        el.style.transform = 'translateY(' + clamped.toFixed(1) + 'px)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  })();

  /* ---------------- Mobile nav ---------------- */
  const navbar = document.querySelector('.navbar');
  const navMenu = document.querySelector('.navbar nav');

  if (navbar && navMenu) {
    const toggle = document.createElement('button');
    toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-label', 'Toggle navigation menu');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    navbar.appendChild(toggle);

    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    function closeMenu() {
      navMenu.classList.remove('open');
      toggle.classList.remove('open');
      overlay.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
    }
    function toggleMenu() {
      const isOpen = navMenu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      overlay.classList.toggle('show', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    }
    toggle.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', closeMenu);
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (window.innerWidth > 980) closeMenu(); });
  }

  /* ---------------- Navbar scroll shadow ---------------- */
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- Back to top ---------------- */
  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
  document.body.appendChild(backToTop);
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------- Scroll reveal ---------------- */
  const revealTargets = document.querySelectorAll(
    '.about-section, .values h2, .value-card, .team h2, .team-card, ' +
    '.featured h2, .card, .gallery h2, .gallery-grid img, .join h2, ' +
    '.impact h2, .counter, .donor-stat-card'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('in-view'), (i % 4) * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in-view'));
  }

  /* ---------------- Animated counters ---------------- */
  const counters = document.querySelectorAll('.counter h3, .donor-stat-card h3');
  function animateCounter(el) {
    const raw = el.textContent.trim();
    const match = raw.match(/([\d,]+)(\+?)/);
    if (!match) return;
    const target = parseInt(match[1].replace(/,/g, ''), 10);
    if (isNaN(target)) return;
    const suffix = match[2] || '';
    const prefix = raw.startsWith('₹') ? '₹' : '';
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = prefix + value.toLocaleString('en-IN') + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target.toLocaleString('en-IN') + suffix;
    }
    requestAnimationFrame(tick);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = 'true';
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => counterIO.observe(el));
  }

  /* ---------------- Toast helper ---------------- */
  let toastEl = document.querySelector('.toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.innerHTML = '<i class="fas fa-check-circle"></i><span></span>';
    document.body.appendChild(toastEl);
  }
  let toastTimer;
  window.showToast = function (message) {
    toastEl.querySelector('span').textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  };

  /* ---------------- Generic form-message helper ---------------- */
  function showFormMessage(form, type, text) {
    let msg = form.parentElement.querySelector('.form-msg');
    if (!msg) {
      msg = document.createElement('div');
      msg.className = 'form-msg';
      form.insertAdjacentElement('afterend', msg);
    }
    msg.className = 'form-msg show ' + type;
    msg.innerHTML = (type === 'success'
      ? '<i class="fas fa-circle-check"></i>'
      : '<i class="fas fa-circle-exclamation"></i>') + '<span>' + text + '</span>';
    setTimeout(() => msg.classList.remove('show'), 5000);
  }

  function setButtonLoading(btn, loading, loadingText, defaultHTML) {
    if (loading) {
      btn.dataset.originalHtml = defaultHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner"></i> ' + loadingText;
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.originalHtml || defaultHTML;
    }
  }

  /* ---------------- Contact form ---------------- */
  const contactForm = document.querySelector('.donation-form:not(#registration)');
  if (contactForm && document.title.indexOf('Contact') !== -1) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      setButtonLoading(btn, true, 'Sending…', original);
      setTimeout(() => {
        setButtonLoading(btn, false, '', original);
        showFormMessage(contactForm, 'success', "Message sent! We'll get back to you within 1–2 business days.");
        contactForm.reset();
      }, 900);
    });
  }

  /* ---------------- Donate form ---------------- */
  const donateForm = document.getElementById('registration');
  if (donateForm) {
    const amountInput = donateForm.querySelector('input[type="number"]');
    const chipsWrap = document.createElement('div');
    chipsWrap.className = 'amount-chips';
    [500, 1000, 2500, 5000].forEach(val => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'amount-chip';
      chip.textContent = '₹' + val.toLocaleString('en-IN');
      chip.addEventListener('click', () => {
        chipsWrap.querySelectorAll('.amount-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        if (amountInput) amountInput.value = val;
      });
      chipsWrap.appendChild(chip);
    });
    if (amountInput) amountInput.insertAdjacentElement('afterend', chipsWrap);

    donateForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = donateForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      setButtonLoading(btn, true, 'Processing…', original);
      setTimeout(() => {
        setButtonLoading(btn, false, '', original);
        showFormMessage(donateForm, 'success', 'Thank you! Your generosity brings us closer to every rescue.');
        donateForm.reset();
        chipsWrap.querySelectorAll('.amount-chip').forEach(c => c.classList.remove('active'));
      }, 900);
    });
  }

  /* ---------------- Newsletter form ---------------- */
  const newsletterForm = document.querySelector('.newsletter');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const btn = newsletterForm.querySelector('button');
      const original = btn.innerHTML;
      setButtonLoading(btn, true, '…', original);
      setTimeout(() => {
        setButtonLoading(btn, false, '', original);
        showToast("Subscribed! Welcome to the Paws of Hope family.");
        newsletterForm.reset();
      }, 700);
    });
  }

  /* ---------------- Volunteer registration + admin panel ---------------- */
  const registrationForm = document.getElementById('registrationForm');
  if (registrationForm) {
    let users = [];
    try { users = JSON.parse(localStorage.getItem('pawsOfHopeUsers')) || []; }
    catch (err) { users = []; }

    const messageEl = document.getElementById('message');
    const adminPanel = document.getElementById('adminPanel');
    const usersList = document.getElementById('usersList');
    const adminBtn = document.querySelector('.admin-btn');
    const adminStats = document.getElementById('adminStats');
    const volunteerSearch = document.getElementById('volunteerSearch');
    let volunteerQuery = '';

    function escapeHTML(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function persist() {
      localStorage.setItem('pawsOfHopeUsers', JSON.stringify(users));
    }

    function renderStats() {
      if (!adminStats) return;
      const total = users.length;
      const now = Date.now();
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const thisWeek = users.filter(function (u) { return u.id >= weekAgo; }).length;
      const roleCounts = {};
      users.forEach(function (u) {
        const role = u.volunteerType || 'N/A';
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      });
      let topRole = '—';
      let topCount = 0;
      Object.keys(roleCounts).forEach(function (role) {
        if (roleCounts[role] > topCount) { topCount = roleCounts[role]; topRole = role; }
      });
      adminStats.innerHTML =
        '<div class="admin-stat"><span>Total Volunteers</span><strong>' + total + '</strong></div>' +
        '<div class="admin-stat"><span>New This Week</span><strong>' + thisWeek + '</strong></div>' +
        '<div class="admin-stat"><span>Most Requested Role</span><strong style="font-size:15px;">' + escapeHTML(topRole) + '</strong></div>';
    }

    function renderUsers() {
      if (!usersList) return;
      renderStats();
      usersList.innerHTML = '';
      const q = volunteerQuery.trim().toLowerCase();
      const filtered = q
        ? users.filter(function (u) { return u.name.toLowerCase().indexOf(q) !== -1 || u.email.toLowerCase().indexOf(q) !== -1; })
        : users;

      if (users.length === 0) {
        usersList.innerHTML = '<p class="empty">No registrations yet. Be the first to sign up!</p>';
        return;
      }
      if (filtered.length === 0) {
        usersList.innerHTML = '<p class="empty">No volunteers match your search.</p>';
        return;
      }
      filtered.forEach(function (user) {
        const index = users.indexOf(user);
        const div = document.createElement('div');
        div.className = 'user';
        div.innerHTML = `
          <div>
            <strong>#${index + 1} — ${escapeHTML(user.name)}</strong><br>
            <b>Email:</b> ${escapeHTML(user.email)}<br>
            <b>Phone:</b> ${escapeHTML(user.phone)}<br>
            <b>Role:</b> ${escapeHTML(user.volunteerType || 'N/A')}<br>
            <b>Registered:</b> ${escapeHTML(user.date)}
          </div>
          <button type="button" class="delete-btn" data-id="${user.id}">
            <i class="fas fa-trash"></i> Delete
          </button>
        `;
        usersList.appendChild(div);
      });
    }

    if (volunteerSearch) {
      volunteerSearch.addEventListener('input', function () {
        volunteerQuery = volunteerSearch.value;
        renderUsers();
      });
    }

    registrationForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const volunteerType = document.getElementById('volunteerType').value;

      if (!name || !email || !phone || !volunteerType) {
        messageEl.textContent = 'Please fill in every field before submitting.';
        messageEl.style.color = '#B3402A';
        messageEl.classList.add('show');
        return;
      }

      const submitBtn = registrationForm.querySelector('button[type="submit"]');
      const original = submitBtn.innerHTML;
      setButtonLoading(submitBtn, true, 'Registering…', original);

      setTimeout(() => {
        const newUser = {
          id: Date.now(),
          name, email, phone, volunteerType,
          date: new Date().toLocaleString()
        };
        users.push(newUser);
        persist();

        setButtonLoading(submitBtn, false, '', original);
        messageEl.style.color = '';
        messageEl.innerHTML = '<i class="fas fa-circle-check"></i> Registration successful — welcome to the team!';
        messageEl.classList.add('show');
        registrationForm.reset();

        if (adminPanel && adminPanel.classList.contains('show')) renderUsers();
      }, 700);
    });

    if (adminBtn) {
      adminBtn.addEventListener('click', function () {
        const isShown = adminPanel.classList.toggle('show');
        adminBtn.innerHTML = isShown
          ? '<i class="fas fa-eye-slash"></i> Hide Registered Volunteers'
          : '<i class="fas fa-users"></i> View Registered Volunteers';
        if (isShown) {
          try { users = JSON.parse(localStorage.getItem('pawsOfHopeUsers')) || []; }
          catch (err) { users = []; }
          renderUsers();
        }
      });
    }

    if (usersList) {
      usersList.addEventListener('click', function (e) {
        const btn = e.target.closest('.delete-btn');
        if (!btn) return;
        const id = Number(btn.dataset.id);
        if (!confirm('Delete this registration?')) return;
        users = users.filter(u => u.id !== id);
        persist();
        renderUsers();
      });
    }

    const clearBtn = document.querySelector('.clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (users.length === 0) return;
        if (!confirm('Delete ALL registrations? This cannot be undone.')) return;
        users = [];
        localStorage.removeItem('pawsOfHopeUsers');
        renderUsers();
      });
    }
  }

  /* ---------------- Donor list demo data (meera.html fragment) ---------------- */
  const donorList = document.getElementById('donorList');
  if (donorList) {
    let donors = [];
    try { donors = JSON.parse(localStorage.getItem('pawsOfHopeDonors')) || []; }
    catch (err) { donors = []; }

    const totalDonorsEl = document.getElementById('totalDonors');
    const totalAmountEl = document.getElementById('totalAmount');
    const noDonorsEl = document.getElementById('noDonors');

    function renderSkeleton() {
      donorList.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const tr = document.createElement('tr');
        tr.className = 'skeleton-row';
        tr.innerHTML = '<td><div class="sk-bar" style="width:16px;"></div></td>'
          + '<td><div class="sk-bar" style="width:70%;"></div></td>'
          + '<td><div class="sk-bar" style="width:50%;"></div></td>'
          + '<td><div class="sk-bar" style="width:60%;"></div></td>'
          + '<td><div class="sk-bar" style="width:80%;"></div></td>';
        donorList.appendChild(tr);
      }
    }

    function renderDonors() {
      donorList.innerHTML = '';
      if (donors.length === 0) {
        if (noDonorsEl) noDonorsEl.style.display = 'block';
      } else {
        if (noDonorsEl) noDonorsEl.style.display = 'none';
        donors.forEach((d, i) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `<td>${i + 1}</td><td>${d.name}</td><td>₹${d.amount}</td><td>${d.type}</td><td>${d.date}</td>`;
          donorList.appendChild(tr);
        });
      }
      if (totalDonorsEl) totalDonorsEl.textContent = donors.length;
      if (totalAmountEl) {
        const total = donors.reduce((sum, d) => sum + Number(d.amount || 0), 0);
        totalAmountEl.textContent = '₹' + total.toLocaleString('en-IN');
      }
    }
    renderSkeleton();
    setTimeout(renderDonors, 400);
  }

});
/* =====================================================================
   V3 — ADOPT PAGE
   ---------------------------------------------------------------------
   Pet data + rendering (cards, favorites, view-profile modal) all live
   in one place now: PawsStore ('pawsPets' in localStorage), rendered by
   app.js's renderPublicPets(). That keeps the Adopt page and the Admin
   dashboard reading/writing the exact same data — no separate hardcoded
   pet list here.

   This block only owns what's still generic to the page markup:
   search box + filter chips (they just show/hide whatever pet-card
   elements currently exist in #petGrid, however they got there), and
   the "#pet-id" deep-link scroll-into-view behaviour.
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {
  const petGrid = document.getElementById('petGrid');
  if (!petGrid) return;

  /* ---- Filters + search ---- */
  const searchInput = document.getElementById('petSearch');
  const speciesChips = document.querySelectorAll('[data-filter-species]');
  let activeSpecies = 'all';

  function applyFilters() {
    const q = (searchInput && searchInput.value.trim().toLowerCase()) || '';
    let visibleCount = 0;
    petGrid.querySelectorAll('.pet-card').forEach(function (card) {
      const matchesSpecies = activeSpecies === 'all' || card.dataset.species === activeSpecies;
      const matchesSearch = !q || card.dataset.name.indexOf(q) !== -1;
      const visible = matchesSpecies && matchesSearch;
      card.classList.toggle('hidden-by-filter', !visible);
      if (visible) visibleCount++;
    });
    let emptyEl = petGrid.querySelector('.pet-empty');
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.className = 'pet-empty';
        emptyEl.innerHTML = '<i class="fas fa-paw"></i>No pets match your search yet — try a different filter.';
        petGrid.appendChild(emptyEl);
      }
    } else if (emptyEl) {
      emptyEl.remove();
    }
  }

  if (searchInput) searchInput.addEventListener('input', applyFilters);
  speciesChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      speciesChips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      activeSpecies = chip.dataset.filterSpecies;
      applyFilters();
    });
  });
  // Expose so app.js can re-apply the active filter/search after it
  // re-renders #petGrid from PawsStore (e.g. after a favorite toggle
  // or a status change), instead of the grid resetting to "show all".
  window.applyPetFilters = applyFilters;

  // Favorites and the pet-profile/adoption modal are handled by
  // app.js, reading/writing straight from PawsStore ('pawsPets' /
  // 'pawsFavorites') — the same source Admin uses. That keeps this
  // file from needing its own copy of pet data.

  /* ---- Deep-link to a pet card via #id (from homepage "Adopt Me" links) ---- */
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(function () {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.style.boxShadow = '0 0 0 3px var(--amber-500)';
        setTimeout(function () { target.style.boxShadow = ''; }, 1600);
      }, 400);
    }
  }
});

/* =====================================================================
   V3 — GALLERY PAGE (filters + lightbox)
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {
  const galleryGrid = document.querySelector('.gallery-page-grid');
  if (!galleryGrid) return;

  const figures = Array.prototype.slice.call(galleryGrid.querySelectorAll('figure'));
  const filterChips = document.querySelectorAll('[data-gallery-filter]');

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filterChips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      const cat = chip.dataset.galleryFilter;
      figures.forEach(function (fig) {
        const match = cat === 'all' || fig.dataset.category === cat;
        fig.classList.toggle('hidden-by-filter', !match);
      });
    });
  });

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close"><i class="fas fa-xmark"></i></button>' +
    '<button type="button" class="lightbox-prev" aria-label="Previous image"><i class="fas fa-chevron-left"></i></button>' +
    '<img src="" alt="">' +
    '<button type="button" class="lightbox-next" aria-label="Next image"><i class="fas fa-chevron-right"></i></button>' +
    '<div class="lightbox-counter"></div>';
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector('img');
  const lbCounter = lightbox.querySelector('.lightbox-counter');
  let currentIndex = 0;

  function visibleFigures() {
    return figures.filter(function (f) { return !f.classList.contains('hidden-by-filter'); });
  }

  function openLightbox(fig) {
    const list = visibleFigures();
    currentIndex = list.indexOf(fig);
    updateLightbox(list);
    lightbox.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function updateLightbox(list) {
    list = list || visibleFigures();
    const fig = list[currentIndex];
    if (!fig) return;
    const img = fig.querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCounter.textContent = (currentIndex + 1) + ' / ' + list.length;
  }
  function closeLightbox() {
    lightbox.classList.remove('show');
    document.body.style.overflow = '';
  }
  function step(dir) {
    const list = visibleFigures();
    currentIndex = (currentIndex + dir + list.length) % list.length;
    updateLightbox(list);
  }

  figures.forEach(function (fig) {
    fig.addEventListener('click', function () { openLightbox(fig); });
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', function () { step(-1); });
  lightbox.querySelector('.lightbox-next').addEventListener('click', function () { step(1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('show')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
});

/* =====================================================================
   V3 — FAQ PAGE (accordion + category filter)
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {
  const faqList = document.querySelector('.faq-list');
  if (!faqList) return;

  const items = faqList.querySelectorAll('.faq-item');
  items.forEach(function (item) {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    question.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');
      items.forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  const categoryChips = document.querySelectorAll('[data-faq-filter]');
  categoryChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      categoryChips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      const cat = chip.dataset.faqFilter;
      let visible = 0;
      items.forEach(function (item) {
        const match = cat === 'all' || item.dataset.category === cat;
        item.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      let emptyEl = faqList.querySelector('.faq-empty');
      if (visible === 0) {
        if (!emptyEl) {
          emptyEl = document.createElement('p');
          emptyEl.className = 'faq-empty';
          emptyEl.textContent = 'No questions in this category yet.';
          faqList.appendChild(emptyEl);
        }
      } else if (emptyEl) {
        emptyEl.remove();
      }
    });
  });
});

/* =====================================================================
   V3 — TESTIMONIAL CAROUSEL (homepage)
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {
  const carousel = document.querySelector('.testimonial-carousel');
  if (!carousel) return;

  const track = carousel.querySelector('.testimonial-slides');
  const slides = Array.prototype.slice.call(carousel.querySelectorAll('.testimonial-slide'));
  const prevBtn = carousel.querySelector('.testimonial-prev');
  const nextBtn = carousel.querySelector('.testimonial-next');
  const dotsWrap = carousel.querySelector('.testimonial-dots');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let timer = null;

  slides.forEach(function (_, i) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'testimonial-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
    dot.addEventListener('click', function () { goTo(i); resetTimer(); });
    dotsWrap.appendChild(dot);
  });
  const dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.testimonial-dot'));

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    dots.forEach(function (d, di) { d.classList.toggle('active', di === index); });
  }
  function resetTimer() {
    if (timer) clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(function () { goTo(index + 1); }, 5500);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); resetTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); resetTimer(); });
  carousel.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
  carousel.addEventListener('mouseleave', resetTimer);

  goTo(0);
  resetTimer();
});