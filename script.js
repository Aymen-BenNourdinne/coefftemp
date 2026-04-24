/* ═══════════════════════════════════════════════
   KOVAC — script.js v2.0
   AI-Powered Digital Maturity Assessment
═══════════════════════════════════════════════ */

/* ── ASSESSMENT QUESTIONS WITH WEIGHTS ───────── */
/*
   Weight scale (strategic impact on digital maturity):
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
      { text: "Does your organization use an ERP system (SAP, Oracle, Microsoft Dynamics, etc.)?", weight: 5 },
      { text: "Is your IT infrastructure hosted on cloud platforms (AWS, Azure, Google Cloud)?",    weight: 4 },
      { text: "Do your supply chain systems integrate with external partner platforms via APIs?",   weight: 4 },
      { text: "Does your organization have a dedicated cybersecurity policy for digital assets?",   weight: 3 },
      { text: "Are your core logistics systems accessible remotely by authorized employees?",       weight: 2 }
    ]
  },
  {
    id: "operations",
    label: "Operations",
    questions: [
      { text: "Is your warehouse inventory management fully digitalized (no paper-based tracking)?",         weight: 5 },
      { text: "Is real-time logistics and shipment tracking available across your supply chain?",             weight: 4 },
      { text: "Do you use automated systems for purchase order generation and approval?",                     weight: 3 },
      { text: "Are your warehouse operations supported by automation technologies (robotics, conveyors)?",    weight: 4 },
      { text: "Do you use digital tools for supplier relationship management?",                               weight: 2 }
    ]
  },
  {
    id: "data",
    label: "Data & AI",
    questions: [
      { text: "Do you use predictive analytics or AI models for demand forecasting?",              weight: 5 },
      { text: "Is there a centralized data dashboard for supply chain KPI monitoring?",            weight: 4 },
      { text: "Does your organization collect and analyze supply chain performance data regularly?",weight: 4 },
      { text: "Does your organization use machine learning for route or inventory optimization?",  weight: 4 },
      { text: "Do you leverage big data tools for strategic supply chain decision-making?",        weight: 2 }
    ]
  },
  {
    id: "people",
    label: "People",
    questions: [
      { text: "Is there a documented digital transformation strategy approved by senior leadership?", weight: 5 },
      { text: "Does your organization have dedicated roles for digital transformation leadership?",   weight: 4 },
      { text: "Has your workforce received formal digital skills training in the past 12 months?",    weight: 3 },
      { text: "Do employees actively use digital collaboration tools (Teams, Slack, etc.) daily?",   weight: 2 },
      { text: "Does your organization foster a culture of continuous digital innovation?",            weight: 1 }
    ]
  },
  {
    id: "customer",
    label: "Customer",
    questions: [
      { text: "Can your customers track their orders in real time through a digital portal or app?",       weight: 5 },
      { text: "Has digital transformation measurably improved your customer experience in the past year?", weight: 4 },
      { text: "Does your organization offer digital self-service options for order management?",           weight: 3 },
      { text: "Do you use digital channels as the primary method for customer communication?",             weight: 3 },
      { text: "Are customer satisfaction metrics collected and analyzed digitally?",                       weight: 2 }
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
  renderQuestions(0);
  updateProgress(false);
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

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getAnimeApi() {
  return window.anime && typeof window.anime.animate === "function" ? window.anime : null;
}

function animeStagger(value) {
  const animeApi = getAnimeApi();
  return animeApi && typeof animeApi.stagger === "function" ? animeApi.stagger(value) : 0;
}

function runAnime(targets, params) {
  const animeApi = getAnimeApi();
  if (!animeApi || prefersReducedMotion()) return null;
  return animeApi.animate(targets, params);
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
  revealHero();
  setupScrollReveals();
  animateOrbs();
  setupButtonMicroInteractions();
}

function revealHero() {
  const targets = document.querySelectorAll("[data-hero-copy], [data-hero-panel], [data-hero-stat], [data-hero-proof]");
  if (!targets.length) return;

  const animation = runAnime(targets, {
    opacity: [0, 1],
    y: ["24px", "0px"],
    duration: 820,
    delay: animeStagger(80),
    ease: "out(3)",
    onComplete: () => targets.forEach(el => el.classList.add("is-visible"))
  });

  if (!animation) {
    targets.forEach(el => el.classList.add("is-visible"));
  }
}

function setupScrollReveals() {
  const revealItems = document.querySelectorAll("[data-reveal]");
  if (!revealItems.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    revealItems.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      runAnime(entry.target, {
        opacity: [0, 1],
        y: ["22px", "0px"],
        duration: 620,
        ease: "out(3)"
      });
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -70px 0px"
  });

  revealItems.forEach(el => observer.observe(el));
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

function animateQuestionPanel() {
  runAnime(".question-item", {
    opacity: [0, 1],
    y: ["12px", "0px"],
    duration: 360,
    delay: animeStagger(45),
    ease: "out(3)"
  });
}

function animateActiveAnswer() {
  runAnime(".q-btn.yes-active, .q-btn.no-active", {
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
  runAnime(".modal.open .modal-content", {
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

  DIMENSIONS.forEach((dim, di) => {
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
  if (pct >= 84) return { level: 5, label: "Digital Leader", color: "#00ff9c" };
  if (pct >= 68) return { level: 4, label: "Advanced Digital Enterprise", color: "#00e08a" };
  if (pct >= 48) return { level: 3, label: "Developing Digital Enterprise", color: "#00c47a" };
  if (pct >= 28) return { level: 2, label: "Early Adopter", color: "#f5a623" };
  return { level: 1, label: "Traditional Enterprise", color: "#ff6060" };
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
async function analyzeWithAI() {
  const apiKey = document.getElementById("apiKey").value.trim();

  if (!apiKey) {
    showError("Please enter a prototype Anthropic API key to generate the report.");
    return;
  }

  const { scores, weightedScore, maxAnsweredWeight, totalAnswered, pct } = getScores();

  if (totalAnswered < 10) {
    showError("Please answer at least 10 questions before generating your report.");
    return;
  }

  triggerLogoPulse();

  const btn = document.getElementById("analyzeBtn");
  btn.disabled = true;
  document.getElementById("analyzeBtnText").innerHTML = `
    <div class="loading-dots">
      <span></span><span></span><span></span>
    </div>
    Generating prototype report...
  `;

  const maturity = getMaturityLevel(pct);

  // Build prompt with weights context
  const answeredDetails = DIMENSIONS.map((dim, di) => {
    const s = scores[dim.id];
    const qDetails = dim.questions.map((q, qi) => {
      const key = `${di}-${qi}`;
      const ans = answers[key] !== undefined ? (answers[key] === 1 ? "YES" : "NO") : "NOT ANSWERED";
      return `  - [Weight x${q.weight}] ${q.text}: ${ans}`;
    }).join("\n");
    return `${dim.label.toUpperCase()} (weighted score: ${s.weightedScore}/${s.maxPossible}):\n${qDetails}`;
  }).join("\n\n");

  const prompt = `You are an expert supply chain digital transformation consultant. Analyze this enterprise's digital maturity assessment and provide a concise, strategic, and actionable report.

SCORING METHODOLOGY: This is a weighted assessment. Questions are scored x1 (Basic) to x5 (Critical) based on their strategic impact. The overall score reflects weighted importance, not just question count.

ASSESSMENT RESULTS:
Weighted Score: ${weightedScore}/${maxAnsweredWeight} points answered (${pct.toFixed(0)}% of answered weight)
Total Possible Score: ${MAX_SCORE} points
Maturity Level: ${maturity.label} (Level ${maturity.level}/5)

DETAILED ANSWERS:
${answeredDetails}

Write a professional report with these sections:
1. **Executive Summary** (2-3 sentences on overall digital position)
2. **Key Strengths** (2-3 bullet points of what they're doing well)
3. **Critical Gaps** (2-3 bullet points of the most urgent weaknesses)
4. **Strategic Recommendations** (3 specific, prioritized actions to take in the next 12 months)
5. **Competitive Outlook** (1 sentence on where they stand vs industry peers)

Be specific, data-driven, and use the actual answers to give personalized insights. Keep it concise but impactful. Use bold for section headers.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || "API error");
    }

    const aiText = data.content[0].text;
    showReport(maturity, pct, weightedScore, maxAnsweredWeight, scores, aiText);

  } catch (err) {
    showError("API Error: " + err.message + ". Please check your API key and try again.");
  } finally {
    btn.disabled = false;
    document.getElementById("analyzeBtnText").innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
      Generate prototype report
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
      <div class="report-title">Digital Maturity Assessment</div>
      <div class="report-level">Level ${maturity.level} - ${maturity.label}</div>
    </div>

    <div class="report-score-bar">
      <div class="score-label">OVERALL DIGITAL MATURITY SCORE</div>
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
        <p>Enter your current figures to preview potential digital transformation impact on cost, lead time, inventory, and workforce productivity.</p>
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
        <div class="sim-result-label">PROJECTED LOGISTICS COST</div>
        <div class="sim-result-value">${fmt(newCost)}</div>
        <div class="sim-result-sub">Save ${fmt(costSaving)} / year (-25%)</div>
      </div>
    `);
  }

  if (delivery) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">PROJECTED DELIVERY TIME</div>
        <div class="sim-result-value">${newDelivery.toFixed(1)} days</div>
        <div class="sim-result-sub">${(delivery - newDelivery).toFixed(1)} days faster (-38%)</div>
      </div>
    `);
  }

  if (inventoryVal) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">OPTIMIZED INVENTORY VALUE</div>
        <div class="sim-result-value">${fmt(newInventory)}</div>
        <div class="sim-result-sub">Free up ${fmt(inventorySaving)} in working capital (-18%)</div>
      </div>
    `);
  }

  if (employees) {
    results.push(`
      <div class="sim-result-item">
        <div class="sim-result-label">ESTIMATED PRODUCTIVITY GAIN</div>
        <div class="sim-result-value">${fmt(productivityGain)}</div>
        <div class="sim-result-sub">About $12,000 value per employee annually</div>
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
