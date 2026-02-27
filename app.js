(function () {
  const STORAGE_KEY = "ci-weekly-last-cycle";

  const form = document.getElementById("cycle-form");
  const competitorList = document.getElementById("competitor-list");
  const template = document.getElementById("competitor-template");
  const addCompetitorButton = document.getElementById("add-competitor");
  const cycleStatus = document.getElementById("cycle-status");
  const copyButton = document.getElementById("copy-report");

  const executiveSummary = document.getElementById("executive-summary");
  const competitorBreakdown = document.getElementById("competitor-breakdown");
  const threatRanking = document.getElementById("threat-ranking");
  const strategicRecommendations = document.getElementById("strategic-recommendations");
  const appendixSources = document.getElementById("appendix-sources");
  const matrixLines = document.getElementById("matrix-lines");
  const matrixPoints = document.getElementById("matrix-points");

  let previousCycle = loadPreviousCycle();
  let lastReportMarkdown = "";

  const defaultCompetitors = [
    {
      name: "ApexSignal",
      productChanges: "Released AI forecasting studio and switched enterprise contracts to usage-based pricing.",
      hiringSignals: "Opened 12 enterprise security engineering roles and 5 pricing strategy roles.",
      trafficTrend: "Developer docs traffic up and enterprise webinar signups accelerated.",
      sentiment: "improving",
      strategicMoves: "Partnership with a top CRM vendor for embedded analytics distribution.",
      positioningShift: "Shifted messaging from speed to enterprise reliability and governance.",
      intent: "Expand enterprise land-and-expand motion while reducing win-rate risk on security objections.",
      impact: "Directly pressures our enterprise conversion and governance narrative in active pipeline.",
      threat: 4,
      trend: "rising",
      currentX: 35,
      currentY: 45,
      previousX: 20,
      previousY: 30,
      sources:
        "https://apexsignal.com/pricing\nhttps://apexsignal.com/blog\nhttps://careers.apexsignal.com"
    },
    {
      name: "NorthMetric",
      productChanges: "Deprecated legacy dashboard SKU and introduced streamlined team plan.",
      hiringSignals: "Growth concentrated in mid-market account executives and customer success.",
      trafficTrend: "Stable traffic with stronger engagement in self-serve onboarding content.",
      sentiment: "stable",
      strategicMoves: "Announced alliance with implementation partners to speed migrations.",
      positioningShift: "Messaging pivoted toward total cost of ownership and lower switching friction.",
      intent: "Use aggressive migration framing to win price-sensitive replacements.",
      impact: "Raises churn risk in our mid-market segment if migration support remains weak.",
      threat: 3,
      trend: "stable",
      currentX: 55,
      currentY: 10,
      previousX: 48,
      previousY: 8,
      sources:
        "https://northmetric.com/changelog\nhttps://northmetric.com/partners\nhttps://www.linkedin.com/company/northmetric/jobs/"
    },
    {
      name: "VectorPulse",
      productChanges: "Launched AI copilot beta but delayed SOC2 roadmap milestone.",
      hiringSignals: "Paused platform hiring and increased field marketing and demand generation roles.",
      trafficTrend: "Social engagement up, but review volume slowed and support complaints increased.",
      sentiment: "deteriorating",
      strategicMoves: "Executive leadership change in product and expanded regional channel pilots.",
      positioningShift: "Positioning moved toward speed-of-deployment promises over technical depth.",
      intent: "Defend top-of-funnel growth while buying time on core platform maturity.",
      impact: "Creates opening to win quality-focused accounts with reliability and trust positioning.",
      threat: 2,
      trend: "declining",
      currentX: 25,
      currentY: -5,
      previousX: 28,
      previousY: 12,
      sources:
        "https://vectorpulse.ai/newsroom\nhttps://vectorpulse.ai/reviews\nhttps://vectorpulse.ai/careers"
    }
  ];

  boot();

  function boot() {
    document.getElementById("cycle-date").valueAsDate = new Date();

    if (previousCycle && Array.isArray(previousCycle.competitors) && previousCycle.competitors.length > 0) {
      hydrateFromPrevious(previousCycle);
      cycleStatus.textContent =
        "Loaded prior cycle context from local storage. Generate to compare this cycle against last cycle.";
    } else {
      seedFromDefaults();
    }

    addCompetitorButton.addEventListener("click", () => {
      addCompetitorCard();
      refreshRemoveButtons();
    });

    competitorList.addEventListener("input", onCompetitorInput);
    competitorList.addEventListener("click", onCompetitorAction);
    form.addEventListener("submit", onGenerateReport);
    copyButton.addEventListener("click", copyMarkdown);

    renderEmptyState();
  }

  function seedFromDefaults() {
    defaultCompetitors.forEach((entry) => addCompetitorCard(entry));
    refreshRemoveButtons();
  }

  function hydrateFromPrevious(cycle) {
    const company = document.getElementById("company-name");
    const desc = document.getElementById("company-desc");
    const industry = document.getElementById("industry");
    const priorities = document.getElementById("priorities");

    company.value = cycle.company || "";
    desc.value = cycle.companyDescription || "";
    industry.value = cycle.industry || "";
    priorities.value = (cycle.priorities || []).join(", ");

    competitorList.innerHTML = "";
    cycle.competitors.forEach((entry) => addCompetitorCard(entry));
    refreshRemoveButtons();
  }

  function addCompetitorCard(values = {}) {
    const node = template.content.firstElementChild.cloneNode(true);
    const fields = node.querySelectorAll("[data-field]");

    fields.forEach((field) => {
      const key = field.dataset.field;
      if (Object.prototype.hasOwnProperty.call(values, key) && values[key] !== undefined && values[key] !== null) {
        field.value = values[key];
      }
    });

    const title = node.querySelector("h4");
    const nameField = node.querySelector('[data-field="name"]');
    title.textContent = nameField.value ? `Competitor: ${nameField.value}` : "Competitor";

    const range = node.querySelector('[data-field="threat"]');
    const threatValue = node.querySelector(".threat-value");
    threatValue.textContent = range.value;

    competitorList.appendChild(node);
  }

  function onCompetitorInput(event) {
    const target = event.target;
    const card = target.closest(".competitor-card");
    if (!card) return;

    if (target.matches('[data-field="name"]')) {
      const header = card.querySelector("h4");
      const name = target.value.trim();
      header.textContent = name ? `Competitor: ${name}` : "Competitor";
    }

    if (target.matches('[data-field="threat"]')) {
      const threatValue = card.querySelector(".threat-value");
      threatValue.textContent = target.value;
    }
  }

  function onCompetitorAction(event) {
    if (!event.target.classList.contains("remove-btn")) return;
    const card = event.target.closest(".competitor-card");
    if (!card) return;
    card.remove();
    refreshRemoveButtons();
  }

  function refreshRemoveButtons() {
    const cards = [...competitorList.querySelectorAll(".competitor-card")];
    const disableRemove = cards.length <= 1;
    cards.forEach((card) => {
      const button = card.querySelector(".remove-btn");
      button.disabled = disableRemove;
    });
  }

  function readCompetitors() {
    const cards = [...competitorList.querySelectorAll(".competitor-card")];
    return cards
      .map((card) => {
        const entry = {};
        card.querySelectorAll("[data-field]").forEach((field) => {
          entry[field.dataset.field] = field.value.trim();
        });
        entry.threat = toNumber(entry.threat, 3);
        entry.currentX = clamp(toNumber(entry.currentX, 0), -100, 100);
        entry.currentY = clamp(toNumber(entry.currentY, 0), -100, 100);
        entry.previousX = clamp(toNumber(entry.previousX, entry.currentX), -100, 100);
        entry.previousY = clamp(toNumber(entry.previousY, entry.currentY), -100, 100);
        entry.sources = parseLines(entry.sources);
        return entry;
      })
      .filter((entry) => entry.name !== "");
  }

  function onGenerateReport(event) {
    event.preventDefault();

    const competitors = readCompetitors();
    if (!competitors.length) {
      cycleStatus.textContent = "Add at least one named competitor before generating a report.";
      return;
    }

    const company = document.getElementById("company-name").value.trim();
    const companyDescription = document.getElementById("company-desc").value.trim();
    const industry = document.getElementById("industry").value.trim();
    const cycleDate = document.getElementById("cycle-date").value;
    const priorities = parseCommaList(document.getElementById("priorities").value);

    const normalizedPrev = indexByName(previousCycle?.competitors || []);
    const enriched = competitors.map((competitor) => enrichCompetitor(competitor, normalizedPrev.get(normalize(competitor.name))));

    const sortedThreats = [...enriched].sort((a, b) => b.threat - a.threat || a.name.localeCompare(b.name));
    const recommendations = buildRecommendations(sortedThreats, priorities, company);
    const summary = buildExecutiveSummary(sortedThreats, priorities, company, normalizedPrev, cycleDate);

    renderSummary(summary);
    renderBreakdown(enriched);
    renderThreatRanking(sortedThreats);
    renderRecommendations(recommendations);
    renderAppendix(enriched);
    renderMatrix(enriched);

    const reportData = {
      company,
      companyDescription,
      industry,
      cycleDate,
      priorities,
      competitors: enriched,
      summary,
      recommendations
    };

    lastReportMarkdown = buildMarkdownReport(reportData, sortedThreats);
    persistCycle(reportData);
    previousCycle = reportData;

    cycleStatus.textContent = `Report ready for ${formatDate(cycleDate)}. Prior cycle data was ${
      normalizedPrev.size ? "used for trend comparison." : "not available (baseline cycle)."
    }`;
  }

  function buildExecutiveSummary(sortedThreats, priorities, company, previousMap, cycleDate) {
    const highest = sortedThreats[0];
    const averageThreat = sortedThreats.reduce((sum, item) => sum + item.threat, 0) / sortedThreats.length;
    let baselineAverage = null;
    if (previousMap.size > 0) {
      const values = [];
      sortedThreats.forEach((item) => {
        const prior = previousMap.get(normalize(item.name));
        if (prior) values.push(toNumber(prior.threat, item.threat));
      });
      if (values.length) {
        baselineAverage = values.reduce((sum, value) => sum + value, 0) / values.length;
      }
    }

    const firstPriority = priorities[0] || "market share";
    const trendText =
      baselineAverage === null
        ? "No prior cycle baseline exists, so this is the initial threat baseline."
        : `Average threat moved from ${baselineAverage.toFixed(1)} to ${averageThreat.toFixed(1)} (${deltaWord(
            averageThreat - baselineAverage
          )}).`;

    return [
      `${highest.name} is the top threat (${highest.threat}/5, ${highest.trend}) after ${highest.strategicMoves}. Strategic intent: ${highest.intent}.`,
      `${trendText} This cycle closes on ${formatDate(cycleDate)} and concentrates risk around ${firstPriority}.`,
      `Immediate focus for ${company || "our team"}: ${recommendationAction(firstPriority, highest)}.`
    ];
  }

  function buildRecommendations(sortedThreats, priorities, company) {
    const priorityA = priorities[0] || "pricing power";
    const priorityB = priorities[1] || "enterprise market share";
    const top = sortedThreats[0];
    const second = sortedThreats[1] || sortedThreats[0];
    const deteriorating =
      sortedThreats.find((item) => item.sentiment === "deteriorating") || sortedThreats[sortedThreats.length - 1];

    return [
      {
        title: `Defend ${priorityA} against ${top.name}`,
        evidence: `${top.name} scored ${top.threat}/5 with ${top.trend} threat trend, driven by ${top.strategicMoves}. Intent indicates pressure on ${priorityA}.`,
        action: recommendationAction(priorityA, top),
        urgency: urgencyFromThreat(top.threat)
      },
      {
        title: `Counter ${second.name} in ${priorityB}`,
        evidence: `${second.name} shows ${second.trend} threat and hiring focus: ${second.hiringSignals}. This points to investment around ${priorityB}.`,
        action: `Launch a 6-week counterplay around ${priorityB} with focused packaging, migration support, and account-level battlecards for top deals.`,
        urgency: urgencyFromThreat(second.threat)
      },
      {
        title: `Exploit weakness from ${deteriorating.name}`,
        evidence: `${deteriorating.name} sentiment is ${deteriorating.sentiment} and impact signal says: ${deteriorating.impact}.`,
        action: `Push a reliability-and-outcomes campaign targeting accounts exposed to ${deteriorating.name}, then reinforce with weekly CI alerts before Monday standup.`,
        urgency: urgencyFromThreat(Math.max(deteriorating.threat - 1, 1))
      }
    ];
  }

  function recommendationAction(priority, competitor) {
    return `Ship a targeted initiative this month that protects ${priority}, framed directly against ${competitor.name}'s latest move.`;
  }

  function enrichCompetitor(entry, previous) {
    const threatDelta = previous ? entry.threat - toNumber(previous.threat, entry.threat) : 0;
    const movement = movementDirection(entry.previousX, entry.previousY, entry.currentX, entry.currentY);
    const threatJustification = `${entry.name} is ${entry.trend} at ${entry.threat}/5 because ${entry.strategicMoves}.`;

    return {
      ...entry,
      threatDelta,
      movement,
      threatJustification,
      sources: entry.sources.length ? entry.sources : ["Manual source verification needed"]
    };
  }

  function renderEmptyState() {
    executiveSummary.innerHTML = "<li>Generate a report to view this week's executive summary.</li>";
    competitorBreakdown.innerHTML = "<p class=\"breakdown-meta\">No competitor analysis yet.</p>";
    threatRanking.innerHTML = "";
    strategicRecommendations.innerHTML = "<p class=\"breakdown-meta\">Recommendations will appear here.</p>";
    appendixSources.innerHTML = "<p class=\"breakdown-meta\">Sources are listed after report generation.</p>";
    matrixLines.querySelectorAll("line").forEach((line) => line.remove());
    matrixPoints.innerHTML = "";
  }

  function renderSummary(items) {
    executiveSummary.innerHTML = items.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  }

  function renderBreakdown(competitors) {
    competitorBreakdown.innerHTML = competitors
      .map((item) => {
        return `
          <section class="breakdown-item">
            <h4>${escapeHtml(item.name)}</h4>
            <p class="breakdown-meta">Threat ${item.threat}/5 (${escapeHtml(item.trend)}), movement: ${escapeHtml(item.movement)}</p>
            <ul>
              <li><strong>Product changes:</strong> ${escapeHtml(item.productChanges)}</li>
              <li><strong>Hiring signals:</strong> ${escapeHtml(item.hiringSignals)}</li>
              <li><strong>Traffic and engagement:</strong> ${escapeHtml(item.trafficTrend)}</li>
              <li><strong>Customer sentiment:</strong> ${escapeHtml(item.sentiment)}</li>
              <li><strong>Strategic moves:</strong> ${escapeHtml(item.strategicMoves)}</li>
              <li><strong>Positioning shift:</strong> ${escapeHtml(item.positioningShift)}</li>
              <li><strong>Threat assessment:</strong> ${escapeHtml(item.threatJustification)}</li>
              <li><strong>Strategic intent:</strong> ${escapeHtml(item.intent)}</li>
              <li><strong>So what:</strong> ${escapeHtml(item.impact)}</li>
            </ul>
          </section>
        `;
      })
      .join("");
  }

  function renderThreatRanking(sortedThreats) {
    threatRanking.innerHTML = sortedThreats
      .map((item) => {
        const trendClass = `trend-${item.trend.toLowerCase()}`;
        const deltaLabel = deltaWord(item.threatDelta);
        return `
          <li class="threat-item">
            <div class="threat-top">
              <span>${escapeHtml(item.name)} - ${item.threat}/5</span>
              <span class="trend-pill ${trendClass}">${escapeHtml(item.trend)}</span>
            </div>
            <p>${escapeHtml(item.threatJustification)} Delta vs prior cycle: ${escapeHtml(deltaLabel)}.</p>
          </li>
        `;
      })
      .join("");
  }

  function renderRecommendations(recommendations) {
    strategicRecommendations.innerHTML = recommendations
      .map((item) => {
        const urgencyClass = `urgency-${item.urgency}`;
        return `
          <article class="recommendation-item">
            <h4>${escapeHtml(item.title)}</h4>
            <p><strong>Evidence:</strong> ${escapeHtml(item.evidence)}</p>
            <p><strong>Action:</strong> ${escapeHtml(item.action)}</p>
            <span class="urgency-pill ${urgencyClass}">Urgency: ${escapeHtml(item.urgency)}</span>
          </article>
        `;
      })
      .join("");
  }

  function renderAppendix(competitors) {
    appendixSources.innerHTML = competitors
      .map((item) => {
        const sourceLines = item.sources
          .map((source) => {
            const safe = escapeHtml(source);
            return `<li><a href="${safe}" target="_blank" rel="noreferrer">${safe}</a></li>`;
          })
          .join("");
        return `
          <article class="appendix-item">
            <h4>${escapeHtml(item.name)}</h4>
            <p>Verification sources for this cycle:</p>
            <ul>${sourceLines}</ul>
          </article>
        `;
      })
      .join("");
  }

  function renderMatrix(competitors) {
    matrixLines.querySelectorAll("line").forEach((line) => line.remove());
    matrixPoints.innerHTML = "";

    competitors.forEach((item, idx) => {
      const previousPoint = toPercent(item.previousX, item.previousY);
      const currentPoint = toPercent(item.currentX, item.currentY);
      const tone = pointColor(idx);

      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", previousPoint.x.toFixed(2));
      line.setAttribute("y1", previousPoint.y.toFixed(2));
      line.setAttribute("x2", currentPoint.x.toFixed(2));
      line.setAttribute("y2", currentPoint.y.toFixed(2));
      line.style.stroke = tone;
      matrixLines.appendChild(line);

      const point = document.createElement("span");
      point.className = "matrix-point";
      point.style.left = `${currentPoint.x}%`;
      point.style.top = `${currentPoint.y}%`;
      point.style.background = tone;
      point.textContent = shortName(item.name);
      point.title = `${item.name}: ${item.movement}`;
      matrixPoints.appendChild(point);

      const label = document.createElement("span");
      label.className = "matrix-label";
      label.style.left = `${currentPoint.x}%`;
      label.style.top = `${currentPoint.y}%`;
      label.textContent = item.name;
      matrixPoints.appendChild(label);
    });
  }

  function copyMarkdown() {
    if (!lastReportMarkdown) {
      cycleStatus.textContent = "Generate a report before copying markdown.";
      return;
    }

    navigator.clipboard
      .writeText(lastReportMarkdown)
      .then(() => {
        cycleStatus.textContent = "Markdown report copied to clipboard.";
      })
      .catch(() => {
        cycleStatus.textContent = "Clipboard access failed. Copy directly from report cards.";
      });
  }

  function buildMarkdownReport(data, sortedThreats) {
    const lines = [];
    lines.push(`# [CI Weekly] ${formatDate(data.cycleDate)} -- ${sortedThreats[0]?.name || "Top Competitor Move"}`);
    lines.push("");
    lines.push("## 1. Executive Summary");
    data.summary.forEach((item) => lines.push(`- ${item}`));
    lines.push("");
    lines.push("## 2. Competitor Breakdown");
    data.competitors.forEach((item) => {
      lines.push(`### ${item.name}`);
      lines.push(`1. Product changes: ${item.productChanges}`);
      lines.push(`2. Hiring signals: ${item.hiringSignals}`);
      lines.push(`3. Traffic and engagement: ${item.trafficTrend}`);
      lines.push(`4. Customer sentiment: ${item.sentiment}`);
      lines.push(`5. Strategic moves: ${item.strategicMoves}`);
      lines.push(`6. Content and positioning: ${item.positioningShift}`);
      lines.push(`7. Threat assessment: ${item.threat}/5 (${item.trend}) - ${item.threatJustification}`);
      lines.push(`Strategic intent: ${item.intent}`);
      lines.push(`So what: ${item.impact}`);
      lines.push("");
    });
    lines.push("## 3. Positioning Matrix");
    lines.push("X-axis: Price Advantage | Y-axis: Product Differentiation");
    data.competitors.forEach((item) => {
      lines.push(`- ${item.name}: (${item.currentX}, ${item.currentY}) movement ${item.movement}`);
    });
    lines.push("");
    lines.push("## 4. Threat Ranking");
    sortedThreats.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.name} - ${item.threat}/5 (${item.trend})`);
    });
    lines.push("");
    lines.push("## 5. Strategic Recommendations");
    data.recommendations.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.title} [urgency: ${item.urgency}]`);
      lines.push(`   Evidence: ${item.evidence}`);
      lines.push(`   Action: ${item.action}`);
    });
    lines.push("");
    lines.push("## 6. Appendix: Sources");
    data.competitors.forEach((item) => {
      lines.push(`- ${item.name}`);
      item.sources.forEach((source) => lines.push(`  - ${source}`));
    });
    return lines.join("\n");
  }

  function parseCommaList(value) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function parseLines(value) {
    return value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }

  function loadPreviousCycle() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function persistCycle(cycleData) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cycleData));
    } catch (error) {
      cycleStatus.textContent = "Unable to persist cycle locally. Report generation still completed.";
    }
  }

  function toNumber(value, fallback) {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function indexByName(list) {
    const map = new Map();
    list.forEach((item) => {
      map.set(normalize(item.name), item);
    });
    return map;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function movementDirection(previousX, previousY, currentX, currentY) {
    const dx = currentX - previousX;
    const dy = currentY - previousY;
    const xBand = Math.abs(dx) < 4 ? "steady" : dx > 0 ? "right" : "left";
    const yBand = Math.abs(dy) < 4 ? "steady" : dy > 0 ? "up" : "down";

    if (xBand === "steady" && yBand === "steady") return "stable";
    if (xBand === "steady") return yBand;
    if (yBand === "steady") return xBand;
    return `${yBand}-${xBand}`;
  }

  function shortName(value) {
    const text = value.trim();
    if (!text) return "N/A";
    return text
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }

  function toPercent(x, y) {
    return {
      x: ((x + 100) / 200) * 100,
      y: ((100 - y) / 200) * 100
    };
  }

  function pointColor(index) {
    const colors = ["#0a6f72", "#d38f1a", "#bc5a45", "#3d719f", "#426543"];
    return colors[index % colors.length];
  }

  function urgencyFromThreat(threat) {
    if (threat >= 4) return "high";
    if (threat >= 3) return "medium";
    return "low";
  }

  function formatDate(value) {
    const date = value ? new Date(`${value}T00:00:00`) : new Date();
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(date);
  }

  function deltaWord(delta) {
    if (Math.abs(delta) < 0.1) return "flat";
    if (delta > 0) return `up ${delta.toFixed(1)}`;
    return `down ${Math.abs(delta).toFixed(1)}`;
  }
})();
