/* ==========================================================================
   Anthony Brusca — Structured Career & Resume Data
   Audited against official offer letters, HR confirmations, PMI/Credly
   records, official Seton Hall University transcript (Dec 19, 2018),
   and stitched across 2019–2026 resume versions.
   Edit this file to update roles, dates, projects, or skills.
   ========================================================================== */

window.RESUME_DATA = {
  resumePdfFilename: 'Anthony_Brusca_Resume_2026-12-07.pdf',

  categories: [
    { id: 'all', label: 'All Roles' },
    { id: 'data-finance', label: 'Data & Finance' },
    { id: 'pmo-consulting', label: 'PMO & Consulting' },
    { id: 'systems-it', label: 'Systems & IT' },
    { id: 'early-career', label: 'Early Career' }
  ],

  roles: [
    {
      id: 'maxsolar-fda',
      title: 'Financial Data Analyst',
      subtitle: 'C-Suite Financial & Operational Analytics',
      company: 'MaxSolar, LLC',
      location: 'Edison, NJ',
      dates: 'Dec 1, 2025 – Present',
      exactStart: '2025-12-01',
      exactEnd: null,
      datePrecision: 'verified',
      current: true,
      categories: ['data-finance'],
      summary:
        'Reporting directly to the CEO, CFO, and Chair to build enterprise financial dashboards, integrate multi-system operational data, and guide capital planning across solar O&M portfolios.',
      bullets: [
        'Deliver company-wide financial and operational performance insights directly to the CEO, CFO, and Chair, informing executive strategic decisions.',
        'Build and maintain enterprise financial dashboards and reporting models using Power BI, Excel (Dynamic Arrays), Microsoft Fabric Dataflows, VS Code, and GenAI tools.',
        'Integrate cross-platform data from Salesforce Field Service (CMMS/CRM/CLM), HRIS, ERP/Accounting systems (QuickBooks), fleet tracking platforms, and operational databases.',
        'Analyze revenue, margin, operations, and portfolio performance to identify trends, risks, and root causes for C-suite leadership.',
        'Partner with department heads to improve data quality, streamline reporting workflows, and enhance forecasting accuracy.',
        'Provide insights informing budgeting, resourcing, and long-term capital planning for solar energy clients—including corporate owner organizations, independent power producers (IPPs), and EPCs—across inspections, performance monitoring, and preventative/corrective maintenance.'
      ],
      projects: [],
      skills: [
        'Power BI',
        'Microsoft Fabric & Dataflows',
        'Advanced Excel',
        'Power Query (M)',
        'DAX',
        'Salesforce Field Service',
        'QuickBooks / ERP Integration',
        'Financial Analysis',
        'KPI Reporting',
        'Forecasting',
        'VS Code & MCP Server Integration',
        'Google Gemini',
        'OpenAI ChatGPT',
        'Microsoft Copilot'
      ]
    },
    {
      id: 'accenture-consultant',
      title: 'PMO Consultant',
      subtitle: 'Business Integration & Architecture Specialist',
      company: 'Accenture',
      location: 'New Jersey / New York Metro',
      dates: 'Dec 1, 2022 – Nov 26, 2025',
      exactStart: '2022-12-01',
      exactEnd: '2025-11-26',
      datePrecision: 'verified',
      current: false,
      categories: ['pmo-consulting', 'data-finance'],
      summary:
        'Advised multi-billion-dollar client engagements on PMIS architecture, led custom Azure DevOps & Power BI builds, and authored global SAP delivery methodology.',
      bullets: [
        'Advised client-facing projects on PMIS and work management tool best practices, recommending and implementing solutions to resolve inefficiencies and tooling gaps.',
        'Authored company-wide project management methodology at SAP Delivery Excellence (Core, Core^Agile, and Method One), covering project tooling across Agile, Waterfall, and hybrid delivery models.',
        'Led a team of Analysts in designing and implementing a custom Microsoft Azure DevOps (ADO) configuration and executive Power BI dashboards adopted across leadership stakeholders.',
        'Configured and maintained enterprise work management platforms including Microsoft Azure DevOps (ADO), Atlassian Jira Cloud, and Smartsheet.',
        'Developed Microsoft Power BI reports sourcing data from SharePoint, Jira Cloud, and internal Web APIs to communicate project progress to leadership and visualize enterprise data structures.',
        'Migrated enterprise project data using Power Query (M), VBA, Excel transformations, and native ETL tools in Jira Cloud and Azure DevOps.',
        'Built automation utilities with VBA, Power Query (M), and Power Automate across Excel, PowerPoint, and Microsoft Project to reduce manual effort and enable otherwise infeasible workflows.'
      ],
      projects: [
        {
          name: 'PMO Consultant — Project Tooling Build & Enablement (Semiconductor Manufacturer)',
          details:
            'Led a team implementing a custom Azure DevOps (ADO) platform to track requirements, development progress, risks, issues, and decisions across a complex multi-platform, multi-vendor environment. Enabled adoption and deployment of workshop tooling through configuration, training development/delivery, and ongoing support; co-led client/partner requirements-gathering workshops, led data migration/ETL scripting, built custom Power BI governance dashboards, and developed ad-hoc VBA automation.'
        },
        {
          name: 'Delivery Tooling & Methods Advisor — PMO Tooling Advisory (Durable Goods Manufacturer)',
          details:
            'Evaluated project governance and work management architecture, advising delivery leadership on tooling best practices for successful program execution.'
        },
        {
          name: 'Methods Writer & Developer — New Methodology Development (Accenture Internal)',
          details:
            'Authored methodology content for global SAP delivery frameworks, built VBA methodology-architecture tooling, managed and maintained Jira Cloud project data integrity, and created enterprise Power BI reports.'
        }
      ],
      skills: [
        'Microsoft Azure DevOps (ADO)',
        'Atlassian Jira Cloud',
        'Power BI',
        'Power Query (M)',
        'DAX',
        'Microsoft VBA',
        'Power Automate',
        'Smartsheet',
        'Microsoft Project',
        'SharePoint',
        'Web APIs',
        'Agile Delivery',
        'Waterfall Delivery',
        'Hybrid Delivery',
        'Client Advisory',
        'Team Management',
        'Executive Communication',
        'Data Migration',
        'Writing & Documentation'
      ]
    },
    {
      id: 'accenture-senior-analyst',
      title: 'PMO Senior Analyst',
      subtitle: 'SAP Business Integration & Architecture Senior Analyst',
      company: 'Accenture',
      location: 'Florham Park, NJ (New York Metro)',
      dates: 'Oct 13, 2021 – Nov 30, 2022',
      exactStart: '2021-10-13',
      exactEnd: '2022-11-30',
      datePrecision: 'verified',
      current: false,
      categories: ['pmo-consulting'],
      summary:
        'Scrum Master and content developer for global SAP delivery methodology, building interactive VBA and Power BI tools for sales and solutioning teams.',
      bullets: [
        'Educated and supported client accounts and company staff across Accenture’s global SAP business unit.',
        'Served as Scrum Master and Content Writer for the New SAP Methodology Development initiative, managing, organizing, and planning annual, quarterly/PI, and sprint-level deliverables in Azure DevOps (ADO).',
        'Developed internal methods, assets, interactive Excel VBA tools, and Power BI dashboards sourced from SharePoint to enable sales, solutioning, project delivery, and methodology selection.'
      ],
      projects: [],
      skills: [
        'Scrum Master',
        'Microsoft Azure DevOps (ADO)',
        'Agile Delivery',
        'Microsoft VBA',
        'Power BI',
        'SharePoint',
        'Advanced Excel',
        'Executive Communication',
        'Writing & Documentation'
      ]
    },
    {
      id: 'maxsolar-systems-analyst',
      title: 'Systems Analyst',
      subtitle: 'Enterprise Systems, Salesforce & Cloud Migration',
      company: 'MaxSolar, LLC',
      location: 'Edison, NJ',
      dates: 'Jan 1, 2021 – Sep 30, 2021',
      exactStart: '2021-01-01',
      exactEnd: '2021-09-30',
      datePrecision: 'verified',
      current: false,
      categories: ['systems-it'],
      summary:
        'Implemented Salesforce Field Service with automated billing/reporting integrations while concurrently leading the Google-to-Microsoft 365 migration and field mobile device program.',
      bullets: [
        'Implemented enterprise projects to streamline and simplify business processes, completing the initial full Salesforce Field Service deployment across MaxSolar.',
        'Configured Salesforce Field Service with time tracking, case management, work orders, contract management, and scheduling, integrating Conga Composer and SharinPix to automate service report generation and draft invoice reports for accounting.',
        'Managed company-wide Salesforce training, rollout, feature requests, custom development (SOQL, Apex, Process Builder, Flows, page customization, add-in configuration), and served as sole line of support for all Salesforce inquiries.',
        'Led a concurrent migration from Google GSuite, local file storage/VPN, and legacy Active Directory to Microsoft 365 (Azure AD, SharePoint/OneDrive, Office 365) alongside an IT implementation partner, acting as first-line support before escalation to the MSP.',
        'Implemented a company-wide mobile device program for field technicians and office support, covering procurement, vendor coordination, setup, training, distribution, and MDM configuration.'
      ],
      projects: [],
      skills: [
        'Salesforce Field Service',
        'Salesforce Apex & SOQL',
        'Salesforce Flows & Process Builder',
        'Conga Composer',
        'SharinPix',
        'Microsoft 365 & Azure AD',
        'SharePoint',
        'MDM Administration',
        'Vendor Management',
        'Stakeholder Management'
      ]
    },
    {
      id: 'maxsolar-junior-analyst',
      title: 'Junior Analyst',
      subtitle: 'Operations Data, Process Architecture & Salesforce Launch',
      company: 'MaxSolar, LLC',
      location: 'Edison, NJ',
      dates: 'Dec 16, 2019 – Dec 31, 2020',
      exactStart: '2019-12-16',
      exactEnd: '2020-12-31',
      datePrecision: 'verified',
      current: false,
      categories: ['data-finance', 'systems-it'],
      summary:
        'Built core operational databases, VBA automation tools, and company-wide RACI process documentation while co-leading the in-house Salesforce Field Service launch.',
      bullets: [
        'Processed operational data spanning billing, estimation, field reports, inventory tracking, manufacturer warranty returns (RMA), client site onboarding, and contract management.',
        'Designed an organization-wide operations process manual and RACI responsibility matrix for every role, documenting essential procedures to mitigate operational issues.',
        'Designed and maintained business-critical data repositories, oversaw MaxSolar digital file systems, maintained accuracy and completeness of system data, and developed/tested custom Excel VBA programs.',
        'Collaborated cross-departmentally to evaluate, select, and initiate Salesforce Field Service in the parent company’s org; following a leadership-directed organizational split pre-go-live, worked in tandem with the Director of Software to restart and implement the platform completely in-house.',
        'Prepared standardized service contract summaries to streamline data entry, accounting, and CMMS/ERP integration.',
        'Supported daily operational activities, performance/maintenance reporting, warehouse inventory tracking, emerging technology evaluation, and special projects.'
      ],
      projects: [],
      skills: [
        'RACI & Process Design',
        'Microsoft VBA',
        'Advanced Excel',
        'Salesforce Field Service',
        'Data Migration',
        'KPI Reporting',
        'Google Workspace',
        'Vendor Management'
      ]
    },
    {
      id: 'maxsolar-intern',
      title: 'Operations and Maintenance Intern',
      subtitle: 'Commercial & Industrial Solar O&M (EnterSolar / MaxSolar)',
      company: 'MaxSolar, LLC',
      location: 'Edison, NJ',
      dates: 'Sep 16, 2019 – Dec 15, 2019',
      exactStart: '2019-09-16',
      exactEnd: '2019-12-15',
      datePrecision: 'verified',
      current: false,
      categories: ['early-career'],
      summary:
        'Supported commercial solar operations and maintenance workflows, converting to a full-time Junior Analyst role within three months.',
      bullets: [
        'Processed operational information across billing, estimation, field service reports, warehouse inventory, manufacturer warranty returns (RMA), client site onboarding, and contract management.'
      ],
      projects: [],
      skills: ['Advanced Excel', 'KPI Reporting', 'Google Workspace']
    },
    {
      id: 'att-intern',
      title: 'Summer Intern',
      subtitle: 'Global Public Sector Solutions & Operations',
      company: 'AT&T Inc.',
      location: 'Virginia',
      dates: 'Jun 2018 – Aug 2018',
      exactStart: '2018-06',
      exactEnd: '2018-08',
      datePrecision: 'month-year',
      current: false,
      categories: ['data-finance', 'early-career'],
      summary:
        'Engineered an automated multi-database billing reconciliation tool and supervisor action dashboard using Excel and VBA.',
      bullets: [
        'Programmed an Excel/VBA automation tool using loops and multi-source data connections to ingest, parse, and reconcile data across databases with disparate fields and keys, accurately matching provisioned services to billing line-items.',
        'Built an interactive error-tracking dashboard that automatically generated and saved tailored action documents for each responsible supervisor to audit, verify, and resolve billing inquiries.',
        'Delivered direct cost and revenue impact by reducing manual audit labor, capturing missed revenue, eliminating unbilled service expenses, and preventing contractual penalties.'
      ],
      projects: [],
      skills: ['Microsoft VBA', 'Advanced Excel', 'Oracle SQL', 'Data Visualization', 'Financial Analysis', 'Mail Merge']
    },
    {
      id: 'shu-tech',
      title: 'Student Technology Assistant',
      subtitle: 'Campus AV & Faculty Technology Support',
      company: 'Seton Hall University',
      location: 'South Orange, NJ',
      dates: 'Aug 2017 – Aug 2018',
      exactStart: '2017-08',
      exactEnd: '2018-08',
      datePrecision: 'month-year',
      current: false,
      categories: ['systems-it', 'early-career'],
      summary:
        'Delivered classroom technology setup, on-site faculty troubleshooting, evening reception support, and campus event AV production.',
      bullets: [
        'Assessed university and faculty needs across diverse classroom setups to deliver, configure, and break down AV equipment.',
        'Visited faculty and administrator locations across campus to diagnose equipment issues, provide real-time troubleshooting, and educate employees on proper operation of AV and classroom systems.',
        'Acted as evening receptionist supporting students, faculty, administrators, and visitors both in person and over the phone.',
        'Performed light audio and video production and media format conversion for campus events.'
      ],
      projects: [],
      skills: ['Stakeholder Management', 'Client Advisory']
    },
    {
      id: 'td-bank',
      title: 'Teller',
      subtitle: 'Retail Banking & Regulatory Compliance',
      company: 'TD Bank N.A.',
      location: 'New Jersey',
      dates: 'Jun 2016 – Jul 2017',
      exactStart: '2016-06',
      exactEnd: '2017-07',
      datePrecision: 'month-year',
      current: false,
      categories: ['early-career'],
      summary:
        'Handled high-volume financial transactions, vault/ATM balancing, account database queries, and federal anti-fraud compliance reporting.',
      bullets: [
        'Processed deposits, withdrawals, payments, checks, and large sums of currency with exceptional customer service while querying account databases and guiding customers toward suitable banking products and services.',
        'Assisted with vault balancing and recording cash totals, and balanced cash drawers, ATMs, teller cash dispensers, and teller cash recyclers.',
        'Followed strict security procedures, escalated anomalous transactions to management, and filed federal regulatory reports on large cash transactions, suspicious activity, and counterfeit notes to mitigate fraud and loss.'
      ],
      projects: [],
      skills: ['Financial Analysis', 'Client Advisory']
    },
    {
      id: 'wsou-newscaster',
      title: 'Newscaster',
      subtitle: 'Live Broadcast Journalism · 89.5 FM WSOU',
      company: 'WSOU 89.5 FM (Seton Hall University)',
      location: 'South Orange, NJ',
      dates: 'Sep 2016 – Dec 2016',
      exactStart: '2016-09',
      exactEnd: '2016-12',
      datePrecision: 'month-year',
      current: false,
      categories: ['early-career'],
      summary:
        'Wrote and delivered live semi-hourly news broadcasts on Seton Hall University’s student-run radio station.',
      bullets: [
        'Composed and broadcasted live newscasts on Seton Hall University’s radio station, 89.5 FM WSOU, semi-hourly under tight broadcast deadlines.'
      ],
      projects: [],
      skills: ['Executive Communication', 'Writing & Documentation']
    },
    {
      id: 'wsou-producer',
      title: 'Assistant Producer',
      subtitle: 'Broadcast Operations & FCC Compliance · 89.5 FM WSOU',
      company: 'WSOU 89.5 FM (Seton Hall University)',
      location: 'South Orange, NJ',
      dates: 'Jan 2016 – May 2016',
      exactStart: '2016-01',
      exactEnd: '2016-05',
      datePrecision: 'month-year',
      current: false,
      categories: ['early-career'],
      summary:
        'Managed live listener engagement, music archive database logging, and FCC regulatory broadcast power logs.',
      bullets: [
        'Answered live calls from listeners to take song requests and provide song information.',
        'Entered song data into a structured database to archive play history for public reference.',
        'Recorded broadcast power readings in compliance logs to meet FCC regulatory requirements.'
      ],
      projects: [],
      skills: ['Writing & Documentation']
    }
  ],

  featuredProjects: [
    {
      tag: 'PMO Transformation · Accenture',
      title: 'Multi-Vendor Semiconductor ADO & BI Enablement',
      period: '2022 – 2025',
      description:
        'Led an Analyst team to architect and deploy a custom Azure DevOps (ADO) environment tracking requirements, risks, issues, and decisions across multiple vendors, paired with training delivery, automated ETL migration scripts, and executive Power BI governance dashboards.',
      tools: ['Azure DevOps', 'Power BI', 'Power Query (M)', 'VBA', 'Executive Governance']
    },
    {
      tag: 'Methodology · Accenture',
      title: 'Global SAP Delivery Methodology & Tooling',
      period: '2021 – 2025',
      description:
        'Authored company-wide Agile, Waterfall, and hybrid delivery methodology (SAP Delivery Excellence — Core, Core^Agile, Method One), acted as Scrum Master for internal PI/sprint planning, and built interactive VBA/Power BI selection tools for global sales and delivery teams.',
      tools: ['Agile / Waterfall', 'Scrum Master', 'Jira Cloud', 'SharePoint', 'VBA Tooling']
    },
    {
      tag: 'Enterprise Systems · MaxSolar',
      title: 'Salesforce Field Service Implementation',
      period: '2020 – 2021',
      description:
        'Co-led the in-house restart and full company-wide deployment of Salesforce Field Service—configuring time tracking, case management, work orders, scheduling, Apex/SOQL, Flows, Conga Composer, and SharinPix to automate field service reports and draft accounting invoices.',
      tools: ['Salesforce Field Service', 'Apex / SOQL', 'Flows', 'Conga Composer', 'SharinPix']
    },
    {
      tag: 'Cloud & IT Infrastructure · MaxSolar',
      title: 'Microsoft 365, Azure AD & Mobile MDM Migration',
      period: '2021 (Concurrent)',
      description:
        'Executed concurrently with the Salesforce rollout: led the migration from Google GSuite, local VPN file storage, and legacy Active Directory to Microsoft 365 (Azure AD, SharePoint/OneDrive), while launching a field technician mobile device and MDM program.',
      tools: ['Microsoft 365', 'Azure AD', 'SharePoint / OneDrive', 'Google GSuite', 'MDM', 'Vendor Management']
    }
  ],

  skillGroups: [
    {
      name: 'Data, BI & Automation',
      icon: 'bar-chart-3',
      skills: [
        'Power BI',
        'Microsoft Fabric & Dataflows',
        'Advanced Excel',
        'Power Query (M)',
        'DAX',
        'Microsoft VBA',
        'Oracle SQL',
        'Python',
        'Web APIs',
        'Data Migration',
        'Data Visualization',
        'Financial Analysis',
        'KPI Reporting',
        'Forecasting',
        'Microsoft Access'
      ]
    },
    {
      name: 'Delivery & Project Management',
      icon: 'kanban',
      skills: [
        'Agile Delivery',
        'Waterfall Delivery',
        'Hybrid Delivery',
        'Scrum Master',
        'RACI & Process Design',
        'Executive Communication',
        'Client Advisory',
        'Stakeholder Management',
        'Team Management',
        'Vendor Management',
        'Writing & Documentation'
      ]
    },
    {
      name: 'Work Management & PMIS',
      icon: 'layers',
      skills: ['Microsoft Azure DevOps (ADO)', 'Atlassian Jira Cloud', 'Microsoft Project', 'Smartsheet', 'SharePoint']
    },
    {
      name: 'Enterprise Systems & Cloud',
      icon: 'server',
      skills: [
        'Salesforce Field Service',
        'Salesforce Apex & SOQL',
        'Salesforce Flows & Process Builder',
        'Conga Composer',
        'SharinPix',
        'Microsoft 365 & Azure AD',
        'Google Workspace',
        'QuickBooks / ERP Integration',
        'MDM Administration',
        'Mail Merge',
        'HTML & CSS'
      ]
    },
    {
      name: 'AI & Modern Workflow',
      icon: 'sparkles',
      skills: [
        'Microsoft Copilot',
        'OpenAI ChatGPT',
        'Google Gemini',
        'VS Code & MCP Server Integration',
        'Power Automate'
      ]
    }
  ]
};
