/* ==========================================================================
   Anthony Brusca — Interactive Resume Application Logic
   Reads structured data from window.RESUME_DATA (data.js).
   Handles filtering, search, dark mode, print view, clipboard copy, and
   PDF resume download (works both hosted as static files and inlined).
   ========================================================================== */

(function () {
  const {
    roles: ROLES,
    featuredProjects: FEATURED_PROJECTS,
    skillGroups: SKILL_GROUPS,
    categories: CATEGORIES,
    resumePdfFilename: RESUME_PDF_FILENAME
  } = window.RESUME_DATA;

  const state = {
    category: 'all',
    searchQuery: '',
    activeSkill: null,
    expandedRoles: new Set([
      'maxsolar-fda',
      'accenture-consultant',
      'accenture-senior-analyst',
      'maxsolar-systems-analyst'
    ]),
    darkMode: false
  };

  /* ---- Theme Management ---- */
  function initTheme() {
    try {
      const saved = localStorage.getItem('ab_resume_theme');
      if (saved === 'dark') {
        state.darkMode = true;
      }
    } catch (e) {
      // Ignore storage errors in sandboxed contexts
    }
    applyTheme();
  }

  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.darkMode);
    try {
      localStorage.setItem('ab_resume_theme', state.darkMode ? 'dark' : 'light');
    } catch (e) {
      // Ignore storage errors
    }
  }

  /* ---- Filtering Logic ---- */
  function getFilteredRoles() {
    const q = state.searchQuery.trim().toLowerCase();
    return ROLES.filter((role) => {
      const matchesCat = state.category === 'all' || role.categories.includes(state.category);
      const matchesSkill =
        !state.activeSkill ||
        role.skills.some((s) => s.toLowerCase() === state.activeSkill.toLowerCase());
      let matchesQuery = true;
      if (q) {
        const haystack = [
          role.title,
          role.subtitle,
          role.company,
          role.location,
          role.summary,
          role.dates,
          ...role.bullets,
          ...role.skills,
          ...role.projects.map((p) => p.name + ' ' + p.details)
        ]
          .join(' ')
          .toLowerCase();
        matchesQuery = haystack.includes(q);
      }
      return matchesCat && matchesSkill && matchesQuery;
    });
  }

  /* ---- Renderers ---- */
  function renderCategoryFilters() {
    const container = document.getElementById('category-filters');
    container.innerHTML = CATEGORIES.map((cat) => {
      const count =
        cat.id === 'all'
          ? ROLES.length
          : ROLES.filter((r) => r.categories.includes(cat.id)).length;
      const active = state.category === cat.id;
      const cls = active
        ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:text-brand-700 dark:hover:text-brand-300';
      return `<button type="button" data-category="${cat.id}" class="cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${cls}">${cat.label} <span class="opacity-75 ml-0.5">(${count})</span></button>`;
    }).join('');

    container.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-category');
        renderAll();
      });
    });
  }

  function renderExperience() {
    const list = document.getElementById('experience-list');
    const filtered = getFilteredRoles();

    const filterBar = document.getElementById('active-filter-bar');
    const filterText = document.getElementById('active-filter-text');
    const hasActiveFilter =
      state.category !== 'all' ||
      state.searchQuery.trim() !== '' ||
      state.activeSkill !== null;

    if (hasActiveFilter) {
      const parts = [];
      if (state.category !== 'all') {
        const catObj = CATEGORIES.find((c) => c.id === state.category);
        parts.push(`Focus: ${catObj ? catObj.label : state.category}`);
      }
      if (state.activeSkill) parts.push(`Skill: ${state.activeSkill}`);
      if (state.searchQuery.trim()) parts.push(`Search: "${state.searchQuery.trim()}"`);
      filterText.textContent = `Showing ${filtered.length} of ${ROLES.length} roles · ${parts.join(' · ')}`;
      filterBar.classList.remove('hidden');
    } else {
      filterBar.classList.add('hidden');
    }

    if (filtered.length === 0) {
      list.innerHTML = `
        <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p class="text-slate-700 dark:text-slate-200 font-semibold">No roles match those filters.</p>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Try clearing your search or selecting another focus area.</p>
        </div>`;
      return;
    }

    list.innerHTML = filtered
      .map((role) => {
        const isExpanded = state.expandedRoles.has(role.id) || hasActiveFilter;
        const projectsHtml = role.projects.length
          ? `<div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
               <div class="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">Client &amp; Internal Project Spotlights</div>
               <div class="grid grid-cols-1 gap-2.5">
                 ${role.projects
                   .map(
                     (p) => `
                   <div class="rounded-xl bg-brand-50/60 dark:bg-slate-800/60 border border-brand-100 dark:border-slate-700/80 p-3.5">
                     <div class="text-sm font-bold text-slate-900 dark:text-white">${p.name}</div>
                     <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">${p.details}</p>
                   </div>`
                   )
                   .join('')}
               </div>
             </div>`
          : '';

        return `
          <article class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:border-brand-300 dark:hover:border-brand-700 transition-colors print-break-avoid">
            <div class="p-5 sm:p-6">
              <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">${role.title}</h3>
                    ${
                      role.current
                        ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">Current</span>'
                        : ''
                    }
                  </div>
                  <div class="text-sm font-semibold text-brand-700 dark:text-brand-300">
                    ${role.company} <span class="text-slate-400 font-normal mx-1">&middot;</span>
                    <span class="text-slate-600 dark:text-slate-400 font-medium">${role.subtitle}</span>
                  </div>
                  <div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i>
                    <span>${role.location}</span>
                  </div>
                </div>
                <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <i data-lucide="calendar" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400"></i>
                    <span>${role.dates}</span>
                  </span>
                  <button type="button" data-toggle-role="${role.id}" class="role-toggle-btn no-print inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline">
                    <span>${isExpanded ? 'Hide details' : 'Show details'}</span>
                    <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>

              <p class="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">${role.summary}</p>

              <div class="role-details ${isExpanded ? 'block' : 'hidden'} mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <ul class="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 marker:text-brand-700 dark:marker:text-brand-400">
                  ${role.bullets.map((b) => `<li class="leading-relaxed">${b}</li>`).join('')}
                </ul>
                ${projectsHtml}
              </div>

              <div class="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70">
                ${role.skills
                  .slice(0, isExpanded ? role.skills.length : 6)
                  .map((skill) => {
                    const isActiveSkill =
                      state.activeSkill &&
                      state.activeSkill.toLowerCase() === skill.toLowerCase();
                    const chipCls = isActiveSkill
                      ? 'bg-brand-700 text-white border-brand-700'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:border-brand-300 dark:hover:border-brand-600';
                    return `<button type="button" data-skill-chip="${skill}" class="skill-chip px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${chipCls}">${skill}</button>`;
                  })
                  .join('')}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    list.querySelectorAll('.role-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-role');
        if (state.expandedRoles.has(id)) {
          state.expandedRoles.delete(id);
        } else {
          state.expandedRoles.add(id);
        }
        renderExperience();
        lucide.createIcons();
      });
    });

    list.querySelectorAll('.skill-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skill = btn.getAttribute('data-skill-chip');
        state.activeSkill = state.activeSkill === skill ? null : skill;
        renderAll();
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    grid.innerHTML = FEATURED_PROJECTS.map(
      (proj) => `
      <article class="${proj.featuredSpan ? 'md:col-span-2 ' : ''}rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-brand-300 dark:hover:border-brand-700 transition-colors print-break-avoid">
        <div>
          <div class="flex items-center justify-between gap-2 text-xs font-semibold">
            <span class="text-brand-700 dark:text-brand-400 uppercase tracking-wide">${proj.tag}</span>
            <span class="text-slate-500 dark:text-slate-400">${proj.period}</span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-2">${proj.title}</h3>
          <p class="text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">${proj.description}</p>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800">
          ${proj.tools
            .map(
              (t) =>
                `<span class="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300">${t}</span>`
            )
            .join('')}
        </div>
      </article>
    `
    ).join('');
  }

  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    grid.innerHTML = SKILL_GROUPS.map(
      (group) => `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm print-break-avoid">
        <div class="flex items-center gap-2.5 mb-4">
          <div class="w-9 h-9 rounded-lg bg-brand-700/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <i data-lucide="${group.icon}" class="w-4 h-4"></i>
          </div>
          <h3 class="font-bold text-slate-900 dark:text-white text-sm sm:text-base">${group.name}</h3>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${group.skills
            .map((skill) => {
              const active = state.activeSkill === skill;
              const cls = active
                ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-300';
              return `<button type="button" data-matrix-skill="${skill}" class="matrix-skill-btn px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${cls}">${skill}</button>`;
            })
            .join('')}
        </div>
      </div>
    `
    ).join('');

    grid.querySelectorAll('.matrix-skill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skill = btn.getAttribute('data-matrix-skill');
        state.activeSkill = state.activeSkill === skill ? null : skill;
        state.category = 'all';
        renderAll();
        if (state.activeSkill) {
          document.getElementById('experience').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---- Utilities: Toast, Clipboard & PDF Download ---- */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className =
      'px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold shadow-lg transition-opacity duration-300';
    toast.textContent = message;
    container.innerHTML = '';
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(`Copied: ${text}`))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`Copied: ${text}`);
    } catch (e) {
      showToast('Unable to copy automatically');
    }
    document.body.removeChild(ta);
  }

  function triggerEmbeddedPdfDownload(e) {
    if (typeof window.EMBEDDED_RESUME_PDF_B64 !== 'string' || !window.EMBEDDED_RESUME_PDF_B64) {
      // Standard static hosting: let the native <a href="..." download> proceed
      showToast('Downloading latest PDF resume...');
      return;
    }
    e.preventDefault();
    try {
      const binary = atob(window.EMBEDDED_RESUME_PDF_B64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = RESUME_PDF_FILENAME;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('Downloaded Anthony_Brusca_Resume_2026-12-07.pdf');
    } catch (err) {
      showToast('Could not start PDF download');
    }
  }

  function renderAll() {
    renderCategoryFilters();
    renderExperience();
    renderSkills();
    lucide.createIcons();
  }

  /* ---- Event Wiring ---- */
  function wireControls() {
    document.getElementById('theme-toggle').addEventListener('click', () => {
      state.darkMode = !state.darkMode;
      applyTheme();
    });

    const doPrint = () => {
      ROLES.forEach((r) => state.expandedRoles.add(r.id));
      renderExperience();
      lucide.createIcons();
      setTimeout(() => window.print(), 100);
    };
    document.getElementById('print-btn').addEventListener('click', doPrint);
    document.getElementById('mobile-print-btn').addEventListener('click', doPrint);

    document.querySelectorAll('.download-resume-btn').forEach((btn) => {
      btn.addEventListener('click', triggerEmbeddedPdfDownload);
    });

    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    mobileBtn.addEventListener('click', () => {
      const isOpen = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden', isOpen);
      mobileBtn.setAttribute('aria-expanded', String(!isOpen));
    });
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });

    const searchInput = document.getElementById('experience-search');
    const clearBtn = document.getElementById('clear-search-btn');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearBtn.classList.toggle('hidden', state.searchQuery.length === 0);
      renderExperience();
      lucide.createIcons();
    });
    clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderExperience();
      lucide.createIcons();
    });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.category = 'all';
      state.searchQuery = '';
      state.activeSkill = null;
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderAll();
    });

    document.getElementById('expand-all-btn').addEventListener('click', () => {
      ROLES.forEach((r) => state.expandedRoles.add(r.id));
      renderExperience();
      lucide.createIcons();
    });
    document.getElementById('collapse-all-btn').addEventListener('click', () => {
      state.expandedRoles.clear();
      renderExperience();
      lucide.createIcons();
    });

    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.getAttribute('data-copy'));
      });
    });
  }

  initTheme();
  renderProjects();
  wireControls();
  renderAll();
})();
