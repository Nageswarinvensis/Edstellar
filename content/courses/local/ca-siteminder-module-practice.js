/**
 * `course_module_practice` for `cybersecurity/ca-siteminder-course`: each
 * curriculum module's practice details (lab title and description, the
 * learn/practice split of its hours, tools and frameworks), keyed by module
 * number. Copy is verbatim from the course design file; `ModulePractice`
 * renders it under the module's topics.
 *
 * Keyed rather than a `modules` array because arrays from the CMS replace,
 * never merge (`deep-merge.js`). `lib/content/courses.js` folds each entry
 * into the CMS module with the same number, and any field the CMS module
 * already has wins (e.g. its own `lab.description`).
 *
 * The design has 7 modules; the CMS has 6, so "07" has no module to join
 * until the CMS adds one. Local until the CMS models these fields; then
 * delete this file and its entry in `content/courses/index.js`.
 */
const caSiteminderModulePractice = {
  // Design module 01: Introduction to SiteMinder Architecture and Access Decisions
  "01": {
    "lab": {
      "title": "Trace a Protected Request",
      "description": "Participants follow one login through a lab environment, mark where the agent, Policy Server and directory act, and record the result in the Web Agent and Policy Server logs."
    },
    "learn_hours": 2,
    "practice_hours": 2,
    "tools": [
      "Policy Server",
      "Administrative UI",
      "Web Agents",
      "Active Directory",
      "Symantec Directory"
    ],
    "frameworks": [
      "Policy Decision Point / Policy Enforcement Point model (NIST SP 800-207)"
    ]
  },
  // Design module 02: How to Protect a New Application with Policies
  "02": {
    "lab": {
      "title": "Onboard an Application in One Session",
      "description": "Participants protect a sample HR portal for the fictional Northwind Insurance: register the agent, build the realm, rules and policy, and prove that unprotected paths are denied."
    },
    "learn_hours": 2,
    "practice_hours": 3,
    "tools": [
      "Administrative UI",
      "Web Agents",
      "Apache HTTP Server",
      "Microsoft IIS"
    ],
    "frameworks": [
      "OWASP Top 10:2025 A01 Broken Access Control",
      "Attribute Based Access Control (NIST SP 800-162)"
    ]
  },
  // Design module 03: How to Manage Sessions, Cookies and Single Sign-On
  "03": {
    "lab": {
      "title": "Fix the Repeat Login",
      "description": "Participants receive a lab where users are challenged twice across two domains, find the cookie domain and timeout settings at fault and make single sign-on work end to end."
    },
    "learn_hours": 1.5,
    "practice_hours": 2.5,
    "tools": [
      "Web Agents",
      "Policy Server",
      "Browser developer tools"
    ],
    "frameworks": [
      "OWASP Session Management Cheat Sheet",
      "NIST SP 800-63B Digital Identity Guidelines: Authentication and Lifecycle Management"
    ]
  },
  // Design module 04: How to Set Up and Maintain Federation Partnerships
  "04": {
    "lab": {
      "title": "Rotate a Partner Certificate",
      "description": "Participants build a SAML partnership with a fictional benefits provider, then rotate its signing certificate and update metadata while sign-in keeps working."
    },
    "learn_hours": 1.5,
    "practice_hours": 2.5,
    "tools": [
      "CA Access Gateway",
      "Administrative UI",
      "SAML tracer",
      "Microsoft Entra ID"
    ],
    "frameworks": [
      "SAML 2.0 (OASIS)",
      "OpenID Connect Core 1.0 and OAuth 2.0 (RFC 6749)"
    ]
  },
  // Design module 05: How to Pass User Attributes to Applications
  "05": {
    "lab": {
      "title": "Repair Missing Headers",
      "description": "Participants fix a lab application at the fictional Harbor Credit Union that rejects valid users, by correcting responses and confirming the headers in agent logs."
    },
    "learn_hours": 1,
    "practice_hours": 2,
    "tools": [
      "Administrative UI",
      "Web Agents",
      "Active Directory"
    ],
    "frameworks": [
      "Attribute Based Access Control (NIST SP 800-162)"
    ]
  },
  // Design module 06: How to Plan Upgrades and Harden the Platform
  "06": {
    "lab": {
      "title": "Build an Upgrade and Hardening Plan",
      "description": "Participants review a lab estate with old agents and weak settings, export policy objects to a test environment, and write a staged upgrade and hardening plan."
    },
    "learn_hours": 2,
    "practice_hours": 2,
    "tools": [
      "Policy Server Management Console and smpolicysrv/XPS tools",
      "Kubernetes, Red Hat OpenShift and Helm",
      "Hardware security modules"
    ],
    "frameworks": [
      "OWASP Top 10:2025 A01 Broken Access Control",
      "NIST SP 800-63B Digital Identity Guidelines: Authentication and Lifecycle Management"
    ]
  },
  // Design module 07: How to Troubleshoot Outages and Share the Load
  "07": {
    "lab": {
      "title": "Capstone: Restore Sign-In",
      "description": "Teams face three staged faults at the fictional Meridian Health portal (agent, session and partner), find each cause from logs and traces, and write the runbook entry."
    },
    "learn_hours": 1,
    "practice_hours": 3,
    "tools": [
      "Policy Server trace and audit logs, Web Agent logs",
      "Browser developer tools and SAML tracers"
    ],
    "frameworks": [
      "Policy Decision Point / Policy Enforcement Point model (NIST SP 800-207)"
    ]
  },
};

export default caSiteminderModulePractice;
