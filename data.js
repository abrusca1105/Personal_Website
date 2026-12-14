/* ==========================================================================
   Anthony Brusca — Resume Data Loader (YAML)
   Fetches and parses structured resume content from resume.yaml via js-yaml.
   To edit content, update resume.yaml — you do not need to edit this file.
   ========================================================================== */

(function () {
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

  function normalizeData(raw) {
    const data = normalizeValue(raw || {});
    const profile = data.profile || {};
    const resumePdf = profile.resumePdf || {};
    const pdfFilename = resumePdf.filename || data.resumePdfFilename || '';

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
        copyrightYear: profile.copyrightYear || new Date().getFullYear(),
        resumePdf: {
          filename: pdfFilename,
          contactButtonLabel: resumePdf.contactButtonLabel || 'Download Latest Resume (PDF)'
        },
        heroBadges: Array.isArray(profile.heroBadges) ? profile.heroBadges : [],
        kpis: Array.isArray(profile.kpis) ? profile.kpis : []
      },
      resumePdfFilename: pdfFilename,
      certifications: Array.isArray(data.certifications) ? data.certifications : [],
      experienceSection: data.experienceSection || {},
      categories: Array.isArray(data.categories) ? data.categories : [],
      defaultExpandedRoleIds: Array.isArray(data.defaultExpandedRoleIds)
        ? data.defaultExpandedRoleIds
        : [],
      roles: (Array.isArray(data.roles) ? data.roles : []).map((role) => ({
        ...role,
        categories: Array.isArray(role.categories) ? role.categories : [],
        bullets: Array.isArray(role.bullets) ? role.bullets : [],
        projects: Array.isArray(role.projects) ? role.projects : [],
        skills: Array.isArray(role.skills) ? role.skills : []
      })),
      featuredProjects: (Array.isArray(data.featuredProjects) ? data.featuredProjects : []).map(
        (proj) => ({
          ...proj,
          tools: Array.isArray(proj.tools) ? proj.tools : []
        })
      ),
      skillGroups: (Array.isArray(data.skillGroups) ? data.skillGroups : []).map((group) => ({
        ...group,
        skills: Array.isArray(group.skills) ? group.skills : []
      })),
      education: (Array.isArray(data.education) ? data.education : []).map((edu) => ({
        ...edu,
        details: Array.isArray(edu.details) ? edu.details : []
      })),
      honors: Array.isArray(data.honors) ? data.honors : [],
      volunteer: (Array.isArray(data.volunteer) ? data.volunteer : []).map((item) => ({
        ...item,
        events: Array.isArray(item.events) ? item.events : []
      })),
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
