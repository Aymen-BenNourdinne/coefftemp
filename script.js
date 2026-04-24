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
  renderQuestions(0);
  updateProgress();
});

/* ── RENDER QUESTIONS ────────────────────────── */
function renderQuestions(dimIndex) {
  const panel = document.getElementById("questionsPanel");
  const dim = DIMENSIONS[dimIndex];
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
        <button class="q-btn ${val === 1 ? 'yes-active' : ''}" onclick="setAnswer(${dimIndex}, ${i}, 1)">YES</button>
        <div class="q-divider"></div>
        <button class="q-btn ${val === 0 ? 'no-active' : ''}" onclick="setAnswer(${dimIndex}, ${i}, 0)">NO</button>
      </div>
    `;
    panel.appendChild(item);
  });
}

/* ── SET ANSWER ──────────────────────────────── */
function setAnswer(dimIndex, qIndex, value) {
  const key = `${dimIndex}-${qIndex}`;
  answers[key] = value;
  renderQuestions(dimIndex);
  updateProgress();
}

/* ── SWITCH DIMENSION ────────────────────────── */
function switchDim(index) {
  currentDim = index;
  document.querySelectorAll(".dim-tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === index);
  });
  renderQuestions(index);
}

/* ── PROGRESS ────────────────────────────────── */
function updateProgress() {
  const total = DIMENSIONS.length * 5;
  const answered = Object.keys(answers).length;
  const pct = (answered / total) * 100;
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressLabel").textContent = `${answered} / ${total} answered`;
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
    showError("Please enter your Anthropic API key to generate your AI report.");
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
    Generating AI Report...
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
      Generate AI Report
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

  const formattedAI = aiText
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- /gm, '• ');

  document.getElementById("modalBody").innerHTML = `
    <div class="report-header">
      <div class="report-badge">AI-GENERATED REPORT</div>
      <div class="report-title">Digital Maturity Assessment</div>
      <div class="report-level">Level ${maturity.level} — ${maturity.label}</div>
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
  triggerLogoPulse();
}

/* ── SHOW ERROR ──────────────────────────────── */
function showError(msg) {
  document.getElementById("modalBody").innerHTML = `
    <div style="text-align:center;padding:20px;">
      <div style="font-size:32px;margin-bottom:16px;">⚠</div>
      <div style="font-family:var(--font-display);font-size:20px;color:var(--text);margin-bottom:12px;">Something went wrong</div>
      <div style="font-size:14px;color:var(--text-dim);line-height:1.6;">${msg}</div>
    </div>
  `;
  document.getElementById("reportModal").classList.add("open");
}

/* ── CLOSE MODAL ─────────────────────────────── */
function closeModal() {
  document.getElementById("reportModal").classList.remove("open");
}

/* ── SCROLL HELPER ───────────────────────────── */
function scrollAssessment() {
  document.getElementById("assessment").scrollIntoView({ behavior: "smooth" });
}

/* ── KPI SIMULATOR ───────────────────────────── */
function updateSim() {
  const cost = parseFloat(document.getElementById("cost").value) || 0;
  const delivery = parseFloat(document.getElementById("delivery").value) || 0;
  const inventoryVal = parseFloat(document.getElementById("inventory").value) || 0;
  const employees = parseFloat(document.getElementById("employees").value) || 0;

  if (!cost && !delivery && !inventoryVal && !employees) return;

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

  document.getElementById("simResults").innerHTML = `
    ${cost ? `
    <div class="sim-result-item">
      <div class="sim-result-label">PROJECTED LOGISTICS COST</div>
      <div class="sim-result-value">${fmt(newCost)}</div>
      <div class="sim-result-sub">↓ Save ${fmt(costSaving)} / year (−25%)</div>
    </div>
    <div class="sim-divider"></div>` : ""}

    ${delivery ? `
    <div class="sim-result-item">
      <div class="sim-result-label">PROJECTED DELIVERY TIME</div>
      <div class="sim-result-value">${newDelivery.toFixed(1)} days</div>
      <div class="sim-result-sub">↓ ${(delivery - newDelivery).toFixed(1)} days faster (−38%)</div>
    </div>
    <div class="sim-divider"></div>` : ""}

    ${inventoryVal ? `
    <div class="sim-result-item">
      <div class="sim-result-label">OPTIMIZED INVENTORY VALUE</div>
      <div class="sim-result-value">${fmt(newInventory)}</div>
      <div class="sim-result-sub">↓ Free up ${fmt(inventorySaving)} in working capital (−18%)</div>
    </div>
    <div class="sim-divider"></div>` : ""}

    ${employees ? `
    <div class="sim-result-item">
      <div class="sim-result-label">ESTIMATED PRODUCTIVITY GAIN</div>
      <div class="sim-result-value">${fmt(productivityGain)}</div>
      <div class="sim-result-sub">↑ ~$12,000 value per employee annually</div>
    </div>` : ""}
  `;
}
