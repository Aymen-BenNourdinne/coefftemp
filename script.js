/* ═══════════════════════════════════════════════
   KOVAC — script.js v2.0
   Enterprise Readiness Assessment
═══════════════════════════════════════════════ */

/* ── ASSESSMENT QUESTIONS WITH WEIGHTS ───────── */
/*
   Weight scale (strategic impact on enterprise readiness):
   5 = Critical  — foundational, high ROI, industry-essential
   4 = High      — strong operational / competitive impact
   3 = Medium    — meaningful but not make-or-break
   2 = Standard  — useful, low barrier
   1 = Basic     — soft / cultural indicator
   Max total score = 87 points
*/
const DIMENSIONS = [
  {
    id: "infrastructure",
    label: "Infrastructure",
    questions: [
      { text: "Does your organization already use an ERP, CRM, finance, HR, inventory, or service platform?", weight: 5 },
      { text: "Are current systems, spreadsheets, and databases documented well enough for an implementation team to review?", weight: 4 },
      { text: "Are integrations, access rules, hosting constraints, and technical dependencies clearly owned?", weight: 4 },
      { text: "Does your organization have security and permission standards for operational systems and sensitive records?", weight: 3 },
      { text: "Can authorized employees access the tools and records they need without informal workarounds?", weight: 2 }
    ]
  },
  {
    id: "operations",
    label: "Operations",
    questions: [
      { text: "Are core workflows documented in the same way by operations, finance, IT, and department owners?", weight: 5 },
      { text: "Are approvals, handoffs, exceptions, and escalation paths visible before configuration starts?", weight: 4 },
      { text: "Are manual steps, duplicate entry, and spreadsheet workarounds documented as implementation risks?", weight: 3 },
      { text: "Does every critical workflow have a clear owner who can validate requirements and decisions?", weight: 4 },
      { text: "Are reporting needs tied to real operating decisions rather than generic dashboard requests?", weight: 2 }
    ]
  },
  {
    id: "data",
    label: "Data",
    questions: [
      { text: "Is there a trusted source of truth for customer, product, employee, supplier, finance, or operational records?", weight: 5 },
      { text: "Are duplicate, missing, outdated, or inconsistent records actively tracked before migration?", weight: 4 },
      { text: "Are data owners responsible for definitions, cleanup decisions, and approval of migrated records?", weight: 4 },
      { text: "Are reporting definitions and KPIs documented consistently across teams?", weight: 4 },
      { text: "Can the team explain which records must be archived, cleaned, merged, or excluded before launch?", weight: 2 }
    ]
  },
  {
    id: "people",
    label: "People",
    questions: [
      { text: "Are executive sponsors, department owners, IT, and operators aligned on why the system is changing?", weight: 5 },
      { text: "Are decision rights clear for scope, configuration, data cleanup, testing, and go-live tradeoffs?", weight: 4 },
      { text: "Have affected teams been trained or briefed on the process changes expected from the rollout?", weight: 3 },
      { text: "Are adoption risks, resistance points, and overloaded roles visible to the project team?", weight: 2 },
      { text: "Is there a practical communication rhythm for changes, decisions, blockers, and next steps?", weight: 1 }
    ]
  },
  {
    id: "customer",
    label: "Customer",
    questions: [
      { text: "Are customer journeys, service expectations, contact channels, and response ownership documented?", weight: 5 },
      { text: "Are customer records, service history, contracts, tickets, or account data reliable enough for a CRM or service rollout?", weight: 4 },
      { text: "Are sales, service, finance, and operations aligned on the customer information each team needs?", weight: 3 },
      { text: "Are support workflows, complaints, refunds, bookings, requests, or cases tracked consistently?", weight: 3 },
      { text: "Are customer-facing reporting and communication needs clear before vendor workshops begin?", weight: 2 }
    ]
  }
];

/* Max possible score = 87 */
const MAX_SCORE = DIMENSIONS.reduce((total, dim) =>
  total + dim.questions.reduce((s, q) => s + q.weight, 0), 0);

/* State */
let answers = {}; // key: "dim-qIndex" → 1 (yes) or 0 (no)
let currentDim = 0;

/* ── INIT ────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");
  setupMobileNavigation();
  initializeAssessmentExperience();
  initializeReportOverlay();
  initializeKovacAnimations();
});

/* ── RENDER QUESTIONS ────────────────────────── */
function renderQuestions(dimIndex) {
  const panel = document.getElementById("questionsPanel");
  const dim = DIMENSIONS[dimIndex];
  if (!panel || !dim) return;

  panel.innerHTML = "";

  const weightLabels = { 5: "Critical", 4: "High", 3: "Medium", 2: "Standard", 1: "Basic" };
  const weightColors = { 5: "w-critical", 4: "w-high", 3: "w-medium", 2: "w-standard", 1: "w-basic" };

  dim.questions.forEach((q, i) => {
    const key = `${dimIndex}-${i}`;
    const val = answers[key];

    const item = document.createElement("div");
    item.className = "question-item";
    item.innerHTML = `
      <div class="q-left">
        <span class="q-text">${q.text}</span>
        <span class="q-weight ${weightColors[q.weight]}">&#xD7;${q.weight} ${weightLabels[q.weight]}</span>
      </div>
      <div class="q-toggle">
        <button type="button" class="q-btn ${val === 1 ? 'yes-active' : ''}" onclick="setAnswer(${dimIndex}, ${i}, 1)">YES</button>
        <div class="q-divider"></div>
        <button type="button" class="q-btn ${val === 0 ? 'no-active' : ''}" onclick="setAnswer(${dimIndex}, ${i}, 0)">NO</button>
      </div>
    `;
    panel.appendChild(item);
  });

  animateQuestionPanel();
}

/* ── SET ANSWER ──────────────────────────────── */
function setAnswer(dimIndex, qIndex, value) {
  const key = `${dimIndex}-${qIndex}`;
  answers[key] = value;
  renderQuestions(dimIndex);
  updateProgress();
  animateActiveAnswer();
  pulseAnsweredQuestion(qIndex);
}

/* ── SWITCH DIMENSION ────────────────────────── */
function switchDim(index) {
  currentDim = index;
  document.querySelectorAll(".dim-tab").forEach((tab, i) => {
    const isActive = i === index;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", isActive ? "true" : "false");

    if (isActive && typeof tab.scrollIntoView === "function") {
      tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
  renderQuestions(index);
}

/* ── PROGRESS ────────────────────────────────── */
function updateProgress(shouldAnimate = true) {
  const total = DIMENSIONS.length * 5;
  const answered = Object.keys(answers).length;
  const pct = (answered / total) * 100;
  const fill = document.getElementById("progressFill");
  const label = document.getElementById("progressLabel");

  if (fill) {
    if (shouldAnimate) {
      animateProgressFill(fill, pct);
    } else {
      fill.style.width = pct + "%";
    }
  }

  if (label) {
    label.textContent = `${answered} / ${total} answered`;
  }
}

const ASSESSMENT_DIMENSIONS = [
  {
    id: "infrastructure",
    label: "Infrastructure",
    subtitle: "Systems and dependencies",
    summary: "Systems, dependencies, security, and access readiness across the current stack.",
    questions: [
      {
        prompt: "Does the organization already run an ERP, CRM, finance, HR, inventory, or service platform that teams can clearly describe?",
        detail: "Existing tools reduce implementation risk only when leaders can explain what the platform really owns today.",
        hint: "Check whether teams can name the live systems, their purpose, and what still runs outside them.",
        weight: 5
      },
      {
        prompt: "Are current systems, spreadsheets, and databases documented well enough for an implementation team to review quickly?",
        detail: "Discovery slows down when the current estate has to be rediscovered during workshops.",
        hint: "Look for system inventories, spreadsheet owners, and basic usage notes the project team can trust.",
        weight: 4
      },
      {
        prompt: "Are integrations, access rules, hosting constraints, and technical dependencies clearly owned?",
        detail: "Implementation timelines slip when no one can confirm who owns interfaces, environments, or access approvals.",
        hint: "Evidence could include named owners for integrations, environments, security review, and access provisioning.",
        weight: 4
      },
      {
        prompt: "Does the organization have security and permission standards for operational systems and sensitive records?",
        detail: "Weak permission models create rework late in testing and go-live preparation.",
        hint: "Check whether role-based access, approval standards, and sensitive data handling are already defined.",
        weight: 3
      },
      {
        prompt: "Can authorized employees access the tools and records they need without informal workarounds?",
        detail: "Frequent side channels often signal deeper system and process friction.",
        hint: "Look for shared logins, personal spreadsheets, manual extracts, or messaging-based workarounds.",
        weight: 2
      }
    ]
  },
  {
    id: "operations",
    label: "Operations",
    subtitle: "Workflow clarity",
    summary: "Workflow definitions, handoffs, approvals, and operational ownership.",
    questions: [
      {
        prompt: "Are core workflows described consistently by operations, finance, IT, and department owners?",
        detail: "Different teams often believe they run the same process, while actually describing different realities.",
        hint: "Compare how departments describe the same workflow from request to approval to completion.",
        weight: 5
      },
      {
        prompt: "Are approvals, handoffs, exceptions, and escalation paths visible before configuration starts?",
        detail: "Configuration quality depends on understanding the messy parts, not just the happy path.",
        hint: "Check whether exception handling and escalation rules are documented or at least explicitly known.",
        weight: 4
      },
      {
        prompt: "Are manual steps, duplicate entry, and spreadsheet workarounds documented as implementation risks?",
        detail: "Implementation readiness improves when teams admit where the process currently breaks.",
        hint: "Look for a real list of manual work, duplicate entry points, and fragile offline fixes.",
        weight: 3
      },
      {
        prompt: "Does every critical workflow have a clear owner who can validate requirements and decisions?",
        detail: "Projects stall when the person doing the work and the person approving it are never clearly assigned.",
        hint: "Evidence could include named process owners for finance, service, inventory, approvals, and reporting flows.",
        weight: 4
      },
      {
        prompt: "Are reporting needs tied to real operating decisions rather than generic dashboard requests?",
        detail: "Reporting becomes expensive when teams cannot explain what decisions the numbers should support.",
        hint: "Check whether requested reports are connected to actions, meetings, thresholds, or operational controls.",
        weight: 2
      }
    ]
  },
  {
    id: "data",
    label: "Data",
    subtitle: "Migration and reporting",
    summary: "Source-of-truth clarity, migration cleanup, KPI definitions, and record ownership.",
    questions: [
      {
        prompt: "Is there a trusted source of truth for customer, product, employee, supplier, finance, or operational records?",
        detail: "Readiness improves when the business can point to which records are authoritative and which are copies.",
        hint: "Confirm whether teams agree on the record of truth for the data domains a new system will depend on.",
        weight: 5
      },
      {
        prompt: "Are duplicate, missing, outdated, or inconsistent records actively tracked before migration?",
        detail: "Late data cleanup is one of the fastest ways to derail a rollout.",
        hint: "Look for a known cleanup backlog or at least evidence that the bad-data problem is visible today.",
        weight: 4
      },
      {
        prompt: "Are data owners responsible for definitions, cleanup decisions, and approval of migrated records?",
        detail: "Migration quality stays weak when ownership lives with the project team instead of the business.",
        hint: "Check whether named owners exist for customer, supplier, product, finance, employee, or service data.",
        weight: 4
      },
      {
        prompt: "Are reporting definitions and KPIs documented consistently across teams?",
        detail: "Conflicting definitions create avoidable arguments after dashboards go live.",
        hint: "Evidence could include agreed KPI formulas, report owners, or sign-off on common definitions.",
        weight: 4
      },
      {
        prompt: "Can the team explain which records must be archived, cleaned, merged, or excluded before launch?",
        detail: "Migration readiness is rarely about moving everything; it is about knowing what should not move.",
        hint: "Ask whether teams can name what data stays, what data goes, and what needs remediation first.",
        weight: 2
      }
    ]
  },
  {
    id: "people",
    label: "People",
    subtitle: "Roles and adoption",
    summary: "Leadership alignment, decision rights, training readiness, and adoption risk.",
    questions: [
      {
        prompt: "Are executive sponsors, department owners, IT, and operators aligned on why the system is changing?",
        detail: "Readiness is weak when leadership sees a transformation program but frontline teams see extra work.",
        hint: "Look for a shared business case that leaders and operators would describe in roughly the same way.",
        weight: 5
      },
      {
        prompt: "Are decision rights clear for scope, configuration, data cleanup, testing, and go-live tradeoffs?",
        detail: "Implementation pace depends on who can decide, not only on who attends the meetings.",
        hint: "Check whether the project can name who decides on scope, process exceptions, data issues, and launch tradeoffs.",
        weight: 4
      },
      {
        prompt: "Have affected teams been trained or briefed on the process changes expected from the rollout?",
        detail: "Even strong systems fail when people discover the operating change too late.",
        hint: "Evidence could include enablement plans, manager briefings, role-specific training, or communication drafts.",
        weight: 3
      },
      {
        prompt: "Are adoption risks, resistance points, and overloaded roles visible to the project team?",
        detail: "The risky teams are usually visible early if leaders are willing to say where pressure already exists.",
        hint: "Look for known bottlenecks, resistant teams, or key roles already stretched too thin.",
        weight: 2
      },
      {
        prompt: "Is there a practical communication rhythm for changes, decisions, blockers, and next steps?",
        detail: "Readiness rises when the cadence of decisions is clear before the workload intensifies.",
        hint: "Check whether there is a simple rhythm for project updates, issue escalation, and decision follow-up.",
        weight: 1
      }
    ]
  },
  {
    id: "customer",
    label: "Customer experience",
    subtitle: "Journeys and support",
    summary: "Customer journeys, service records, contact history, and cross-team customer operations.",
    questions: [
      {
        prompt: "Are customer journeys, service expectations, contact channels, and response ownership documented?",
        detail: "Customer-facing rollouts struggle when service, sales, and operations each define the journey differently.",
        hint: "Check whether the business can map inquiries, bookings, sales handoffs, support, or complaints end to end.",
        weight: 5
      },
      {
        prompt: "Are customer records, service history, contracts, tickets, or account data reliable enough for a CRM or service rollout?",
        detail: "Customer systems amplify data quality problems fast because every team sees them immediately.",
        hint: "Look for confidence in contact history, service history, contracts, account ownership, and case tracking.",
        weight: 4
      },
      {
        prompt: "Are sales, service, finance, and operations aligned on the customer information each team needs?",
        detail: "Misalignment here usually creates duplicate fields, clashing workflows, and adoption pushback.",
        hint: "Evidence could include agreed customer fields, ownership rules, and cross-team usage expectations.",
        weight: 3
      },
      {
        prompt: "Are support workflows, complaints, refunds, bookings, requests, or cases tracked consistently?",
        detail: "Operational consistency matters more than channel count when customer systems are being selected.",
        hint: "Check whether teams log customer events the same way or rely on personal inboxes and side notes.",
        weight: 3
      },
      {
        prompt: "Are customer-facing reporting and communication needs clear before vendor workshops begin?",
        detail: "Reporting and communication gaps often appear late when the rollout is already expensive.",
        hint: "Ask whether leaders can name the customer KPIs, response expectations, and communication triggers they need.",
        weight: 2
      }
    ]
  }
];

const ASSESSMENT_MAX_SCORE = ASSESSMENT_DIMENSIONS.reduce((total, dim) =>
  total + dim.questions.reduce((sum, question) => sum + question.weight, 0), 0);

const ASSESSMENT_FLOW = ASSESSMENT_DIMENSIONS.flatMap((dimension, dimIndex) =>
  dimension.questions.map((question, questionIndex) => ({
    ...question,
    dimension,
    dimIndex,
    questionIndex,
    key: `${dimIndex}-${questionIndex}`,
    flowIndex: (dimIndex * dimension.questions.length) + questionIndex
  }))
);

const REPORT_SECTION_COPY = {
  company_context_preview: "Company context preview",
  executive_summary: "Executive summary",
  ready_areas: "Ready areas",
  critical_gaps: "Critical gaps",
  next_actions: "Recommended next actions",
  system_selection_questions: "Questions before system selection",
  assumptions_to_confirm: "Assumptions to confirm"
};

let currentQuestionIndex = 0;
let autoAdvanceTimer = 0;
let reportOverlayOpen = false;
let companyContextState = {
  name: "",
  website: "",
  country: "",
  industry: "",
  allowResearch: false
};

function initializeAssessmentExperience() {
  const stage = document.getElementById("questionStage");
  const chipRail = document.getElementById("journeyDimChips");
  if (!stage || !chipRail) return;

  chipRail.innerHTML = ASSESSMENT_DIMENSIONS.map((dimension, dimIndex) => `
    <button type="button" class="journey-chip" data-dim-index="${dimIndex}" role="tab" aria-selected="false">
      <span class="journey-chip__title">${escapeHTML(dimension.label)}</span>
      <span class="journey-chip__meta">${escapeHTML(dimension.subtitle)}</span>
      <strong class="journey-chip__count">0 / ${dimension.questions.length}</strong>
    </button>
  `).join("");

  chipRail.addEventListener("click", event => {
    const button = event.target.closest("[data-dim-index]");
    if (!button) return;
    jumpToDimension(Number(button.dataset.dimIndex));
  });

  stage.addEventListener("click", event => {
    const answerButton = event.target.closest("[data-journey-answer]");
    if (answerButton) {
      setAnswer(
        Number(answerButton.dataset.dimIndex),
        Number(answerButton.dataset.questionIndex),
        Number(answerButton.dataset.value)
      );
      return;
    }

    const actionButton = event.target.closest("[data-journey-action]");
    if (!actionButton) return;

    switch (actionButton.dataset.journeyAction) {
      case "previous":
        goPrev();
        break;
      case "review-answers":
        reviewLastAnswer();
        break;
      case "generate-report":
        generateReadinessReport();
        break;
      default:
        break;
    }
  });

  const syncContextField = target => {
    if (!(target instanceof HTMLElement)) return;
    const field = target.closest("[data-context-field]");
    if (!field) return;
    const key = field.dataset.contextField;
    companyContextState[key] = field.type === "checkbox" ? field.checked : field.value;
  };

  stage.addEventListener("input", event => syncContextField(event.target));
  stage.addEventListener("change", event => syncContextField(event.target));

  renderAssessment(false);
}

function renderAssessment(shouldAnimate = true) {
  const stage = document.getElementById("questionStage");
  if (!stage) return;

  updateProgress(shouldAnimate);
  stage.innerHTML = currentQuestionIndex >= ASSESSMENT_FLOW.length
    ? renderCompletionStage()
    : renderQuestionStage(ASSESSMENT_FLOW[currentQuestionIndex]);

  setupButtonMicroInteractions();

  if (shouldAnimate) {
    animateQuestionPanel();
  }
}

function renderQuestionStage(question) {
  const answer = answers[question.key];
  const { label: weightLabel, className: weightClass } = getWeightMeta(question.weight);
  const answeredCount = Object.keys(answers).length;

  return `
    <article class="journey-stage-card journey-card" tabindex="-1">
      <div class="journey-card__header">
        <div>
          <span class="journey-kicker">${escapeHTML(question.dimension.label)} · ${question.flowIndex + 1} / ${ASSESSMENT_FLOW.length}</span>
        </div>
        <span class="q-weight ${weightClass}">&#xD7;${question.weight} ${weightLabel}</span>
      </div>
      <h3 class="journey-card__prompt">${escapeHTML(question.prompt)}</h3>
      <div class="journey-card__hint">
        <span>Check</span>
        <p>${escapeHTML(question.hint)}</p>
      </div>
      <div class="journey-answer-row" role="group" aria-label="Answer this question">
        <button
          type="button"
          class="journey-answer ${answer === 1 ? "is-selected is-yes" : ""}"
          data-journey-answer
          data-dim-index="${question.dimIndex}"
          data-question-index="${question.questionIndex}"
          data-value="1"
        >
          <span>Yes</span>
          <small>Already in place.</small>
        </button>
        <button
          type="button"
          class="journey-answer ${answer === 0 ? "is-selected is-no" : ""}"
          data-journey-answer
          data-dim-index="${question.dimIndex}"
          data-question-index="${question.questionIndex}"
          data-value="0"
        >
          <span>No</span>
          <small>Not in place yet.</small>
        </button>
      </div>
      <div class="journey-card__footer">
        <button type="button" class="journey-nav-btn" data-journey-action="previous" ${question.flowIndex === 0 ? "disabled" : ""}>
          Previous
        </button>
        <div class="journey-card__status">
          <strong>${answeredCount} / ${ASSESSMENT_FLOW.length} answered</strong>
        </div>
      </div>
    </article>
  `;
}

function renderCompletionStage() {
  const { scores, weightedScore, pct } = getScores();
  const maturity = getMaturityLevel(pct);
  const dimSummary = ASSESSMENT_DIMENSIONS.map(dimension => {
    const score = scores[dimension.id];
    return `
      <div class="journey-dim-summary">
        <span>${escapeHTML(dimension.label)}</span>
        <strong>${score.weightedScore}/${score.maxPossible}</strong>
      </div>
    `;
  }).join("");

  return `
    <article class="journey-stage-card journey-complete" tabindex="-1">
      <div class="journey-complete__hero">
        <span class="journey-kicker">Assessment complete</span>
        <h3>Generate the readiness report.</h3>
        <p>You have captured all ${ASSESSMENT_FLOW.length} weighted checks. Add company context if you want the report to tailor the findings to a specific business.</p>
      </div>
      <div class="journey-complete__metrics">
        <article class="journey-complete__metric">
          <span>Readiness level</span>
          <strong>Level ${maturity.level}</strong>
          <small>${escapeHTML(maturity.label)}</small>
        </article>
        <article class="journey-complete__metric">
          <span>Weighted score</span>
          <strong>${weightedScore}/${ASSESSMENT_MAX_SCORE}</strong>
          <small>${pct.toFixed(0)}% of answered weight</small>
        </article>
        <article class="journey-complete__metric">
          <span>Coverage</span>
          <strong>${Object.keys(answers).length}/${ASSESSMENT_FLOW.length}</strong>
          <small>All questions answered</small>
        </article>
      </div>
      <div class="journey-complete__dim-list">
        ${dimSummary}
      </div>
      <div class="company-context-grid">
        <label class="api-label" for="companyName">
          Company name
          <input type="text" id="companyName" data-context-field="name" value="${escapeHTML(companyContextState.name)}" placeholder="Example: Sofie Hotel" class="api-input mt-2" autocomplete="organization">
        </label>
        <label class="api-label" for="companyWebsite">
          Company website <span class="api-note">Optional</span>
          <input type="url" id="companyWebsite" data-context-field="website" value="${escapeHTML(companyContextState.website)}" placeholder="https://example.com" class="api-input mt-2" autocomplete="url">
        </label>
        <label class="api-label" for="companyCountry">
          Country or main market
          <input type="text" id="companyCountry" data-context-field="country" value="${escapeHTML(companyContextState.country)}" placeholder="Tunisia, France, UAE..." class="api-input mt-2" autocomplete="country-name">
        </label>
        <label class="api-label" for="companyIndustry">
          Industry
          <input type="text" id="companyIndustry" data-context-field="industry" value="${escapeHTML(companyContextState.industry)}" placeholder="Hotel, clinic, retail, services..." class="api-input mt-2">
        </label>
      </div>
      <label class="research-consent" for="allowResearch">
        <input type="checkbox" id="allowResearch" data-context-field="allowResearch" ${companyContextState.allowResearch ? "checked" : ""}>
        <span>
          Allow online company research before the report is written.
          <small>Public sources only. Assumptions that still need internal confirmation should be called out explicitly.</small>
        </span>
      </label>
      <div class="journey-complete__actions">
        <button type="button" class="btn-analyze" id="analyzeBtn" data-journey-action="generate-report" data-micro-button>
          <span id="analyzeBtnText">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1V4"></path>
              <path d="M12 20V23"></path>
              <path d="M4.22 4.22L6.34 6.34"></path>
              <path d="M17.66 17.66L19.78 19.78"></path>
              <path d="M1 12H4"></path>
              <path d="M20 12H23"></path>
              <path d="M4.22 19.78L6.34 17.66"></path>
              <path d="M17.66 6.34L19.78 4.22"></path>
            </svg>
            Generate readiness report
          </span>
        </button>
        <button type="button" class="journey-nav-btn journey-nav-btn--secondary" data-journey-action="review-answers">
          Review previous answer
        </button>
      </div>
    </article>
  `;
}

function setAnswer(dimIndex, qIndex, value) {
  const key = `${dimIndex}-${qIndex}`;
  answers[key] = value;
  clearTimeout(autoAdvanceTimer);
  renderAssessment(false);
  animateActiveAnswer();
  pulseAnsweredQuestion();

  autoAdvanceTimer = window.setTimeout(() => {
    currentQuestionIndex = currentQuestionIndex >= ASSESSMENT_FLOW.length - 1
      ? ASSESSMENT_FLOW.length
      : currentQuestionIndex + 1;
    renderAssessment();
    focusJourneyStage();
  }, prefersReducedMotion() ? 0 : 220);
}

function jumpToDimension(dimIndex) {
  clearTimeout(autoAdvanceTimer);
  const firstInDimension = ASSESSMENT_FLOW.findIndex(item => item.dimIndex === dimIndex);
  if (firstInDimension < 0) return;

  const unansweredInDimension = ASSESSMENT_FLOW.findIndex(item =>
    item.dimIndex === dimIndex && answers[item.key] === undefined
  );

  currentQuestionIndex = unansweredInDimension >= 0 ? unansweredInDimension : firstInDimension;
  renderAssessment();
  focusJourneyStage();
}

function goPrev() {
  clearTimeout(autoAdvanceTimer);
  currentQuestionIndex = currentQuestionIndex >= ASSESSMENT_FLOW.length
    ? ASSESSMENT_FLOW.length - 1
    : Math.max(0, currentQuestionIndex - 1);
  renderAssessment();
  focusJourneyStage();
}

function reviewLastAnswer() {
  clearTimeout(autoAdvanceTimer);
  currentQuestionIndex = Math.max(0, ASSESSMENT_FLOW.length - 1);
  renderAssessment();
  focusJourneyStage();
}

function focusJourneyStage() {
  const card = document.querySelector(".journey-stage-card");
  if (card && typeof card.focus === "function") {
    card.focus({ preventScroll: true });
  }
}

function getActiveFlowItem() {
  return currentQuestionIndex >= ASSESSMENT_FLOW.length
    ? ASSESSMENT_FLOW[ASSESSMENT_FLOW.length - 1]
    : ASSESSMENT_FLOW[currentQuestionIndex];
}

function updateProgress(shouldAnimate = true) {
  const answered = Object.keys(answers).length;
  const total = ASSESSMENT_FLOW.length;
  const pct = (answered / total) * 100;
  const fill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const completionMeta = document.getElementById("assessmentCompletionMeta");
  const questionMeta = document.getElementById("assessmentQuestionMeta");
  const questionRange = document.getElementById("assessmentQuestionRange");
  const layerName = document.getElementById("assessmentLayerName");
  const layerSummary = document.getElementById("assessmentLayerSummary");
  const scoreValue = document.getElementById("assessmentScoreValue");
  const scoreMeta = document.getElementById("assessmentScoreMeta");
  const maturityLabel = document.getElementById("assessmentMaturityLabel");
  const { scores, weightedScore, pct: weightedPct } = getScores();
  const maturity = getMaturityLevel(weightedPct);
  const activeQuestion = getActiveFlowItem();

  if (fill) {
    if (shouldAnimate) {
      animateProgressFill(fill, pct);
    } else {
      fill.style.width = `${pct}%`;
    }
  }

  if (progressLabel) progressLabel.textContent = `${answered} / ${total}`;
  if (completionMeta) completionMeta.textContent = `${pct.toFixed(0)}%`;
  if (scoreValue) scoreValue.textContent = `${weightedScore} / ${ASSESSMENT_MAX_SCORE}`;
  if (scoreMeta) scoreMeta.textContent = `${weightedPct.toFixed(0)}% readiness`;
  if (maturityLabel) maturityLabel.textContent = `Level ${maturity.level}`;

  if (currentQuestionIndex >= ASSESSMENT_FLOW.length) {
    if (layerName) layerName.textContent = "Complete";
    if (layerSummary) layerSummary.textContent = "Review answers and generate the report.";
    if (questionMeta) questionMeta.textContent = `${total} / ${total}`;
    if (questionRange) questionRange.textContent = "Report";
  } else if (activeQuestion) {
    if (layerName) layerName.textContent = activeQuestion.dimension.label;
    if (layerSummary) layerSummary.textContent = activeQuestion.dimension.summary;
    if (questionMeta) questionMeta.textContent = `${activeQuestion.flowIndex + 1} / ${total}`;
    if (questionRange) questionRange.textContent = `Layer ${activeQuestion.dimIndex + 1}`;
  }

  updateJourneyChipStates(scores);
}

function updateJourneyChipStates(scores) {
  const active = getActiveFlowItem();
  document.querySelectorAll(".journey-chip").forEach(button => {
    const dimIndex = Number(button.dataset.dimIndex);
    const dimension = ASSESSMENT_DIMENSIONS[dimIndex];
    const score = scores[dimension.id];
    const isActive = active?.dimIndex === dimIndex && currentQuestionIndex < ASSESSMENT_FLOW.length;

    button.classList.toggle("active", isActive);
    button.classList.toggle("is-complete", score.answered === dimension.questions.length);
    button.setAttribute("aria-selected", isActive ? "true" : "false");

    const count = button.querySelector(".journey-chip__count");
    if (count) count.textContent = `${score.answered} / ${dimension.questions.length}`;
  });
}

function getWeightMeta(weight) {
  const weightLabels = { 5: "Critical", 4: "High", 3: "Medium", 2: "Standard", 1: "Basic" };
  const weightColors = { 5: "w-critical", 4: "w-high", 3: "w-medium", 2: "w-standard", 1: "w-basic" };
  return {
    label: weightLabels[weight] || "Weighted",
    className: weightColors[weight] || "w-basic"
  };
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getAnimeApi() {
  if (!window.anime) return null;

  // Supports both anime.js v4 object API and anime.js v3 function API.
  if (typeof window.anime.animate === "function") {
    return { version: 4, animate: window.anime.animate.bind(window.anime), stagger: window.anime.stagger };
  }

  if (typeof window.anime === "function") {
    return { version: 3, animate: window.anime, stagger: window.anime.stagger };
  }

  return null;
}

function animeStagger(value) {
  const animeApi = getAnimeApi();
  return animeApi && typeof animeApi.stagger === "function" ? animeApi.stagger(value) : 0;
}

let cobeModulePromise = null;

function loadCobeGlobe() {
  if (!cobeModulePromise) {
    cobeModulePromise = import("https://esm.sh/cobe@2.0.1?bundle")
      .then(module => module.default || module)
      .catch(() => import("https://cdn.jsdelivr.net/npm/cobe@2.0.1/dist/index.esm.js"))
      .then(module => module.default || module);
  }

  return cobeModulePromise;
}

function normalizeAnimeParams(params = {}, version = 4) {
  const normalized = { ...params };

  // anime.js v3 uses `easing`, while v4 accepts `ease`.
  if (version === 3 && normalized.ease && !normalized.easing) {
    const easeMap = {
      "out(2)": "easeOutQuad",
      "out(3)": "easeOutCubic",
      "out(4)": "easeOutQuart",
      "inOut(2)": "easeInOutQuad",
      "inOut(3)": "easeInOutCubic"
    };
    normalized.easing = easeMap[normalized.ease] || "easeOutCubic";
    delete normalized.ease;
  }

  if (version === 3 && typeof normalized.alternate !== "undefined") {
    normalized.direction = normalized.alternate ? "alternate" : "normal";
    delete normalized.alternate;
  }

  if (version === 3 && typeof normalized.x !== "undefined" && typeof normalized.translateX === "undefined") {
    normalized.translateX = normalized.x;
    delete normalized.x;
  }

  if (version === 3 && typeof normalized.y !== "undefined" && typeof normalized.translateY === "undefined") {
    normalized.translateY = normalized.y;
    delete normalized.y;
  }

  if (version === 3 && typeof normalized.onComplete === "function" && typeof normalized.complete === "undefined") {
    normalized.complete = normalized.onComplete;
    delete normalized.onComplete;
  }

  return normalized;
}

function runAnime(targets, params) {
  const animeApi = getAnimeApi();
  if (!animeApi || prefersReducedMotion()) return null;

  try {
    const normalized = normalizeAnimeParams(params, animeApi.version);
    if (animeApi.version === 3) {
      return animeApi.animate({ targets, ...normalized });
    }
    return animeApi.animate(targets, normalized);
  } catch (error) {
    console.warn("KOVAC animation skipped:", error);
    return null;
  }
}

function setupMobileNavigation() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mobileNav");
  if (!toggle || !nav) return;

  const closeNav = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.hidden = true;
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", isOpen ? "false" : "true");
    nav.hidden = isOpen;

    if (!isOpen) {
      runAnime(nav, {
        opacity: [0, 1],
        y: ["-8px", "0px"],
        duration: 220,
        ease: "out(3)"
      });
    }
  });

  nav.querySelectorAll("a, button").forEach(item => {
    item.addEventListener("click", closeNav);
  });
}

function initializeKovacAnimations() {
  const hasHeroSequence = setupHeroSequence();
  if (!hasHeroSequence) {
    revealHero();
  }
  setupScrollReveals();
  animateOrbs();
  setupButtonMicroInteractions();
  setupHeroDashboard();
  setupDiagnosticGlobe();
  setupCommandCenter();
  setupReadinessFlow();
  setupSystemLens();
  setupSpotlightCards();
  setupSparkTrail();
  setupMotionLayers();
}

function setupHeroSequenceGlobe(section) {
  const shell = section.querySelector(".hero-sequence__globe-shell");
  const canvas = section.querySelector("[data-hero-globe-canvas]");
  const backArcCanvas = section.querySelector("[data-hero-globe-arcs-back]");
  const frontArcCanvas = section.querySelector("[data-hero-globe-arcs-front]");
  const pointLayer = section.querySelector("[data-hero-globe-points]");
  const visual = section.querySelector("[data-hero-visual]");
  if (!shell || !canvas || !backArcCanvas || !frontArcCanvas || !pointLayer || !visual) return null;

  [backArcCanvas, frontArcCanvas, pointLayer].forEach((layer) => {
    layer.setAttribute("hidden", "");
    layer.style.display = "none";
  });

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const backArcContext = backArcCanvas.getContext("2d");
  const frontArcContext = frontArcCanvas.getContext("2d");
  const arcDpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!backArcContext || !frontArcContext) return null;

  const globeConfig = {
    theta: 0.22,
    scale: 1.19,
    dark: 1,
    diffuse: 1.06,
    mapSamples: 22000,
    mapBrightness: 4.84,
    mapBaseBrightness: 0.01,
    baseColor: [0.03, 0.18, 0.1],
    markerColor: [0.5, 1, 0.58],
    glowColor: [0.14, 0.88, 0.46],
    arcColor: [0.5, 1, 0.58],
    arcWidth: 0.82,
    arcHeight: 0.16,
    opacity: 1,
    offset: [0, 0],
    markerElevation: 0.042
  };
  const pointDefinitions = [
    { location: [40.7128, -74.006], size: 0.05, color: "#baffc8" },
    { location: [34.0522, -118.2437], size: 0.044, color: "#9effb9" },
    { location: [-23.5505, -46.6333], size: 0.043, color: "#9fffb8" },
    { location: [51.5072, -0.1276], size: 0.048, color: "#97ffb0" },
    { location: [48.8566, 2.3522], size: 0.041, color: "#8effa8" },
    { location: [6.5244, 3.3792], size: 0.04, color: "#8cfda6" },
    { location: [25.2048, 55.2708], size: 0.046, color: "#84ff9f" },
    { location: [19.076, 72.8777], size: 0.041, color: "#7eff9a" },
    { location: [1.3521, 103.8198], size: 0.043, color: "#82ff9d" },
    { location: [35.6762, 139.6503], size: 0.045, color: "#89ffa5" }
  ];
  const routeDefinitions = [
    { from: 0, to: 1, dotted: false, lift: 0.08, width: 1.9, alpha: 0.52 },
    { from: 1, to: 2, dotted: true, lift: 0.07, width: 1.45, alpha: 0.42 },
    { from: 0, to: 2, dotted: false, lift: 0.09, width: 1.7, alpha: 0.38 }
  ];
  const nativeMarkers = pointDefinitions.map((point) => ({
    location: point.location,
    size: point.size * 0.72,
    color: [0.58, 1, 0.62]
  }));
  const nativeRoutes = [
    { from: pointDefinitions[0].location, to: pointDefinitions[3].location, color: [0.46, 1, 0.55] },
    { from: pointDefinitions[3].location, to: pointDefinitions[6].location, color: [0.38, 0.97, 0.5] },
    { from: pointDefinitions[6].location, to: pointDefinitions[8].location, color: [0.33, 0.92, 0.46] },
    { from: pointDefinitions[2].location, to: pointDefinitions[3].location, color: [0.28, 0.82, 0.4] }
  ];
  const useNativeGlobeRoutes = true;
  const locationToVector = ([latitude, longitude]) => {
    const lat = latitude * Math.PI / 180;
    const lon = longitude * Math.PI / 180 - Math.PI;
    const cosLat = Math.cos(lat);

    return [
      -cosLat * Math.cos(lon),
      Math.sin(lat),
      cosLat * Math.sin(lon)
    ];
  };
  const projectedPoints = pointDefinitions.map((point) => ({
    ...point,
    vector: locationToVector(point.location)
  }));
  const markerElements = projectedPoints.map((point) => {
    const marker = document.createElement("span");
    marker.className = "hero-sequence__point";
    marker.style.setProperty("--point-size", (0.95 + (point.size * 6.4)).toFixed(3));
    marker.style.setProperty("--point-color", point.color);
    pointLayer.appendChild(marker);
    return marker;
  });

  let phi = 0.84;
  let globeSize = 0;
  let globe = null;
  let resizeObserver = null;
  let frameId = 0;
  let destroyed = false;
  let globeLeft = 0;
  let globeTop = 0;
  let globeWidth = 0;
  let globeHeight = 0;
  let shellWidth = 0;
  let shellHeight = 0;
  let currentSpeed = prefersReducedMotion() ? 0.00028 : 0.00056;
  let targetSpeed = currentSpeed;
  let currentPointOpacity = 0.18;
  let targetPointOpacity = 0.18;
  const globeRadius = 0.8;
  const pointRadius = globeRadius + globeConfig.markerElevation;
  const routeAnchorRadius = globeRadius + 0.018;

  pointLayer.style.opacity = currentPointOpacity.toFixed(3);

  const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
  const normalizeVector = (vector) => {
    const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
    return [
      vector[0] / length,
      vector[1] / length,
      vector[2] / length
    ];
  };
  const sphericalInterpolate = (start, end, progress) => {
    const cosine = clamp(dot(start, end), -1, 1);
    const omega = Math.acos(cosine);

    if (omega < 0.0001) {
      return normalizeVector([
        start[0] + ((end[0] - start[0]) * progress),
        start[1] + ((end[1] - start[1]) * progress),
        start[2] + ((end[2] - start[2]) * progress)
      ]);
    }

    const sinOmega = Math.sin(omega);
    const startScale = Math.sin((1 - progress) * omega) / sinOmega;
    const endScale = Math.sin(progress * omega) / sinOmega;
    return normalizeVector([
      (start[0] * startScale) + (end[0] * endScale),
      (start[1] * startScale) + (end[1] * endScale),
      (start[2] * startScale) + (end[2] * endScale)
    ]);
  };

  const projectVector = (x, y, z, currentPhi) => {
    const cosPhi = Math.cos(currentPhi);
    const sinPhi = Math.sin(currentPhi);
    const cosTheta = Math.cos(globeConfig.theta);
    const sinTheta = Math.sin(globeConfig.theta);
    const projectedX = cosPhi * x + sinPhi * z;
    const projectedY = sinPhi * sinTheta * x + cosTheta * y - cosPhi * sinTheta * z;
    const depth = -sinPhi * cosTheta * x + sinTheta * y + cosPhi * cosTheta * z;
    const aspect = globeHeight ? (globeWidth / globeHeight) : 1;

    return {
      x: (((projectedX / aspect) * globeConfig.scale) + 1) / 2,
      y: ((-projectedY * globeConfig.scale) + 1) / 2,
      visible: depth >= 0 || (projectedX * projectedX + projectedY * projectedY) >= (globeRadius * globeRadius),
      depth
    };
  };
  const projectPoint = (vector, currentPhi) => {
    return projectVector(
      vector[0] * pointRadius,
      vector[1] * pointRadius,
      vector[2] * pointRadius,
      currentPhi
    );
  };
  const drawRouteSegment = (context, points, route) => {
    if (!context || points.length < 2) return;

    context.beginPath();
    context.setLineDash(route.dotted ? [4.6, 9.4] : []);
    context.lineWidth = route.width || (route.dotted ? 1.55 : 1.95);
    context.strokeStyle = `rgba(118, 255, 154, ${(route.alpha || 0.4).toFixed(3)})`;
    context.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index += 1) {
      context.lineTo(points[index].x, points[index].y);
    }
    context.stroke();
  };
  const drawRoutes = (currentPhi) => {
    if (!shellWidth || !shellHeight || !globeWidth || !globeHeight) return;

    backArcContext.clearRect(0, 0, shellWidth, shellHeight);
    frontArcContext.clearRect(0, 0, shellWidth, shellHeight);
    if (useNativeGlobeRoutes) return;

    frontArcContext.lineCap = "round";
    frontArcContext.lineJoin = "round";
    frontArcContext.shadowColor = "rgba(118, 255, 154, 0.24)";
    frontArcContext.shadowBlur = 14;

    const centerX = globeLeft + (globeWidth / 2);
    const centerY = globeTop + (globeHeight / 2);
    const radiusX = globeWidth / 2;
    const radiusY = globeHeight / 2;
    const insideGlobe = (x, y) => {
      const normX = (x - centerX) / radiusX;
      const normY = (y - centerY) / radiusY;
      return ((normX * normX) + (normY * normY)) <= 1;
    };
    const drawVisibleSegments = (samples, route) => {
      let buffer = [];

      samples.forEach((sample) => {
        if (sample.visible) {
          buffer.push(sample);
          return;
        }

        drawRouteSegment(frontArcContext, buffer, route);
        buffer = [];
      });

      drawRouteSegment(frontArcContext, buffer, route);
    };

    routeDefinitions.forEach((route) => {
      const startVector = projectedPoints[route.from]?.vector;
      const endVector = projectedPoints[route.to]?.vector;
      if (!startVector || !endVector) return;

      const startProjection = projectPoint(startVector, currentPhi);
      const endProjection = projectPoint(endVector, currentPhi);
      if (startProjection.depth < 0 || endProjection.depth < 0) return;

      const samples = [];
      const totalSamples = 64;

      for (let index = 0; index <= totalSamples; index += 1) {
        const progress = index / totalSamples;
        const arcVector = sphericalInterpolate(startVector, endVector, progress);
        const arcLift = Math.pow(Math.sin(Math.PI * progress), 1.1) * route.lift;
        const radius = routeAnchorRadius + arcLift;
        const projection = projectVector(
          arcVector[0] * radius,
          arcVector[1] * radius,
          arcVector[2] * radius,
          currentPhi
        );

        const x = globeLeft + (projection.x * globeWidth);
        const y = globeTop + (projection.y * globeHeight);
        const inside = insideGlobe(x, y);

        samples.push({
          x,
          y,
          visible: projection.depth >= -0.02 && inside
        });
      }

      drawVisibleSegments(samples, route);
    });

    backArcContext.setLineDash([]);
    frontArcContext.setLineDash([]);
    backArcContext.shadowBlur = 0;
    frontArcContext.shadowBlur = 0;
  };

  const updatePointPositions = (currentPhi = phi) => {
    projectedPoints.forEach((point, index) => {
      const marker = markerElements[index];
      if (!marker) return;

      const projection = projectPoint(point.vector, currentPhi);
      const x = globeLeft + (projection.x * globeSize);
      const y = globeTop + (projection.y * globeSize);
      const xPct = (x / shellWidth) * 100;
      const yPct = (y / shellHeight) * 100;
      const scale = projection.depth >= 0 ? 1 : 0.82;

      marker.style.setProperty("--pos-x", `${xPct}%`);
      marker.style.setProperty("--pos-y", `${yPct}%`);
      marker.style.setProperty("--point-scale", scale.toFixed(3));
      marker.style.zIndex = projection.depth >= 0 ? "4" : "1";
      marker.classList.toggle("is-visible", projection.depth >= 0);
    });

    drawRoutes(currentPhi);
  };

  const onResize = () => {
    const nextShellWidth = shell.clientWidth || shell.offsetWidth || 0;
    const nextShellHeight = shell.clientHeight || shell.offsetHeight || 0;
    const nextSize = Math.max(0, Math.round(Math.min(nextShellWidth, nextShellHeight) * 0.96));
    if (!nextSize) return;

    shellWidth = nextShellWidth;
    shellHeight = nextShellHeight;
    globeSize = nextSize;
    shell.style.setProperty("--hero-globe-diameter", `${globeSize}px`);
    globeLeft = (shellWidth - globeSize) / 2;
    globeTop = (shellHeight - globeSize) / 2;
    globeWidth = globeSize;
    globeHeight = globeSize;

    [backArcCanvas, frontArcCanvas].forEach((arcCanvas, index) => {
      arcCanvas.width = Math.max(1, Math.round(shellWidth * arcDpr));
      arcCanvas.height = Math.max(1, Math.round(shellHeight * arcDpr));
      const context = index === 0 ? backArcContext : frontArcContext;
      context.setTransform(arcDpr, 0, 0, arcDpr, 0, 0);
    });

    if (globe) {
      globe.update({
        width: globeSize * 2,
        height: globeSize * 2
      });
    }
    updatePointPositions();
  };

  const animate = () => {
    if (destroyed || !globe) return;

    currentSpeed += (targetSpeed - currentSpeed) * 0.08;
    currentPointOpacity += (targetPointOpacity - currentPointOpacity) * 0.12;
    pointLayer.style.opacity = currentPointOpacity.toFixed(3);
    phi = (phi + currentSpeed) % (Math.PI * 2);
    updatePointPositions(phi);
    globe.update({
      width: globeSize * 2,
      height: globeSize * 2,
      phi
    });
    frameId = window.requestAnimationFrame(animate);
  };

  const destroy = () => {
    destroyed = true;
    window.cancelAnimationFrame(frameId);
    resizeObserver?.disconnect();
    globe?.destroy?.();
  };

  loadCobeGlobe()
    .then((createGlobe) => {
      if (destroyed) return;

      onResize();
      if (!globeSize) return;

      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 1.75),
        width: globeSize * 2,
        height: globeSize * 2,
        phi,
        theta: globeConfig.theta,
        dark: globeConfig.dark,
        scale: globeConfig.scale,
        diffuse: globeConfig.diffuse,
        mapSamples: globeConfig.mapSamples,
        mapBrightness: globeConfig.mapBrightness,
        mapBaseBrightness: globeConfig.mapBaseBrightness,
        baseColor: globeConfig.baseColor,
        markerColor: globeConfig.markerColor,
        glowColor: globeConfig.glowColor,
        arcColor: globeConfig.arcColor,
        arcWidth: globeConfig.arcWidth,
        arcHeight: globeConfig.arcHeight,
        opacity: globeConfig.opacity,
        offset: globeConfig.offset,
        markerElevation: globeConfig.markerElevation,
        markers: nativeMarkers,
        arcs: nativeRoutes
      });

      updatePointPositions();
      frameId = window.requestAnimationFrame(animate);
    })
    .catch((error) => {
      console.warn("KOVAC globe skipped:", error);
    });

  window.addEventListener("resize", onResize, { passive: true });
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(shell);
  }
  window.addEventListener("beforeunload", destroy, { once: true });

  return {
    setMotion(next = {}) {
      if (typeof next.speed === "number") {
        targetSpeed = clamp(next.speed, 0.00035, 0.012);
      }

      if (typeof next.pointOpacity === "number") {
        targetPointOpacity = clamp(next.pointOpacity, 0, 1);
      }
    },
    destroy
  };
}

function setupHeroSequence() {
  const section = document.querySelector("[data-hero-sequence]");
  if (!section) return false;

  const intro = section.querySelector("[data-hero-intro]");
  const content = section.querySelector("[data-hero-sequence-content]");
  const prompt = section.querySelector("[data-hero-scroll-prompt]");
  const overviewSection = document.getElementById("overview");
  const globeController = setupHeroSequenceGlobe(section);
  let frameId = 0;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const easeOut = (value) => 1 - Math.pow(1 - clamp(value), 3);

  const updateScene = () => {
    frameId = 0;

    const totalScroll = Math.max(section.offsetHeight - window.innerHeight, 1);
    const consumed = clamp(-section.getBoundingClientRect().top, 0, totalScroll);
    const progress = clamp(consumed / totalScroll);
    const introPhase = easeOut(progress / 0.2);
    const contentPhase = easeOut((progress - 0.08) / 0.22);
    const settlePhase = easeOut((progress - 0.42) / 0.24);
    const introOpacity = 1 - introPhase;
    const introScale = 1 - (introPhase * 0.08);
    const introLift = -(introPhase * 24);
    const globeOpacity = clamp(0.16 + (contentPhase * 0.84));
    const globeScale = 1.16 - (contentPhase * 0.1) - (settlePhase * 0.035);
    const globeLift = 136 - (contentPhase * 92) - (settlePhase * 22);
    const contentOpacity = contentPhase;
    const contentShift = (1 - contentPhase) * 52;
    const contentBlur = (1 - contentPhase) * 18;
    const gridOpacity = 0.14 + (contentPhase * 0.26) + (settlePhase * 0.08);
    const titleLift = 22 - (contentPhase * 22);
    const overviewTop = overviewSection?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
    const navVisible = overviewTop <= window.innerHeight - 48;
    const acceleration = easeOut(progress / 0.3);
    const deceleration = easeOut((progress - 0.48) / 0.28);
    const speed = prefersReducedMotion()
      ? 0.00024
      : 0.00048 + (acceleration * 0.0021) - (deceleration * 0.0009);
    const pointOpacity = 0.24 + (contentPhase * 0.56);

    section.style.setProperty("--hero-intro-opacity", introOpacity.toFixed(4));
    section.style.setProperty("--hero-intro-scale", introScale.toFixed(4));
    section.style.setProperty("--hero-intro-y", `${introLift.toFixed(2)}px`);
    section.style.setProperty("--hero-globe-opacity", globeOpacity.toFixed(4));
    section.style.setProperty("--hero-globe-scale", globeScale.toFixed(4));
    section.style.setProperty("--hero-globe-y", `${globeLift.toFixed(2)}px`);
    section.style.setProperty("--hero-content-opacity", contentOpacity.toFixed(4));
    section.style.setProperty("--hero-content-y", `${contentShift.toFixed(2)}px`);
    section.style.setProperty("--hero-content-blur", `${contentBlur.toFixed(2)}px`);
    section.style.setProperty("--hero-grid-opacity", gridOpacity.toFixed(4));
    section.style.setProperty("--hero-title-y", `${titleLift.toFixed(2)}px`);

    if (intro) {
      intro.setAttribute("aria-hidden", introOpacity < 0.08 ? "true" : "false");
    }

    if (content) {
      content.setAttribute("aria-hidden", contentOpacity < 0.08 ? "true" : "false");
    }

    if (prompt) {
      prompt.style.opacity = `${Math.max(0, introOpacity - (contentPhase * 0.32))}`;
    }

    document.body.classList.toggle("hero-nav-visible", navVisible);
    globeController?.setMotion({
      speed: Number(speed.toFixed(4)),
      pointOpacity: Number(pointOpacity.toFixed(4))
    });
  };

  const scheduleUpdate = () => {
    if (frameId) return;
    frameId = window.requestAnimationFrame(updateScene);
  };

  document.body.classList.add("has-hero-sequence");
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  scheduleUpdate();
  return true;
}

function revealHero() {
  if (document.querySelector("[data-hero-sequence]")) {
    return;
  }

  if (prefersReducedMotion() || !window.anime) {
    const targets = document.querySelectorAll("[data-hero-copy], [data-hero-panel], [data-hero-stat], [data-hero-proof]");
    targets.forEach(el => el.classList.add("is-visible"));
    return;
  }

  // Pre-hide everything in the hero section to prevent flashing
  const selectors = [
    ".eyebrow-pill", 
    ".hero-redesign__headline h1", 
    ".hero-redesign__headline p", 
    ".hero-redesign__actions > *", 
    ".hero-metrics article", 
    ".radar-card", 
    ".hero-side-stack section", 
    ".console-benefits article"
  ];
  
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.style.opacity = '0';
    });
  });

  const tl = window.anime.timeline({
    easing: 'easeOutExpo'
  });

  tl.add({
    targets: '.eyebrow-pill',
    opacity: [0, 1],
    translateY: ["-12px", "0px"],
    duration: 600
  })
  .add({
    targets: '.hero-redesign__headline h1',
    opacity: [0, 1],
    translateY: ["20px", "0px"],
    duration: 800,
    easing: 'easeOutQuint'
  }, '-=300')
  .add({
    targets: '.hero-redesign__headline p',
    opacity: [0, 1],
    translateY: ["20px", "0px"],
    duration: 700,
    easing: 'easeOutQuint'
  }, '-=500')
  .add({
    targets: '.hero-redesign__actions > *',
    opacity: [0, 1],
    translateX: ["-15px", "0px"],
    duration: 600,
    delay: window.anime.stagger(100)
  }, '-=500')
  .add({
    targets: '.hero-metrics article',
    opacity: [0, 1],
    scale: [0.85, 1],
    duration: 600,
    delay: window.anime.stagger(100),
    easing: 'easeOutBack'
  }, '-=400')
  .add({
    targets: '.radar-card',
    opacity: [0, 1],
    translateY: ["30px", "0px"],
    scale: [0.95, 1],
    rotateX: ["4deg", "0deg"],
    duration: 900,
    easing: 'easeOutQuart'
  }, '-=800')
  .add({
    targets: '.hero-side-stack section',
    opacity: [0, 1],
    translateX: ["25px", "0px"],
    duration: 700,
    delay: window.anime.stagger(120)
  }, '-=700')
  .add({
    targets: '.console-benefits article',
    opacity: [0, 1],
    translateY: ["15px", "0px"],
    duration: 600,
    delay: window.anime.stagger(100),
    easing: 'easeOutBack'
  }, '-=500');

  // Fallback for legacy elements that might exist in other pages
  const legacyTargets = document.querySelectorAll("[data-hero-copy], [data-hero-panel], [data-hero-stat], [data-hero-proof]");
  legacyTargets.forEach(el => el.classList.add("is-visible"));
}

function setupScrollReveals() {
  const sections = document.querySelectorAll("section[id]");
  if (!sections.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion() || !window.anime) {
    const reveals = document.querySelectorAll("[data-reveal]");
    reveals.forEach(el => el.classList.add("is-visible"));
    return;
  }

  // Pre-hide only the exact explicit targets for timelines so we don't break inner text elements
  const revealTargets = [
    '#overview .section-kicker', '#overview h2', '#overview > div > p', '#overview .surface-panel',
    '#technologies .section-kicker', '#technologies h2', '#technologies > div > p', '#technologies article',
    '#assessment .section-kicker', '#assessment h2', '#assessment > div > p', '#assessment .surface-panel', '#assessment > div > aside > div',
    '#simulator .section-kicker', '#simulator h2', '#simulator > div > p', '#simulator .surface-panel', '#simulator > div > div.space-y-5 > div',
    '#roadmap .section-kicker', '#roadmap h2', '#roadmap > div > p', '#roadmap .roadmap-step',
    'section[id]:not(#overview):not(#technologies):not(#roadmap):not(#assessment):not(#simulator) [data-reveal]'
  ].join(', ');

  document.querySelectorAll(revealTargets).forEach(el => {
    el.style.opacity = '0';
    el.classList.remove('is-visible');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const sec = entry.target;
      const id = sec.id;
      
      const tl = window.anime.timeline({
        easing: 'easeOutExpo'
      });

      if (id === "overview") {
        tl.add({
          targets: `#${id} .section-kicker, #${id} h2`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          duration: 600,
          delay: window.anime.stagger(100)
        })
        .add({
          targets: `#${id} > div > p`,
          opacity: [0, 1],
          translateX: ["-20px", "0px"],
          duration: 700
        }, '-=400')
        .add({
          targets: `#${id} .surface-panel`,
          opacity: [0, 1],
          translateY: ["30px", "0px"],
          scale: [0.95, 1],
          duration: 700,
          delay: window.anime.stagger(100)
        }, '-=500');
      } 
      else if (id === "technologies") {
        tl.add({
          targets: `#${id} .section-kicker, #${id} h2, #${id} > div > p`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          duration: 700,
          delay: window.anime.stagger(100)
        })
        .add({
          targets: `#${id} article`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          scale: [0.97, 1],
          duration: 600,
          delay: window.anime.stagger(80)
        }, '-=400');
      }
      else if (id === "roadmap") {
        tl.add({
          targets: `#${id} .section-kicker, #${id} h2, #${id} > div > p`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          duration: 600,
          delay: window.anime.stagger(100)
        })
        .add({
          targets: `#${id} .roadmap-step`,
          opacity: [0, 1],
          translateX: ["20px", "0px"],
          duration: 600,
          delay: window.anime.stagger(120)
        }, '-=400');
      }
      else if (id === "assessment") {
        tl.add({
          targets: `#${id} .section-kicker, #${id} h2, #${id} > div > p`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          duration: 700,
          delay: window.anime.stagger(100)
        })
        .add({
          targets: `#${id} .surface-panel, #${id} > div > aside > div`,
          opacity: [0, 1],
          translateY: ["30px", "0px"],
          duration: 800,
          delay: window.anime.stagger(150),
          easing: 'easeOutQuart'
        }, '-=500');
      }
      else if (id === "simulator") {
        tl.add({
          targets: `#${id} .section-kicker, #${id} h2, #${id} > div > p`,
          opacity: [0, 1],
          translateY: ["20px", "0px"],
          duration: 700,
          delay: window.anime.stagger(100)
        })
        .add({
          targets: `#${id} .surface-panel, #${id} > div > div.space-y-5 > div`,
          opacity: [0, 1],
          scale: [0.95, 1],
          translateY: ["20px", "0px"],
          duration: 700,
          delay: window.anime.stagger(150),
          easing: 'easeOutBack'
        }, '-=500');
      }
      else {
        const reveals = sec.querySelectorAll("[data-reveal]");
        if (reveals.length) {
           tl.add({
             targets: reveals,
             opacity: [0, 1],
             translateY: ["22px", "0px"],
             duration: 620,
             delay: window.anime.stagger(100)
           });
        }
      }

      observer.unobserve(sec);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -70px 0px"
  });

  sections.forEach(sec => observer.observe(sec));
}

function animateOrbs() {
  document.querySelectorAll("[data-orb]").forEach((orb, index) => {
    const distance = 18 + index * 8;
    runAnime(orb, {
      x: [0, index % 2 === 0 ? distance : -distance],
      y: [0, index % 2 === 0 ? -distance : distance],
      scale: [1, 1.08],
      duration: 7600 + index * 1100,
      alternate: true,
      loop: true,
      ease: "inOut(2)"
    });
  });
}

function setupButtonMicroInteractions() {
  document.querySelectorAll("[data-micro-button]").forEach(button => {
    button.addEventListener("mouseenter", () => {
      runAnime(button, { scale: 1.015, duration: 180, ease: "out(3)" });
    });

    button.addEventListener("mouseleave", () => {
      runAnime(button, { scale: 1, duration: 220, ease: "out(3)" });
    });
  });
}

function setupHeroDashboard() {
  const score = document.getElementById("heroReadinessScore");
  const target = score ? Number(score.dataset.countTo || 68) : 0;
  animateNumericText(score, target, 1200);

  document.querySelectorAll(".hero-bar-fill").forEach(bar => {
    const width = bar.dataset.barWidth || "0";
    bar.style.width = "0%";
    window.setTimeout(() => {
      bar.style.width = `${width}%`;
    }, 260);
  });
}

function pulseAnsweredQuestion() {
  const item = document.querySelector(".journey-stage-card");
  if (!item) return;
  runAnime(item, {
    scale: [0.992, 1],
    boxShadow: ["0 0 0 rgba(0,255,156,0)", "0 0 26px rgba(0,255,156,0.16)", "0 0 0 rgba(0,255,156,0)"],
    duration: 460,
    ease: "out(3)"
  });
}

function setupDiagnosticGlobe() {
  const canvas = document.getElementById("opsGlobe");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const focusTitle = document.getElementById("globeFocusTitle");
  const focusText = document.getElementById("globeFocusText");
  const chips = document.querySelectorAll("[data-globe-focus]");
  const motionEnabled = !prefersReducedMotion();
  const focusCopy = {
    erp: {
      title: "ERP readiness",
      text: "Process, data, people, and system dependencies mapped before rollout."
    },
    crm: {
      title: "CRM readiness",
      text: "Customer records, service workflows, sales handoffs, and adoption risks connected."
    },
    data: {
      title: "Data readiness",
      text: "Migration records, ownership, duplicates, reporting definitions, and cleanup priorities visible."
    },
    people: {
      title: "Team alignment",
      text: "Managers, operators, IT, vendors, and department owners aligned around decisions."
    }
  };

  const palette = ["#63ff8e", "#1edcff", "#9effa8", "#f5a623"];
  const nodes = [];
  const links = [];
  const anchors = [
    { id: "crm", x: 0.34, y: 0.35, size: 6, color: "#1edcff" },
    { id: "sap", x: 0.69, y: 0.18, size: 8, color: "#8dff92" },
    { id: "ops", x: 0.83, y: 0.36, size: 6, color: "#f5a623" },
    { id: "core", x: 0.52, y: 0.57, size: 5, color: "#63ff8e" }
  ];

  for (let i = 0; i < 118; i++) {
    const angle = i * 2.399963 + Math.sin(i) * 0.28;
    const radius = Math.sqrt((i + 8) / 126);
    const band = i % 4;
    nodes.push({
      x: 0.52 + Math.cos(angle) * radius * (0.34 + band * 0.018),
      y: 0.52 + Math.sin(angle) * radius * (0.29 + band * 0.012),
      size: 0.9 + ((i % 7) * 0.14),
      color: palette[band],
      phase: i * 0.37,
      layer: band
    });
  }

  nodes.forEach((node, index) => {
    for (let next = index + 1; next < nodes.length; next++) {
      const other = nodes[next];
      const dx = node.x - other.x;
      const dy = node.y - other.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 0.132 && links.length < 150 && (index + next) % 3 !== 0) {
        links.push({ from: node, to: other, strength: 1 - distance / 0.132 });
      }
    }
  });

  anchors.forEach(anchor => {
    const nearest = nodes
      .map(node => ({ node, distance: Math.hypot(node.x - anchor.x, node.y - anchor.y) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10);

    nearest.forEach(item => {
      links.push({ from: anchor, to: item.node, strength: 0.72 });
    });
  });

  const focusAccent = {
    erp: "#63ff8e",
    crm: "#1edcff",
    data: "#1edcff",
    people: "#9effa8"
  };

  let canvasWidth = 560;
  let canvasHeight = 460;
  let pointerX = 0;
  let pointerY = 0;
  let activeFocus = "erp";

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = Math.max(320, rect.width || 560);
    canvasHeight = Math.max(320, rect.height || 460);
    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!motionEnabled) draw(performance.now());
  }

  function project(point, time) {
    const phase = point.phase || 0;
    const drift = motionEnabled ? Math.sin(time * 0.00055 + phase) * 0.008 : 0;
    const sway = motionEnabled ? Math.cos(time * 0.00048 + phase) * 0.007 : 0;
    return {
      x: ((point.x + drift) * canvasWidth) + pointerX * 18,
      y: ((point.y + sway) * canvasHeight) + pointerY * 14
    };
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const centerX = canvasWidth * 0.52 + pointerX * 18;
    const centerY = canvasHeight * 0.53 + pointerY * 14;
    const accent = focusAccent[activeFocus] || focusAccent.erp;

    const glow = ctx.createRadialGradient(centerX, centerY, 12, centerX, centerY, canvasWidth * 0.44);
    glow.addColorStop(0, "rgba(99,255,142,0.18)");
    glow.addColorStop(0.45, "rgba(30,220,255,0.09)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.save();
    ctx.translate(pointerX * 10, pointerY * 8);
    for (let ring = 0; ring < 5; ring++) {
      ctx.strokeStyle = ring % 2 === 0 ? "rgba(99,255,142,0.13)" : "rgba(30,220,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(
        canvasWidth * 0.53,
        canvasHeight * 0.52,
        canvasWidth * (0.2 + ring * 0.064),
        canvasHeight * (0.095 + ring * 0.04),
        -0.52 + ring * 0.3,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();

    links.forEach(link => {
      const from = project(link.from, time);
      const to = project(link.to, time);
      const layerMatch = link.from.layer === undefined || link.from.layer === 0 || activeFocus === "data";
      const alpha = (layerMatch ? 0.2 : 0.11) * link.strength;
      const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
      gradient.addColorStop(0, `rgba(99,255,142,${alpha})`);
      gradient.addColorStop(1, `rgba(30,220,255,${alpha * 0.9})`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 0.8 + link.strength * 0.75;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    });

    nodes.forEach(node => {
      const p = project(node, time);
      const pulse = motionEnabled ? 0.72 + Math.sin(time * 0.002 + node.phase) * 0.28 : 0.86;
      const isPrimary = activeFocus === "data" ? node.layer === 1 : node.layer !== 3;
      ctx.fillStyle = isPrimary ? node.color : "rgba(216,255,233,0.32)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, node.size * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    anchors.forEach(anchor => {
      const p = project(anchor, time);
      ctx.shadowColor = anchor.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = anchor.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, anchor.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, anchor.size + 9 + Math.sin(time * 0.002 + anchor.size) * 2, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = accent === "#1edcff" ? "rgba(30,220,255,0.42)" : "rgba(99,255,142,0.38)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([10, 18]);
    ctx.lineDashOffset = motionEnabled ? -time * 0.018 : 0;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, canvasWidth * 0.32, canvasHeight * 0.24, -0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (motionEnabled) {
      window.__kovacGlobeFrame = requestAnimationFrame(draw);
    }
  }

  canvas.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.8;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.8;
  });

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      activeFocus = chip.dataset.globeFocus;
      const copy = focusCopy[activeFocus] || focusCopy.erp;
      chips.forEach(item => item.classList.toggle("active", item === chip));
      if (focusTitle) focusTitle.textContent = copy.title;
      if (focusText) focusText.textContent = copy.text;
      runAnime(".globe-hud", {
        scale: [0.96, 1],
        opacity: [0.55, 1],
        duration: 320,
        ease: "out(3)"
      });
    });
  });

  resize();
  window.addEventListener("resize", resize);
  cancelAnimationFrame(window.__kovacGlobeFrame);
  if (motionEnabled) {
    window.__kovacGlobeFrame = requestAnimationFrame(draw);
  }
}

function setupCommandCenter() {
  const nodes = document.querySelectorAll("[data-signal-node]");
  const readout = document.getElementById("signalReadout");
  const score = document.getElementById("commandSignalScore");
  if (!nodes.length) return;

  const descriptions = {
    "ERP backbone": "ERP backbone selected. Check system coverage, integrations, reporting, and migration constraints.",
    "Customer records": "Customer records selected. Validate CRM ownership, service history, sales handoffs, and support workflows.",
    "Data quality": "Data quality selected. Confirm duplicates, missing fields, record owners, reporting definitions, and cleanup work.",
    "Workflow ownership": "Workflow ownership selected. Map handoffs, approvals, exception paths, and department accountability.",
    "Team adoption": "Team adoption selected. Identify training needs, resistance points, decision rights, and escalation paths.",
    "Implementation risk": "Implementation risk selected. Connect readiness gaps to delays, migration issues, configuration rework, and budget pressure."
  };

  animateNumericText(score, 86, 1100);
  runAnime("[data-beam]", {
    strokeDashoffset: [80, 0],
    duration: 2400,
    delay: animeStagger(220),
    loop: true,
    ease: "linear"
  });
  runAnime(".signal-node", {
    scale: [1, 1.05],
    duration: 1700,
    delay: animeStagger(180),
    alternate: true,
    loop: true,
    ease: "inOut(2)"
  });

  nodes.forEach(node => {
    node.addEventListener("click", () => {
      nodes.forEach(item => item.classList.toggle("active", item === node));
      if (readout) readout.textContent = descriptions[node.dataset.signalNode] || node.dataset.signalNode;
      runAnime(readout, {
        opacity: [0.45, 1],
        y: ["8px", "0px"],
        duration: 320,
        ease: "out(3)"
      });
    });
  });
}

function setupReadinessFlow() {
  const steps = Array.from(document.querySelectorAll("[data-flow-step]"));
  const eyebrow = document.getElementById("flowDetailEyebrow");
  const title = document.getElementById("flowDetailTitle");
  const text = document.getElementById("flowDetailText");
  const metric = document.getElementById("flowDetailMetric");
  if (!steps.length) return;

  const copy = {
    question: {
      eyebrow: "Step 01",
      title: "Question",
      text: "Focused checks ask how the work actually runs today, not how the target system is supposed to work.",
      metric: "Starts with current reality"
    },
    evidence: {
      eyebrow: "Step 02",
      title: "Evidence",
      text: "Teams attach facts: workflow owners, records, approvals, handoffs, reports, integrations, and known blockers.",
      metric: "Turns opinions into context"
    },
    score: {
      eyebrow: "Step 03",
      title: "Score",
      text: "Each answer updates the readiness profile across infrastructure, operations, data, people, and customer impact.",
      metric: "Weighted by implementation risk"
    },
    risk: {
      eyebrow: "Step 04",
      title: "Risk",
      text: "KOVAC translates gaps into operational consequences such as migration cleanup, rework, delayed testing, and weak adoption.",
      metric: "Shows what can slow launch"
    },
    recommendation: {
      eyebrow: "Step 05",
      title: "Recommendation",
      text: "Findings become practical next actions for leaders, vendors, consultants, and internal owners before the project gets expensive.",
      metric: "Makes the next move explicit"
    }
  };

  let activeIndex = 0;
  let userTouched = false;

  function setActive(index) {
    activeIndex = index;
    const step = steps[activeIndex];
    const data = copy[step.dataset.flowStep] || copy.question;
    steps.forEach((item, itemIndex) => {
      const isActive = itemIndex === activeIndex;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    if (eyebrow) eyebrow.textContent = data.eyebrow;
    if (title) title.textContent = data.title;
    if (text) text.textContent = data.text;
    if (metric) metric.textContent = data.metric;
    runAnime(".flow-detail", {
      opacity: [0.62, 1],
      y: ["10px", "0px"],
      duration: 360,
      ease: "out(3)"
    });
  }

  steps.forEach((step, index) => {
    step.addEventListener("click", () => {
      userTouched = true;
      setActive(index);
    });
  });

  runAnime("[data-flow-beam]", {
    strokeDashoffset: [110, 0],
    duration: 3200,
    loop: true,
    ease: "linear"
  });

  if (!prefersReducedMotion()) {
    window.setInterval(() => {
      if (userTouched) return;
      setActive((activeIndex + 1) % steps.length);
    }, 2600);
  }
}

function setupSystemLens() {
  const buttons = Array.from(document.querySelectorAll("[data-system-lens]"));
  const title = document.getElementById("lensTitle");
  const text = document.getElementById("lensText");
  const risk = document.getElementById("lensRisk");
  const bars = Array.from(document.querySelectorAll("[data-lens-bar]"));
  const nodes = Array.from(document.querySelectorAll("[data-lens-node]"));
  if (!buttons.length) return;

  const lens = {
    erp: {
      title: "ERP rollout",
      text: "Map finance, inventory, purchasing, operations, approvals, reporting, and migration work before vendor configuration begins.",
      risk: "Highest risk: unclear ownership and inconsistent master data",
      bars: [82, 64, 58],
      nodes: ["Finance", "Inventory", "Approvals"]
    },
    crm: {
      title: "CRM rollout",
      text: "Check customer records, lead handoffs, service history, sales process discipline, and adoption pressure across customer-facing teams.",
      risk: "Highest risk: fragmented customer records and weak adoption",
      bars: [74, 69, 52],
      nodes: ["Sales", "Service", "Records"]
    },
    data: {
      title: "Data migration",
      text: "Identify record owners, source systems, duplicate cleanup, reporting definitions, retention rules, and evidence needed before migration.",
      risk: "Highest risk: unowned definitions and cleanup backlog",
      bars: [57, 76, 49],
      nodes: ["Source", "Quality", "Migration"]
    },
    people: {
      title: "People readiness",
      text: "Surface role changes, decision rights, training needs, resistance points, and overloaded owners before rollout pressure rises.",
      risk: "Highest risk: decision bottlenecks and training gaps",
      bars: [68, 61, 72],
      nodes: ["Owners", "Training", "Adoption"]
    },
    service: {
      title: "Service systems",
      text: "Trace tickets, bookings, customer communication, service-level expectations, knowledge handoffs, and support reporting.",
      risk: "Highest risk: inconsistent service flow and missing history",
      bars: [71, 55, 66],
      nodes: ["Cases", "Bookings", "Support"]
    }
  };

  let active = 0;
  let touched = false;

  function render(index) {
    active = index;
    const button = buttons[active];
    const data = lens[button.dataset.systemLens] || lens.erp;
    buttons.forEach((item, itemIndex) => {
      const isActive = itemIndex === active;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    if (title) title.textContent = data.title;
    if (text) text.textContent = data.text;
    if (risk) risk.textContent = data.risk;
    bars.forEach((bar, barIndex) => {
      const value = data.bars[barIndex] || 0;
      bar.style.width = `${value}%`;
      bar.setAttribute("aria-label", `${value}%`);
    });
    nodes.forEach((node, nodeIndex) => {
      node.textContent = data.nodes[nodeIndex] || "";
    });
    runAnime(".lens-console", {
      scale: [0.992, 1],
      duration: 360,
      ease: "out(3)"
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      touched = true;
      render(index);
    });
  });

  render(0);

  if (!prefersReducedMotion()) {
    window.setInterval(() => {
      if (touched) return;
      render((active + 1) % buttons.length);
    }, 3400);
  }
}

function setupSpotlightCards() {
  const cards = document.querySelectorAll(".surface-panel, .hero-stat");
  cards.forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      card.style.setProperty("--spotlight-opacity", "1");
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--spotlight-opacity", "0");
    });
  });
}

function setupSparkTrail() {
  if (prefersReducedMotion() || window.matchMedia("(pointer: coarse)").matches) return;
  let lastSpark = 0;
  window.addEventListener("pointermove", event => {
    const now = performance.now();
    if (now - lastSpark < 80) return;
    lastSpark = now;
    const spark = document.createElement("span");
    spark.className = "spark-particle";
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    document.body.appendChild(spark);
    runAnime(spark, {
      x: [0, (Math.random() - 0.5) * 26],
      y: [0, -18 - Math.random() * 14],
      scale: [1, 0],
      opacity: [0.75, 0],
      duration: 620,
      ease: "out(2)",
      onComplete: () => spark.remove()
    });
  }, { passive: true });
}

function setupMotionLayers() {
  const layers = document.querySelectorAll("[data-motion-layer]");
  if (!layers.length || prefersReducedMotion()) return;
  let index = 0;
  window.setInterval(() => {
    layers.forEach((layer, layerIndex) => layer.classList.toggle("active", layerIndex === index));
    runAnime(layers[index], {
      x: [0, 6, 0],
      duration: 520,
      ease: "out(3)"
    });
    index = (index + 1) % layers.length;
  }, 2100);
}

function animateNumericText(element, target, duration) {
  if (!element) return;
  const start = performance.now();
  const tick = time => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function animateQuestionPanel() {
  runAnime(".journey-stage-card", {
    opacity: [0, 1],
    y: ["12px", "0px"],
    duration: 360,
    ease: "out(3)"
  });
}

function animateActiveAnswer() {
  runAnime(".journey-answer.is-selected", {
    scale: [0.94, 1],
    duration: 260,
    ease: "out(4)"
  });
}

function animateProgressFill(fill, pct) {
  const animation = runAnime(fill, {
    width: pct + "%",
    duration: 520,
    ease: "out(3)"
  });

  if (!animation) {
    fill.style.width = pct + "%";
  }
}

function animateReportModal() {
  runAnime(".report-overlay.open .report-overlay__panel", {
    opacity: [0, 1],
    scale: [0.96, 1],
    y: ["18px", "0px"],
    duration: 360,
    ease: "out(3)"
  });

  runAnime(".score-fill, .dim-score-fill", {
    scaleX: [0, 1],
    transformOrigin: "left center",
    duration: 780,
    delay: animeStagger(60),
    ease: "out(3)"
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}

/* ── GET SCORES ──────────────────────────────── */
function getScores() {
  const scores = {};
  let weightedScore = 0;
  let maxAnsweredWeight = 0;
  let totalAnswered = 0;

  ASSESSMENT_DIMENSIONS.forEach((dim, di) => {
    let dimWeightedScore = 0;
    let dimMaxWeight = 0;
    let dimAnswered = 0;

    dim.questions.forEach((q, qi) => {
      const key = `${di}-${qi}`;
      if (answers[key] !== undefined) {
        dimAnswered++;
        dimMaxWeight += q.weight;
        maxAnsweredWeight += q.weight;
        totalAnswered++;
        if (answers[key] === 1) {
          dimWeightedScore += q.weight;
          weightedScore += q.weight;
        }
      }
    });

    const dimMaxPossible = dim.questions.reduce((s, q) => s + q.weight, 0);
    scores[dim.id] = {
      weightedScore: dimWeightedScore,
      maxAnswered: dimMaxWeight,
      maxPossible: dimMaxPossible,
      answered: dimAnswered,
      total: dim.questions.length
    };
  });

  const pct = maxAnsweredWeight > 0 ? (weightedScore / maxAnsweredWeight) * 100 : 0;
  return { scores, weightedScore, maxAnsweredWeight, totalAnswered, pct };
}

/* ── MATURITY LEVEL ──────────────────────────── */
function getMaturityLevel(pct) {
  if (pct >= 84) return { level: 5, label: "Implementation Ready", color: "#00ff9c" };
  if (pct >= 68) return { level: 4, label: "Mostly Ready", color: "#00e08a" };
  if (pct >= 48) return { level: 3, label: "Partially Ready", color: "#00c47a" };
  if (pct >= 28) return { level: 2, label: "High Risk", color: "#f5a623" };
  return { level: 1, label: "Not Ready Yet", color: "#ff6060" };
}

/* ── LOGO PULSE ──────────────────────────────── */
function triggerLogoPulse() {
  const logo = document.getElementById("headerLogo");
  const rings = document.getElementById("pulseRings");
  if (!logo || !rings) return;

  const rect = logo.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  rings.querySelectorAll(".ring").forEach(r => {
    r.style.left = cx + "px";
    r.style.top = cy + "px";
  });

  logo.classList.remove("logo-pulse");
  rings.classList.remove("rings-active");
  void logo.offsetWidth;
  logo.classList.add("logo-pulse");
  rings.classList.add("rings-active");

  setTimeout(() => {
    logo.classList.remove("logo-pulse");
    rings.classList.remove("rings-active");
  }, 2400);
}

/* ── AI ANALYSIS ─────────────────────────────── */
function getCompanyContext() {
  return {
    name: (document.getElementById("companyName")?.value || "").trim(),
    website: (document.getElementById("companyWebsite")?.value || "").trim(),
    country: (document.getElementById("companyCountry")?.value || "").trim(),
    industry: (document.getElementById("companyIndustry")?.value || "").trim(),
    allowResearch: Boolean(document.getElementById("allowResearch")?.checked)
  };
}

function buildReportPrompt({ companyContext, maturity, pct, weightedScore, maxAnsweredWeight, answeredDetails }) {
  const researchMode = companyContext.allowResearch
    ? "The user allowed online company research. Use Google Search grounding if available. Research the company using the company name, website, country, and industry. Do not invent facts. Mark anything uncertain as an assumption needing confirmation."
    : "The user did not allow online research. Do not claim to have searched the web. Use only the company context and the assessment answers provided below.";

  return `You are an expert enterprise systems readiness consultant. Analyze this organization's readiness assessment for ERP, CRM, finance, HR, inventory, service, or custom operational system implementation.

COMPANY CONTEXT:
Company name: ${companyContext.name || "Not provided"}
Website: ${companyContext.website || "Not provided"}
Country or market: ${companyContext.country || "Not provided"}
Industry: ${companyContext.industry || "Not provided"}
Online research permission: ${companyContext.allowResearch ? "Yes" : "No"}

RESEARCH INSTRUCTIONS:
${researchMode}

If research is allowed, briefly identify:
- Official company website if publicly confirmed
- Industry and main services
- Visible operational model
- Likely ERP, CRM, inventory, finance, HR, booking, customer-service, or data needs
- Public facts versus assumptions

SCORING METHODOLOGY:
This is a weighted readiness assessment. Questions are scored x1 (Basic) to x5 (Critical) based on implementation risk. The overall score reflects weighted importance, not just question count.

ASSESSMENT RESULTS:
Weighted Score: ${weightedScore}/${maxAnsweredWeight} points answered (${pct.toFixed(0)}% of answered weight)
Total Possible Score: ${MAX_SCORE} points
Readiness Level: ${maturity.label} (Level ${maturity.level}/5)

DETAILED ANSWERS:
${answeredDetails}

Write a professional, practical, human-sounding report with these sections:
1. **Company Context Preview** - include researched facts only if research was allowed; separate assumptions clearly.
2. **Executive Summary** - 2-3 sentences on the readiness position.
3. **Ready Areas** - 2-3 bullets.
4. **Critical Gaps** - 2-3 bullets.
5. **Recommended Next Actions** - 3 specific prioritized actions before vendor workshops or configuration.
6. **Questions Before System Selection** - 3 questions to ask before choosing SAP, Oracle, Microsoft Dynamics, CRM, ERP, or a custom system.
7. **Assumptions To Confirm** - list what must be verified internally.

Be specific. Avoid generic AI wording. Use the actual answers and company context. Keep the report concise but useful. Use bold for section headers.`;
}

async function callReportService(apiKey, prompt, allowResearch) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const baseBody = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.35,
      topP: 0.9,
      maxOutputTokens: 1800
    }
  };

  const bodyWithSearch = allowResearch
    ? { ...baseBody, tools: [{ google_search: {} }] }
    : baseBody;

  let response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyWithSearch)
  });

  let data = await response.json().catch(() => ({}));

  // Some API keys/models may not have Search grounding enabled. Retry without tools so the prototype still works.
  if (!response.ok && allowResearch) {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(baseBody)
    });
    data = await response.json().catch(() => ({}));
  }

  if (!response.ok || data.error) {
    throw new Error(data?.error?.message || `Report service request failed (${response.status})`);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!text) {
    throw new Error("Report service returned an empty response.");
  }

  return text;
}

/* ── REPORT ANALYSIS ─────────────────────────── */
async function analyzeWithAI() {
  const apiKey = document.getElementById("apiKey").value.trim();

  if (!apiKey) {
    showError("The demo report service is not configured.");
    return;
  }

  const { scores, weightedScore, maxAnsweredWeight, totalAnswered, pct } = getScores();

  if (totalAnswered < 10) {
    showError("Please answer at least 10 questions before generating your report.");
    return;
  }

  const companyContext = getCompanyContext();

  triggerLogoPulse();

  const btn = document.getElementById("analyzeBtn");
  btn.disabled = true;
  document.getElementById("analyzeBtnText").innerHTML = `
    <div class="loading-dots">
      <span></span><span></span><span></span>
    </div>
    ${companyContext.allowResearch ? "Researching company context..." : "Generating readiness report..."}
  `;

  const maturity = getMaturityLevel(pct);

  const answeredDetails = DIMENSIONS.map((dim, di) => {
    const s = scores[dim.id];
    const qDetails = dim.questions.map((q, qi) => {
      const key = `${di}-${qi}`;
      const ans = answers[key] !== undefined ? (answers[key] === 1 ? "YES" : "NO") : "NOT ANSWERED";
      return `  - [Weight x${q.weight}] ${q.text}: ${ans}`;
    }).join("\n");
    return `${dim.label.toUpperCase()} (weighted score: ${s.weightedScore}/${s.maxPossible}):\n${qDetails}`;
  }).join("\n\n");

  const prompt = buildReportPrompt({
    companyContext,
    maturity,
    pct,
    weightedScore,
    maxAnsweredWeight,
    answeredDetails
  });

  try {
    const aiText = await callReportService(apiKey, prompt, companyContext.allowResearch);
    showReport(maturity, pct, weightedScore, maxAnsweredWeight, scores, aiText);
  } catch (err) {
    showError("Report service unavailable: " + err.message + ". Please check the demo key, model access, and browser network permissions.");
  } finally {
    btn.disabled = false;
    document.getElementById("analyzeBtnText").innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
      Generate readiness report
    `;
  }
}

/* ── SHOW REPORT ─────────────────────────────── */
function showReport(maturity, pct, weightedScore, maxAnsweredWeight, scores, aiText) {
  const dimScoresHTML = DIMENSIONS.map(dim => {
    const s = scores[dim.id];
    const dimPct = s.maxPossible > 0 ? (s.weightedScore / s.maxPossible) * 100 : 0;
    return `
      <div class="dim-score-item">
        <div class="dim-score-name">${dim.label}</div>
        <div class="dim-score-track">
          <div class="dim-score-fill" style="width:${dimPct.toFixed(0)}%"></div>
        </div>
        <div class="dim-score-val">${s.weightedScore}/${s.maxPossible} pts</div>
      </div>
    `;
  }).join("");

  const formattedAI = escapeHTML(aiText)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- /gm, '&bull; ');

  document.getElementById("modalBody").innerHTML = `
    <div class="report-header">
      <div class="report-badge">AI-GENERATED REPORT</div>
      <div class="report-title">Enterprise Readiness Assessment</div>
      <div class="report-level">Level ${maturity.level} - ${maturity.label}</div>
    </div>

    <div class="report-score-bar">
      <div class="score-label">OVERALL READINESS SCORE</div>
      <div class="score-track">
        <div class="score-fill" style="width:${pct}%"></div>
      </div>
      <div class="score-nums">
        <span>${weightedScore}/${maxAnsweredWeight} weighted points</span>
        <span>${pct.toFixed(0)}%</span>
      </div>
    </div>

    <div class="report-dim-scores">${dimScoresHTML}</div>

    <div class="report-ai-content">${formattedAI}</div>
  `;

  document.getElementById("reportModal").classList.add("open");
  animateReportModal();
  triggerLogoPulse();
}

/* ── SHOW ERROR ──────────────────────────────── */
function showError(msg) {
  const modalBody = document.getElementById("modalBody");
  const modal = document.getElementById("reportModal");
  if (!modalBody || !modal) return;

  modalBody.innerHTML = `
    <div style="text-align:center;padding:20px;">
      <div style="font-family:var(--font-mono);font-size:12px;letter-spacing:0.18em;color:var(--cyan);margin-bottom:16px;">PROTOTYPE NOTICE</div>
      <div style="font-family:var(--font-display);font-size:20px;color:var(--text);margin-bottom:12px;">Something went wrong</div>
      <div style="font-size:14px;color:var(--text-dim);line-height:1.6;">${escapeHTML(msg)}</div>
    </div>
  `;
  modal.classList.add("open");
  animateReportModal();
}

/* ── CLOSE MODAL ─────────────────────────────── */
function closeModal() {
  const modal = document.getElementById("reportModal");
  if (modal) modal.classList.remove("open");
}

/* ── SCROLL HELPER ───────────────────────────── */
function getCompanyContext() {
  return {
    name: companyContextState.name.trim(),
    website: companyContextState.website.trim(),
    country: companyContextState.country.trim(),
    industry: companyContextState.industry.trim(),
    allowResearch: Boolean(companyContextState.allowResearch)
  };
}

function getDemoReportConfig() {
  const config = window.KOVAC_DEMO_CONFIG || {};
  return {
    reportApiKey: String(config.reportApiKey || "").trim(),
    reportModel: String(config.reportModel || "gemini-2.0-flash").trim()
  };
}

function buildReportPrompt({ companyContext, maturity, pct, weightedScore, maxAnsweredWeight, answeredDetails }) {
  const researchMode = companyContext.allowResearch
    ? "Online company research is allowed. Use public information only. Mark uncertain details as assumptions to confirm."
    : "Online company research is not allowed. Use only the provided company context and the assessment answers.";

  return `You are an enterprise systems readiness consultant. Create a practical readiness report from this assessment.

Rules:
- Do not mention AI models, providers, or internal tooling.
- Do not invent company facts.
- Keep the tone executive-ready, specific, and concise.
- Return valid JSON only with these keys:
  company_context_preview
  executive_summary
  ready_areas
  critical_gaps
  next_actions
  system_selection_questions
  assumptions_to_confirm
- The array values should be short strings.

COMPANY CONTEXT:
Company name: ${companyContext.name || "Not provided"}
Website: ${companyContext.website || "Not provided"}
Country or market: ${companyContext.country || "Not provided"}
Industry: ${companyContext.industry || "Not provided"}
Online research permission: ${companyContext.allowResearch ? "Yes" : "No"}

RESEARCH INSTRUCTIONS:
${researchMode}

SCORING METHODOLOGY:
This is a weighted readiness assessment. Questions are scored x1 (Basic) to x5 (Critical) based on implementation risk.

ASSESSMENT RESULTS:
Weighted Score: ${weightedScore}/${maxAnsweredWeight} points answered (${pct.toFixed(0)}% of answered weight)
Total Possible Score: ${ASSESSMENT_MAX_SCORE} points
Readiness Level: ${maturity.label} (Level ${maturity.level}/5)

DETAILED ANSWERS:
${answeredDetails}

Return JSON only.`;
}

function extractResponseText(data) {
  return data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim() || "";
}

function parseStructuredJson(text) {
  const cleaned = String(text || "")
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw error;
  }
}

async function callReportService(apiKey, prompt, allowResearch) {
  const config = getDemoReportConfig();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.reportModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const baseBody = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.3,
      topP: 0.9,
      maxOutputTokens: 2200,
      responseMimeType: "application/json"
    }
  };

  const searchBody = allowResearch ? { ...baseBody, tools: [{ google_search: {} }] } : baseBody;

  let response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(searchBody)
  });

  let data = await response.json().catch(() => ({}));

  if (!response.ok && allowResearch) {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(baseBody)
    });
    data = await response.json().catch(() => ({}));
  }

  if (!response.ok || data.error) {
    throw new Error(data?.error?.message || `Report service request failed (${response.status})`);
  }

  const text = extractResponseText(data);
  if (!text) {
    throw new Error("Report service returned an empty response.");
  }

  return parseStructuredJson(text);
}

function initializeReportOverlay() {
  const overlay = document.getElementById("reportOverlay");
  if (!overlay) return;

  overlay.addEventListener("click", event => {
    if (event.target.closest("[data-report-close]")) {
      closeReportOverlay();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && reportOverlayOpen) {
      closeReportOverlay();
    }
  });
}

function openReportOverlay(content) {
  const overlay = document.getElementById("reportOverlay");
  const body = document.getElementById("reportBody");
  if (!overlay || !body) return;

  body.innerHTML = content;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("report-open");
  reportOverlayOpen = true;
  animateReportModal();
}

function closeReportOverlay() {
  const overlay = document.getElementById("reportOverlay");
  if (!overlay) return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("report-open");
  reportOverlayOpen = false;
}

function renderLoadingState(message) {
  openReportOverlay(`
    <div class="report-state">
      <div class="report-state__spinner loading-dots"><span></span><span></span><span></span></div>
      <h3>Preparing report</h3>
      <p>${escapeHTML(message)}</p>
    </div>
  `);
}

function showError(msg, developerNote = "") {
  const developerBlock = developerNote
    ? `<div class="report-state__developer">${escapeHTML(developerNote)}</div>`
    : "";

  openReportOverlay(`
    <div class="report-state">
      <span class="report-state__eyebrow">Report unavailable</span>
      <h3>Unable to generate the readiness report.</h3>
      <p>${escapeHTML(msg)}</p>
      ${developerBlock}
    </div>
  `);
}

window.submitApiKeyAndAnalyze = function() {
  const input = document.getElementById("geminiApiKeyInput");
  if (input && input.value.trim()) {
    window.KOVAC_DEMO_CONFIG = window.KOVAC_DEMO_CONFIG || {};
    window.KOVAC_DEMO_CONFIG.reportApiKey = input.value.trim();
    // Close overlay briefly or just immediately run analyze
    analyzeWithAI();
  } else {
    input.style.borderColor = "red";
  }
};

async function analyzeWithAI() {
  const config = getDemoReportConfig();
  const { scores, weightedScore, maxAnsweredWeight, totalAnswered, pct } = getScores();

  if (!config.reportApiKey || config.reportApiKey === "PASTE_KEY_HERE") {
    openReportOverlay(`
      <div class="report-state">
        <span class="report-state__eyebrow" style="color: var(--cyan);">API Required</span>
        <h3 style="margin-bottom: 0.5rem;">Gemini API Key Needed</h3>
        <p style="margin-bottom: 1.5rem; text-wrap: balance;">To generate the final readiness report, please provide a Gemini API key. This key runs locally in your browser and is not uploaded anywhere.</p>
        <div style="width: 100%; max-width: 400px; margin: 0 auto; text-align: left;">
          <input type="password" id="geminiApiKeyInput" placeholder="AIzaSy..." style="width: 100%; padding: 0.85rem; border-radius: 0.5rem; border: 1px solid var(--border-bright); background: rgba(0,0,0,0.4); color: white; margin-bottom: 1rem; font-family: var(--font-mono); outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--green)'" onblur="this.style.borderColor='var(--border-bright)'" />
          <button type="button" class="cta-primary" onclick="submitApiKeyAndAnalyze()" style="width: 100%; min-height: 3.5rem; border-radius: 0.5rem; background: linear-gradient(135deg, #7dff9f 0%, #5effc7 58%, #6ef0ff 100%); color: black; font-weight: 700; cursor: pointer; border: none;">
            Save & Generate Report
          </button>
        </div>
        <p style="margin-top: 1.5rem; font-size: 0.85rem; color: var(--text-dim);">
          Need an API key? <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color: var(--green); text-decoration: underline;">Get yours from Google AI Studio</a>.
        </p>
      </div>
    `);
    return;
  }

  if (totalAnswered < ASSESSMENT_FLOW.length) {
    showError("Finish the full assessment before generating the readiness report.");
    return;
  }

  const companyContext = getCompanyContext();
  const maturity = getMaturityLevel(pct);
  const btn = document.getElementById("analyzeBtn");
  const buttonText = document.getElementById("analyzeBtnText");

  triggerLogoPulse();

  if (btn) btn.disabled = true;
  if (buttonText) {
    buttonText.innerHTML = `
      <div class="loading-dots">
        <span></span><span></span><span></span>
      </div>
      ${companyContext.allowResearch ? "Researching company context..." : "Generating readiness report..."}
    `;
  }

  renderLoadingState(companyContext.allowResearch
    ? "Public company context is being gathered before the readiness report is written."
    : "The readiness report is being generated from the completed assessment.");

  const answeredDetails = ASSESSMENT_DIMENSIONS.map((dimension, dimIndex) => {
    const score = scores[dimension.id];
    const questionLines = dimension.questions.map((question, questionIndex) => {
      const key = `${dimIndex}-${questionIndex}`;
      const answer = answers[key] !== undefined ? (answers[key] === 1 ? "YES" : "NO") : "NOT ANSWERED";
      return `- [Weight x${question.weight}] ${question.prompt}: ${answer}`;
    }).join("\n");
    return `${dimension.label.toUpperCase()} (weighted score: ${score.weightedScore}/${score.maxPossible}):\n${questionLines}`;
  }).join("\n\n");

  try {
    const report = await callReportService(config.reportApiKey, buildReportPrompt({
      companyContext,
      maturity,
      pct,
      weightedScore,
      maxAnsweredWeight,
      answeredDetails
    }), companyContext.allowResearch);

    showReport(maturity, pct, weightedScore, maxAnsweredWeight, scores, report);
  } catch (error) {
    showError(
      "The report service is currently unavailable. Please try again once network access and demo configuration are confirmed.",
      error.message
    );
  } finally {
    if (btn) btn.disabled = false;
    if (buttonText) {
      buttonText.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M12 1V4"></path>
          <path d="M12 20V23"></path>
          <path d="M4.22 4.22L6.34 6.34"></path>
          <path d="M17.66 17.66L19.78 19.78"></path>
          <path d="M1 12H4"></path>
          <path d="M20 12H23"></path>
          <path d="M4.22 19.78L6.34 17.66"></path>
          <path d="M17.66 6.34L19.78 4.22"></path>
        </svg>
        Generate readiness report
      `;
    }
  }
}

function generateReadinessReport() {
  return analyzeWithAI();
}

function renderReportSection(key, value) {
  const title = REPORT_SECTION_COPY[key] || key;
  if (Array.isArray(value)) {
    return `
      <section class="report-section-card">
        <h3>${escapeHTML(title)}</h3>
        <ul>
          ${value.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
        </ul>
      </section>
    `;
  }

  return `
    <section class="report-section-card">
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(String(value || "")).replace(/\n/g, "<br>")}</p>
    </section>
  `;
}

function showReport(maturity, pct, weightedScore, maxAnsweredWeight, scores, report) {
  const dimScoresHTML = ASSESSMENT_DIMENSIONS.map(dimension => {
    const score = scores[dimension.id];
    const dimPct = score.maxPossible > 0 ? (score.weightedScore / score.maxPossible) * 100 : 0;
    return `
      <div class="dim-score-item">
        <div class="dim-score-name">${escapeHTML(dimension.label)}</div>
        <div class="dim-score-track">
          <div class="dim-score-fill" style="width:${dimPct.toFixed(0)}%"></div>
        </div>
        <div class="dim-score-val">${score.weightedScore}/${score.maxPossible} pts</div>
      </div>
    `;
  }).join("");

  const sections = [
    "company_context_preview",
    "executive_summary",
    "ready_areas",
    "critical_gaps",
    "next_actions",
    "system_selection_questions",
    "assumptions_to_confirm"
  ].map(key => renderReportSection(key, report[key])).join("");

  openReportOverlay(`
    <div class="report-sheet">
      <div class="report-header">
        <div class="report-badge">Enterprise readiness report</div>
        <div class="report-title">Enterprise readiness assessment</div>
        <div class="report-level">Level ${maturity.level} - ${escapeHTML(maturity.label)}</div>
      </div>
      <div class="report-score-bar">
        <div class="score-label">Overall readiness score</div>
        <div class="score-track">
          <div class="score-fill" style="width:${pct}%"></div>
        </div>
        <div class="score-nums">
          <span>${weightedScore}/${maxAnsweredWeight} weighted points</span>
          <span>${pct.toFixed(0)}%</span>
        </div>
      </div>
      <div class="report-dim-scores">${dimScoresHTML}</div>
      <div class="report-grid">${sections}</div>
    </div>
  `);

  triggerLogoPulse();
}

function closeModal() {
  closeReportOverlay();
}

function scrollAssessment() {
  const assessment = document.getElementById("assessment");
  if (assessment) assessment.scrollIntoView({ behavior: "smooth" });
}

/* ── KPI SIMULATOR ───────────────────────────── */
function updateSim() {
  const simResults = document.getElementById("simResults");
  const cost = parseFloat(document.getElementById("cost").value) || 0;
  const delivery = parseFloat(document.getElementById("delivery").value) || 0;
  const inventoryVal = parseFloat(document.getElementById("inventory").value) || 0;
  const employees = parseFloat(document.getElementById("employees").value) || 0;

  if (!simResults) return;

  if (!cost && !delivery && !inventoryVal && !employees) {
    simResults.innerHTML = `
      <div class="sim-placeholder">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 17L9 11L13 15L21 7"></path>
          <path d="M14 7H21V14"></path>
        </svg>
        <p>Enter current figures to preview how readiness work can reduce rework, cycle time, data cleanup pressure, and adoption drag.</p>
      </div>
    `;
    return;
  }

  const newCost = cost * 0.75;
  const costSaving = cost - newCost;
  const newDelivery = delivery * 0.62;
  const newInventory = inventoryVal * 0.82;
  const inventorySaving = inventoryVal - newInventory;
  const productivityGain = employees * 12000; // avg $12k/employee productivity gain

  const fmt = (n) => n >= 1000000
    ? "$" + (n / 1000000).toFixed(2) + "M"
    : n >= 1000
      ? "$" + (n / 1000).toFixed(0) + "K"
      : "$" + n.toFixed(0);

  const results = [];

  if (cost) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">PROJECTED REWORK EXPOSURE</div>
        <div class="sim-result-value">${fmt(newCost)}</div>
        <div class="sim-result-sub">Potentially avoid ${fmt(costSaving)} in preventable project drag (-25%)</div>
      </div>
    `);
  }

  if (delivery) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">PROJECTED DECISION CYCLE</div>
        <div class="sim-result-value">${newDelivery.toFixed(1)} days</div>
        <div class="sim-result-sub">${(delivery - newDelivery).toFixed(1)} days faster when ownership is clearer (-38%)</div>
      </div>
    `);
  }

  if (inventoryVal) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">MIGRATION CLEANUP LOAD</div>
        <div class="sim-result-value">${fmt(newInventory)}</div>
        <div class="sim-result-sub">Reduce estimated cleanup pressure by ${fmt(inventorySaving)} (-18%)</div>
      </div>
    `);
  }

  if (employees) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">ADOPTION CAPACITY GAIN</div>
        <div class="sim-result-value">${fmt(productivityGain)}</div>
        <div class="sim-result-sub">Directional value when role clarity and training reduce friction</div>
      </div>
    `);
  }

  simResults.innerHTML = results
    .map((html, index) => index < results.length - 1 ? html + '<div class="sim-divider"></div>' : html)
    .join("");

  animateSimResults();
}

function animateSimResults() {
  runAnime("#simResults .sim-result-item", {
    opacity: [0, 1],
    x: ["10px", "0px"],
    duration: 320,
    delay: animeStagger(45),
    ease: "out(3)"
  });
}
