/* ==========================================================================
   Anthony Brusca — Resume Data Loader, ISO Date Formatter & Relation Linker
   Fetches and parses structured resume content from resume.yaml via js-yaml.
   - Formats all ISO 8601 dates ("YYYY-MM-DD", "YYYY-MM", "YYYY") timezone-safely
   - Links top-level projects to roles via roleIds (single source of truth)
   - Computes skill-to-role counts and warns in console on broken references
   To edit content, update resume.yaml — you do not need to edit this file.
   ========================================================================== */

(function () {
  const MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function normalizeValue(val) {
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
    if (Array.isArray(val)) {
      return val.map(normalizeValue);
    }
    if (val && typeof val === 'object') {
      const out = {};
      Object.keys(val).forEach((key) => {
        out[key] = normalizeValue(val[key]);
      });
      return out;
    }
    return val;
  }

  /**
   * Formats an ISO 8601 date string ("YYYY-MM-DD", "YYYY-MM", or "YYYY")
   * without using local Date() timezone conversion.
   */
  function formatIsoDate(iso, options) {
    if (iso == null || iso === '') return '';
    const opts = options || {};
    const str = String(iso).trim();
    const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(str);
    if (!match) return str;

    const year = match[1];
    const monthIdx = match[2] ? parseInt(match[2], 10) - 1 : null;
    const day = match[3] ? parseInt(match[3], 10) : null;
    const monthNames = opts.longMonth ? MONTHS_LONG : MONTHS_SHORT;

    if (monthIdx == null || monthIdx < 0 || monthIdx > 11) {
      return year;
    }
    if (opts.monthYearOnly || day == null) {
      return `${monthNames[monthIdx]} ${year}`;
    }
    return `${monthNames[monthIdx]} ${day}, ${year}`;
  }

  function parseIsoToMs(iso, isEnd) {
    if (iso == null || iso === '') {
      return isEnd ? Date.now() : null;
    }
    const str = String(iso).trim();
    const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(str);
    if (!match) return null;

    const year = parseInt(match[1], 10);
    const month = match[2] ? parseInt(match[2], 10) : null;
    const day = match[3] ? parseInt(match[3], 10) : null;

    if (month == null) {
      return isEnd ? Date.UTC(year, 11, 31) : Date.UTC(year, 0, 1);
    }
    if (day == null) {
      return isEnd ? Date.UTC(year, month, 0) : Date.UTC(year, month - 1, 1);
    }
    return Date.UTC(year, month - 1, day);
  }

  function formatDuration(startMs, endMs) {
    if (startMs == null || endMs == null || endMs < startMs) return '';
    const totalMonths = Math.max(
      1,
      Math.round((endMs - startMs) / (1000 * 60 * 60 * 24 * 30.4375))
    );
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts = [];
    if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ');
  }

  function formatIsoRange(startIso, endIso, options) {
    const opts = options || {};
    const startText = formatIsoDate(startIso, opts);
    const endText = endIso == null || endIso === '' ? 'Present' : formatIsoDate(endIso, opts);

    let range = '';
    if (startText && endText) {
      range = startText === endText ? startText : `${startText} – ${endText}`;
    } else {
      range = startText || endText;
    }

    if (opts.note) {
      range = range ? `${range} (${opts.note})` : opts.note;
    }
    return range;
  }

  function shortenCompanyName(name) {
    if (!name) return '';
    return String(name)
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/,?\s+LLC\.?$/i, '')
      .replace(/,?\s+Inc\.?$/i, '')
      .replace(/,?\s+N\.A\.?$/i, '')
      .replace(/\s+University$/i, '')
      .trim();
  }

  function buildEmployerSpans(roles) {
    const MAX_GAP_MS = 180 * 24 * 60 * 60 * 1000; // Covers notice breaks & academic summer break; splits multi-year boomerang returns
    const chronological = roles
      .filter((r) => r.startMs != null && r.endMs != null)
      .slice()
      .sort((a, b) => a.startMs - b.startMs);

    const spans = [];
    const lastSpanByCompany = new Map();

    chronological.forEach((role) => {
      const companyKey = String(role.company || '').trim().toLowerCase();
      const prev = lastSpanByCompany.get(companyKey);
      if (prev && role.startMs - prev.endMs <= MAX_GAP_MS) {
        prev.roles.push(role);
        if (role.endMs > prev.endMs) {
          prev.endMs = role.endMs;
          prev.endDate = role.endDate;
        }
        if (role.current) prev.current = true;
      } else {
        const span = {
          id: `span-${spans.length + 1}`,
          company: role.company,
          shortCompany: shortenCompanyName(role.company),
          startDate: role.startDate,
          endDate: role.endDate,
          startMs: role.startMs,
          endMs: role.endMs,
          current: Boolean(role.current),
          roles: [role]
        };
        spans.push(span);
        lastSpanByCompany.set(companyKey, span);
      }
    });

    const spanMap = {};
    spans.forEach((span) => {
      span.dates = formatIsoRange(span.startDate, span.current ? null : span.endDate);
      span.duration = formatDuration(span.startMs, span.endMs);
      span.roleIds = span.roles.map((r) => r.id);
      const uniqueLocs = [];
      span.roles.forEach((r) => {
        if (r.location && !uniqueLocs.includes(r.location)) {
          uniqueLocs.push(r.location);
        }
      });
      span.locations = uniqueLocs;
      span.roles.forEach((r) => {
        r.employerSpanId = span.id;
        r.employerSpanDuration = span.duration;
        r.employerSpanDates = span.dates;
        r.employerSpanRoleCount = span.roles.length;
      });
      spanMap[span.id] = span;
    });

    return { employerSpans: spans, employerSpanMap: spanMap };
  }

  function mergeUniqueSkills(primarySkills, extraSkills) {
    const seen = new Set();
    const result = [];
    [...primarySkills, ...extraSkills].forEach((skill) => {
      if (!skill) return;
      const key = String(skill).trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      result.push(String(skill).trim());
    });
    return result;
  }

  function formatHonorDetail(honor) {
    if (honor.detail) return honor.detail;

    const parts = [];
    if (honor.issuer) parts.push(honor.issuer);

    let dateText = '';
    if (Array.isArray(honor.dates) && honor.dates.length) {
      dateText = honor.dates.map((d) => formatIsoDate(d)).filter(Boolean).join(', ');
    } else if (honor.date) {
      const formatted = formatIsoDate(honor.date);
      if (honor.dateNote) {
        dateText = `${honor.dateNote} ${formatted}`;
      } else if (honor.datePrefix) {
        dateText = `${honor.datePrefix} ${formatted}`;
      } else {
        dateText = formatted;
      }
    }

    if (dateText) parts.push(dateText);
    return parts.join(' · ');
  }

  function normalizeData(raw) {
    const data = normalizeValue(raw || {});
    const profile = data.profile || {};
    const resumePdf = profile.resumePdf || {};
    const pdfFilename = resumePdf.filename || data.resumePdfFilename || '';
    const pdfMonthYear = resumePdf.date
      ? formatIsoDate(resumePdf.date, { monthYearOnly: true })
      : '';
    const defaultPdfLabel = pdfMonthYear
      ? `Download Latest Resume (PDF — ${pdfMonthYear})`
      : 'Download Latest Resume (PDF)';

    // 1. Normalize base roles (dates formatted from ISO startDate/endDate)
    const rawRoles = Array.isArray(data.roles) ? data.roles : [];
    const roleMap = new Map();
    const roles = rawRoles.map((role) => {
      const endDate = role.endDate === undefined ? null : role.endDate;
      const startMs = parseIsoToMs(role.startDate, false);
      const endMs = parseIsoToMs(endDate, true);
      const normalized = {
        ...role,
        startDate: role.startDate || null,
        endDate,
        startMs,
        endMs,
        duration: formatDuration(startMs, endMs),
        dates: role.dates || formatIsoRange(role.startDate, endDate),
        current: typeof role.current === 'boolean' ? role.current : !endDate,
        categories: Array.isArray(role.categories) ? role.categories : [],
        bullets: Array.isArray(role.bullets) ? role.bullets : [],
        skills: Array.isArray(role.skills) ? role.skills.map((s) => String(s).trim()) : [],
        projects: []
      };
      roleMap.set(normalized.id, normalized);
      return normalized;
    });

    const { employerSpans, employerSpanMap } = buildEmployerSpans(roles);

    // 2. Normalize unified projects section and link back to roles via roleIds
    const rawProjects = Array.isArray(data.projects)
      ? data.projects
      : Array.isArray(data.featuredProjects)
        ? data.featuredProjects
        : [];

    const projects = rawProjects.map((proj) => {
      const roleIds = Array.isArray(proj.roleIds) ? proj.roleIds : [];
      const skills = Array.isArray(proj.skills)
        ? proj.skills
        : Array.isArray(proj.tools)
          ? proj.tools
          : [];
      const period =
        proj.period ||
        formatIsoRange(proj.startDate, proj.endDate, { note: proj.periodNote });

      const linkedRoles = roleIds
        .map((id) => {
          const matched = roleMap.get(id);
          if (!matched) {
            console.warn(`[resume.yaml] Project "${proj.id || proj.title}" references unknown roleId "${id}".`);
            return null;
          }
          return {
            id: matched.id,
            title: matched.title,
            company: matched.company
          };
        })
        .filter(Boolean);

      return {
        ...proj,
        roleIds,
        linkedRoles,
        featured: proj.featured === true,
        showInRole: proj.showInRole !== false,
        period,
        skills: skills.map((s) => String(s).trim())
      };
    });

    // Attach tagged projects to each role and merge project skills into role skills
    projects.forEach((proj) => {
      proj.roleIds.forEach((roleId) => {
        const role = roleMap.get(roleId);
        if (!role) return;
        if (proj.showInRole) {
          role.projects.push({
            id: proj.id,
            name: proj.roleSpotlightTitle || proj.title,
            details: proj.description,
            period: proj.period,
            skills: proj.skills
          });
        }
        if (proj.skills.length) {
          role.skills = mergeUniqueSkills(role.skills, proj.skills);
        }
      });
    });

    const featuredProjects = projects.filter((p) => p.featured);

    // 3. Normalize skill groups and compute role counts per skill
    const skillGroups = (Array.isArray(data.skillGroups) ? data.skillGroups : []).map((group) => ({
      ...group,
      skills: Array.isArray(group.skills) ? group.skills.map((s) => String(s).trim()) : []
    }));

    const knownSkills = new Set();
    skillGroups.forEach((g) => g.skills.forEach((s) => knownSkills.add(s.toLowerCase())));

    const skillRoleCounts = {};
    roles.forEach((role) => {
      role.skills.forEach((skill) => {
        const key = skill.toLowerCase();
        skillRoleCounts[key] = (skillRoleCounts[key] || 0) + 1;
        if (knownSkills.size && !knownSkills.has(key)) {
          console.warn(
            `[resume.yaml] Skill "${skill}" on role "${role.id}" is not listed in skillGroups.`
          );
        }
      });
    });

    // 4. Normalize certifications (ISO issuedDate & expirationDate)
    const certifications = (Array.isArray(data.certifications) ? data.certifications : []).map(
      (cert) => {
        const issued =
          cert.issued || (cert.issuedDate ? formatIsoDate(cert.issuedDate, { longMonth: true }) : '');
        const validity =
          cert.validity ||
          (cert.issuedDate
            ? formatIsoRange(cert.issuedDate, cert.expirationDate || null)
            : '');
        const acronymMatch = cert.name ? /\(([^)]+)\)/.exec(String(cert.name)) : null;
        const shortName = cert.shortName || (acronymMatch ? acronymMatch[1] : cert.name || '');
        return {
          ...cert,
          shortName,
          issuedMs: parseIsoToMs(cert.issuedDate, false),
          issued,
          validity,
          tags: Array.isArray(cert.tags) ? cert.tags : []
        };
      }
    );

    // 5. Normalize education (ISO startDate, endDate, conferredDate / graduatedDate)
    const education = (Array.isArray(data.education) ? data.education : []).map((edu) => {
      let dates = edu.dates || '';
      if (!dates) {
        const parts = [];
        if (edu.startDate || edu.endDate) {
          parts.push(formatIsoRange(edu.startDate, edu.endDate));
        }
        if (edu.conferredDate) {
          parts.push(`Conferred ${formatIsoDate(edu.conferredDate)}`);
        } else if (edu.graduatedDate) {
          parts.push(`Graduated ${formatIsoDate(edu.graduatedDate)}`);
        }
        dates = parts.join(' · ');
      }
      return {
        ...edu,
        shortLabel: edu.shortLabel || edu.institution,
        startMs: parseIsoToMs(edu.startDate, false),
        endMs: parseIsoToMs(edu.endDate, true),
        dates,
        details: Array.isArray(edu.details) ? edu.details : []
      };
    });

    // 6. Normalize honors & volunteer (ISO dates)
    const honors = (Array.isArray(data.honors) ? data.honors : []).map((honor) => ({
      ...honor,
      detail: formatHonorDetail(honor)
    }));

    const volunteer = (Array.isArray(data.volunteer) ? data.volunteer : []).map((item) => ({
      ...item,
      events: (Array.isArray(item.events) ? item.events : []).map((ev) => ({
        ...ev,
        displayDate: formatIsoDate(ev.date)
      }))
    }));

    return {
      profile: {
        name: profile.name || '',
        siteDomain: profile.siteDomain || '',
        siteUrl: profile.siteUrl || '',
        pageTitle: profile.pageTitle || '',
        headline: profile.headline || '',
        tagline: profile.tagline || '',
        location: profile.location || '',
        headshot: profile.headshot || 'headshot.jpg',
        linkedinUrl: profile.linkedinUrl || '',
        copyrightYear: profile.copyrightYear || String(new Date().getFullYear()),
        resumePdf: {
          filename: pdfFilename,
          date: resumePdf.date || null,
          contactButtonLabel: resumePdf.contactButtonLabel || defaultPdfLabel
        },
        heroBadges: Array.isArray(profile.heroBadges) ? profile.heroBadges : [],
        kpis: Array.isArray(profile.kpis) ? profile.kpis : []
      },
      resumePdfFilename: pdfFilename,
      certifications,
      experienceSection: data.experienceSection || {},
      categories: Array.isArray(data.categories) ? data.categories : [],
      defaultExpandedRoleIds: Array.isArray(data.defaultExpandedRoleIds)
        ? data.defaultExpandedRoleIds
        : [],
      roles,
      employerSpans,
      employerSpanMap,
      projects,
      featuredProjects,
      skillGroups,
      skillRoleCounts,
      education,
      honors,
      volunteer,
      availability: {
        eyebrow: (data.availability && data.availability.eyebrow) || 'Availability & Location',
        heading:
          (data.availability && data.availability.heading) ||
          'Flexible Work & Nationwide Mobility',
        blurb: (data.availability && data.availability.blurb) || '',
        mapCaption: (data.availability && data.availability.mapCaption) || '',
        badges:
          data.availability && Array.isArray(data.availability.badges)
            ? data.availability.badges
            : []
      },
      contact: {
        heading: (data.contact && data.contact.heading) || "Let's Connect",
        blurb: (data.contact && data.contact.blurb) || '',
        cardCaption: (data.contact && data.contact.cardCaption) || '',
        items: data.contact && Array.isArray(data.contact.items) ? data.contact.items : []
      }
    };
  }

  window.loadResumeData = async function loadResumeData(yamlPath = 'resume.yaml') {
    if (window.RESUME_DATA && !window.FORCE_YAML_FETCH) {
      return normalizeData(window.RESUME_DATA);
    }

    if (typeof window.jsyaml === 'undefined' || typeof window.jsyaml.load !== 'function') {
      throw new Error(
        'YAML parser (js-yaml) failed to load. Check your internet connection or the js-yaml script tag in index.html.'
      );
    }

    let response;
    try {
      response = await fetch(yamlPath, { cache: 'no-cache' });
    } catch (err) {
      if (window.location.protocol === 'file:') {
        const fileErr = new Error(
          'Local file preview (file://) blocks loading resume.yaml. Double-click preview.bat or use VS Code Live Server to preview locally.'
        );
        fileErr.code = 'FILE_PROTOCOL';
        throw fileErr;
      }
      throw new Error(`Could not fetch ${yamlPath}: ${err.message}`);
    }

    if (!response.ok) {
      throw new Error(`Failed to load ${yamlPath} (HTTP ${response.status}).`);
    }

    const yamlText = await response.text();
    let parsed;
    try {
      parsed = window.jsyaml.load(yamlText);
    } catch (yamlErr) {
      throw new Error(`YAML syntax error in ${yamlPath}: ${yamlErr.message}`);
    }

    const normalized = normalizeData(parsed);
    window.RESUME_DATA = normalized;
    return normalized;
  };
})();

