/**
 * `course_frameworks` for `cybersecurity/ca-siteminder-course` — the "Proven
 * Frameworks from Edstellar Subject Experts Your Team Will Learn in This
 * Training" section (`CourseFrameworks`, v1 layout). Copy and SVG markup are
 * verbatim from the course design file.
 *
 * Each framework is a card; opening one shows its infographic in the
 * framework viewer. `diagram.type` picks the infographic's middle layout:
 * loop | funnel | lanes | playbook | canvas | stairs. Icon fields hold inline
 * SVG markup, like the CMS's `svg_image` fields. `box` / `row` / `col` are
 * the design's layout positions for that diagram.
 *
 * Local until the CMS models this section; then delete this file and its
 * entry in `content/courses/index.js`'s `COURSE_FALLBACKS`.
 */
const caSiteminderFrameworks = {
  "heading": "Proven Frameworks from Edstellar Subject Experts <span>Your Team Will Learn in This Training</span>",
  "lead": "Each one gives your team a clear, repeatable method to build skills, drive adoption and deliver measurable results across your organization.",
  "card_cta": "Click to preview",
  "noun": "Framework",
  "items": [
    {
      "id": "es-iam-001",
      "code": "ES-IAM-001",
      "version": "Concept v1.0",
      "title": "Application Onboarding Loop",
      "description": "A repeatable cycle any trained engineer can run to put a new application behind SiteMinder single sign-on.",
      "module_label": "Module 2: How to Protect a New Application with Policies",
      "title_lines": [
        "Application",
        "Onboarding Loop"
      ],
      "problem": {
        "heading": "The problem",
        "text": "New applications wait weeks because onboarding lives in one or two heads."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"An engineer working through an application onboarding checklist\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><path d=\"M42 268 q-4 -78 40 -102 q28 -12 56 0 q44 24 40 102z\" fill=\"#7cc242\"/><rect x=\"98\" y=\"144\" width=\"24\" height=\"30\" rx=\"10\" fill=\"#f2c7a5\"/><ellipse cx=\"110\" cy=\"120\" rx=\"33\" ry=\"37\" fill=\"#f6d1b3\"/><path d=\"M75 118 q-4 -44 37 -46 q40 0 37 40 q-14 -16 -36 -14 q-14 14 -29 14 q-6 4 -9 6z\" fill=\"#16233a\"/><circle cx=\"98\" cy=\"124\" r=\"3.2\" fill=\"#16233a\"/><circle cx=\"122\" cy=\"124\" r=\"3.2\" fill=\"#16233a\"/><path d=\"M102 138 q8 6 16 0\" stroke=\"#c98e6b\" stroke-width=\"2.5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M150 268 l40 -92 h132 l-28 92z\" fill=\"#4b5a73\"/><path d=\"M132 268 h196 v8 h-196z\" fill=\"#2c3a52\"/><rect x=\"196\" y=\"60\" width=\"130\" height=\"90\" rx=\"10\" fill=\"#0a1628\"/><circle cx=\"209\" cy=\"73\" r=\"3\" fill=\"#c8f135\"/><circle cx=\"219\" cy=\"73\" r=\"3\" fill=\"#c8f135\" opacity=\".6\"/><circle cx=\"229\" cy=\"73\" r=\"3\" fill=\"#c8f135\" opacity=\".35\"/><rect x=\"206\" y=\"82\" width=\"110\" height=\"58\" rx=\"4\" fill=\"#1c2c47\"/><rect x=\"253\" y=\"150\" width=\"16\" height=\"18\" fill=\"#0a1628\"/><rect x=\"229\" y=\"166\" width=\"64\" height=\"8\" rx=\"4\" fill=\"#0a1628\"/><circle cx=\"222\" cy=\"100\" r=\"8\" fill=\"#7cc242\"/><path d=\"m217 100 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"238\" y=\"96\" width=\"70\" height=\"8\" rx=\"4\" fill=\"#e3e8ef\"/><circle cx=\"222\" cy=\"118\" r=\"8\" fill=\"#7cc242\"/><path d=\"m217 118 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"238\" y=\"114\" width=\"56\" height=\"8\" rx=\"4\" fill=\"#e3e8ef\"/><circle cx=\"222\" cy=\"136\" r=\"8\" fill=\"#e3e8ef\"/><rect x=\"238\" y=\"132\" width=\"70\" height=\"8\" rx=\"4\" fill=\"#e3e8ef\"/><path d=\"M330 60 Q340 125 350 150\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M351.3113040203129 139.0784395910515 L350 150 L341.5183243929124 142.9956314420117\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M350 170 Q325 225 300 240\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M310.99101567525616 239.55550655092142 L300 240 L305.56444277283697 230.51121838022274\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"30\" r=\"20\" fill=\"none\" stroke=\"#9ccc1f\" stroke-width=\"5\" stroke-dasharray=\"20 8\"/><circle cx=\"60\" cy=\"30\" r=\"8\" fill=\"#7cc242\"/><path d=\"m55 30 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "diagram": {
        "type": "loop",
        "core_icon": "<svg viewBox=\"0 0 200 200\"><path d=\"M62 52 Q100 30 138 52\" stroke=\"#c8f135\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M62 148 Q100 170 138 148\" stroke=\"#c8f135\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"100\" cy=\"100\" r=\"30\" stroke=\"#c8f135\" stroke-width=\"4.5\" fill=\"none\"/><path d=\"m88 100 8 8 16 -16\" stroke=\"#c8f135\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "arrows": "<svg class=\"nx-fwi-arrows\" viewBox=\"0 0 740 680\" aria-hidden=\"true\"><defs><marker id=\"nx-fwi-head-ES-IAM-001\" viewBox=\"0 0 10 10\" refX=\"6\" refY=\"5\" markerWidth=\"5\" markerHeight=\"5\" orient=\"auto-start-reverse\"><path d=\"M0 0 L10 5 L0 10 z\" fill=\"#9ccc1f\"/></marker></defs><path d=\"M508 65 Q557 85 586 125\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/><path d=\"M664 297 L664 369\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/><path d=\"M592 543 Q562 580 518 601\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/><path d=\"M222 603 Q177 580 137 537\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/><path d=\"M65 368 L65 298\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/><path d=\"M136 125 Q172 85 220 63\" stroke=\"#9ccc1f\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" marker-end=\"url(#nx-fwi-head-ES-IAM-001)\"/></svg>",
        "stages": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "01",
            "title": "Request",
            "text": "Capture the application, URLs, users and owner",
            "box": {
              "x": 229,
              "y": 0,
              "w": 270,
              "h": 130
            }
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>",
            "number": "02",
            "title": "Map",
            "text": "List paths, public pages and the user details needed",
            "box": {
              "x": 514,
              "y": 135,
              "w": 215,
              "h": 155
            }
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg>",
            "number": "03",
            "title": "Build",
            "text": "Create the agent, realm, rules, responses and policy",
            "box": {
              "x": 520,
              "y": 377,
              "w": 220,
              "h": 157
            }
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
            "number": "04",
            "title": "Deny-Test",
            "text": "Prove unprotected paths and wrong users are refused",
            "box": {
              "x": 232,
              "y": 520,
              "w": 275,
              "h": 150
            }
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><line x1=\"4\" x2=\"4\" y1=\"22\" y2=\"15\"/></svg>",
            "number": "05",
            "title": "Release",
            "text": "Move the policy to production with a rollback plan",
            "box": {
              "x": 0,
              "y": 375,
              "w": 217,
              "h": 158
            }
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z\"/><path d=\"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z\"/></svg>",
            "number": "06",
            "title": "Record",
            "text": "Update the checklist with what was learned",
            "box": {
              "x": 17,
              "y": 127,
              "w": 275,
              "h": 162
            }
          }
        ]
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/></svg>",
            "title": "Faster onboarding",
            "text": "measured in days, not weeks."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>",
            "title": "Shared workload",
            "text": "across the whole IAM team."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
            "title": "Deny by default",
            "text": "on every new application."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Application Onboarding Checklist"
      },
      "continuity": {
        "title": "A loop that improves:",
        "text": "every onboarding updates the checklist for the next one."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "Same steps every time. Anyone trained can run them."
      }
    },
    {
      "id": "es-iam-002",
      "code": "ES-IAM-002",
      "version": "Concept v1.0",
      "title": "Federation Change Gate",
      "description": "Five checks every partnership change passes before it goes live, so partner sign-in never breaks by surprise.",
      "module_label": "Module 4: How to Set Up and Maintain Federation Partnerships",
      "title_lines": [
        "Federation",
        "Change Gate"
      ],
      "problem": {
        "heading": "The problem",
        "text": "Partner sign-in fails after a certificate or URL change nobody tested."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"Five checks narrowing into one approved partner change\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><rect x=\"40\" y=\"56\" width=\"46\" height=\"34\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><circle cx=\"63\" cy=\"73\" r=\"8\" fill=\"#7cc242\"/><path d=\"m58 73 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"98\" y=\"48\" width=\"46\" height=\"34\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><circle cx=\"121\" cy=\"65\" r=\"8\" fill=\"#7cc242\"/><path d=\"m116 65 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"156\" y=\"40\" width=\"46\" height=\"34\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><circle cx=\"179\" cy=\"57\" r=\"8\" fill=\"#7cc242\"/><path d=\"m174 57 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"214\" y=\"48\" width=\"46\" height=\"34\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"65\" r=\"8\" fill=\"#f4b740\"/><path d=\"M237 59 v5\" stroke=\"#fff\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"237\" cy=\"69\" r=\"1.6\" fill=\"#fff\"/><rect x=\"272\" y=\"56\" width=\"46\" height=\"34\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><circle cx=\"295\" cy=\"73\" r=\"8\" fill=\"#7cc242\"/><path d=\"m290 73 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M50 100 L320 100 L215 190 L155 190z\" fill=\"#e9f7c4\" stroke=\"#9ccc1f\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M185 216.4 l31.2 10.799999999999999 v21.599999999999998 q0 21.599999999999998 -31.2 33.6 q-31.2 -12 -31.2 -33.6 v-21.599999999999998z\" fill=\"#7cc242\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"m177.2 247.6 5.46 5.46 10.92 -7\" stroke=\"#fff\" stroke-width=\"4.056\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><path d=\"M18 10 h84 l-30 30 h-24z\" fill=\"#e9f7c4\" stroke=\"#9ccc1f\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"48\" r=\"8\" fill=\"#7cc242\"/><path d=\"m55 48 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "diagram": {
        "type": "funnel",
        "input": "Partner change request",
        "input_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
        "steps": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/></svg>",
            "number": "01",
            "title": "Metadata",
            "text": "Compare new partner metadata with the current one"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/></svg>",
            "number": "02",
            "title": "Certificate",
            "text": "Check signing and encryption certificates and dates"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/></svg>",
            "number": "03",
            "title": "Endpoints",
            "text": "Confirm destination and assertion consumer URLs"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1\"/></svg>",
            "number": "04",
            "title": "Attributes",
            "text": "Confirm the attributes the partner expects"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>",
            "number": "05",
            "title": "Test Sign-In",
            "text": "Sign in with a test account and read the trace"
          }
        ],
        "arrow": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/></svg>",
        "decide": {
          "number": "06",
          "title": "Decide",
          "text": "Approve, fix and retest, or roll back",
          "chips": [
            {
              "ok": true,
              "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
              "label": "Go live"
            },
            {
              "ok": false,
              "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/></svg>",
              "label": "Fix and retest"
            },
            {
              "ok": false,
              "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/></svg>",
              "label": "Roll back"
            }
          ],
          "output": "Change decision",
          "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>"
        }
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/></svg>",
            "title": "No surprise outages",
            "text": "when partners rotate certificates."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>",
            "title": "Clear evidence",
            "text": "for every partnership change."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/></svg>",
            "title": "Planned renewals",
            "text": "tracked before they expire."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Partner Change Checklist"
      },
      "continuity": {
        "title": "A gated change:",
        "text": "nothing goes live until all five checks pass with evidence."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "Test the change before partners feel it."
      }
    },
    {
      "id": "es-iam-003",
      "code": "ES-IAM-003",
      "version": "Concept v1.0",
      "title": "Decide and Enforce Map",
      "description": "A map of what the Policy Server decides and what agents enforce, so teams know where to change and where to look.",
      "module_label": "Module 1: Introduction to SiteMinder Architecture and Access Decisions",
      "title_lines": [
        "Decide and",
        "Enforce Map"
      ],
      "problem": {
        "heading": "The problem",
        "text": "Teams change the wrong component and cannot tell where an access decision was made."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"A policy server deciding access above three protected applications\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><rect x=\"24\" y=\"40\" width=\"322\" height=\"80\" rx=\"14\" fill=\"#e9f7c4\"/><rect x=\"24\" y=\"150\" width=\"322\" height=\"80\" rx=\"14\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><path d=\"M24 135 h322\" stroke=\"#9ccc1f\" stroke-width=\"3\" stroke-dasharray=\"8 8\"/><rect x=\"140\" y=\"52\" width=\"90\" height=\"56\" rx=\"10\" fill=\"#16233a\"/><rect x=\"154\" y=\"68\" width=\"60\" height=\"5\" rx=\"2.5\" fill=\"#c8f135\"/><rect x=\"154\" y=\"80\" width=\"44\" height=\"5\" rx=\"2.5\" fill=\"#9aa4b5\"/><rect x=\"154\" y=\"92\" width=\"52\" height=\"5\" rx=\"2.5\" fill=\"#c8f135\"/><rect x=\"46\" y=\"164\" width=\"74\" height=\"52\" rx=\"10\" fill=\"#3d4b63\"/><circle cx=\"59\" cy=\"177\" r=\"3\" fill=\"#c8f135\"/><circle cx=\"69\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".6\"/><circle cx=\"79\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".35\"/><rect x=\"69\" y=\"186\" width=\"28\" height=\"22\" rx=\"5\" fill=\"#16233a\"/><path d=\"M75 186 v-6 a8 8 0 0 1 16 0 v6\" stroke=\"#16233a\" stroke-width=\"4\" fill=\"none\"/><circle cx=\"83\" cy=\"197\" r=\"3\" fill=\"#c8f135\"/><rect x=\"150\" y=\"164\" width=\"74\" height=\"52\" rx=\"10\" fill=\"#3d4b63\"/><circle cx=\"163\" cy=\"177\" r=\"3\" fill=\"#c8f135\"/><circle cx=\"173\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".6\"/><circle cx=\"183\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".35\"/><rect x=\"173\" y=\"186\" width=\"28\" height=\"22\" rx=\"5\" fill=\"#16233a\"/><path d=\"M179 186 v-6 a8 8 0 0 1 16 0 v6\" stroke=\"#16233a\" stroke-width=\"4\" fill=\"none\"/><circle cx=\"187\" cy=\"197\" r=\"3\" fill=\"#c8f135\"/><rect x=\"254\" y=\"164\" width=\"74\" height=\"52\" rx=\"10\" fill=\"#3d4b63\"/><circle cx=\"267\" cy=\"177\" r=\"3\" fill=\"#c8f135\"/><circle cx=\"277\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".6\"/><circle cx=\"287\" cy=\"177\" r=\"3\" fill=\"#c8f135\" opacity=\".35\"/><rect x=\"277\" y=\"186\" width=\"28\" height=\"22\" rx=\"5\" fill=\"#16233a\"/><path d=\"M283 186 v-6 a8 8 0 0 1 16 0 v6\" stroke=\"#16233a\" stroke-width=\"4\" fill=\"none\"/><circle cx=\"291\" cy=\"197\" r=\"3\" fill=\"#c8f135\"/><path d=\"M185 108 Q134 126 83 164\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M93.89182810160924 162.46114308495055 L83 164 L87.58997639463377 154.0033947413782\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M185 108 Q238 126 291 164\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M286.22762216790727 154.089177136698 L291 164 L280.0818033778069 162.6609770281537\" stroke=\"#9ccc1f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><rect x=\"10\" y=\"8\" width=\"100\" height=\"18\" rx=\"6\" fill=\"#e9f7c4\"/><rect x=\"10\" y=\"34\" width=\"100\" height=\"18\" rx=\"6\" fill=\"#e3e8ef\"/><rect x=\"48\" y=\"11\" width=\"24\" height=\"12\" rx=\"4\" fill=\"#16233a\"/></svg>",
      "diagram": {
        "type": "lanes",
        "lanes": [
          {
            "label": "Policy Server decides",
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1\"/></svg>"
          },
          {
            "label": "Agents enforce",
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"3\"/><path d=\"M12 8V4\"/><circle cx=\"12\" cy=\"3\" r=\"1\"/><path d=\"M9 13v2\"/><path d=\"M15 13v2\"/><path d=\"M2 13h2\"/><path d=\"M20 13h2\"/></svg>"
          }
        ],
        "boundary": "Decision and enforcement boundary",
        "steps": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>",
            "number": "01",
            "title": "Protected?",
            "text": "Is the resource inside a realm"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1\"/></svg>",
            "number": "02",
            "title": "Authenticate",
            "text": "Which scheme and protection level apply"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>",
            "number": "03",
            "title": "Look Up",
            "text": "Find the user in the directory"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
            "number": "04",
            "title": "Authorize",
            "text": "Apply rules and policies to the user"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>",
            "number": "05",
            "title": "Respond",
            "text": "Send user details as responses"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "06",
            "title": "Audit",
            "text": "Log the decision for review"
          }
        ],
        "steps_rows": [
          2,
          3,
          4,
          5,
          6,
          7
        ],
        "steps_order": [
          1,
          3,
          5,
          7,
          9,
          11
        ],
        "crossings": [
          {
            "back": false,
            "row": 5,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>"
          },
          {
            "back": true,
            "row": 6,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M19 12H5\"/><path d=\"m12 19-7-7 7-7\"/></svg>"
          }
        ],
        "agent_steps": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"3\"/><path d=\"M12 8V4\"/><circle cx=\"12\" cy=\"3\" r=\"1\"/><path d=\"M9 13v2\"/><path d=\"M15 13v2\"/><path d=\"M2 13h2\"/><path d=\"M20 13h2\"/></svg>",
            "title": "Intercepts the request",
            "text": "The Web Agent or Access Gateway checks if the resource is protected.",
            "row": 5
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"3\"/><path d=\"M12 8V4\"/><circle cx=\"12\" cy=\"3\" r=\"1\"/><path d=\"M9 13v2\"/><path d=\"M15 13v2\"/><path d=\"M2 13h2\"/><path d=\"M20 13h2\"/></svg>",
            "title": "Applies the answer",
            "text": "The agent allows, challenges or denies, and sets the session cookie.",
            "row": 6
          }
        ]
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/></svg>",
            "title": "Right fix first time",
            "text": "in the right component."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>",
            "title": "Faster fault-finding",
            "text": "from knowing where decisions happen."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 2 10 5-10 5L2 7z\"/><path d=\"m2 17 10 5 10-5\"/><path d=\"m2 12 10 5 10-5\"/></svg>",
            "title": "Shared mental model",
            "text": "across IAM and app teams."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Access Decision Map"
      },
      "continuity": {
        "title": "One decision point:",
        "text": "agents never decide; they ask the Policy Server and apply the answer."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "The server decides. Agents enforce. Logs prove it."
      }
    },
    {
      "id": "es-iam-004",
      "code": "ES-IAM-004",
      "version": "Concept v1.0",
      "title": "Sign-In Recovery Playbook",
      "description": "A playbook that takes a sign-in outage from first alert to a fixed, recorded cause.",
      "module_label": "Module 7: How to Troubleshoot Outages and Share the Load",
      "title_lines": [
        "Sign-In",
        "Recovery Playbook"
      ],
      "problem": {
        "heading": "The problem",
        "text": "Only one or two people can restore sign-in when it fails."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"A sign-in status board moving from red to green\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><rect x=\"40\" y=\"30\" width=\"290\" height=\"190\" rx=\"12\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><path d=\"M40 42 a12 12 0 0 1 12 -12 h266 a12 12 0 0 1 12 12 v10 h-290z\" fill=\"#16233a\"/><circle cx=\"80\" cy=\"90\" r=\"13\" fill=\"#ef6b57\"/><path d=\"M76 86 l8 8 M84 86 l-8 8\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"122\" cy=\"90\" r=\"13\" fill=\"#ef6b57\"/><path d=\"M118 86 l8 8 M126 86 l-8 8\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"164\" cy=\"90\" r=\"13\" fill=\"#f4b740\"/><path d=\"M164 84 v5\" stroke=\"#fff\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"164\" cy=\"94\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"206\" cy=\"90\" r=\"13\" fill=\"#7cc242\"/><path d=\"m201 90 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"248\" cy=\"90\" r=\"13\" fill=\"#7cc242\"/><path d=\"m243 90 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"290\" cy=\"90\" r=\"13\" fill=\"#7cc242\"/><path d=\"m285 90 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"70\" y=\"130\" width=\"220\" height=\"5\" rx=\"2.5\" fill=\"#e3e8ef\"/><rect x=\"70\" y=\"148\" width=\"180\" height=\"5\" rx=\"2.5\" fill=\"#e3e8ef\"/><rect x=\"70\" y=\"166\" width=\"200\" height=\"5\" rx=\"2.5\" fill=\"#e3e8ef\"/><rect x=\"70\" y=\"184\" width=\"150\" height=\"5\" rx=\"2.5\" fill=\"#e3e8ef\"/><path d=\"M161.6 274 q0 -36 23.400000000000002 -36 q23.400000000000002 0 23.400000000000002 36z\" fill=\"#e4f89a\" stroke=\"#0a1628\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"185\" cy=\"225.4\" r=\"14.4\" fill=\"#c8f135\" stroke=\"#0a1628\" stroke-width=\"2.5\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"30\" r=\"9\" fill=\"#ef6b57\"/><path d=\"M20 26 l8 8 M28 26 l-8 8\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"30\" r=\"9\" fill=\"#f4b740\"/><path d=\"M48 24 v5\" stroke=\"#fff\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"34\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"72\" cy=\"30\" r=\"9\" fill=\"#7cc242\"/><path d=\"m67 30 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"96\" cy=\"30\" r=\"9\" fill=\"#7cc242\"/><path d=\"m91 30 3.5 3.5 7 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "diagram": {
        "type": "playbook",
        "steps": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/></svg>",
            "number": "01",
            "title": "Symptom",
            "text": "Record what users see, where and since when",
            "output": "Incident note",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Reported",
            "status_tone": "spec",
            "row": 1,
            "col": 1
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>",
            "number": "02",
            "title": "Agent",
            "text": "Read the Web Agent log for the request",
            "output": "Agent finding",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Failing",
            "status_tone": "red",
            "row": 1,
            "col": 3
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>",
            "number": "03",
            "title": "Server",
            "text": "Read the Policy Server trace for the decision",
            "output": "Server finding",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Narrowed",
            "status_tone": "amber",
            "row": 1,
            "col": 5
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 2 10 5-10 5L2 7z\"/><path d=\"m2 17 10 5 10-5\"/><path d=\"m2 12 10 5 10-5\"/></svg>",
            "number": "04",
            "title": "Stores",
            "text": "Check directory, store and partner links",
            "output": "Cause found",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Cause found",
            "status_tone": "amber",
            "row": 3,
            "col": 5
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
            "number": "05",
            "title": "Fix",
            "text": "Apply the fix and confirm sign-in works",
            "output": "Restored service",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Restored",
            "status_tone": "green",
            "row": 3,
            "col": 3
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z\"/><path d=\"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z\"/></svg>",
            "number": "06",
            "title": "Runbook",
            "text": "Write the entry so anyone can fix it next time",
            "output": "Runbook entry",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "status": "Shared",
            "status_tone": "navy",
            "row": 3,
            "col": 1
          }
        ],
        "arrows": [
          {
            "down": false,
            "row": 1,
            "col": 2,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>"
          },
          {
            "down": false,
            "row": 1,
            "col": 4,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>"
          },
          {
            "down": true,
            "row": 2,
            "col": 5,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/></svg>"
          },
          {
            "down": false,
            "row": 3,
            "col": 4,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M19 12H5\"/><path d=\"m12 19-7-7 7-7\"/></svg>"
          },
          {
            "down": false,
            "row": 3,
            "col": 2,
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M19 12H5\"/><path d=\"m12 19-7-7 7-7\"/></svg>"
          }
        ]
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/></svg>",
            "title": "Shorter outages",
            "text": "with a fixed fault-finding order."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>",
            "title": "More people on call",
            "text": "who can restore sign-in."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z\"/><path d=\"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z\"/></svg>",
            "title": "A living runbook",
            "text": "built from real incidents."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Sign-In Outage Runbook"
      },
      "continuity": {
        "title": "Evidence before restarts:",
        "text": "read the logs first, because a restart can wipe the cause."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "Follow the request. Prove the cause. Share the fix."
      }
    },
    {
      "id": "es-iam-005",
      "code": "ES-IAM-005",
      "version": "Concept v1.0",
      "title": "Attribute Contract Canvas",
      "description": "A one-page agreement between the IAM team and an application team on the user details each application receives.",
      "module_label": "Module 5: How to Pass User Attributes to Applications",
      "title_lines": [
        "Attribute",
        "Contract Canvas"
      ],
      "problem": {
        "heading": "The problem",
        "text": "Applications reject valid users because expected headers are wrong or missing."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"A one-page attribute contract filled in by two teams\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><rect x=\"60\" y=\"24\" width=\"250\" height=\"230\" rx=\"10\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><rect x=\"60\" y=\"24\" width=\"250\" height=\"34\" rx=\"10\" fill=\"#16233a\"/><rect x=\"76\" y=\"72\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e3e8ef\"/><rect x=\"192\" y=\"72\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e9f7c4\"/><rect x=\"76\" y=\"132\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e9f7c4\"/><rect x=\"192\" y=\"132\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e3e8ef\"/><rect x=\"76\" y=\"192\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e3e8ef\"/><rect x=\"192\" y=\"192\" width=\"104\" height=\"48\" rx=\"8\" fill=\"#e9f7c4\"/><path d=\"M300 210 l40 -60 l12 8 l-40 60z\" fill=\"#9ccc1f\"/><circle cx=\"304\" cy=\"220\" r=\"12\" fill=\"#f2c7a5\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><rect x=\"22\" y=\"6\" width=\"76\" height=\"48\" rx=\"6\" fill=\"#fff\" stroke=\"#e3e8ef\" stroke-width=\"2\"/><rect x=\"30\" y=\"16\" width=\"28\" height=\"14\" rx=\"3\" fill=\"#e9f7c4\"/><rect x=\"62\" y=\"16\" width=\"28\" height=\"14\" rx=\"3\" fill=\"#e3e8ef\"/><rect x=\"30\" y=\"34\" width=\"28\" height=\"14\" rx=\"3\" fill=\"#e3e8ef\"/><rect x=\"62\" y=\"34\" width=\"28\" height=\"14\" rx=\"3\" fill=\"#e9f7c4\"/></svg>",
      "diagram": {
        "type": "canvas",
        "title": "Attribute contract",
        "fields": [
          "Team: ____________",
          "Quarter: ______"
        ],
        "cells": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\"/></svg>",
            "text": "Name, owner and protected paths",
            "output": "Scope",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "01",
            "title": "Application",
            "viz": "<svg viewBox=\"0 0 120 36\"><path d=\"M0 30 H120\" class=\"b\"/><path d=\"M4 26 L24 22 L44 24 L64 18 L84 20 L104 16\" class=\"l\"/><circle cx=\"104\" cy=\"16\" r=\"3.5\" class=\"d\"/></svg>",
            "decide": false
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "text": "User details the application reads",
            "output": "Needed fields",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "02",
            "title": "Needs",
            "viz": "<svg viewBox=\"0 0 120 36\"><rect x=\"6\" y=\"24\" width=\"15\" height=\"10\" rx=\"2\" class=\"f\"/><rect x=\"29\" y=\"18\" width=\"15\" height=\"16\" rx=\"2\" class=\"f\"/><rect x=\"52\" y=\"12\" width=\"15\" height=\"22\" rx=\"2\" class=\"f\"/><rect x=\"75\" y=\"8\" width=\"15\" height=\"26\" rx=\"2\" class=\"f\"/><rect x=\"98\" y=\"4\" width=\"15\" height=\"30\" rx=\"2\" class=\"d\"/></svg>",
            "decide": false
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>",
            "text": "Directory attribute or policy value for each",
            "output": "Source map",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "03",
            "title": "Sources",
            "viz": "<svg viewBox=\"0 0 120 36\"><path d=\"M0 30 H120\" class=\"b\"/><path d=\"M4 28 L28 24 L52 18 L76 14 L100 8 L116 6\" class=\"l\"/></svg>",
            "decide": false
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>",
            "text": "Header names and the rules that send them",
            "output": "Response list",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "04",
            "title": "Responses",
            "viz": "<svg viewBox=\"0 0 120 36\"><rect x=\"6\" y=\"6\" width=\"15\" height=\"28\" rx=\"2\" class=\"f\"/><rect x=\"29\" y=\"12\" width=\"15\" height=\"22\" rx=\"2\" class=\"f\"/><rect x=\"52\" y=\"16\" width=\"15\" height=\"18\" rx=\"2\" class=\"f\"/><rect x=\"75\" y=\"22\" width=\"15\" height=\"12\" rx=\"2\" class=\"f\"/><rect x=\"98\" y=\"26\" width=\"15\" height=\"8\" rx=\"2\" class=\"f\"/></svg>",
            "decide": false
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
            "text": "Strip spoofed headers and send only what is needed",
            "output": "Safety check",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "05",
            "title": "Safety",
            "viz": "<svg viewBox=\"0 0 120 36\"><circle cx=\"60\" cy=\"30\" r=\"24\" class=\"b2\"/><path d=\"M36 30 A24 24 0 0 1 77 13\" class=\"l\"/><path d=\"M60 30 L74 16\" class=\"l\"/></svg>",
            "decide": false
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
            "text": "Values seen in the agent log during testing",
            "output": "Test evidence",
            "output_icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 13H8\"/><path d=\"M16 17H8\"/></svg>",
            "number": "06",
            "title": "Proof",
            "viz": "<svg viewBox=\"0 0 120 36\"><circle cx=\"60\" cy=\"18\" r=\"15\" class=\"r1\"/><circle cx=\"60\" cy=\"18\" r=\"9\" class=\"r2\"/><circle cx=\"60\" cy=\"18\" r=\"3.5\" class=\"d\"/></svg>",
            "decide": true
          }
        ]
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
            "title": "Fewer access errors",
            "text": "for valid users."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/></svg>",
            "title": "Less blame between teams",
            "text": "with one written agreement."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/></svg>",
            "title": "Least privilege",
            "text": "in what applications receive."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Attribute Contract"
      },
      "continuity": {
        "title": "Signed by both teams:",
        "text": "change the contract first, then the policy."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "Agree what the app needs. Send only that."
      }
    },
    {
      "id": "es-iam-006",
      "code": "ES-IAM-006",
      "version": "Concept v1.0",
      "title": "Platform Health Ladder",
      "description": "Five levels that show where a SiteMinder platform stands on versions, hardening, operations and skills, and what to do next.",
      "module_label": "Module 6: How to Plan Upgrades and Harden the Platform",
      "title_lines": [
        "Platform",
        "Health Ladder"
      ],
      "problem": {
        "heading": "The problem",
        "text": "Upgrades and hardening keep slipping because nobody knows where to start."
      },
      "scene": "<svg class=\"nx-fwi-illus\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 370 280\" role=\"img\" aria-label=\"A team climbing five levels of platform maturity\"><ellipse cx=\"190\" cy=\"268\" rx=\"172\" ry=\"10\" fill=\"#0a1628\" opacity=\".06\"/><rect x=\"40\" y=\"220\" width=\"60\" height=\"38\" fill=\"#e3e8ef\" stroke=\"#fff\" stroke-width=\"2\"/><rect x=\"100\" y=\"182\" width=\"60\" height=\"76\" fill=\"#e9f7c4\" stroke=\"#fff\" stroke-width=\"2\"/><rect x=\"160\" y=\"144\" width=\"60\" height=\"114\" fill=\"#e3e8ef\" stroke=\"#fff\" stroke-width=\"2\"/><rect x=\"220\" y=\"106\" width=\"60\" height=\"152\" fill=\"#e9f7c4\" stroke=\"#fff\" stroke-width=\"2\"/><rect x=\"280\" y=\"68\" width=\"60\" height=\"190\" fill=\"#c8f135\" stroke=\"#fff\" stroke-width=\"2\"/><path d=\"M109.2 182 q0 -32 20.8 -32 q20.8 0 20.8 32z\" fill=\"#e4f89a\" stroke=\"#0a1628\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"130\" cy=\"138.8\" r=\"12.8\" fill=\"#c8f135\" stroke=\"#0a1628\" stroke-width=\"2.5\"/><path d=\"M59.2 220 q0 -32 20.8 -32 q20.8 0 20.8 32z\" fill=\"#0a1628\" stroke=\"#0a1628\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"80\" cy=\"176.8\" r=\"12.8\" fill=\"#0a1628\" stroke=\"#0a1628\" stroke-width=\"2.5\"/><path d=\"M330 44.8 l23.400000000000002 8.1 v16.2 q0 16.2 -23.400000000000002 25.2 q-23.400000000000002 -9 -23.400000000000002 -25.2 v-16.2z\" fill=\"#7cc242\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"m324.15 68.2 4.095000000000001 4.095000000000001 8.190000000000001 -7\" stroke=\"#fff\" stroke-width=\"3.0420000000000007\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "thumb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 60\" aria-hidden=\"true\"><rect x=\"24\" y=\"44\" width=\"14\" height=\"10\" rx=\"3\" fill=\"#e9f7c4\"/><rect x=\"40\" y=\"34\" width=\"14\" height=\"20\" rx=\"3\" fill=\"#e9f7c4\"/><rect x=\"56\" y=\"24\" width=\"14\" height=\"30\" rx=\"3\" fill=\"#e9f7c4\"/><rect x=\"72\" y=\"14\" width=\"14\" height=\"40\" rx=\"3\" fill=\"#e9f7c4\"/><rect x=\"88\" y=\"6\" width=\"14\" height=\"48\" rx=\"3\" fill=\"#9ccc1f\"/></svg>",
      "diagram": {
        "type": "stairs",
        "levels": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/></svg>",
            "text": "Unsupported agents, old TLS and shared admin accounts",
            "level": "Level 1",
            "title": "At Risk"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>",
            "text": "Full inventory of versions, agents and settings",
            "level": "Level 2",
            "title": "Known"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>",
            "text": "On 12.9 with supported agents and platforms",
            "level": "Level 3",
            "title": "Supported"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/></svg>",
            "text": "Deny by default, strong TLS and secured admin store",
            "level": "Level 4",
            "title": "Hardened"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"6\"/><path d=\"M15.48 12.89 17 22l-5-3-5 3 1.52-9.11\"/></svg>",
            "text": "Tested changes, runbooks and a trained team",
            "level": "Level 5",
            "title": "Resilient"
          }
        ],
        "dimensions_label": "Assessed across 4 dimensions",
        "dimensions": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 2 10 5-10 5L2 7z\"/><path d=\"m2 17 10 5 10-5\"/><path d=\"m2 12 10 5 10-5\"/></svg>",
            "label": "Versions"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
            "label": "Hardening"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg>",
            "label": "Operations"
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>",
            "label": "Skills"
          }
        ]
      },
      "outcome": {
        "heading": "The outcome",
        "items": [
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\"/><polyline points=\"16 7 22 7 22 13\"/></svg>",
            "title": "A clear upgrade path",
            "text": "one level at a time."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
            "title": "Fewer audit findings",
            "text": "from weak settings."
          },
          {
            "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/></svg>",
            "title": "A health score",
            "text": "leaders can track each quarter."
          }
        ],
        "asset_heading": "Workplace asset",
        "asset": "Platform Health Assessment"
      },
      "continuity": {
        "title": "Review each quarter:",
        "text": "move up one level before starting the next."
      },
      "philosophy": {
        "title": "Core philosophy:",
        "text": "Know where you stand. Climb one level at a time."
      }
    }
  ]
};

export default caSiteminderFrameworks;
