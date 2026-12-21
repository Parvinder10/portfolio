import { loadDynamicPortfolio } from './github-sync.js';

let portfolioData = null;
let activeCategory = 'ALL';
let searchQuery = '';
let showcaseOffset = 0;
let activeCertIdx = 0;
let forceSyncFn = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderThumbOrFallback(p) {
  if (p.image) {
    return `<img src="./${esc(p.image)}" alt="${esc(p.title)} architecture preview" loading="lazy" />`;
  }
  return `
    <div class="fv-fallback">
      <span>// ${esc(p.category)} · ${esc(p.language)}</span>
      <strong>${esc(p.title)}</strong>
      <span>${esc(p.metric)}</span>
    </div>
  `;
}

function renderAll(data) {
  portfolioData = data;

  const bioEl = document.getElementById('hero-bio');
  if (bioEl && data.profile?.tagline) bioEl.textContent = data.profile.tagline;

  const curatedLen = data.projects?.length || data.stats?.curatedCount || 8;
  document.getElementById('exp-repo-num').textContent = String(curatedLen).padStart(2, '0');
  document.getElementById('catalog-count').textContent = `${String(curatedLen).padStart(2, '0')} FLAGSHIP BUILDS`;

  if (data.liveSyncMeta) {
    const lbl = data.liveSyncMeta.newReposDetected > 0
      ? `CRAFT · +${data.liveSyncMeta.newReposDetected} NEW SYNCED`
      : `CRAFT · PRECISION · ${String(data.liveSyncMeta.curatedCount).padStart(2, '0')} FLAGSHIPS`;
    document.getElementById('live-sync-label').textContent = lbl;
    document.getElementById('footer-sync-meta').textContent =
      `live synced ${new Date(data.liveSyncMeta.syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  // Experience Timeline
  document.getElementById('timeline-list').innerHTML = (data.experience || []).map((e) => `
    <div class="tl-row">
      <div>
        <h4>${esc(e.role)}</h4>
        <p>${esc(e.detail)}</p>
      </div>
      <span class="tl-period">${esc(e.period)}</span>
    </div>
  `).join('');

  // Dedicated Education Card — Strictly ONLY Graduation, CGPA, and Hometown!
  const edu = (data.profile?.education && data.profile.education[0]) || {
    institution: 'Lovely Professional University',
    degree: 'B.Tech in Computer Science & Engineering (2023 – 2027)',
    cgpa: '7.23',
    hometown: 'Alwar, Rajasthan',
  };
  document.getElementById('edu-card').innerHTML = `
    <span class="handle tl"></span><span class="handle tr"></span>
    <span class="handle bl"></span><span class="handle br"></span>
    <div>
      <span class="edu-col-lbl">GRADUATION</span>
      <span class="edu-col-val">${esc(edu.degree)}</span>
      <span class="edu-col-sub">${esc(edu.institution)}</span>
    </div>
    <div>
      <span class="edu-col-lbl">CGPA</span>
      <span class="edu-col-val">${esc(edu.cgpa || '7.23')}</span>
    </div>
    <div>
      <span class="edu-col-lbl">HOMETOWN</span>
      <span class="edu-col-val">${esc(edu.hometown || data.profile?.hometown || 'Alwar, Rajasthan')}</span>
    </div>
  `;

  // Skills 4-col + Dynamic Topics
  document.getElementById('skills-4col').innerHTML = (data.skillGroups || []).map((g) => `
    <div class="sk-col">
      <h4>${esc(g.title)}</h4>
      <div class="sk-tags">
        ${(g.items || []).map((it) => `<span class="sk-tag">${esc(it)}</span>`).join('')}
      </div>
    </div>
  `).join('');

  const autoSkills = data.autoDetectedSkills || [];
  document.getElementById('auto-skill-summary').textContent = `${autoSkills.length} GITHUB SKILLS DETECTED`;
  document.getElementById('live-topics-strip').innerHTML = autoSkills.slice(0, 22).map(([k, count]) =>
    `<span class="live-topic">${esc(k.toUpperCase())} (${count})</span>`
  ).join('');

  renderCredentials();

  // RESUMES & LET'S CONNECT — Exactly 2 Resumes (GENERAL RESUME & SPECIALISED RESUME)
  const resumes = data.resumes || [
    {
      label: 'GENERAL RESUME',
      sub: 'Systems, Software & Architecture · PDF',
      file: 'assets/Parvinder_Kaur_General_Resume.pdf',
      filename: 'Parvinder_Kaur_General_Resume.pdf',
    },
    {
      label: 'SPECIALISED RESUME',
      sub: 'Data Science, AI/ML & Agentic AI · PDF',
      file: 'assets/Parvinder_Kaur_AI_ML_DataScience_Resume.pdf',
      filename: 'Parvinder_Kaur_AI_ML_DataScience_Resume.pdf',
    },
  ];

  const linkBars = [
    ...resumes.map((r) => ({
      title: r.label,
      sub: r.sub.toUpperCase(),
      href: `./${r.file}`,
      external: false,
      download: r.filename,
    })),
    {
      title: 'GITHUB',
      sub: 'GITHUB.COM/PARVINDER10',
      href: data.profile.githubUrl,
      external: true,
      download: '',
    },
    {
      title: 'LINKEDIN',
      sub: 'LINKEDIN.COM/IN/PARVINDER-KAUR30',
      href: data.profile.linkedinUrl,
      external: true,
      download: '',
    },
    {
      title: 'CREDLY BADGE WALLET',
      sub: 'IBM · LINUX FOUNDATION · MONGODB (7 VERIFIED BADGES)',
      href: 'https://www.credly.com/users/parvinder-kaur.9554817a/badges',
      external: true,
      download: '',
    },
    {
      title: "LET'S CONNECT — EMAIL",
      sub: 'PARVKAUR3010@GMAIL.COM',
      href: `mailto:${data.profile.email}`,
      external: false,
      download: '',
    },
  ];

  document.getElementById('orange-bars-stack').innerHTML = linkBars.map((item) => `
    <a href="${esc(item.href)}"
       ${item.download ? `download="${esc(item.download)}"` : ''}
       ${item.external ? 'target="_blank" rel="noopener"' : ''}
       class="orange-bar-link">
      <div>
        <div class="ob-title">${esc(item.title)}</div>
        <div class="ob-sub">${esc(item.sub)}</div>
      </div>
      <div class="ob-right">
        <span class="ob-circle">${item.download ? '↓' : '↗'}</span>
      </div>
    </a>
  `).join('');

  renderWork();
}

function resolveMediaPath(src) {
  if (!src) return '';
  return /^https?:\/\//i.test(src) ? src : `./${src}`;
}

function renderCredentials() {
  const creds = portfolioData?.credentials || [];
  if (!creds.length) return;
  const c = creds[activeCertIdx % creds.length];
  document.getElementById('cert-index').textContent =
    `${String(activeCertIdx + 1).padStart(2, '0')}–${String(creds.length).padStart(2, '0')}`;

  const spotSrc = resolveMediaPath(c.image);
  const spotWrap = document.querySelector('#cert-spotlight .cert-img-wrap');
  if (spotWrap) {
    spotWrap.innerHTML = spotSrc
      ? `<img id="spot-img" src="${esc(spotSrc)}" alt="${esc(c.title)}" class="${c.isBadge ? 'cred-badge-img' : ''}" /><div class="liquid-edge"></div>`
      : `<div class="fv-fallback"><span>${esc((c.issuer || '').toUpperCase())} · ${esc((c.date || '').toUpperCase())}</span><strong>${esc(c.title)}</strong><span>${esc(c.credentialId ? 'ID: ' + c.credentialId : 'VERIFIED DIGITAL CREDENTIAL')}</span></div><div class="liquid-edge"></div>`;
  }

  document.getElementById('spot-quote').textContent = c.quote;
  document.getElementById('spot-title').textContent = c.title;
  document.getElementById('spot-issuer').textContent = `${c.issuer} · ${c.date}`;
  document.getElementById('spot-link').href = c.verifyUrl || spotSrc || '#credentials';

  document.getElementById('cert-thumbs-grid').innerHTML = creds.map((item, i) => {
    const thumbSrc = resolveMediaPath(item.image);
    return `
      <button type="button" class="thumb-item ${i === activeCertIdx ? 'active' : ''}" data-cert-idx="${i}">
        ${thumbSrc
          ? `<img src="${esc(thumbSrc)}" alt="${esc(item.title)}" class="${item.isBadge ? 'cred-badge-thumb' : ''}" loading="lazy" />`
          : `<div class="fv-fallback" style="height:112px;"><span>${esc((item.issuer || '').toUpperCase())}</span><strong style="font-size:0.86rem;line-height:1.2;">${esc(item.title)}</strong><span>${esc((item.date || '').toUpperCase())}</span></div>`
        }
        <div class="thumb-label">${esc(item.title)}</div>
      </button>
    `;
  }).join('');

  document.querySelectorAll('.thumb-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCertIdx = Number(btn.dataset.certIdx);
      renderCredentials();
    });
  });
}

function getFilteredProjects() {
  if (!portfolioData) return [];
  return portfolioData.projects.filter((p) => {
    const matchCat = activeCategory === 'ALL' || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || [p.title, p.repoName, p.description, ...(p.stack || []), ...(p.topics || [])]
      .join(' ').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });
}

function renderWork() {
  const list = getFilteredProjects();
  const showcasePool = list;

  const cards = [];
  for (let i = 0; i < Math.min(3, showcasePool.length); i++) {
    const p = showcasePool[(showcaseOffset + i) % showcasePool.length];
    cards.push({ p, slot: i, globalNum: ((showcaseOffset + i) % showcasePool.length) + 1 });
  }

  document.getElementById('showcase-grid').innerHTML = cards.map(({ p, slot, globalNum }) => `
    <article class="show-card ${slot === 1 ? 'center-tall' : ''}" data-project-id="${esc(p.id)}">
      <div class="show-visual">
        ${renderThumbOrFallback(p)}
        <div class="sv-overlay-top">
          <span>${String(globalNum).padStart(2, '0')}–${String(showcasePool.length).padStart(2, '0')}</span>
          ${p.liveUrl ? '<span class="sv-live-badge">LIVE DEMO</span>' : `<span>${esc(p.language)}</span>`}
        </div>
        <span class="sv-overlay-metric">${esc(p.metric)}</span>
      </div>
      <div class="show-body">
        <h3 class="sv-title">${esc(p.title)}</h3>
        <p class="sv-desc">${esc(p.description)}</p>
      </div>
      <div class="show-foot">
        <span>${esc(p.category)}</span>
        <strong>Inspect Architecture ↗</strong>
      </div>
    </article>
  `).join('') || '<p class="mono-label">No matching flagship systems found.</p>';

  document.getElementById('catalog-count').textContent =
    `SHOWING ${String(list.length).padStart(2, '0')} OF ${String(portfolioData.projects.length).padStart(2, '0')} CURATED FLAGSHIPS`;

  document.getElementById('flagship-visual-grid').innerHTML = list.map((p) => `
    <article class="fv-card" data-project-id="${esc(p.id)}">
      <div class="fv-thumb">
        ${renderThumbOrFallback(p)}
      </div>
      <div class="fv-body">
        <div>
          <div class="cc-top">
            <span>${esc(p.category.toUpperCase())}</span>
            ${p.isLiveSynced ? '<span class="cc-new">NEW SYNC</span>' : `<span>${esc(p.language)}</span>`}
          </div>
          <h4 class="cc-title">${esc(p.title)}</h4>
          <p class="cc-desc">${esc(p.description)}</p>
        </div>
        <div class="cc-foot">
          <span>${esc(p.metric)}</span>
          <span>Inspect →</span>
        </div>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('[data-project-id]').forEach((el) => {
    el.addEventListener('click', () => openProjectModal(el.dataset.projectId));
  });
}

function openProjectModal(id) {
  const p = portfolioData?.projects.find((x) => x.id === id);
  if (!p) return;
  document.getElementById('pm-cat').textContent = `${p.category.toUpperCase()} · UPDATED ${p.updatedAt || '2026'}`;
  document.getElementById('pm-title').textContent = p.title;

  const visWrap = document.getElementById('pm-visual-wrap');
  const pmImg = document.getElementById('pm-img');
  if (p.image) {
    pmImg.src = `./${p.image}`;
    pmImg.alt = `${p.title} architecture preview`;
    visWrap.style.display = 'block';
  } else {
    visWrap.style.display = 'none';
  }

  document.getElementById('pm-metric').textContent = p.metric || p.language;
  document.getElementById('pm-desc').textContent = p.description;
  document.getElementById('pm-highlights').innerHTML = (p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');
  document.getElementById('pm-stack').innerHTML = (p.stack || []).map((s) => `<span class="sk-tag">${esc(s)}</span>`).join('');
  document.getElementById('pm-github').href = p.repoUrl;
  const liveBtn = document.getElementById('pm-live');
  if (p.liveUrl) {
    liveBtn.href = p.liveUrl;
    liveBtn.style.display = 'inline-flex';
  } else {
    liveBtn.style.display = 'none';
  }
  const modal = document.getElementById('project-modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function startLoopingTypewriter(phrases) {
  const el = document.getElementById('typewriter-code');
  if (!el) return;
  let pIdx = 0;
  let charIdx = 0;
  let deleting = false;

  const step = () => {
    const current = phrases[pIdx];
    if (!deleting) {
      charIdx += 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        setTimeout(step, 2200);
        return;
      }
      setTimeout(step, 42);
    } else {
      charIdx -= 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        setTimeout(step, 320);
        return;
      }
      setTimeout(step, 22);
    }
  };
  step();
}

function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  let mouse = { x: -9999, y: -9999 };

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  const count = Math.min(46, Math.floor(w / 30));
  const nodes = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.48,
    vy: (Math.random() - 0.5) * 0.48,
    r: Math.random() * 2 + 1.2,
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 84, 0, 0.3)';
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(29, 29, 29, ${(1 - dist / 135) * 0.09})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (md < 170) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(255, 84, 0, ${(1 - md / 170) * 0.35})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

function initRichMotion() {
  // 1. Custom Magnetic Cursor
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (dot && ring && window.matchMedia('(hover: hover)').matches) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    document.addEventListener('mouseover', (e) => {
      ring.classList.toggle('hovered', Boolean(e.target.closest('a, button, .show-card, .fv-card, .portrait-stage-3d, .thumb-item')));
    });
  }

  // 2. 3D Girl Portrait Tilt + Glare + Floating Parallax Chips
  const stage = document.getElementById('portrait-tilt-stage');
  if (stage) {
    const glare = stage.querySelector('.portrait-glare');
    const chips = stage.querySelectorAll('.float-chip');
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotY = (px - 0.5) * 18;
      const rotX = (0.5 - py) * 15;
      stage.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.34), transparent 55%)`;
      }
      chips.forEach((c) => {
        const d = Number(c.dataset.depth || 20);
        c.style.transform = `translate3d(${(px - 0.5) * d}px, ${(py - 0.5) * d}px, 30px)`;
      });
    });
    stage.addEventListener('mouseleave', () => {
      stage.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      chips.forEach((c) => { c.style.transform = ''; });
    });
  }

  // 3. 3D Card Tilt on Showcase & Flagship Cards + Kinetic Text Scramble
  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.show-card, .fv-card');
    if (card) {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(950px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 7}deg) translateY(-7px)`;
    }
  }, { passive: true });
  document.addEventListener('mouseout', (e) => {
    const card = e.target.closest('.show-card, .fv-card');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  document.querySelectorAll('.f-pill, .b-link span:first-child').forEach((el) => {
    const orig = el.textContent;
    el.addEventListener('mouseenter', () => {
      let iter = 0;
      clearInterval(el._scrambleTimer);
      el._scrambleTimer = setInterval(() => {
        el.textContent = orig.split('').map((ch, idx) => {
          if (ch === ' ' || ch === '&' || idx < iter) return orig[idx];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        iter += 0.65;
        if (iter >= orig.length) {
          el.textContent = orig;
          clearInterval(el._scrambleTimer);
        }
      }, 24);
    });
  });

  // 4. Magnetic buttons
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

function initInteractions() {
  const burgerBtn = document.getElementById('burger-btn');
  const burgerCard = document.getElementById('burger-card');
  burgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = burgerCard.classList.toggle('open');
    burgerBtn.classList.toggle('active', open);
    burgerBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.burger-wrap')) {
      burgerCard.classList.remove('open');
      burgerBtn.classList.remove('active');
    }
  });
  document.querySelectorAll('.b-link').forEach((a) => {
    a.addEventListener('click', () => {
      burgerCard.classList.remove('open');
      burgerBtn.classList.remove('active');
    });
  });

  document.getElementById('carousel-prev').addEventListener('click', () => {
    const len = getFilteredProjects().length || 1;
    showcaseOffset = (showcaseOffset - 1 + len) % len;
    renderWork();
  });
  document.getElementById('carousel-next').addEventListener('click', () => {
    const len = getFilteredProjects().length || 1;
    showcaseOffset = (showcaseOffset + 1) % len;
    renderWork();
  });

  document.getElementById('cert-prev').addEventListener('click', () => {
    const len = portfolioData?.credentials?.length || 1;
    activeCertIdx = (activeCertIdx - 1 + len) % len;
    renderCredentials();
  });
  document.getElementById('cert-next').addEventListener('click', () => {
    const len = portfolioData?.credentials?.length || 1;
    activeCertIdx = (activeCertIdx + 1) % len;
    renderCredentials();
  });

  document.querySelectorAll('#filter-pills .f-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#filter-pills .f-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.cat;
      showcaseOffset = 0;
      renderWork();
    });
  });

  document.getElementById('repo-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    showcaseOffset = 0;
    renderWork();
  });

  document.getElementById('hero-sync-btn').addEventListener('click', async () => {
    const btn = document.getElementById('hero-sync-btn');
    btn.textContent = '↻ Syncing...';
    if (forceSyncFn) {
      const updated = await forceSyncFn();
      if (updated) renderAll(updated);
    }
    btn.textContent = '✓ Synced';
    setTimeout(() => { btn.textContent = '↻ Sync'; }, 1800);
  });

  const modal = document.getElementById('project-modal');
  document.getElementById('pm-close').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.classList.remove('open'); });

  const bar = document.getElementById('scroll-progress-bar');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0) bar.style.width = `${(window.scrollY / max) * 100}%`;
  }, { passive: true });
}

function initAnimations() {
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.reveal-line .line-inner', {
    y: '110%',
    duration: 0.9,
    stagger: 0.14,
    ease: 'power4.out',
  });
  gsap.from('.portrait-stage-3d', {
    y: 36,
    opacity: 0,
    duration: 0.9,
    delay: 0.16,
    ease: 'power3.out',
  });

  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  // Realistic eased scroll-triggered counter (DSA 300+ & Flagships 08)
  const counterEls = document.querySelectorAll('.count-num');
  if (counterEls.length) {
    const animateCounter = (el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      const target = Number(el.dataset.target || 300);
      const duration = 1650;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        // easeOutExpo for realistic fast-then-settle odometer feel
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    counterEls.forEach((el) => obs.observe(el));
  }
  ScrollTrigger.refresh();
}

(async function boot() {
  initAmbientCanvas();
  initInteractions();
  initRichMotion();
  startLoopingTypewriter([
    'while (alive) { dream(); architect(); build(); launch(); }',
    ' craft.precision.velocity(); // zero fragile abstractions',
    ' systems.verify({ invariants: true, scale: "production" });',
  ]);
  const { baseData, forceSync } = await loadDynamicPortfolio((updated) => {
    renderAll(updated);
  });
  forceSyncFn = forceSync;
  renderAll(baseData);
  initAnimations();
})();
