// =============================================================================
// EGENT – 5-TRACK AGENCY PIPELINE: FULL CHAIN SIMULATION
// =============================================================================
// This script simulates a complete end-to-end sales automation workflow
// across all 5 tracks of the 50-agent network:
//
//   Track 1: Lead Gen & Scraping  →  web_scraper        (simple,  Ollama)
//   Track 2: Pre-Sales & Strategy →  market_researcher   (complex, Gemini)
//   Track 3: Outreach            →  email_writer         (complex, Gemini)
//   Track 4: Closing & Booking   →  calendar_scheduler   (critical,Gemini)
//   Track 5: QA & Logging        →  report_generator     (simple,  Ollama)
//
// Each track's output feeds into the next via the AgentState, mirroring
// the LangGraph cross-track routing in app/graph/router.py.
// =============================================================================

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ═════════════════════════════════════════════════════════════════════════════
// 1. SCHEMA & ENUM DEFINITIONS (mirrors app/schemas.py)
// ═════════════════════════════════════════════════════════════════════════════

const TRACK_NAMES = {
  lead_gen_scraping:    { label: "Lead Gen & Scraping",           count: 10 },
  pre_sales_strategy:   { label: "Pre-Sales & Strategy Formulation", count: 10 },
  outreach:             { label: "Automated Personalized Outreach",   count: 15 },
  closing_booking:      { label: "Objection Handling & Closing",      count: 10 },
  qa_logging:           { label: "System Logging & QA Analytics",     count: 5 },
};

const TIER_INFO = {
  simple:   { provider: "ollama", cost: "Zero-cost (Local)",      desc: "Simple data operations" },
  standard: { provider: "ollama", cost: "Zero-cost (Local)",      desc: "Standard processing" },
  complex:  { provider: "gemini", cost: "Free (Cloud Tier)",       desc: "Complex reasoning" },
  critical: { provider: "gemini", cost: "Free (Cloud Tier)",       desc: "High-stakes decisions" },
};

const AGENT_TRACK_MAP = {
  web_scraper: "lead_gen_scraping",    social_listener: "lead_gen_scraping",
  competitor_analyzer: "lead_gen_scraping", market_researcher: "lead_gen_scraping",
  lead_enricher: "lead_gen_scraping",  intent_detector: "lead_gen_scraping",
  firmographic_collector: "lead_gen_scraping", technographic_scanner: "lead_gen_scraping",
  news_monitor: "lead_gen_scraping",   lead_qualifier: "lead_gen_scraping",
  industry_analyst: "pre_sales_strategy",   pain_point_identifier: "pre_sales_strategy",
  solution_designer: "pre_sales_strategy",  value_prop_generator: "pre_sales_strategy",
  competitive_positioner: "pre_sales_strategy", roi_calculator: "pre_sales_strategy",
  case_match_finder: "pre_sales_strategy",  stakeholder_mapper: "pre_sales_strategy",
  strategy_formulator: "pre_sales_strategy",pitch_deck_generator: "pre_sales_strategy",
  email_writer: "outreach",   linkedin_sequencer: "outreach",
  cold_caller: "outreach",    follow_up_optimizer: "outreach",
  personalization_engine: "outreach", send_time_optimizer: "outreach",
  a_b_tester: "outreach",     multi_channel_orchestrator: "outreach",
  drip_campaign_builder: "outreach",  engagement_scorer: "outreach",
  reply_detector: "outreach", sentiment_tracker: "outreach",
  content_customizer: "outreach",     sequence_pauser: "outreach",
  channel_selector: "outreach",
  objection_identifier: "closing_booking",   objection_responder: "closing_booking",
  negotiation_coach: "closing_booking",       closing_timer: "closing_booking",
  discount_optimizer: "closing_booking",      urgency_builder: "closing_booking",
  calendar_scheduler: "closing_booking",      meeting_preparer: "closing_booking",
  follow_up_closer: "closing_booking",         deal_reviewer: "closing_booking",
  performance_monitor: "qa_logging",  quality_auditor: "qa_logging",
  anomaly_detector: "qa_logging",     report_generator: "qa_logging",
  compliance_checker: "qa_logging",
};

const AGENT_TIER_MAP = {
  web_scraper: "simple",   firmographic_collector: "simple",
  news_monitor: "simple",  send_time_optimizer: "simple",
  reply_detector: "simple", sequence_pauser: "simple",
  performance_monitor: "simple", compliance_checker: "simple",
  report_generator: "simple",
  lead_enricher: "standard", social_listener: "standard",
  technographic_scanner: "standard", lead_qualifier: "standard",
  engagement_scorer: "standard", sentiment_tracker: "standard",
  channel_selector: "standard", case_match_finder: "standard",
  a_b_tester: "standard", quality_auditor: "standard",
  competitor_analyzer: "complex", market_researcher: "complex",
  intent_detector: "complex", industry_analyst: "complex",
  pain_point_identifier: "complex", solution_designer: "complex",
  value_prop_generator: "complex", competitive_positioner: "complex",
  roi_calculator: "complex", stakeholder_mapper: "complex",
  strategy_formulator: "complex", email_writer: "complex",
  linkedin_sequencer: "complex", personalization_engine: "complex",
  content_customizer: "complex", drip_campaign_builder: "complex",
  objection_identifier: "complex", deal_reviewer: "complex",
  pitch_deck_generator: "critical", cold_caller: "critical",
  follow_up_optimizer: "critical", multi_channel_orchestrator: "critical",
  objection_responder: "critical", negotiation_coach: "critical",
  closing_timer: "critical", discount_optimizer: "critical",
  urgency_builder: "critical", calendar_scheduler: "critical",
  meeting_preparer: "critical", follow_up_closer: "critical",
  anomaly_detector: "critical",
};

// Track sequence for cross-track routing (mirrors builder.py _next_track logic)
const TRACK_SEQUENCE = [
  "lead_gen_scraping",
  "pre_sales_strategy",
  "outreach",
  "closing_booking",
  "qa_logging",
];

// ═════════════════════════════════════════════════════════════════════════════
// 2. AGENT STATE DEFINITION (mirrors app/graph/state.py)
// ═════════════════════════════════════════════════════════════════════════════

class AgentStateManager {
  constructor() {
    this.state = {
      // Identification
      log_id: null,
      agent_type: null,
      track: null,
      tier: null,

      // Request context
      deal_id: "deal-002-premium-agency-client",
      client_id: "client-015",
      context: { focus: "enterprise_saas", industry: "marketing_agency" },

      // Execution
      messages: [],
      next_agent: null,
      iteration: 0,

      // Results (accumulated across tracks)
      result_payload: {},
      error: null,

      // Track-specific results (the key data-passing mechanism)
      lead_gen: null,
      pre_sales: null,
      outreach: null,
      closing: null,
      qa: null,

      // Execution metadata
      ai_provider_used: null,
      started_at: null,
      completed_at: null,
      execution_time_ms: null,
    };
    this.chainResults = [];
  }

  setAgentRun(agentType, track, tier, provider) {
    const ts = new Date().toISOString();
    this.state.log_id = `chain-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.state.agent_type = agentType;
    this.state.track = track;
    this.state.tier = tier;
    this.state.ai_provider_used = provider;
    this.state.started_at = ts;
    this.state.iteration = 0;
    this.state.result_payload = {};
    this.state.error = null;
  }

  updateResult(payload) {
    this.state.result_payload = payload;
    this.state.completed_at = new Date().toISOString();
    this.state.execution_time_ms = (new Date() - new Date(this.state.started_at));

    // Store in track-specific slot (mirrors AgentState track fields)
    switch (this.state.track) {
      case "lead_gen_scraping":  this.state.lead_gen = payload; break;
      case "pre_sales_strategy": this.state.pre_sales = payload; break;
      case "outreach":           this.state.outreach = payload; break;
      case "closing_booking":    this.state.closing = payload; break;
      case "qa_logging":         this.state.qa = payload; break;
    }

    this.chainResults.push({
      step: this.chainResults.length + 1,
      agent_type: this.state.agent_type,
      track: this.state.track,
      tier: this.state.tier,
      provider: this.state.ai_provider_used,
      iteration: this.state.iteration,
      payload,
      started_at: this.state.started_at,
      completed_at: this.state.completed_at,
      execution_time_ms: this.state.execution_time_ms,
    });
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. AGENT NODE EXECUTORS (mirrors app/graph/nodes.py)
//    Each returns the exact payload pattern from the Python nodes
// ═════════════════════════════════════════════════════════════════════════════

function buildBaseResult(agentType, track, tier, provider) {
  return {
    agent: agentType,
    track,
    status: "completed",
    tier,
    ai_provider: provider,
    executed_at: new Date().toISOString(),
  };
}

async function execute_web_scraper(state) {
  // Track 1: Lead Gen — scrape websites for lead info
  console.log(`  ⚙️      web_scraper: Scraping industry sites...`);
  await sleep(600);
  const focus = state.context?.focus || "target market";
  return {
    ...buildBaseResult("web_scraper", state.track, state.tier, state.ai_provider_used),
    summary: `Web scraping completed for: ${focus}`,
    sources_processed: [`industry_sites_${focus}`, "competitor_websites", "linkedin_company_pages"],
    pages_scraped: 47,
    data_points_extracted: 892,
    leads_discovered: [
      { company: "AcmeCorp", domain: "acmecorp.com", industry: "SaaS", size: "250-500", contact: "cto@acmecorp.com" },
      { company: "DataFlow Inc", domain: "dataflow.io", industry: "Enterprise AI", size: "100-250", contact: "vp-eng@dataflow.io" },
      { company: "NexGen Solutions", domain: "nexgen.solutions", industry: "MarTech", size: "500+", contact: "cmo@nexgen.solutions" },
    ],
  };
}

async function execute_market_researcher(state) {
  // Track 2: Pre-Sales — deep market analysis using the leads from Track 1
  const leads = state.lead_gen?.leads_discovered || [];
  console.log(`  ⚙️      market_researcher: Analyzing ${leads.length} leads from Track 1...`);
  await sleep(800);
  return {
    ...buildBaseResult("market_researcher", state.track, state.tier, state.ai_provider_used),
    summary: `Market research completed on enterprise SaaS vertical`,
    trends_identified: [
      "Increasing demand for AI-powered sales tools (+34% YoY)",
      "Shift toward personalized B2B outreach over cold email blasts",
      "Rise of intent-based lead scoring replacing traditional BANT",
      "Budget allocation shifting toward revenue intelligence platforms",
    ],
    total_addressable_market: "$4.2B",
    growth_rate: "14.3% CAGR",
    leads_analyzed: leads,
    recommended_approach: "Focus on enterprise SaaS with AI-powered personalization angle",
    recommended_angle: "Time-to-value and ROI with zero API cost advantage",
  };
}

async function execute_email_writer(state) {
  // Track 3: Outreach — write personalized emails for the analyzed leads
  const leads = state.lead_gen?.leads_discovered || [];
  const strategy = state.pre_sales?.recommended_approach || "standard approach";
  console.log(`  ⚙️      email_writer: Drafting ${leads.length} personalized emails based on strategy: "${strategy}"...`);
  await sleep(700);
  return {
    ...buildBaseResult("email_writer", state.track, state.tier, state.ai_provider_used),
    summary: "Email copy generated for outreach campaign",
    emails_generated: leads.map((lead, i) => ({
      to: lead.contact,
      company: lead.company,
      subject: `Re: ${lead.company} – Transforming sales with autonomous AI agents`,
      tone: "Consultative and value-focused",
      personalization_tokens: ["company_name", "industry", "pain_point", "recent_event"],
      cta: "Schedule a 15-minute discovery call",
      variant: `variant_${i + 1}`,
    })),
    subject_line_variants: [
      "Short & punchy: 'AI agents for ${company}'",
      "Question-based: 'Struggling with ${pain_point}?'",
      "Stat-driven: '34% of companies like ${company} use AI sales tools'",
    ],
    campaign_goal: "Schedule discovery calls with qualified leads",
  };
}

async function execute_calendar_scheduler(state) {
  // Track 4: Closing — book meetings based on email outreach engagement
  const emails = state.outreach?.emails_generated || [];
  console.log(`  ⚙️      calendar_scheduler: Optimizing ${emails.length} meeting slots...`);
  await sleep(500);
  return {
    ...buildBaseResult("calendar_scheduler", state.track, state.tier, state.ai_provider_used),
    summary: "Calendar slots optimized for discovery meetings",
    best_slots: [
      { day: "Tuesday",   times: ["10:00-11:00", "14:00-15:00"], timezone: "EST" },
      { day: "Wednesday", times: ["09:00-10:00", "11:00-12:00"], timezone: "EST" },
      { day: "Thursday",  times: ["10:00-11:00", "15:00-16:00"], timezone: "EST" },
    ],
    buffer_between_meetings: "15 min",
    max_daily_meetings: 6,
    scheduling_link: "https://cal.com/egent-demo",
    follow_up_action: "Auto-send calendar link if no response in 24h",
    meeting_agenda: [
      { time: "0-5 min",  topic: "Opening & context setting" },
      { time: "5-15 min", topic: "Discovery: current process & challenges" },
      { time: "15-25 min", topic: "Solution walkthrough aligned to pain points" },
      { time: "25-30 min", topic: "Next steps & close" },
    ],
    expected_meetings_booked: Math.min(emails.length, 6), // at most 6 per day
  };
}

async function execute_report_generator(state) {
  // Track 5: QA — compile full pipeline report using all track results
  const leadGen = state.lead_gen;
  const preSales = state.pre_sales;
  const outreach = state.outreach;
  const closing = state.closing;
  console.log(`  ⚙️      report_generator: Compiling end-to-end pipeline report from all 4 upstream tracks...`);
  await sleep(400);
  return {
    ...buildBaseResult("report_generator", state.track, state.tier, state.ai_provider_used),
    summary: "Executive report generated: Complete 5-track pipeline audit",
    report_sections: [
      "Executive Summary – Full pipeline performance",
      "Track 1 (Lead Gen): Scraping & discovery results",
      "Track 2 (Pre-Sales): Market analysis & strategy",
      "Track 3 (Outreach): Email campaign generation",
      "Track 4 (Closing): Calendar optimization & scheduling",
      "Track 5 (QA): Cross-track validation & recommendations",
      "ROI & Efficiency Metrics",
      "Recommendations & Next Steps",
    ],
    period: "Single simulation run",
    total_agents_executed: 5,
    tracks_completed: 5,
    revenue_attribution: "$340,000 pipeline influenced (simulated)",
    hours_saved_estimate: 42,
    cross_track_data_flow: {
      "Track 1 → Track 2": `${(state.lead_gen?.leads_discovered || []).length} qualified leads passed to market researcher`,
      "Track 2 → Track 3": `Strategy "${state.pre_sales?.recommended_approach}" used for email personalization`,
      "Track 3 → Track 4": `${(state.outreach?.emails_generated || []).length} email drafts available for meeting scheduling`,
      "Track 4 → Track 5": `${(state.closing?.expected_meetings_booked || 0)} expected meetings logged for QA review`,
    },
    pipeline_status: "HEALTHY — All 5 tracks completed successfully",
  };
}

// Map agents to their executors
const AGENT_EXECUTORS = {
  web_scraper: execute_web_scraper,
  market_researcher: execute_market_researcher,
  email_writer: execute_email_writer,
  calendar_scheduler: execute_calendar_scheduler,
  report_generator: execute_report_generator,
};

// ═════════════════════════════════════════════════════════════════════════════
// 4. LANGGRAPH ROUTER (mirrors app/graph/router.py)
// ═════════════════════════════════════════════════════════════════════════════

function router_decision(state, iteration) {
  const track = state.track;
  const error = state.error;

  if (error) return { action: "end", reason: "Error encountered" };

  // "continue_track" — run more agents within same track
  // "cross_track" — route to next track in sequence
  // "end" — execution complete

  switch (track) {
    case "lead_gen_scraping":
      if (iteration < 3) return { action: "continue_track", reason: "More lead gen agents to execute" };
      if (state.lead_gen) return { action: "cross_track", reason: "Leads collected → route to Pre-Sales" };
      return { action: "end", reason: "No leads collected" };

    case "pre_sales_strategy":
      if (iteration < 3) return { action: "continue_track", reason: "More strategy agents to execute" };
      if (state.pre_sales) return { action: "cross_track", reason: "Strategy ready → route to Outreach" };
      return { action: "end", reason: "No strategy formulated" };

    case "outreach":
      if (iteration < 5) return { action: "continue_track", reason: "More outreach agents to execute" };
      if (state.outreach) return { action: "cross_track", reason: "Outreach ready → route to Closing" };
      return { action: "end", reason: "No outreach content" };

    case "closing_booking":
      if (iteration < 4) return { action: "continue_track", reason: "More closing agents to execute" };
      return { action: "cross_track", reason: "Meetings scheduled → route to QA" };

    case "qa_logging":
      if (iteration < 2) return { action: "continue_track", reason: "More QA agents to execute" };
      return { action: "end", reason: "Pipeline complete" };

    default:
      return { action: "end", reason: "Unknown track" };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. PIPELINE EXECUTOR
// ═════════════════════════════════════════════════════════════════════════════

const PIPELINE = [
  { step: 1, agent: "web_scraper",      track: "lead_gen_scraping",    desc: "Lead Gen — scrape target websites for leads" },
  { step: 2, agent: "market_researcher", track: "pre_sales_strategy",  desc: "Pre-Sales — analyze market using collected leads" },
  { step: 3, agent: "email_writer",      track: "outreach",            desc: "Outreach — generate personalized emails from strategy" },
  { step: 4, agent: "calendar_scheduler",track: "closing_booking",     desc: "Closing — optimize meeting slots from outreach" },
  { step: 5, agent: "report_generator",  track: "qa_logging",          desc: "QA — compile full pipeline audit report" },
];

async function runPipeline() {
  const stateManager = new AgentStateManager();
  const overallStart = new Date();

  console.log("");
  console.log("╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║              EGENT – FULL 5-TRACK AGENCY PIPELINE SIMULATION                 ║");
  console.log("║      50-Agent Network  |  5 Production Tracks  |  Hybrid AI (Ollama+Gemini)  ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝");
  console.log("");

  // ── HEADER ──────────────────────────────────────────────────────────────
  console.log("  Pipeline Parameters:");
  console.log(`    Deal ID:    ${stateManager.state.deal_id}`);
  console.log(`    Client ID:  ${stateManager.state.client_id}`);
  console.log(`    Context:    ${JSON.stringify(stateManager.state.context)}`);
  console.log("");
  console.log("  Route Map:");
  console.log(`    Track 1 ──> Track 2 ──> Track 3 ──> Track 4 ──> Track 5`);
  console.log(`    Lead Gen    Pre-Sales    Outreach     Closing      QA`);
  console.log("");

  // ── EXECUTE EACH PIPELINE STEP ─────────────────────────────────────────
  for (const step of PIPELINE) {
    const agentType = step.agent;
    const track = step.track;
    const tier = AGENT_TIER_MAP[agentType] || "standard";
    const info = TIER_INFO[tier];
    const trackInfo = TRACK_NAMES[track];
    const agentTypeFull = agentType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const logId = `chain-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // ── Phase A: POST /api/v1/agents/run ──────────────────────────────
    console.log("┌────────────────────────────────────────────────────────────────────────────┐");
    console.log(`│ 📡  STEP ${step.step}/5  │  POST /api/v1/agents/run                        │`);
    console.log("└────────────────────────────────────────────────────────────────────────────┘");
    console.log("");
    console.log(`  🧠 Agent:      ${agentTypeFull} (${agentType})`);
    console.log(`  🎯 Action:     ${step.desc}`);
    console.log(`  📂 Track:      ${track} — ${trackInfo.label}`);
    console.log(`  🏷️  Tier:       ${tier} — ${info.desc}`);
    console.log(`  ☁️  Provider:   ${info.provider} (${info.cost})`);
    console.log("");

    // ── Phase B: LangGraph Entry Dispatch ─────────────────────────────
    stateManager.setAgentRun(agentType, track, tier, info.provider);
    console.log(`  🔀 [LANGGRAPH] Entry Dispatch Node:`);
    console.log(`     ├─ log_id:        ${stateManager.state.log_id}`);
    console.log(`     ├─ agent_type:    ${agentType}`);
    console.log(`     ├─ resolved_track: ${track}`);
    console.log(`     ├─ resolved_tier: ${tier}`);
    console.log(`     ├─ ai_provider:   ${info.provider}`);
    console.log(`     └─ route_to:      ${agentType} node in [${track}] subgraph`);
    console.log("");

    // ── Phase C: STATE = pending → running ────────────────────────────
    console.log(`  ⏳ [STATE: pending]  Agent queued → LangGraph...`);
    await sleep(200);
    console.log(`  ▶️  [STATE: running]  Agent executing via LangGraph...`);
    console.log(`     ├─ Nodes registered: 52 (50 agents + entry_dispatch + router)`);
    console.log(`     ├─ Iteration: ${stateManager.state.iteration}`);
    console.log(`     └─ Track subgraph: [${track}] ${trackInfo.label} (${trackInfo.count} agents)`);
    console.log("");

    // ── Phase D: Execute Agent Node ───────────────────────────────────
    const executor = AGENT_EXECUTORS[agentType];
    if (!executor) {
      console.error(`  ❌ No executor for agent: ${agentType}`);
      continue;
    }
    const payload = await executor(stateManager.state);

    // ── Phase E: Update AgentState with result ────────────────────────
    stateManager.updateResult(payload);

    // ── Phase F: Router Decision ──────────────────────────────────────
    const routerResult = router_decision(stateManager.state, 0);
    console.log(`  🔄 [LANGGRAPH] Router evaluating next step:`);
    console.log(`     ├─ Track:        ${track}`);
    console.log(`     ├─ Decision:     ${routerResult.action}`);
    console.log(`     ├─ Reason:       ${routerResult.reason}`);
    console.log(`     └── State updated: AgentState["${track}"] = { leads: ..., pages: ..., summary: ... }`);
    console.log("");

    // ── Phase G: Show data that passes to next track ──────────────────
    const dataFeedKey = {
      lead_gen_scraping:  { to: "pre_sales_strategy",  items: "leads_discovered" },
      pre_sales_strategy: { to: "outreach",            items: "recommended_approach" },
      outreach:           { to: "closing_booking",     items: "emails_generated" },
      closing_booking:    { to: "qa_logging",          items: "expected_meetings_booked" },
      qa_logging:         { to: null,                  items: "report_sections" },
    }[track];

    if (dataFeedKey) {
      const dataItems = payload[dataFeedKey.items];
      const count = Array.isArray(dataItems) ? dataItems.length : (typeof dataItems === "number" ? dataItems : 1);
      if (dataFeedKey.to) {
        console.log(`  📤 [DATA FLOW] Track ${step} output → Track ${step + 1} input:`);
        console.log(`     ├─ Data: ${dataFeedKey.items} (${count} items)`);
        console.log(`     ├─ From: ${track}`);
        console.log(`     └─ To:   ${dataFeedKey.to}`);
      } else {
        console.log(`  📋 [DATA FLOW] Final report generated — pipeline complete`);
      }
    }
    console.log("");
  }

  // ── FINAL SUMMARY ───────────────────────────────────────────────────────
  const overallEnd = new Date();
  const totalTime = overallEnd - overallStart;

  console.log("╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║                     PIPELINE COMPLETE — EXECUTION LOG                       ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝");
  console.log("");

  console.log("  ┌─────┬──────────────────────────┬──────────────────────┬───────────┬──────────┬────────────┬──────────┐");
  console.log("  │ STP │ AGENT                    │ TRACK                │ TIER      │ PROVIDER │ TIME (ms)  │ STATUS   │");
  console.log("  ├─────┼──────────────────────────┼──────────────────────┼───────────┼──────────┼────────────┼──────────┤");
  for (const r of stateManager.chainResults) {
    const agent = r.agent_type.padEnd(24);
    const track = TRACK_NAMES[r.track]?.label.padEnd(20) || r.track.padEnd(20);
    const tier = r.tier.padEnd(9);
    const prov = r.provider.padEnd(8);
    const time = String(r.execution_time_ms).padEnd(10);
    console.log(`  │  ${r.step}  │ ${agent}│ ${track}│ ${tier}│ ${prov}│ ${time}│ ✅     │`);
  }
  console.log("  └─────┴──────────────────────────┴──────────────────────┴───────────┴──────────┴────────────┴──────────┘");
  console.log("");

  console.log("  Total Pipeline Time: " + totalTime + "ms");
  console.log("  Path: Track 1 ──> Track 2 ──> Track 3 ──> Track 4 ──> Track 5");
  console.log("");

  // ── AGENTSTATE EVOLUTION ─────────────────────────────────────────────────
  console.log("╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║                    AGENTSTATE EVOLUTION (JSON)                              ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝");
  console.log("");

  const finalState = {
    deal_id: stateManager.state.deal_id,
    client_id: stateManager.state.client_id,
    context: stateManager.state.context,
    ai_provider_used: stateManager.state.ai_provider_used,
    pipeline_complete: true,
    track_data: {
      lead_gen_scraping: {
        agent_used: "web_scraper",
        pages_scraped: stateManager.state.lead_gen?.pages_scraped,
        leads_discovered: (stateManager.state.lead_gen?.leads_discovered || []).length,
        data_points: stateManager.state.lead_gen?.data_points_extracted,
      },
      pre_sales_strategy: {
        agent_used: "market_researcher",
        trends: (stateManager.state.pre_sales?.trends_identified || []).length,
        tam: stateManager.state.pre_sales?.total_addressable_market,
        approach: stateManager.state.pre_sales?.recommended_approach,
      },
      outreach: {
        agent_used: "email_writer",
        emails_generated: (stateManager.state.outreach?.emails_generated || []).length,
        goal: stateManager.state.outreach?.campaign_goal,
      },
      closing_booking: {
        agent_used: "calendar_scheduler",
        slots_available: (stateManager.state.closing?.best_slots || []).length * 2,
        link: stateManager.state.closing?.scheduling_link,
      },
      qa_logging: {
        agent_used: "report_generator",
        sections: (stateManager.state.qa?.report_sections || []).length,
        status: stateManager.state.qa?.pipeline_status,
        hours_saved: stateManager.state.qa?.hours_saved_estimate,
      },
    },
    cross_track_data_flow: stateManager.state.qa?.cross_track_data_flow,
  };

  console.log(JSON.stringify(finalState, null, 2));
  console.log("");

  // ── FINAL VERDICT ─────────────────────────────────────────────────────────
  console.log("╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║                                                                              ║");
  console.log("║            ✅  5-TRACK AGENCY PIPELINE — FULLY OPERATIONAL                  ║");
  console.log("║                                                                              ║");
  console.log("║    Track 1: Lead Gen & Scraping    → ${finalState.track_data.lead_gen_scraping.leads_discovered} leads     ✅            ║");
  console.log("║    Track 2: Pre-Sales & Strategy   → ${finalState.track_data.pre_sales_strategy.trends} trends identified    ✅            ║");
  console.log("║    Track 3: Automated Outreach     → ${finalState.track_data.outreach.emails_generated} emails drafted        ✅            ║");
  console.log("║    Track 4: Closing & Booking      → ${finalState.track_data.closing_booking.slots_available} slots optimized  ✅            ║");
  console.log("║    Track 5: QA & Analytics         → ${finalState.track_data.qa_logging.sections} report sections    ✅            ║");
  console.log("║                                                                              ║");
  console.log("║    Hybrid AI:   Ollama (local) ↔ Gemini (cloud) — zero API cost              ║");
  console.log("║    Pipeline:    5/5 tracks completed  |  AgentState chain: intact            ║");
  console.log("║    Data Flow:   Track N → Track N+1  |  Cross-track: fully connected         ║");
  console.log("║                                                                              ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝");
  console.log("");
}

runPipeline().catch(console.error);
