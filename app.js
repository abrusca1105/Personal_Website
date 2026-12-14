/* ==========================================================================
   Anthony Brusca — Interactive Resume Application Logic
   Loads structured data from resume.yaml via data.js (window.loadResumeData).
   Renders all sections dynamically and handles filtering, search, dark mode,
   print view, clipboard copy, and PDF resume download.
   ========================================================================== */

(function () {
  let DATA = null;

  const state = {
    category: 'all',
    searchQuery: '',
    activeSkill: null,
    timelineRange: 'postgrad',
    expandedRoles: new Set(),
    darkMode: false
  };

  /* ---- HTML Escaping Helper ---- */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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

  /* ---- Error Display ---- */
  function showLoadError(err) {
    const banner = document.getElementById('data-error-banner');
    if (!banner) return;

    const isFileProtocol = err && err.code === 'FILE_PROTOCOL';
    banner.innerHTML = `
      <div class="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 p-5 text-sm text-amber-950 dark:text-amber-100 shadow-sm">
        <div class="font-bold text-base mb-1">${
          isFileProtocol ? 'Local Preview Requires a Local Web Server' : 'Unable to Load resume.yaml'
        }</div>
        <p class="leading-relaxed">${escapeHtml(err && err.message ? err.message : String(err))}</p>
        ${
          isFileProtocol
            ? '<p class="mt-2 text-xs opacity-90">Tip: Double-click <code class="px-1.5 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900 font-mono">preview.bat</code> in this folder (or use VS Code Live Server) to view the site at <code class="px-1.5 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900 font-mono">http://localhost:8080</code>.</p>'
            : ''
        }
      </div>
    `;
    banner.classList.remove('hidden');
  }

  /* ---- Static-from-YAML Section Renderers ---- */
  function renderProfile() {
    const { profile } = DATA;

    if (profile.pageTitle) {
      document.title = profile.pageTitle;
    }

    const headerName = document.getElementById('header-name');
    const headerDomain = document.getElementById('header-domain');
    if (headerName) headerName.textContent = profile.name;
    if (headerDomain) headerDomain.textContent = profile.siteDomain;

    const heroName = document.getElementById('hero-name');
    const heroHeadline = document.getElementById('hero-headline');
    const heroTagline = document.getElementById('hero-tagline');
    const heroLinkedin = document.getElementById('hero-linkedin');
    const heroHeadshot = document.getElementById('hero-headshot');

    if (heroName) heroName.textContent = profile.name;
    if (heroHeadline) heroHeadline.textContent = profile.headline;
    if (heroTagline) heroTagline.textContent = profile.tagline;
    if (heroLinkedin && profile.linkedinUrl) {
      heroLinkedin.href = profile.linkedinUrl;
    }
    if (heroHeadshot && profile.headshot) {
      heroHeadshot.src = profile.headshot;
      heroHeadshot.alt = `${profile.name} headshot`;
    }

    const badgesContainer = document.getElementById('hero-badges');
    if (badgesContainer) {
      badgesContainer.innerHTML = profile.heroBadges
        .map((badge) => {
          const iconHtml = badge.icon
            ? `<i data-lucide="${escapeHtml(badge.icon)}" class="w-3.5 h-3.5${
                badge.highlight ? '' : ' text-brand-700 dark:text-brand-400'
              }"></i>`
            : '';
          if (badge.href) {
            const cls = badge.highlight
              ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white shadow-sm transition-colors'
              : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors';
            return `<a href="${escapeHtml(badge.href)}" class="${cls}">${iconHtml}${escapeHtml(badge.label)}</a>`;
          }
          return `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
              ${iconHtml}
              ${escapeHtml(badge.label)}
            </span>`;
        })
        .join('');
    }

    const kpiContainer = document.getElementById('kpi-strip');
    if (kpiContainer) {
      kpiContainer.innerHTML = profile.kpis
        .map((kpi) => {
          if (kpi.highlight) {
            const tag = kpi.href ? 'a' : 'div';
            const hrefAttr = kpi.href ? ` href="${escapeHtml(kpi.href)}"` : '';
            return `
              <${tag}${hrefAttr} class="rounded-2xl bg-brand-700 dark:bg-brand-800 border border-brand-600 p-4 sm:p-5 shadow-sm hover:bg-brand-800 dark:hover:bg-brand-700 transition-colors">
                <div class="flex items-center justify-between">
                  <div class="text-2xl sm:text-3xl font-extrabold text-white">${escapeHtml(kpi.value)}</div>
                  ${kpi.icon ? `<i data-lucide="${escapeHtml(kpi.icon)}" class="w-5 h-5 text-brand-200"></i>` : ''}
                </div>
                <div class="text-xs sm:text-sm font-medium text-brand-100 mt-1">${escapeHtml(kpi.label)}</div>
              </${tag}>`;
          }
          const tag = kpi.href ? 'a' : 'div';
          const hrefAttr = kpi.href ? ` href="${escapeHtml(kpi.href)}"` : '';
          const hoverCls = kpi.href
            ? ' hover:border-brand-300 dark:hover:border-brand-700 transition-colors'
            : '';
          return `
            <${tag}${hrefAttr} class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm${hoverCls}">
              <div class="text-2xl sm:text-3xl font-extrabold text-brand-700 dark:text-brand-300">${escapeHtml(kpi.value)}</div>
              <div class="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 mt-1">${escapeHtml(kpi.label)}</div>
            </${tag}>`;
        })
        .join('');
    }
  }

  function renderCertifications() {
    const container = document.getElementById('certifications-list');
    if (!container) return;

    container.innerHTML = DATA.certifications
      .map(
        (cert) => `
      <div class="rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 text-white p-6 sm:p-8 shadow-lg border border-brand-600/40 print-break-avoid">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="flex items-start gap-4 sm:gap-5">
            <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-inner">
              <i data-lucide="badge-check" class="w-8 h-8 text-white"></i>
            </div>
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-brand-200">${escapeHtml(cert.category || 'Professional Certification')}</span>
                ${
                  cert.status
                    ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 border border-emerald-300/40 text-emerald-100">
                         <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>
                         ${escapeHtml(cert.status)}
                       </span>`
                    : ''
                }
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                ${escapeHtml(cert.name)}
              </h2>
              <p class="text-sm font-semibold text-brand-100">
                ${escapeHtml(cert.issuer)}${cert.issued ? ` &middot; Issued ${escapeHtml(cert.issued)}` : ''}
              </p>
              ${
                cert.description
                  ? `<p class="text-sm text-brand-100/90 leading-relaxed max-w-2xl pt-1">${escapeHtml(cert.description)}</p>`
                  : ''
              }
            </div>
          </div>

          <div class="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:text-right border-t lg:border-t-0 lg:border-l border-white/15 pt-4 lg:pt-0 lg:pl-6">
            ${
              cert.validity
                ? `<div>
                     <div class="text-[11px] font-semibold uppercase tracking-wider text-brand-200">Validity Window</div>
                     <div class="text-base font-extrabold text-white mt-0.5">${escapeHtml(cert.validity)}</div>
                   </div>`
                : ''
            }
            ${
              Array.isArray(cert.tags) && cert.tags.length
                ? `<div class="flex flex-wrap lg:justify-end gap-1.5 pt-1">
                     ${cert.tags
                       .map(
                         (tag) =>
                           `<span class="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-semibold text-white">${escapeHtml(tag)}</span>`
                       )
                       .join('')}
                   </div>`
                : ''
            }
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  function renderExperienceHeader() {
    const sec = DATA.experienceSection || {};
    const eyebrow = document.getElementById('experience-eyebrow');
    const heading = document.getElementById('experience-heading');
    const subheading = document.getElementById('experience-subheading');
    if (eyebrow && sec.eyebrow) eyebrow.textContent = sec.eyebrow;
    if (heading && sec.heading) heading.textContent = sec.heading;
    if (subheading && sec.subheading) subheading.textContent = sec.subheading;
  }

  function renderEducationSection() {
    const grid = document.getElementById('education-grid');
    if (!grid) return;

    const educationCardHtml = `
      <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between print-break-avoid">
        <div>
          <div class="w-10 h-10 rounded-xl bg-brand-700/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center mb-4">
            <i data-lucide="graduation-cap" class="w-5 h-5"></i>
          </div>
          <div class="space-y-5">
            ${DATA.education
              .map(
                (edu, idx) => `
              <div class="${idx > 0 ? 'pt-5 border-t border-slate-200 dark:border-slate-800' : ''}">
                <div class="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">${escapeHtml(edu.type || 'Degree')}</div>
                <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-1">${escapeHtml(edu.institution)}</h3>
                ${edu.school ? `<p class="text-sm text-slate-600 dark:text-slate-400">${escapeHtml(edu.school)}</p>` : ''}
                ${edu.dates ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(edu.dates)}</p>` : ''}
                ${
                  edu.details.length
                    ? `<div class="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                         ${edu.details
                           .map(
                             (d) =>
                               `<p><span class="font-semibold text-slate-900 dark:text-white">${escapeHtml(d.label)}:</span> ${escapeHtml(d.value)}</p>`
                           )
                           .join('')}
                       </div>`
                    : ''
                }
                ${
                  edu.gpaValue
                    ? `<div class="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                         <span class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">${escapeHtml(edu.gpaLabel || 'Cumulative GPA')}</span>
                         <span class="text-base font-extrabold text-brand-700 dark:text-brand-300">${escapeHtml(edu.gpaValue)}</span>
                       </div>`
                    : ''
                }
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`;

    const honorsCardHtml = `
      <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 print-break-avoid">
        <div class="w-10 h-10 rounded-xl bg-brand-700/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center mb-4">
          <i data-lucide="trophy" class="w-5 h-5"></i>
        </div>
        <div class="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">Honors &amp; Recognition</div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-1">Awards &amp; Distinctions</h3>
        <ul class="mt-4 space-y-3.5">
          ${DATA.honors
            .map((honor) =>
              honor.secondary
                ? `<li class="border-l-2 border-slate-300 dark:border-slate-700 pl-3.5">
                     <div class="text-sm font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(honor.title)}</div>
                     <div class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(honor.detail)}</div>
                   </li>`
                : `<li class="border-l-2 border-brand-700 pl-3.5">
                     <div class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(honor.title)}</div>
                     <div class="text-xs text-slate-600 dark:text-slate-400">${escapeHtml(honor.detail)}</div>
                   </li>`
            )
            .join('')}
        </ul>
      </div>`;

    const volunteerCardHtml = `
      <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 print-break-avoid">
        <div class="w-10 h-10 rounded-xl bg-brand-700/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center mb-4">
          <i data-lucide="heart-handshake" class="w-5 h-5"></i>
        </div>
        <div class="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">Community Service</div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-1">Volunteer Experience</h3>
        <ul class="mt-4 space-y-4">
          ${DATA.volunteer
            .map(
              (vol) => `
            <li class="border-l-2 border-brand-700 pl-3.5">
              <div class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(vol.title)}</div>
              <div class="text-xs font-medium text-brand-700 dark:text-brand-300">${escapeHtml(vol.organization)}</div>
              ${
                vol.description
                  ? `<p class="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">${escapeHtml(vol.description)}</p>`
                  : ''
              }
              ${
                vol.events.length
                  ? `<ul class="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                       ${vol.events
                         .map(
                           (ev) => `
                         <li class="flex items-baseline gap-1.5">
                           <span class="font-semibold text-slate-800 dark:text-slate-200 shrink-0">${escapeHtml(ev.displayDate || ev.date)}</span>
                           <span>&middot; ${escapeHtml(ev.location)}</span>
                         </li>`
                         )
                         .join('')}
                     </ul>`
                  : ''
              }
            </li>`
            )
            .join('')}
        </ul>
      </div>`;

    grid.innerHTML = educationCardHtml + honorsCardHtml + volunteerCardHtml;
  }

  function renderAvailability() {
    const container = document.getElementById('availability-details');
    if (!container || !DATA.availability) return;

    const av = DATA.availability;
    const badgesHtml = av.badges
      .map((badge) => {
        const isHi = badge.highlight === true;
        const cls = isHi
          ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
          : 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700';
        const iconCls = isHi ? 'text-brand-200' : 'text-brand-700 dark:text-brand-400';
        const detailCls = isHi ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400';

        return `
          <div class="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-sm transition-colors ${cls}">
            ${badge.icon ? `<i data-lucide="${escapeHtml(badge.icon)}" class="w-4 h-4 shrink-0 ${iconCls}"></i>` : ''}
            <span class="font-bold">${escapeHtml(badge.label)}</span>
            ${
              badge.detail
                ? `<span class="text-xs font-medium ${detailCls}">&middot; ${escapeHtml(badge.detail)}</span>`
                : ''
            }
          </div>`;
      })
      .join('');

    container.innerHTML = `
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">${escapeHtml(av.eyebrow)}</span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">${escapeHtml(av.heading)}</h2>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-xl">
          ${escapeHtml(av.blurb)}
        </p>
      </div>

      <div class="flex flex-wrap gap-2.5">
        ${badgesHtml}
      </div>

      <div class="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span class="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <span class="w-3.5 h-3.5 rounded-sm bg-[#7c95ad] dark:bg-[#3b6388] border border-slate-600/60 dark:border-slate-400/60 shrink-0"></span>
            <span>Current Local Commute Area (14 counties)</span>
          </span>
          <span class="inline-flex items-center gap-2">
            <span class="w-3.5 h-3.5 rounded-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shrink-0"></span>
            <span>Outside Local Commute (Remote / Relocation)</span>
          </span>
        </div>
        <p id="commute-map-status" class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 no-print">
          <i data-lucide="mouse-pointer-click" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400 shrink-0"></i>
          <span>${escapeHtml(av.mapCaption || 'Hover any shaded county on the map to inspect.')}</span>
        </p>
      </div>
    `;
  }

  function wireCommuteMapTooltip() {
    const wrapper = document.getElementById('commute-map-wrapper');
    const tooltip = document.getElementById('commute-map-tooltip');
    if (!wrapper || !tooltip) return;

    const counties = wrapper.querySelectorAll('.commute-county');
    const defaultCaption =
      (DATA && DATA.availability && DATA.availability.mapCaption) ||
      'Hover any shaded county on the map to inspect.';

    const setStatus = (countyName) => {
      const statusEl = document.getElementById('commute-map-status');
      if (!statusEl) return;
      if (countyName) {
        statusEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-sm bg-brand-700 shrink-0"></span><span class="font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(countyName)}</span><span class="text-slate-400">&middot;</span><span>Within current local commute area</span>`;
      } else {
        statusEl.innerHTML = `<i data-lucide="mouse-pointer-click" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400 shrink-0"></i><span>${escapeHtml(defaultCaption)}</span>`;
        lucide.createIcons();
      }
    };

    const positionTooltip = (e) => {
      const rect = wrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top - 10;
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    };

    counties.forEach((path) => {
      path.setAttribute('tabindex', '0');
      path.addEventListener('mouseenter', (e) => {
        const name = path.getAttribute('data-county');
        if (!name) return;
        tooltip.textContent = name;
        tooltip.classList.remove('hidden');
        positionTooltip(e);
        setStatus(name);
      });
      path.addEventListener('mousemove', positionTooltip);
      path.addEventListener('mouseleave', () => {
        tooltip.classList.add('hidden');
        setStatus(null);
      });
      path.addEventListener('focus', () => {
        const name = path.getAttribute('data-county');
        if (name) setStatus(name);
      });
      path.addEventListener('blur', () => setStatus(null));
    });
  }

  function renderContact() {
    const card = document.getElementById('contact-card');
    if (!card) return;

    const { contact, profile } = DATA;
    const pdfFilename = profile.resumePdf.filename;
    const pdfButtonLabel = profile.resumePdf.contactButtonLabel;

    const itemsHtml = contact.items
      .map((item) => {
        const externalAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        const actionHtml = item.copyable
          ? `<button type="button" data-copy="${escapeHtml(item.value)}" class="copy-btn no-print p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 transition-colors" aria-label="Copy ${escapeHtml(item.value)}">
               <i data-lucide="copy" class="w-4 h-4"></i>
             </button>`
          : item.external
            ? `<a href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer" class="no-print p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 transition-colors" aria-label="Open ${escapeHtml(item.label)}">
                 <i data-lucide="external-link" class="w-4 h-4"></i>
               </a>`
            : '';

        return `
          <div class="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-brand-200 uppercase tracking-wide">${escapeHtml(item.label)}</div>
              <a href="${escapeHtml(item.href)}"${externalAttrs} class="text-sm font-semibold text-white hover:underline break-all block mt-0.5">
                ${escapeHtml(item.value)}
              </a>
            </div>
            ${actionHtml}
          </div>`;
      })
      .join('');

    card.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
        <div class="lg:col-span-7 space-y-5">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-200">Contact</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold mt-1">${escapeHtml(contact.heading)}</h2>
            <p class="text-sm sm:text-base text-brand-100 mt-2 max-w-xl leading-relaxed">
              ${escapeHtml(contact.blurb)}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            ${itemsHtml}
          </div>

          <div class="pt-1 no-print">
            <a href="${escapeHtml(pdfFilename)}" download="${escapeHtml(pdfFilename)}" class="download-resume-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-brand-800 hover:bg-brand-50 text-sm font-bold shadow-sm transition-colors">
              <i data-lucide="file-down" class="w-4 h-4"></i>
              <span>${escapeHtml(pdfButtonLabel)}</span>
            </a>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col items-center lg:items-end">
          <div class="rounded-2xl bg-white/10 border border-white/20 p-3 max-w-[220px] backdrop-blur-sm">
            <img
              src="${escapeHtml(profile.headshot)}"
              alt="${escapeHtml(profile.name)}"
              class="w-full h-auto rounded-xl object-cover aspect-[4/5]"
            />
            <div class="text-center mt-3">
              <div class="font-bold text-sm text-white">${escapeHtml(profile.name)}</div>
              <div class="text-xs text-brand-200">${escapeHtml(contact.cardCaption || `${profile.location} · ${profile.siteDomain}`)}</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderFooter() {
    const { profile } = DATA;
    const copyright = document.getElementById('footer-copyright');
    const siteLink = document.getElementById('footer-site-link');
    if (copyright) {
      copyright.innerHTML = `&copy; ${escapeHtml(profile.copyrightYear)} ${escapeHtml(profile.name)}. All rights reserved.`;
    }
    if (siteLink && profile.siteUrl) {
      siteLink.href = profile.siteUrl;
      siteLink.textContent = profile.siteUrl.replace(/^https?:\/\//, '');
    }
  }

  function syncResumePdfLinks() {
    const pdfFilename = DATA.resumePdfFilename;
    if (!pdfFilename) return;
    document.querySelectorAll('.download-resume-btn').forEach((link) => {
      link.setAttribute('href', pdfFilename);
      link.setAttribute('download', pdfFilename);
    });
  }

  /* ---- Filtering Logic ---- */
  function getFilteredRoles() {
    const q = state.searchQuery.trim().toLowerCase();
    return DATA.roles.filter((role) => {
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

  /* ---- Jump-to-Role Helper (shared by Timeline & Featured Projects) ---- */
  function jumpToRole(roleId) {
    const filteredIds = new Set(getFilteredRoles().map((r) => r.id));
    if (!filteredIds.has(roleId)) {
      state.category = 'all';
      state.activeSkill = null;
      state.searchQuery = '';
      const searchInput = document.getElementById('experience-search');
      const clearBtn = document.getElementById('clear-search-btn');
      if (searchInput) searchInput.value = '';
      if (clearBtn) clearBtn.classList.add('hidden');
    }
    state.expandedRoles.add(roleId);
    renderAll();
    const target = document.getElementById(`role-${roleId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.remove('role-flash');
      void target.offsetWidth;
      target.classList.add('role-flash');
    }
  }

  /* ---- Interactive Visual Career Timeline ---- */
  const TIMELINE_CATEGORY_META = {
    consulting: {
      label: 'Consulting',
      bar: 'bg-brand-700 hover:bg-brand-800 text-white border-brand-800/40',
      dot: 'bg-brand-700'
    },
    'solar-om': {
      label: 'Solar O&M',
      bar: 'bg-teal-600 hover:bg-teal-700 text-white border-teal-700/40',
      dot: 'bg-teal-600'
    },
    'early-career': {
      label: 'Early Career',
      bar: 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700/40',
      dot: 'bg-indigo-600'
    },
    'on-campus': {
      label: 'On-Campus',
      bar: 'bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white border-slate-600/30',
      dot: 'bg-slate-500'
    }
  };

  function getTimelineCategory(role) {
    const priority = ['consulting', 'solar-om', 'early-career', 'on-campus'];
    for (let i = 0; i < priority.length; i++) {
      if (role.categories.includes(priority[i])) return priority[i];
    }
    return 'on-campus';
  }

  function renderTimeline() {
    const container = document.getElementById('career-timeline');
    if (!container) return;

    const validRoles = DATA.roles.filter((r) => r.startMs != null && r.endMs != null);
    if (!validRoles.length) {
      container.innerHTML = '';
      return;
    }

    const filteredIds = new Set(getFilteredRoles().map((r) => r.id));
    const hasActiveFilter =
      state.category !== 'all' ||
      state.searchQuery.trim() !== '' ||
      state.activeSkill !== null;

    const postGradCutoffMs = Date.UTC(2019, 8, 1); // Sep 1, 2019 (first post-undergrad role)
    const collegeCutoffMs = Date.UTC(2015, 8, 1); // Sep 1, 2015 (start of Seton Hall B.S.B.A.)
    const matchingRoles = validRoles.filter((r) => filteredIds.has(r.id));
    const hasMatchingPostGrad = matchingRoles.some((r) => r.endMs >= postGradCutoffMs);
    const hasMatchingPreCollege = matchingRoles.some((r) => r.endMs < collegeCutoffMs);

    let effectiveRange = state.timelineRange;
    if (effectiveRange === 'postgrad') {
      if (state.category === 'early-career' || (hasActiveFilter && hasMatchingPreCollege)) {
        effectiveRange = 'full';
      } else if (
        state.category === 'on-campus' ||
        (hasActiveFilter && matchingRoles.length > 0 && !hasMatchingPostGrad)
      ) {
        effectiveRange = 'college';
      }
    } else if (effectiveRange === 'college') {
      if (state.category === 'early-career' || (hasActiveFilter && hasMatchingPreCollege)) {
        effectiveRange = 'full';
      }
    }

    const nowMs = Date.now();
    const minRoleMs = Math.min(...validRoles.map((r) => r.startMs));
    const minEduMs = DATA.education.length
      ? Math.min(...DATA.education.filter((e) => e.startMs != null).map((e) => e.startMs))
      : minRoleMs;
    const fullMinMs = Math.min(minRoleMs, minEduMs);
    const fullStartYear = new Date(fullMinMs).getUTCFullYear();
    const minMs =
      effectiveRange === 'postgrad'
        ? postGradCutoffMs
        : effectiveRange === 'college'
          ? collegeCutoffMs
          : fullMinMs;
    const maxMs = nowMs;
    const totalSpan = Math.max(1, maxMs - minMs);

    const toPct = (ms) => Math.max(0, Math.min(100, ((ms - minMs) / totalSpan) * 100));

    // Visible continuous employer spans within the selected window
    const allSpans = Array.isArray(DATA.employerSpans) ? DATA.employerSpans : [];
    const windowSpans = allSpans
      .filter((span) => span.endMs > minMs)
      .sort((a, b) => a.startMs - b.startMs);

    // Pack primary (off-campus / corporate) spans into top lane(s) and
    // on-campus spans (WSOU, Seton Hall) into their own lane directly above Education
    const packSpansIntoLanes = (spans) => {
      const result = [];
      spans.forEach((span) => {
        const clippedStart = Math.max(span.startMs, minMs);
        let placed = false;
        for (let i = 0; i < result.length; i++) {
          const last = result[i][result[i].length - 1];
          if (clippedStart >= last.endMs - 1000 * 60 * 60 * 24 * 5) {
            result[i].push(span);
            placed = true;
            break;
          }
        }
        if (!placed) {
          result.push([span]);
        }
      });
      return result;
    };

    const isOnCampusSpan = (span) => {
      const newest = span.roles[span.roles.length - 1];
      return newest ? getTimelineCategory(newest) === 'on-campus' : false;
    };

    const primarySpans = windowSpans.filter((s) => !isOnCampusSpan(s));
    const onCampusSpans = windowSpans.filter((s) => isOnCampusSpan(s));
    const lanes = [...packSpansIntoLanes(primarySpans), ...packSpansIntoLanes(onCampusSpans)];

    // Year gridlines & ticks
    const startYear = new Date(minMs).getUTCFullYear();
    const endYear = new Date(maxMs).getUTCFullYear();
    const years = [];
    for (let y = startYear; y <= endYear; y++) {
      const yMs = Date.UTC(y, 0, 1);
      if (yMs >= minMs && yMs <= maxMs) {
        const leftPct = toPct(yMs);
        if (leftPct >= 2 && leftPct <= 96) {
          years.push({ year: y, leftPct });
        }
      }
    }

    const gridLinesHtml = years
      .map(
        (y) =>
          `<div class="absolute top-0 bottom-0 border-l border-dashed border-slate-200 dark:border-slate-800 pointer-events-none" style="left:${y.leftPct.toFixed(2)}%"></div>`
      )
      .join('');

    const yearLabelsHtml = years
      .map(
        (y) =>
          `<span class="absolute top-0 -translate-x-1/2 text-[11px] font-semibold text-slate-400 dark:text-slate-500 select-none" style="left:${y.leftPct.toFixed(2)}%">${y.year}</span>`
      )
      .join('');

    // Employer-grouped track rows
    const lanesHtml = lanes
      .map(
        (lane) => `
      <div class="relative h-[60px]">
        ${lane
          .map((span, spanIdx) => {
            const spanStart = Math.max(span.startMs, minMs);
            const spanEnd = span.endMs;
            const spanLeftPct = toPct(spanStart);
            const spanRightPct = toPct(spanEnd);
            const spanWidthPct = Math.max(2.2, spanRightPct - spanLeftPct);
            const spanDurationMs = Math.max(1, spanEnd - spanStart);

            const spanVisibleRoles = span.roles
              .filter((r) => r.endMs > minMs)
              .slice()
              .sort((a, b) => a.startMs - b.startMs);

            const anyMatch = spanVisibleRoles.some((r) => filteredIds.has(r.id));
            const boxDimCls = hasActiveFilter && !anyMatch ? 'opacity-30' : '';
            const isCompactSpan = spanWidthPct < 5.5;
            const showSpanHeader = spanWidthPct >= 5.5;
            const showSpanDuration = spanWidthPct >= 13;
            const prevSpan = spanIdx > 0 ? lane[spanIdx - 1] : null;
            const prevSpanRightPct = prevSpan ? toPct(prevSpan.endMs) : 0;
            const nextSpan = lane[spanIdx + 1];
            const nextSpanLeftPct = nextSpan ? toPct(Math.max(nextSpan.startMs, minMs)) : 100;
            const gapRight = nextSpanLeftPct - spanRightPct;
            const gapLeft = spanLeftPct - prevSpanRightPct;
            const canFloatHeaderRight = !showSpanHeader && gapRight >= 5;
            const canFloatHeaderLeft = !showSpanHeader && !canFloatHeaderRight && gapLeft >= 4;
            const floatShowDuration = (canFloatHeaderRight ? gapRight : gapLeft) >= 8;
            const newestRoleInSpan = spanVisibleRoles[spanVisibleRoles.length - 1];
            const spanCatMeta =
              TIMELINE_CATEGORY_META[getTimelineCategory(newestRoleInSpan)] ||
              TIMELINE_CATEGORY_META['on-campus'];

            const innerBarsHtml = spanVisibleRoles
              .map((role, roleIdx) => {
                let rStart = Math.max(role.startMs, spanStart);
                let rEnd = Math.min(role.endMs, spanEnd);
                const nextRoleInSpan = spanVisibleRoles[roleIdx + 1];
                if (nextRoleInSpan && rEnd > nextRoleInSpan.startMs) {
                  rEnd = Math.max(rStart, nextRoleInSpan.startMs);
                }
                const isSingleInSpan = spanVisibleRoles.length === 1;
                const relLeft = isSingleInSpan ? 0 : ((rStart - spanStart) / spanDurationMs) * 100;
                const relWidth = isSingleInSpan
                  ? 100
                  : Math.max(4, ((rEnd - rStart) / spanDurationMs) * 100);
                const absWidthPct = (spanWidthPct * relWidth) / 100;
                const catKey = getTimelineCategory(role);
                const meta = TIMELINE_CATEGORY_META[catKey] || TIMELINE_CATEGORY_META['on-campus'];
                const isMatch = filteredIds.has(role.id);
                const dimCls = hasActiveFilter && !isMatch ? 'opacity-25 saturate-50' : 'shadow-xs';
                const ringCls =
                  hasActiveFilter && isMatch
                    ? 'ring-2 ring-offset-1 ring-brand-500 dark:ring-offset-slate-900'
                    : '';
                const showLabel = absWidthPct >= 6.5;
                const padCls = showLabel ? 'px-2' : 'px-0 justify-center';
                const barPosStyle = isSingleInSpan
                  ? 'left:0; width:100%;'
                  : `left:calc(${relLeft.toFixed(2)}% + 1px); width:calc(${relWidth.toFixed(2)}% - 2px);`;
                const subLabel =
                  span.roles.length > 1
                    ? `${role.company} (${span.duration} total)`
                    : role.company;

                return `
                  <button
                    type="button"
                    data-tl-role="${escapeHtml(role.id)}"
                    data-tl-title="${escapeHtml(role.title)}"
                    data-tl-sub="${escapeHtml(subLabel)}"
                    data-tl-dates="${escapeHtml(role.dates)}"
                    data-tl-duration="${escapeHtml(role.duration)}"
                    data-tl-dot="${escapeHtml(meta.dot)}"
                    aria-label="${escapeHtml(`${role.title} at ${role.company}, ${role.dates} (${role.duration})`)}"
                    style="${barPosStyle}"
                    class="tl-bar absolute top-0 bottom-0 rounded-md border ${padCls} flex items-center gap-1.5 overflow-hidden text-left transition-all duration-150 cursor-pointer focus:z-20 hover:z-20 hover:brightness-110 ${meta.bar} ${dimCls} ${ringCls}"
                  >
                    ${
                      role.current && showLabel
                        ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0"></span>'
                        : ''
                    }
                    ${
                      showLabel
                        ? `<span class="text-[11px] font-semibold truncate">${escapeHtml(role.title)}</span>`
                        : ''
                    }
                  </button>`;
              })
              .join('');

            const boxPadCls = isCompactSpan ? 'p-0.5' : 'p-1';
            const headerOverflowCls =
              canFloatHeaderRight || canFloatHeaderLeft ? 'overflow-visible' : 'overflow-hidden';

            return `
              <div
                style="left:calc(${spanLeftPct.toFixed(2)}% + 1px); width:calc(${spanWidthPct.toFixed(2)}% - 2px);"
                class="absolute top-0 bottom-0 rounded-xl border border-slate-300/85 dark:border-slate-700/85 bg-white/90 dark:bg-slate-900/85 shadow-xs flex flex-col justify-between ${boxPadCls} transition-opacity ${boxDimCls}"
              >
                <button
                  type="button"
                  data-tl-span-jump="${escapeHtml(newestRoleInSpan.id)}"
                  data-tl-title="${escapeHtml(span.company)}"
                  data-tl-sub="${escapeHtml(`${span.roles.length} ${span.roles.length === 1 ? 'role' : 'roles'}`)}"
                  data-tl-dates="${escapeHtml(span.dates)}"
                  data-tl-duration="${escapeHtml(span.duration)}"
                  data-tl-dot="${escapeHtml(spanCatMeta.dot)}"
                  aria-label="${escapeHtml(`${span.company}: ${span.dates} (${span.duration})`)}"
                  class="tl-span-header relative h-4 ${isCompactSpan ? 'px-0.5' : 'px-1'} flex items-center justify-between gap-1 text-left ${headerOverflowCls} rounded hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  ${
                    showSpanHeader
                      ? `<span class="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate">${escapeHtml(span.shortCompany)}</span>`
                      : canFloatHeaderRight
                        ? `<span class="absolute left-full ml-1.5 top-0 text-[10px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">${escapeHtml(span.shortCompany)}${floatShowDuration ? ` <span class="font-medium text-slate-400 dark:text-slate-500">&middot; ${escapeHtml(span.duration)}</span>` : ''}</span>`
                        : canFloatHeaderLeft
                          ? `<span class="absolute right-full mr-1.5 top-0 text-[10px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">${escapeHtml(span.shortCompany)}${floatShowDuration ? ` <span class="font-medium text-slate-400 dark:text-slate-500">&middot; ${escapeHtml(span.duration)}</span>` : ''}</span>`
                          : '<span class="sr-only">' + escapeHtml(span.shortCompany) + '</span>'
                  }
                  ${
                    showSpanDuration
                      ? `<span class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">${escapeHtml(span.duration)}</span>`
                      : ''
                  }
                </button>
                <div class="relative h-8">
                  ${innerBarsHtml}
                </div>
              </div>`;
          })
          .join('')}
      </div>`
      )
      .join('');

    // Education & Certification milestones row
    const eduBarsHtml = DATA.education
      .filter((edu) => edu.startMs != null && edu.endMs != null && edu.endMs > minMs)
      .map((edu) => {
        const leftPct = toPct(Math.max(edu.startMs, minMs));
        const rightPct = toPct(edu.endMs);
        const widthPct = Math.max(4, rightPct - leftPct);
        return `
          <a
            href="#education"
            data-tl-milestone="true"
            data-tl-title="${escapeHtml(edu.institution)}"
            data-tl-sub="${escapeHtml(edu.type || edu.school || '')}"
            data-tl-dates="${escapeHtml(edu.dates)}"
            data-tl-duration="${escapeHtml(edu.gpaValue ? `${edu.gpaValue} GPA` : '')}"
            data-tl-dot="bg-emerald-600"
            style="left:calc(${leftPct.toFixed(2)}% + 1px); width:calc(${widthPct.toFixed(2)}% - 2px);"
            class="tl-milestone absolute top-0.5 bottom-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700/70 px-2 flex items-center gap-1.5 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors overflow-hidden"
          >
            <i data-lucide="graduation-cap" class="w-3 h-3 shrink-0"></i>
            <span class="text-[11px] font-semibold truncate">${escapeHtml(edu.shortLabel || edu.institution)}</span>
          </a>`;
      })
      .join('');

    const visibleCerts = DATA.certifications.filter(
      (cert) => cert.issuedMs != null && cert.issuedMs >= minMs && cert.issuedMs <= maxMs
    );

    const certGuideLinesHtml = visibleCerts
      .map((cert) => {
        const leftPct = toPct(cert.issuedMs);
        return `<div class="absolute top-0 bottom-0 border-l border-dashed border-amber-400/80 dark:border-amber-500/50 pointer-events-none" style="left:${leftPct.toFixed(2)}%"></div>`;
      })
      .join('');

    const certMarkersHtml = visibleCerts
      .map((cert) => {
        const leftPct = toPct(cert.issuedMs);
        const labelOnLeft = leftPct > 80;
        const shortDate = cert.issued ? cert.issued.replace(/^([A-Za-z]{3})[a-z]*\s+\d+,\s+(\d{4})$/, '$1 $2') : '';
        const issuedDisplay = cert.issued
          ? `Issued ${cert.issued}${cert.validity ? ` · Valid ${cert.validity}` : ''}`
          : cert.validity || '';
        return `
          <a
            href="#certifications"
            data-tl-milestone="true"
            data-tl-title="${escapeHtml(cert.name)}"
            data-tl-sub="${escapeHtml(cert.issuer)}"
            data-tl-dates="${escapeHtml(issuedDisplay)}"
            data-tl-duration="${escapeHtml(cert.status || 'Certified')}"
            data-tl-dot="bg-amber-500"
            aria-label="${escapeHtml(`${cert.name}, issued ${cert.issued}`)}"
            style="left:${leftPct.toFixed(2)}%;"
            class="tl-milestone group absolute top-1/2 -translate-y-1/2 w-0 h-0 z-20 focus:outline-none"
          >
            <span class="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-amber-500 group-hover:bg-amber-600 ring-2 ring-white dark:ring-slate-950 shadow-sm transition-transform group-hover:scale-125"></span>
            <span class="absolute top-1/2 -translate-y-1/2 ${
              labelOnLeft ? 'right-3' : 'left-3'
            } inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 group-hover:underline whitespace-nowrap">
              <span>CAPM&reg;</span>${
                shortDate
                  ? `<span class="font-medium text-amber-700/80 dark:text-amber-400/80">&middot; ${escapeHtml(shortDate)}</span>`
                  : ''
              }
            </span>
          </a>`;
      })
      .join('');

    const legendKeys =
      effectiveRange === 'postgrad'
        ? ['consulting', 'solar-om']
        : ['consulting', 'solar-om', 'early-career', 'on-campus'];

    const legendItems = legendKeys
      .map((key) => {
        const meta = TIMELINE_CATEGORY_META[key];
        const active = state.category === key;
        const cls = active
          ? 'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200';
        return `
          <button type="button" data-tl-legend="${key}" class="tl-legend-btn inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] transition-colors ${cls}">
            <span class="w-2.5 h-2.5 rounded-sm ${meta.dot}"></span>
            <span>${meta.label}</span>
          </button>`;
      })
      .join('');

    const milestoneLegendHtml = `
      ${
        effectiveRange !== 'postgrad'
          ? `<a href="#education" class="inline-flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors">
               <span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/80 border border-emerald-600/40"></span>
               <span>Education</span>
             </a>`
          : ''
      }
      <a href="#certifications" class="inline-flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
        <span class="w-2 h-2 rotate-45 bg-amber-500"></span>
        <span>Certification</span>
      </a>`;

    const defaultReadoutHtml = `
      <span class="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
        <i data-lucide="mouse-pointer-click" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400 shrink-0"></i>
        <span>Hover any bar for exact dates &amp; tenure &middot; Click to jump directly to that role</span>
      </span>`;

    container.innerHTML = `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <i data-lucide="gantt-chart" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400"></i>
              Career Timeline
            </span>
            <span class="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
            <div class="flex flex-wrap items-center gap-1 no-print">
              ${legendItems}
              ${milestoneLegendHtml}
            </div>
          </div>

          <div class="inline-flex flex-wrap items-center self-start sm:self-auto rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-semibold no-print" role="group" aria-label="Timeline era">
            <button type="button" data-tl-range="postgrad" title="2019–Present" class="tl-range-btn px-2.5 py-1 rounded-md transition-colors ${
              effectiveRange === 'postgrad'
                ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }">
              Post Undergrad
            </button>
            <button type="button" data-tl-range="college" title="2015–Present" class="tl-range-btn px-2.5 py-1 rounded-md transition-colors ${
              effectiveRange === 'college'
                ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }">
              College and Beyond
            </button>
            <button type="button" data-tl-range="full" title="${fullStartYear}–Present" class="tl-range-btn px-2.5 py-1 rounded-md transition-colors ${
              effectiveRange === 'full'
                ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }">
              Full Archive
            </button>
          </div>
        </div>

        <div class="overflow-x-auto pb-1">
          <div class="min-w-[660px]">
            <!-- Year Axis -->
            <div class="relative h-5 mb-1.5">
              ${yearLabelsHtml}
            </div>

            <!-- Role Lanes + Gridlines -->
            <div class="relative rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/80 py-2 px-0.5 space-y-1.5">
              ${gridLinesHtml}
              ${certGuideLinesHtml}
              <div class="relative z-10 space-y-1.5">
                ${lanesHtml}
              </div>
              ${
                eduBarsHtml || certMarkersHtml
                  ? `<div class="relative h-7 mt-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/80">
                       ${eduBarsHtml}
                       ${certMarkersHtml}
                     </div>`
                  : ''
              }
            </div>
          </div>
        </div>

        <div id="timeline-readout" class="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs min-h-[24px] flex flex-wrap items-center justify-between gap-2 no-print">
          ${defaultReadoutHtml}
        </div>
      </div>
    `;

    const readout = document.getElementById('timeline-readout');

    const showItemReadout = (el, actionLabel) => {
      if (!readout) return;
      const title = el.getAttribute('data-tl-title') || '';
      const sub = el.getAttribute('data-tl-sub') || '';
      const dates = el.getAttribute('data-tl-dates') || '';
      const duration = el.getAttribute('data-tl-duration') || '';
      const dot = el.getAttribute('data-tl-dot') || 'bg-brand-700';

      readout.innerHTML = `
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-700 dark:text-slate-200">
          <span class="w-2.5 h-2.5 rounded-sm ${escapeHtml(dot)} shrink-0"></span>
          <span class="font-bold text-slate-900 dark:text-white">${escapeHtml(title)}</span>
          ${sub ? `<span class="text-slate-400">&middot;</span><span class="font-medium text-brand-700 dark:text-brand-300">${escapeHtml(sub)}</span>` : ''}
          ${dates ? `<span class="text-slate-400">&middot;</span><span class="text-slate-600 dark:text-slate-400">${escapeHtml(dates)}</span>` : ''}
          ${duration ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(duration)}</span>` : ''}
        </div>
        <span class="text-[11px] font-semibold text-brand-700 dark:text-brand-300">${escapeHtml(actionLabel)}</span>
      `;
    };

    const resetReadout = () => {
      if (!readout) return;
      readout.innerHTML = defaultReadoutHtml;
      lucide.createIcons();
    };

    container.querySelectorAll('.tl-bar').forEach((btn) => {
      btn.addEventListener('mouseenter', () => showItemReadout(btn, 'Click to jump to role →'));
      btn.addEventListener('focus', () => showItemReadout(btn, 'Press Enter to jump to role →'));
      btn.addEventListener('mouseleave', resetReadout);
      btn.addEventListener('blur', resetReadout);
      btn.addEventListener('click', () => {
        jumpToRole(btn.getAttribute('data-tl-role'));
      });
    });

    container.querySelectorAll('.tl-span-header').forEach((btn) => {
      btn.addEventListener('mouseenter', () => showItemReadout(btn, 'Click to view employer →'));
      btn.addEventListener('focus', () => showItemReadout(btn, 'Press Enter to view employer →'));
      btn.addEventListener('mouseleave', resetReadout);
      btn.addEventListener('blur', resetReadout);
      btn.addEventListener('click', () => {
        jumpToRole(btn.getAttribute('data-tl-span-jump'));
      });
    });

    container.querySelectorAll('.tl-milestone').forEach((link) => {
      link.addEventListener('mouseenter', () => showItemReadout(link, 'Click to jump to section →'));
      link.addEventListener('focus', () => showItemReadout(link, 'Press Enter to jump to section →'));
      link.addEventListener('mouseleave', resetReadout);
      link.addEventListener('blur', resetReadout);
    });

    container.querySelectorAll('.tl-range-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextRange = btn.getAttribute('data-tl-range');
        state.timelineRange = nextRange;
        if (
          nextRange === 'postgrad' &&
          (state.category === 'early-career' || state.category === 'on-campus')
        ) {
          state.category = 'all';
        } else if (nextRange === 'college' && state.category === 'early-career') {
          state.category = 'all';
        }
        renderAll();
      });
    });

    container.querySelectorAll('.tl-legend-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-tl-legend');
        state.category = state.category === cat ? 'all' : cat;
        renderAll();
      });
    });
  }

  /* ---- Interactive Renderers ---- */
  function renderCategoryFilters() {
    const container = document.getElementById('category-filters');
    container.innerHTML = DATA.categories
      .map((cat) => {
        const count =
          cat.id === 'all'
            ? DATA.roles.length
            : DATA.roles.filter((r) => r.categories.includes(cat.id)).length;
        const active = state.category === cat.id;
        const cls = active
          ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:text-brand-700 dark:hover:text-brand-300';
        return `<button type="button" data-category="${escapeHtml(cat.id)}" class="cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${cls}">${escapeHtml(cat.label)} <span class="opacity-75 ml-0.5">(${count})</span></button>`;
      })
      .join('');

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
        const catObj = DATA.categories.find((c) => c.id === state.category);
        parts.push(`Focus: ${catObj ? catObj.label : state.category}`);
      }
      if (state.activeSkill) parts.push(`Skill: ${state.activeSkill}`);
      if (state.searchQuery.trim()) parts.push(`Search: "${state.searchQuery.trim()}"`);
      filterText.textContent = `Showing ${filtered.length} of ${DATA.roles.length} roles · ${parts.join(' · ')}`;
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

    // Group consecutive filtered roles belonging to the same continuous employer span
    const displayGroups = [];
    filtered.forEach((role) => {
      const lastGroup = displayGroups[displayGroups.length - 1];
      if (lastGroup && role.employerSpanId && lastGroup.spanId === role.employerSpanId) {
        lastGroup.roles.push(role);
      } else {
        const span =
          role.employerSpanId && DATA.employerSpanMap
            ? DATA.employerSpanMap[role.employerSpanId]
            : null;
        displayGroups.push({
          spanId: role.employerSpanId || role.id,
          span,
          roles: [role]
        });
      }
    });

    const renderRoleDetailsBlock = (role, isExpanded) => {
      const projectsHtml = role.projects.length
        ? `<div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
             <div class="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">Client &amp; Internal Project Spotlights</div>
             <div class="grid grid-cols-1 gap-2.5">
               ${role.projects
                 .map(
                   (p) => `
                 <div class="rounded-xl bg-brand-50/60 dark:bg-slate-800/60 border border-brand-100 dark:border-slate-700/80 p-3.5">
                   <div class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(p.name)}</div>
                   <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">${escapeHtml(p.details)}</p>
                 </div>`
                 )
                 .join('')}
             </div>
           </div>`
        : '';

      const skillsHtml = role.skills
        .slice(0, isExpanded ? role.skills.length : 6)
        .map((skill) => {
          const isActiveSkill =
            state.activeSkill && state.activeSkill.toLowerCase() === skill.toLowerCase();
          const chipCls = isActiveSkill
            ? 'bg-brand-700 text-white border-brand-700'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:border-brand-300 dark:hover:border-brand-600';
          return `<button type="button" data-skill-chip="${escapeHtml(skill)}" class="skill-chip px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${chipCls}">${escapeHtml(skill)}</button>`;
        })
        .join('');

      return `
        <p class="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">${escapeHtml(role.summary)}</p>

        <div class="role-details ${isExpanded ? 'block' : 'hidden'} mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <ul class="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 marker:text-brand-700 dark:marker:text-brand-400">
            ${role.bullets.map((b) => `<li class="leading-relaxed">${escapeHtml(b)}</li>`).join('')}
          </ul>
          ${projectsHtml}
        </div>

        ${
          role.skills.length
            ? `<div class="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70">
                 ${skillsHtml}
               </div>`
            : ''
        }`;
    };

    list.innerHTML = displayGroups
      .map((group) => {
        const span = group.span || {
          company: group.roles[0].company,
          dates: group.roles[0].dates,
          duration: group.roles[0].duration,
          current: group.roles[0].current,
          locations: group.roles[0].location ? [group.roles[0].location] : [],
          roles: group.roles
        };
        const isMultiVisible = group.roles.length > 1;
        const isMultiSpan = span.roles.length > 1;
        const multiLoc = span.locations.length > 1;
        const catMeta =
          TIMELINE_CATEGORY_META[getTimelineCategory(group.roles[0])] ||
          TIMELINE_CATEGORY_META['on-campus'];

        const nestedRolesHtml = group.roles
          .map((role, idx) => {
            const isExpanded = state.expandedRoles.has(role.id) || hasActiveFilter;
            const isLast = idx === group.roles.length - 1;
            const showRoleDatePill = isMultiSpan;
            const railPaddingCls = isMultiVisible ? 'pl-6 sm:pl-7' : '';
            const separatorCls =
              isMultiVisible && !isLast
                ? 'pb-6 mb-6 border-b border-slate-100 dark:border-slate-800/80'
                : '';

            return `
              <article id="role-${escapeHtml(role.id)}" class="scroll-mt-24 relative ${railPaddingCls} ${separatorCls} print-break-avoid">
                ${
                  isMultiVisible
                    ? `${
                        isLast
                          ? ''
                          : '<span class="absolute left-[7px] top-4 bottom-[-28px] w-0.5 bg-slate-200 dark:bg-slate-700/80" aria-hidden="true"></span>'
                      }
                      <span class="absolute left-[2px] top-1.5 w-3 h-3 rounded-full ${escapeHtml(catMeta.dot)} ring-4 ring-white dark:ring-slate-900" aria-hidden="true"></span>`
                    : ''
                }

                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <h4 class="${isMultiVisible ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'} font-bold text-slate-900 dark:text-white">${escapeHtml(role.title)}</h4>
                      ${
                        role.current && isMultiSpan
                          ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">Current</span>'
                          : ''
                      }
                    </div>
                    <div class="text-sm font-medium text-slate-600 dark:text-slate-400">
                      ${escapeHtml(role.subtitle)}
                    </div>
                    ${
                      multiLoc && role.location
                        ? `<div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                             <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i>
                             <span>${escapeHtml(role.location)}</span>
                           </div>`
                        : ''
                    }
                  </div>
                  <div class="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                    ${
                      showRoleDatePill
                        ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                             <i data-lucide="calendar" class="w-3.5 h-3.5 text-brand-700 dark:text-brand-400"></i>
                             <span>${escapeHtml(role.dates)}</span>
                             ${
                               role.duration
                                 ? `<span class="text-slate-400 dark:text-slate-500">&middot;</span><span class="text-brand-700 dark:text-brand-300 font-bold">${escapeHtml(role.duration)}</span>`
                                 : ''
                             }
                           </span>`
                        : ''
                    }
                    <button type="button" data-toggle-role="${escapeHtml(role.id)}" class="role-toggle-btn no-print inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline">
                      <span>${isExpanded ? 'Hide details' : 'Show details'}</span>
                      <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>

                ${renderRoleDetailsBlock(role, isExpanded)}
              </article>`;
          })
          .join('');

        return `
          <section class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:border-brand-300 dark:hover:border-brand-700 transition-colors overflow-hidden print-break-avoid">
            <div class="px-5 sm:px-6 py-4 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-start sm:items-center gap-3">
                <div class="w-9 h-9 rounded-xl ${escapeHtml(catMeta.dot)}/10 dark:${escapeHtml(catMeta.dot)}/20 flex items-center justify-center shrink-0">
                  <span class="w-3 h-3 rounded-sm ${escapeHtml(catMeta.dot)}"></span>
                </div>
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">${escapeHtml(span.company)}</h3>
                    ${
                      span.current
                        ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">Current</span>'
                        : ''
                    }
                    ${
                      isMultiSpan
                        ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">${span.roles.length} roles</span>`
                        : ''
                    }
                  </div>
                  ${
                    !multiLoc && span.locations[0]
                      ? `<div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                           <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i>
                           <span>${escapeHtml(span.locations[0])}</span>
                         </div>`
                      : ''
                  }
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                <span class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(span.dates)}</span>
                ${
                  span.duration
                    ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-700/10 dark:bg-brand-500/20 text-brand-800 dark:text-brand-200 text-xs font-bold">
                         <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                         <span>${escapeHtml(span.duration)}</span>
                       </span>`
                    : ''
                }
              </div>
            </div>

            <div class="p-5 sm:p-6">
              ${nestedRolesHtml}
            </div>
          </section>`;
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
    grid.innerHTML = DATA.featuredProjects
      .map(
        (proj) => `
      <article class="${proj.featuredSpan ? 'md:col-span-2 ' : ''}rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-brand-300 dark:hover:border-brand-700 transition-colors print-break-avoid">
        <div>
          <div class="flex items-center justify-between gap-2 text-xs font-semibold">
            <span class="text-brand-700 dark:text-brand-400 uppercase tracking-wide">${escapeHtml(proj.tag)}</span>
            <span class="text-slate-500 dark:text-slate-400">${escapeHtml(proj.period)}</span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-2">${escapeHtml(proj.title)}</h3>
          ${
            proj.linkedRoles && proj.linkedRoles.length
              ? `<div class="flex flex-wrap items-center gap-1.5 mt-2">
                   ${proj.linkedRoles
                     .map(
                       (lr) =>
                         `<button type="button" data-jump-role="${escapeHtml(lr.id)}" class="jump-role-btn inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-50 dark:bg-brand-950/60 border border-brand-200/80 dark:border-brand-800 text-[11px] font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/60 transition-colors">
                            <i data-lucide="briefcase" class="w-3 h-3"></i>
                            <span>${escapeHtml(lr.title)}</span>
                          </button>`
                     )
                     .join('')}
                 </div>`
              : ''
          }
          <p class="text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">${escapeHtml(proj.description)}</p>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800">
          ${proj.skills
            .map((skill) => {
              const count = DATA.skillRoleCounts[skill.toLowerCase()] || 0;
              const isActive =
                state.activeSkill && state.activeSkill.toLowerCase() === skill.toLowerCase();
              if (count > 0) {
                const cls = isActive
                  ? 'bg-brand-700 text-white border-brand-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-300';
                return `<button type="button" data-project-skill="${escapeHtml(skill)}" title="Filter ${count} matching ${count === 1 ? 'role' : 'roles'}" class="project-skill-btn px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${cls}">${escapeHtml(skill)}</button>`;
              }
              return `<span class="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300">${escapeHtml(skill)}</span>`;
            })
            .join('')}
        </div>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll('.jump-role-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        jumpToRole(btn.getAttribute('data-jump-role'));
      });
    });

    grid.querySelectorAll('.project-skill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skill = btn.getAttribute('data-project-skill');
        state.activeSkill =
          state.activeSkill && state.activeSkill.toLowerCase() === skill.toLowerCase()
            ? null
            : skill;
        state.category = 'all';
        renderAll();
        if (state.activeSkill) {
          document.getElementById('experience').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    grid.innerHTML = DATA.skillGroups
      .map(
        (group) => `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm print-break-avoid">
        <div class="flex items-center gap-2.5 mb-4">
          <div class="w-9 h-9 rounded-lg bg-brand-700/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <i data-lucide="${escapeHtml(group.icon)}" class="w-4 h-4"></i>
          </div>
          <h3 class="font-bold text-slate-900 dark:text-white text-sm sm:text-base">${escapeHtml(group.name)}</h3>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${group.skills
            .map((skill) => {
              const count = DATA.skillRoleCounts[skill.toLowerCase()] || 0;
              const active =
                state.activeSkill && state.activeSkill.toLowerCase() === skill.toLowerCase();
              if (count > 0) {
                const cls = active
                  ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-300';
                return `<button type="button" data-matrix-skill="${escapeHtml(skill)}" title="Used in ${count} ${count === 1 ? 'role' : 'roles'} — click to filter" class="matrix-skill-btn px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${cls}">${escapeHtml(skill)} <span class="opacity-65 text-[11px]">(${count})</span></button>`;
              }
              return `<span title="Listed in skills profile" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">${escapeHtml(skill)}</span>`;
            })
            .join('')}
        </div>
      </div>
    `
      )
      .join('');

    grid.querySelectorAll('.matrix-skill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skill = btn.getAttribute('data-matrix-skill');
        state.activeSkill =
          state.activeSkill && state.activeSkill.toLowerCase() === skill.toLowerCase()
            ? null
            : skill;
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
    const filename = DATA ? DATA.resumePdfFilename : '';
    if (typeof window.EMBEDDED_RESUME_PDF_B64 !== 'string' || !window.EMBEDDED_RESUME_PDF_B64) {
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
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`Downloaded ${filename}`);
    } catch (err) {
      showToast('Could not start PDF download');
    }
  }

  function renderAll() {
    renderTimeline();
    renderCategoryFilters();
    renderExperience();
    renderProjects();
    renderSkills();
    lucide.createIcons();
  }

  /* ---- Event Wiring ---- */
  function wireStaticControls() {
    document.getElementById('theme-toggle').addEventListener('click', () => {
      state.darkMode = !state.darkMode;
      applyTheme();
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
  }

  function wireDataControls() {
    const doPrint = () => {
      DATA.roles.forEach((r) => state.expandedRoles.add(r.id));
      renderExperience();
      lucide.createIcons();
      setTimeout(() => window.print(), 100);
    };
    document.getElementById('print-btn').addEventListener('click', doPrint);
    document.getElementById('mobile-print-btn').addEventListener('click', doPrint);

    document.querySelectorAll('.download-resume-btn').forEach((btn) => {
      btn.addEventListener('click', triggerEmbeddedPdfDownload);
    });

    const searchInput = document.getElementById('experience-search');
    const clearBtn = document.getElementById('clear-search-btn');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearBtn.classList.toggle('hidden', state.searchQuery.length === 0);
      renderTimeline();
      renderExperience();
      lucide.createIcons();
    });
    clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderTimeline();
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
      DATA.roles.forEach((r) => state.expandedRoles.add(r.id));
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

  /* ---- Boot ---- */
  async function init() {
    initTheme();
    wireStaticControls();
    lucide.createIcons();

    try {
      DATA = await window.loadResumeData('resume.yaml');
    } catch (err) {
      console.error(err);
      showLoadError(err);
      return;
    }

    state.expandedRoles = new Set(DATA.defaultExpandedRoleIds);
    try {
      const params = new URLSearchParams(window.location.search);
      const tlParam = params.get('timeline');
      if (tlParam === 'full' || tlParam === 'college' || tlParam === 'postgrad') {
        state.timelineRange = tlParam;
      }
    } catch (e) {
      // Ignore URL parsing errors
    }

    renderProfile();
    renderCertifications();
    renderExperienceHeader();
    renderEducationSection();
    renderAvailability();
    renderContact();
    renderFooter();
    syncResumePdfLinks();
    wireDataControls();
    wireCommuteMapTooltip();
    renderAll();

    // If the visitor landed directly on a section hash (e.g., #education), re-scroll after async render
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView());
      }
    }
  }

  init();
})();
