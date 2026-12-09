/**
 * `course_scenarios` for `cybersecurity/ca-siteminder-course` — the "Sample
 * Workplace Scenarios and How This Training Prepares Your Team" section
 * (`CourseScenarios`, v1 layout). Copy is verbatim from the course design file.
 *
 * Each scenario is a card; opening one shows the full-screen "Scenario
 * library" viewer with its Practice / Discuss / Reflect steps.
 * `module.number` matches the curriculum's module number: the "Explore
 * Module" link opens that module (and is omitted if the course lacks it).
 *
 * Local until the CMS models this section; then delete this file and its
 * entry in `content/courses/index.js`'s `COURSE_FALLBACKS`.
 */
const caSiteminderScenarios = {
  heading:
    "Sample Workplace Scenarios <span>and How This Training Prepares Your Team</span>",
  lead: "Explore the real-world decisions your teams practise during CA SiteMinder Corporate Training.",
  card_cta: "Explore scenario",
  viewer_label: "Scenario library",
  noun: "Scenario",
  step_labels: ["Practice", "Discuss", "Reflect"],
  speaker_image: "/course/scenarios/speaker.svg",
  choice_hint:
    "Choose an approach to see the question your instructor puts to the group.",
  choice_label: "Choose an approach",
  answer_heading: "Question to practise",
  items: [
    {
      kicker: "Scenario 01 · Module 02",
      title: "The Application That Waited Six Weeks",
      summary: "A new portal needs single sign-on, and the queue is long.",
      image: "/course/scenarios/scenario-01.svg",
      module: {
        number: "02",
        title: "Module 02 · How to Protect a New Application with Policies",
      },
      situation: {
        heading: "The situation · Fictional sample",
        quote:
          "“Every new app goes to the same two people. We are booked until next month.”",
        speaker: "IAM lead, Northwind Insurance (fictional)",
      },
      format: "Small group lab",
      lab: "Lab: Onboard an Application in One Session",
      capability: {
        heading: "Capability participants build",
        text: "Onboard a new application with a repeatable policy checklist that any trained engineer can follow.",
        link_label: "Explore Module 02",
      },
      practice: {
        heading: "What Would You Do?",
        intro:
          "Participants protect a sample portal from scratch: agent, realm, rules, responses and policy, then prove that unprotected paths are denied.",
        options: [
          {
            label: "Keep the two experts as the only route",
            question:
              "What happens to the queue and to the experts when three projects land at once?",
          },
          {
            label: "Let application teams build their own login",
            question:
              "What does a second login do to audit, users and the security team?",
          },
          {
            label: "Train the team on a standard onboarding checklist",
            question:
              "Which steps can be the same for every application, and which need a review?",
          },
        ],
      },
      discuss: {
        heading: "Which Reading Do You Agree With?",
        intro:
          "Which parts of application onboarding are always the same in your estate, and who should be able to do them?",
        readings: [
          {
            label: "Reading A",
            title: "Realms, Rules and Policies",
            points: [
              "A realm groups resources that share protection",
              "Rules allow or deny actions on those resources",
              "A policy ties rules and responses to users",
            ],
          },
          {
            label: "Reading B",
            title: "Deny by Default",
            points: [
              "Protect the whole application path first",
              "Open only what must be public",
              "Test with a user who should be denied",
            ],
          },
        ],
        prompt_heading: "Instructor prompt",
        prompt:
          "List the last three applications you onboarded and the steps that took the longest.",
      },
      reflect: {
        heading: "Take It Back to Work",
        intro: "Draft your team's onboarding checklist from the lab.",
        sheet_heading: "Practice worksheet · sample",
        sheet_title: "Application Onboarding Checklist",
        fields: [
          {
            label: "Application",
            placeholder: "Name and URL",
          },
          {
            label: "Agent or gateway",
            placeholder: "Web Agent or Access Gateway route",
          },
          {
            label: "Realm and rules",
            placeholder: "Paths and actions",
          },
          {
            label: "Deny test",
            placeholder: "User who must be denied",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
    },
    {
      kicker: "Scenario 02 · Module 03",
      title: "Logged Out After Every Click",
      summary:
        "Users sign in once, then get challenged again on the next site.",
      image: "/course/scenarios/scenario-02.svg",
      module: {
        number: "03",
        title: "Module 03 · How to Manage Sessions, Cookies and Single Sign-On",
      },
      situation: {
        heading: "The situation · Fictional sample",
        quote:
          "“The help desk has thirty tickets saying 'it asked me to log in again'.”",
        speaker: "Platform engineer, Harbor Credit Union (fictional)",
      },
      format: "Pair troubleshooting",
      lab: "Lab: Fix the Repeat Login",
      capability: {
        heading: "Capability participants build",
        text: "Set cookie domains and session timeouts so single sign-on works across sites without weakening security.",
        link_label: "Explore Module 03",
      },
      practice: {
        heading: "What Would You Do?",
        intro:
          "Participants work a lab where users are challenged twice across two domains, find the settings at fault and fix them end to end.",
        options: [
          {
            label: "Raise every timeout to eight hours",
            question:
              "What risk does a long idle timeout add on shared or public machines?",
          },
          {
            label: "Ask users to clear their cookies",
            question:
              "Does this fix the cause, or move the tickets to next week?",
          },
          {
            label: "Check the cookie domain and timeouts on each agent",
            question:
              "Where would you look first to see why the second site cannot read the session?",
          },
        ],
      },
      discuss: {
        heading: "Which Reading Do You Agree With?",
        intro:
          "Which of your applications sit on different domains, and how do users move between them today?",
        readings: [
          {
            label: "Reading A",
            title: "The SMSESSION Cookie",
            points: [
              "Agents read it to trust an existing login",
              "Its domain decides which sites can see it",
              "Secure and HttpOnly flags protect it",
            ],
          },
          {
            label: "Reading B",
            title: "Idle and Maximum Timeouts",
            points: [
              "Idle ends a session after no activity",
              "Maximum ends it after a set time",
              "Agents and policies must agree",
            ],
          },
        ],
        prompt_heading: "Instructor prompt",
        prompt:
          "Note one place where users report a repeat login and the domains involved.",
      },
      reflect: {
        heading: "Take It Back to Work",
        intro: "Record the session settings your team agrees to use.",
        sheet_heading: "Practice worksheet · sample",
        sheet_title: "Session Settings Record",
        fields: [
          {
            label: "Cookie domain",
            placeholder: "For example .example.com",
          },
          {
            label: "Idle timeout",
            placeholder: "Minutes",
          },
          {
            label: "Maximum timeout",
            placeholder: "Hours",
          },
          {
            label: "Cookie flags",
            placeholder: "Secure, HttpOnly",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
    },
    {
      kicker: "Scenario 03 · Module 04",
      title: "The Partner Changed a Certificate",
      summary: "Overnight, every partner login fails with a signature error.",
      image: "/course/scenarios/scenario-03.svg",
      module: {
        number: "04",
        title: "Module 04 · How to Set Up and Maintain Federation Partnerships",
      },
      situation: {
        heading: "The situation · Fictional sample",
        quote:
          "“Our benefits partner rotated their certificate and nobody told us. Sign-in is down.”",
        speaker: "Federation engineer, Meridian Health (fictional)",
      },
      format: "Small group lab",
      lab: "Lab: Rotate a Partner Certificate",
      capability: {
        heading: "Capability participants build",
        text: "Manage federation partnerships as a lifecycle, with certificate rotation that does not cause an outage.",
        link_label: "Explore Module 04",
      },
      practice: {
        heading: "What Would You Do?",
        intro:
          "Participants build a SAML partnership, then rotate its signing certificate and update metadata while sign-in keeps working.",
        options: [
          {
            label: "Turn off signature checks until it is fixed",
            question:
              "What does an unsigned assertion allow an attacker to do?",
          },
          {
            label: "Wait for the one engineer who set it up",
            question:
              "How long are partners locked out, and what does that cost?",
          },
          {
            label: "Read the trace, load the new certificate and test",
            question:
              "Which log line tells you the problem is the certificate and not the URL?",
          },
        ],
      },
      discuss: {
        heading: "Which Reading Do You Agree With?",
        intro:
          "Which partner certificates expire in the next six months, and who owns each renewal?",
        readings: [
          {
            label: "Reading A",
            title: "How a SAML Login Works",
            points: [
              "The identity provider signs an assertion",
              "The service provider checks the signature",
              "Metadata carries the certificate and URLs",
            ],
          },
          {
            label: "Reading B",
            title: "Rotating Without an Outage",
            points: [
              "Agree a date with the partner",
              "Load the new certificate before the switch",
              "Test, switch, then remove the old one",
            ],
          },
        ],
        prompt_heading: "Instructor prompt",
        prompt:
          "Write down the partnerships your team runs and when each certificate expires.",
      },
      reflect: {
        heading: "Take It Back to Work",
        intro: "Start a partner certificate register for your team.",
        sheet_heading: "Practice worksheet · sample",
        sheet_title: "Partner Certificate Register",
        fields: [
          {
            label: "Partner",
            placeholder: "Name and role",
          },
          {
            label: "Certificate expiry",
            placeholder: "Date",
          },
          {
            label: "Contact",
            placeholder: "Partner technical contact",
          },
          {
            label: "Test account",
            placeholder: "Account used to test sign-in",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
    },
    {
      kicker: "Scenario 04 · Module 05",
      title: "Valid Users, Wrong Access",
      summary: "An application rejects people who should get in.",
      image: "/course/scenarios/scenario-04.svg",
      module: {
        number: "05",
        title: "Module 05 · How to Pass User Attributes to Applications",
      },
      situation: {
        heading: "The situation · Fictional sample",
        quote:
          "“The app team says it is our fault. We say it is theirs. Users are stuck in between.”",
        speaker: "Application owner, Calder Logistics (fictional)",
      },
      format: "Cross-team workshop",
      lab: "Lab: Repair Missing Headers",
      capability: {
        heading: "Capability participants build",
        text: "Agree an attribute contract with application teams and prove what headers the application receives.",
        link_label: "Explore Module 05",
      },
      practice: {
        heading: "What Would You Do?",
        intro:
          "Participants fix a lab application that rejects valid users by correcting responses and confirming headers in agent logs.",
        options: [
          {
            label: "Give the users admin rights in the app",
            question:
              "What does this do to least privilege and the next audit?",
          },
          {
            label: "Ask the app team to remove the check",
            question:
              "Who decides what the application needs to know about a user?",
          },
          {
            label: "Compare the response with what the app expects",
            question:
              "Which log would show the header values the application received?",
          },
        ],
      },
      discuss: {
        heading: "Which Reading Do You Agree With?",
        intro:
          "Which of your applications read user details from headers, and is that list written down?",
        readings: [
          {
            label: "Reading A",
            title: "Responses and Headers",
            points: [
              "Responses send user details to the application",
              "Values come from the directory or the policy",
              "Names must match what the app reads",
            ],
          },
          {
            label: "Reading B",
            title: "Keeping Headers Safe",
            points: [
              "Strip incoming headers with the same names",
              "Send only what the app needs",
              "Log values while testing, then turn logs down",
            ],
          },
        ],
        prompt_heading: "Instructor prompt",
        prompt:
          "Pick one application and list the user details it expects to receive.",
      },
      reflect: {
        heading: "Take It Back to Work",
        intro: "Write the attribute contract for one application.",
        sheet_heading: "Practice worksheet · sample",
        sheet_title: "Attribute Contract",
        fields: [
          {
            label: "Application",
            placeholder: "Name",
          },
          {
            label: "Header name",
            placeholder: "For example HTTP_USER_ROLE",
          },
          {
            label: "Source attribute",
            placeholder: "Directory attribute or value",
          },
          {
            label: "Test result",
            placeholder: "Seen in agent log?",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
    },
    {
      kicker: "Scenario 05 · Module 07",
      title: "Nobody Else Can Fix It",
      summary: "Login fails at 9 a.m., and the expert is on leave.",
      image: "/course/scenarios/scenario-05.svg",
      module: {
        number: "07",
        title: "Module 07 · How to Troubleshoot Outages and Share the Load",
      },
      situation: {
        heading: "The situation · Fictional sample",
        quote:
          "“We have runbooks for the database, but SiteMinder is still one person's head.”",
        speaker: "Infrastructure manager, Ashford Retail Group (fictional)",
      },
      format: "Team capstone",
      lab: "Lab: Capstone: Restore Sign-In",
      capability: {
        heading: "Capability participants build",
        text: "Find the cause of a sign-in outage from logs and traces, and write it into a runbook the whole team uses.",
        link_label: "Explore Module 07",
      },
      practice: {
        heading: "What Would You Do?",
        intro:
          "Teams face three staged faults (agent, session and partner), find each cause from logs and traces, and write the runbook entry.",
        options: [
          {
            label: "Restart everything and hope",
            question: "What do you lose when a restart clears the evidence?",
          },
          {
            label: "Call the expert on leave",
            question: "What happens the day that person leaves the company?",
          },
          {
            label:
              "Follow a fault-finding method across agent, server and store",
            question:
              "In what order would you check the agent, Policy Server, store and partner?",
          },
        ],
      },
      discuss: {
        heading: "Which Reading Do You Agree With?",
        intro:
          "How many people in your team could restore sign-in today, and what would it take to double that?",
        readings: [
          {
            label: "Reading A",
            title: "A Fault-Finding Order",
            points: [
              "Start where the user sees the error",
              "Check the agent log, then the Policy Server trace",
              "Check stores and partners last",
            ],
          },
          {
            label: "Reading B",
            title: "Runbooks That Get Used",
            points: [
              "One symptom per entry",
              "Log lines that prove the cause",
              "The fix and who to tell",
            ],
          },
        ],
        prompt_heading: "Instructor prompt",
        prompt:
          "Recall the last sign-in outage and how long it took to find the cause.",
      },
      reflect: {
        heading: "Take It Back to Work",
        intro: "Add the capstone faults to your team runbook.",
        sheet_heading: "Practice worksheet · sample",
        sheet_title: "Sign-In Outage Runbook Entry",
        fields: [
          {
            label: "Symptom",
            placeholder: "What users see",
          },
          {
            label: "Where to look",
            placeholder: "Log or trace",
          },
          {
            label: "Proof",
            placeholder: "The log line that shows the cause",
          },
          {
            label: "Fix",
            placeholder: "Steps and owner",
          },
        ],
        note: "Your notes stay on this page only. Nothing is saved or sent.",
      },
    },
  ],
};

export default caSiteminderScenarios;
