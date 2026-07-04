// ============================================================================
// EGENT – Supabase Database Type Definitions
// Auto-generated from supabase/migrations/00001_initial_schema.sql
// ============================================================================

// ---------------------------------------------------------------------------
// ENUMs
// ---------------------------------------------------------------------------
export type UserRole = "ceo" | "account_manager" | "designer" | "sales";
export type DealStage =
  | "lead"
  | "discovery"
  | "proposal"
  | "negotiation"
  | "closed_won"
  | "closed_lost";
export type AgentStatus = "pending" | "running" | "completed" | "failed";
export type AgentType =
  // Track 1: Lead Gen & Scraping (10)
  | "web_scraper" | "social_listener" | "competitor_analyzer" | "market_researcher"
  | "lead_enricher" | "intent_detector" | "firmographic_collector" | "technographic_scanner"
  | "news_monitor" | "lead_qualifier"
  // Track 2: Pre-Sales & Strategy (10)
  | "industry_analyst" | "pain_point_identifier" | "solution_designer" | "value_prop_generator"
  | "competitive_positioner" | "roi_calculator" | "case_match_finder" | "stakeholder_mapper"
  | "strategy_formulator" | "pitch_deck_generator"
  // Track 3: Outreach (15)
  | "email_writer" | "linkedin_sequencer" | "cold_caller" | "follow_up_optimizer"
  | "personalization_engine" | "send_time_optimizer" | "a_b_tester" | "multi_channel_orchestrator"
  | "drip_campaign_builder" | "engagement_scorer" | "reply_detector" | "sentiment_tracker"
  | "content_customizer" | "sequence_pauser" | "channel_selector"
  // Track 4: Closing & Booking (10)
  | "objection_identifier" | "objection_responder" | "negotiation_coach" | "closing_timer"
  | "discount_optimizer" | "urgency_builder" | "calendar_scheduler" | "meeting_preparer"
  | "follow_up_closer" | "deal_reviewer"
  // Track 5: QA & Logging (5)
  | "performance_monitor" | "quality_auditor" | "anomaly_detector" | "report_generator"
  | "compliance_checker";

// ---------------------------------------------------------------------------
// ROW TYPES – correspond 1:1 with PostgreSQL columns
// ---------------------------------------------------------------------------
export interface UserRow {
  id: string; // uuid references auth.users
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string; // timestamptz
}

export interface ClientRow {
  id: string; // uuid
  company_name: string;
  industry: string | null;
  contact_email: string | null;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface DealRow {
  id: string; // uuid
  client_id: string; // uuid FK -> clients.id
  title: string;
  value: number; // numeric(12,2)
  stage: DealStage;
  ai_insights: Record<string, unknown>; // jsonb
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface AgentLogRow {
  id: string; // uuid
  agent_type: AgentType;
  deal_id: string | null; // uuid FK -> deals.id (nullable)
  action_taken: string;
  status: AgentStatus;
  result_payload: Record<string, unknown>; // jsonb
  created_at: string; // timestamptz
}

// ---------------------------------------------------------------------------
// INSERT TYPES – omit auto-generated / default columns
// ---------------------------------------------------------------------------
export interface UserInsert {
  id: string;
  full_name: string;
  email: string;
  role?: UserRole;
}

export interface ClientInsert {
  company_name: string;
  industry?: string | null;
  contact_email?: string | null;
}

export interface DealInsert {
  client_id: string;
  title: string;
  value?: number;
  stage?: DealStage;
  ai_insights?: Record<string, unknown>;
}

export interface AgentLogInsert {
  agent_type: AgentType;
  deal_id?: string | null;
  action_taken: string;
  status?: AgentStatus;
  result_payload?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// UPDATE TYPES – all fields optional for partial updates
// ---------------------------------------------------------------------------
export interface UserUpdate {
  full_name?: string;
  email?: string;
  role?: UserRole;
}

export interface ClientUpdate {
  company_name?: string;
  industry?: string | null;
  contact_email?: string | null;
}

export interface DealUpdate {
  client_id?: string;
  title?: string;
  value?: number;
  stage?: DealStage;
  ai_insights?: Record<string, unknown>;
}

export interface AgentLogUpdate {
  agent_type?: AgentType;
  deal_id?: string | null;
  action_taken?: string;
  status?: AgentStatus;
  result_payload?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// COMPOSITE TYPES – used across hooks / components
// ---------------------------------------------------------------------------
export interface DealWithClient extends DealRow {
  clients: Pick<ClientRow, "company_name" | "industry"> | null;
}

export interface ClientWithDeals extends ClientRow {
  deals: Pick<DealRow, "id" | "title" | "value" | "stage">[];
}

// ---------------------------------------------------------------------------
// DATABASE CONTAINER – single source of truth for supabase-js type param
// ---------------------------------------------------------------------------
export interface Database {
  public: {
    Tables: {
      users: {
        Row: UserRow;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      clients: {
        Row: ClientRow;
        Insert: ClientInsert;
        Update: ClientUpdate;
      };
      deals: {
        Row: DealRow;
        Insert: DealInsert;
        Update: DealUpdate;
      };
      agent_logs: {
        Row: AgentLogRow;
        Insert: AgentLogInsert;
        Update: AgentLogUpdate;
      };
    };
    Enums: {
      user_role: UserRole;
      deal_stage: DealStage;
      agent_status: AgentStatus;
      agent_type: AgentType;
    };
  };
}
