/**
 * `course_fit` for `cybersecurity/ca-siteminder-course` — the "Where This
 * Program Fits Your Team" section (`CourseFit`, v1 layout). Copy is verbatim
 * from the course design file.
 *
 * Each cohort is a card; opening one shows the full-screen "Learning fit"
 * viewer with its Learn / Practice / Apply steps. `responsibility.levels[].state`
 * is "current" (this cohort's level), "past" (levels below it), "all" (a mixed
 * cohort spans every level) or "" (above it).
 *
 * Local until the CMS models this section; then delete this file and its
 * entry in `content/courses/index.js`'s `COURSE_FALLBACKS`.
 */
const caSiteminderFit = {
  heading: "Where This Program Fits <span>Your Team</span>",
  lead: "One training program. Different responsibilities. Role-relevant capabilities.",
  card_cta: "Explore learning fit",
  viewer_label: "Learning fit",
  noun: "Cohort",
  step_labels: ["Learn", "Practice", "Apply"],
  cohorts: [
    {
      kicker: "01 · Cohort",
      title: "Engineers Who Configure",
      summary:
        "WAM and IAM engineers who build policies and partnerships day to day.",
      image: "/course/fit/cohort-01.svg",
      label: "Cohort 01",
      description:
        "Hands-on depth in agents, policies, sessions and federation so they can onboard applications without waiting for an expert.",
      responsibility: {
        heading: "Responsibility for the SiteMinder platform",
        levels: [
          {
            label: "Configures",
            state: "current",
          },
          {
            label: "Reviews and Troubleshoots",
            state: "",
          },
          {
            label: "Owns the Platform",
            state: "",
          },
        ],
        note: "This cohort configures.",
      },
      capability: {
        heading: "Capability participants build",
        text: "Onboards a new application and fixes session faults without escalation.",
      },
      learn: {
        heading: "Learn the Building Blocks",
        intro: "Every object they touch, in the order they use it.",
        topics: [
          {
            title: "Policy objects",
            text: "Domains, realms, rules, responses and policies.",
          },
          {
            title: "Sessions",
            text: "SMSESSION, cookie domains and timeouts.",
          },
          {
            title: "Federation",
            text: "SAML partnerships, metadata and certificates.",
          },
        ],
      },
      practice: {
        heading: "Practice on a Live Lab",
        intro: "Real faults, in a safe environment.",
        case_heading: "One fictional scenario",
        case: "A new HR portal must be protected today, and users on a second domain keep getting challenged.",
        questions_heading: "Debrief questions",
        questions: [
          "Which paths did you deny by default, and how did you prove it?",
          "Which cookie setting caused the repeat login?",
          "What would you add to the onboarding checklist?",
        ],
        note: "Sample exercise · fictional case · instructor-guided debrief",
      },
      apply: {
        heading: "Apply It Back at Work",
        intro: "Take the lab into your own estate.",
        sheet_heading: "Team playbook · sample section",
        sheet_title: "Application Onboarding Checklist",
        fields: [
          {
            label: "Next application",
            placeholder:
              "Onboard it with the checklist and record the time taken.",
          },
          {
            label: "Session review",
            placeholder: "Check cookie domains on your three busiest agents.",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
      image_alt: "",
    },
    {
      kicker: "02 · Cohort",
      title: "Leads Who Review and Troubleshoot",
      summary:
        "Senior engineers and platform owners who approve changes and handle outages.",
      image: "/course/fit/cohort-02.svg",
      label: "Cohort 02",
      description:
        "A fault-finding method, change gates for federation and the attribute contracts that stop disputes with application teams.",
      responsibility: {
        heading: "Responsibility for the SiteMinder platform",
        levels: [
          {
            label: "Configures",
            state: "past",
          },
          {
            label: "Reviews and Troubleshoots",
            state: "current",
          },
          {
            label: "Owns the Platform",
            state: "",
          },
        ],
        note: "This cohort reviews and troubleshoots, on top of the levels below.",
      },
      capability: {
        heading: "Capability participants build",
        text: "Restores sign-in from logs and runs safe partnership changes.",
      },
      learn: {
        heading: "Learn to Read the Evidence",
        intro: "Where each decision is made and logged.",
        topics: [
          {
            title: "Logs and traces",
            text: "Web Agent logs, Policy Server trace and audit logs.",
          },
          {
            title: "Change gates",
            text: "Five checks before any partnership change.",
          },
          {
            title: "Attribute contracts",
            text: "What each application receives, in writing.",
          },
        ],
      },
      practice: {
        heading: "Practice the Outage",
        intro: "Three staged faults, one clock.",
        case_heading: "One fictional scenario",
        case: "Sign-in fails for a customer portal at 9 a.m., and the usual expert is on leave.",
        questions_heading: "Debrief questions",
        questions: [
          "Which log pointed to the cause first?",
          "What evidence did you keep before changing anything?",
          "What goes into the runbook entry?",
        ],
        note: "Sample exercise · fictional case · instructor-guided debrief",
      },
      apply: {
        heading: "Apply It to Your Team",
        intro: "Turn one person's knowledge into team practice.",
        sheet_heading: "Team playbook · sample section",
        sheet_title: "Sign-In Outage Runbook",
        fields: [
          {
            label: "Runbook",
            placeholder: "Write entries for your three most common faults.",
          },
          {
            label: "Partner register",
            placeholder: "List every partner certificate and its expiry.",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
      image_alt: "",
    },
    {
      kicker: "03 · Cohort",
      title: "Owners Who Plan the Platform",
      summary: "IAM managers, security architects and infrastructure heads.",
      image: "/course/fit/cohort-03.svg",
      label: "Cohort 03",
      description:
        "A clear view of risk, versions and skills so they can plan the 12.9 upgrade, hardening and team coverage.",
      responsibility: {
        heading: "Responsibility for the SiteMinder platform",
        levels: [
          {
            label: "Configures",
            state: "past",
          },
          {
            label: "Reviews and Troubleshoots",
            state: "past",
          },
          {
            label: "Owns the Platform",
            state: "current",
          },
        ],
        note: "This cohort owns the platform, on top of the levels below.",
      },
      capability: {
        heading: "Capability participants build",
        text: "Owns a staged upgrade and hardening plan with clear team coverage.",
      },
      learn: {
        heading: "Learn What Matters to Risk",
        intro: "The platform from a decision maker's seat.",
        topics: [
          {
            title: "Architecture",
            text: "How components fit and where risk sits.",
          },
          {
            title: "12.9 support",
            text: "Agent compatibility, platforms and container format.",
          },
          {
            title: "Hardening",
            text: "Deny by default, TLS and admin store security.",
          },
        ],
      },
      practice: {
        heading: "Practice the Plan",
        intro: "Score a sample estate.",
        case_heading: "One fictional scenario",
        case: "A lab estate runs old agents, TLS 1.1 and shared admin accounts, with an audit due next quarter.",
        questions_heading: "Debrief questions",
        questions: [
          "Which level of the health ladder is the estate on?",
          "What two changes move it up one level?",
          "Who needs which skills to keep it there?",
        ],
        note: "Sample exercise · fictional case · instructor-guided debrief",
      },
      apply: {
        heading: "Apply It to Your Roadmap",
        intro: "Take a plan to leadership.",
        sheet_heading: "Team playbook · sample section",
        sheet_title: "Platform Health Assessment",
        fields: [
          {
            label: "Health score",
            placeholder:
              "Score your estate on versions, hardening, operations and skills.",
          },
          {
            label: "Upgrade plan",
            placeholder: "Set stages, owners and test windows for 12.9.",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
      image_alt: "",
    },
    {
      kicker: "04 · Cohort",
      title: "Mixed IAM and Application Teams",
      summary: "IAM, infrastructure and application staff learning together.",
      image: "/course/fit/cohort-04.svg",
      label: "Cohort 04",
      description:
        "A shared picture of how access works so teams stop handing problems back and forth.",
      responsibility: {
        heading: "Responsibility for the SiteMinder platform",
        levels: [
          {
            label: "Configures",
            state: "all",
          },
          {
            label: "Reviews and Troubleshoots",
            state: "all",
          },
          {
            label: "Owns the Platform",
            state: "all",
          },
        ],
        note: "Every role trains together on one shared standard.",
      },
      capability: {
        heading: "Capability participants build",
        text: "Solves access problems across teams with a shared model and written contracts.",
      },
      learn: {
        heading: "Learn a Shared Model",
        intro: "One picture for every team in the room.",
        topics: [
          {
            title: "Request flow",
            text: "Browser to agent to Policy Server and back.",
          },
          {
            title: "Headers",
            text: "What applications receive and why.",
          },
          {
            title: "Onboarding",
            text: "What each team brings to a new application.",
          },
        ],
      },
      practice: {
        heading: "Practice Across Teams",
        intro: "Mixed groups, one shared fault.",
        case_heading: "One fictional scenario",
        case: "An application rejects valid users, and each team thinks the other is at fault.",
        questions_heading: "Debrief questions",
        questions: [
          "Where did the missing header come from?",
          "Which team owned each step of the fix?",
          "What should the attribute contract say?",
        ],
        note: "Sample exercise · fictional case · instructor-guided debrief",
      },
      apply: {
        heading: "Apply It Together",
        intro: "Agree how teams will work from now on.",
        sheet_heading: "Team playbook · sample section",
        sheet_title: "Attribute Contract",
        fields: [
          {
            label: "Contract",
            placeholder:
              "Sign one attribute contract per critical application.",
          },
          {
            label: "Handover",
            placeholder:
              "Agree what application teams send with each onboarding request.",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
      image_alt: "",
    },
  ],
};

export default caSiteminderFit;
