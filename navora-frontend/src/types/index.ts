export type Role =
  | 'PROCUREMENT_HEAD'
  | 'CHARTERING_OFFICER'
  | 'SHIPBROKER'
  | 'TENDER_COMMITTEE'
  | 'PORT_OPERATIONS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  organization?: string;
  status: 'ACTIVE' | 'INACTIVE';
  created_at: string;
  avatarUrl?: string;
}

export type ProcurementRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'RECEIVED_BY_CHARTERING'
  | 'RFQ_CREATED'
  | 'RFQ_PUBLISHED'
  | 'QUOTES_RECEIVED'
  | 'NEGOTIATION'
  | 'TENDER_CREATED'
  | 'TENDER_PENDING_APPROVAL'
  | 'TENDER_APPROVED'
  | 'PORT_PENDING'
  | 'IN_TRANSIT'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export interface ProcurementRequest {
  id: string;
  request_id: string;
  created_by: string;
  commodity: string;
  cargo_quantity: number;
  unit: string;
  origin_country: string;
  origin_port: string;
  destination_port: string;
  destination_state?: string;
  required_delivery_date: string;
  procurement_type: 'SPOT' | 'COA';
  ml_recommendation?: 'SPOT' | 'COA';
  ml_confidence?: number;
  request_reason?: string;
  status: ProcurementRequestStatus;
  created_at: string;
  updated_at: string;
}

export type RFQStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'EVALUATION' | 'AWARDED' | 'CANCELLED';

export interface RFQ {
  id: string;
  rfq_id: string;
  procurement_request_id: string;
  created_by: string;
  cargo_quantity: number;
  commodity: string;
  vessel_class: string;
  origin_port: string;
  destination_port: string;
  submission_deadline: string;
  target_rate?: number;
  special_conditions?: string;
  status: RFQStatus;
  published_at?: string;
  created_at: string;
}

export interface Broker {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Vessel {
  id: string;
  vessel_name: string;
  imo_number: string;
  vessel_type: string;
  dwt: number;
  loa: number;
  beam: number;
  draft: number;
  vessel_age: number;
  service_speed: number;
  availability_status: 'AVAILABLE' | 'UNAVAILABLE';
  broker_id: string;
}

export type QuoteStatus = 'DRAFT' | 'SUBMITTED' | 'VALIDATED' | 'REJECTED' | 'SHORTLISTED' | 'NEGOTIATING' | 'ACCEPTED' | 'NOT_SELECTED';

export interface BrokerQuotation {
  id: string;
  rfq_id: string;
  broker_id: string;
  broker_name?: string;
  vessel_id: string;
  vessel_name?: string;
  imo_number?: string;
  dwt?: number;
  quoted_rate: number;
  currency: string;
  quoted_amount: number;
  laycan_start: string;
  laycan_end: string;
  validity: string;
  notes?: string;
  compatibility_status?: 'VALIDATED' | 'REJECTED';
  compatibility_score?: number;
  operational_risk_score?: string; // e.g. "Low", "Medium", "High"
  prediction_confidence?: number;
  status: QuoteStatus;
  submitted_at: string;
  
  // Previously requested fields preserved to not break existing frontend if needed
  demurrage_rate?: number;
  detention_value?: number;
  dispatch_rate?: number;
  negotiations?: any[];
}

export type NegotiationStatus = 'OPEN' | 'COUNTEROFFER' | 'ACCEPTED' | 'REJECTED' | 'CLOSED' | 'AGREED';

export interface Negotiation {
  id: string;
  procurement_request_id: string;
  rfq_id: string;
  quote_id: string;
  initiated_by: string;
  status: NegotiationStatus;
  original_quote: number;
  current_quote: number;
  final_quote?: number;
  benchmark_rate?: number;
  savings_per_mt?: number;
  total_savings?: number;
  created_at: string;
  completed_at?: string;
}

export interface NegotiationMessage {
  id: string;
  negotiation_id: string;
  sender_id: string;
  sender_role: Role;
  message: string;
  quoted_rate?: number;
  timestamp: string;
}

export type TenderStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'CLARIFICATION_REQUIRED';

export interface Tender {
  id: string;
  tender_id: string;
  procurement_request_id: string;
  rfq_id: string;
  selected_quote_id: string;
  selected_broker_id: string;
  selected_vessel_id: string;
  negotiation_id: string;
  initial_rate: number;
  final_negotiated_rate: number;
  ml_benchmark_rate: number;
  savings_per_mt: number;
  total_savings: number;
  justification?: string;
  status: TenderStatus;
  created_by: string;
  submitted_for_approval_at?: string;
  approved_at?: string;
  approved_by?: string;
  rejection_reason?: string;
  rfq?: any;
  broker?: any;
  brokerQuotation?: any;
  vessel?: any;
  procurementRequest?: any;
}

export type VoyageStatus = 'PENDING_PORT_REVIEW' | 'CLEARED' | 'IN_TRANSIT' | 'ARRIVED' | 'LOADING' | 'UNLOADING' | 'COMPLETED';

export interface Voyage {
  id: string;
  tender_id: string;
  procurement_request_id: string;
  vessel_id: string;
  vessel_name: string;
  origin_port: string;
  destination_port: string;
  cargo_quantity: number;
  loading_date?: string;
  expected_arrival?: string;
  expected_delivery?: string;
  waiting_time?: string;
  allowed_laytime?: string;
  demurrage_risk?: string;
  berth_status?: string;
  vessel_compatibility?: string;
  cargo_delivery_status?: 'PENDING' | 'IN_TRANSIT' | 'DELIVERED';
  voyage_status: VoyageStatus;
  completed_at?: string;
  tender?: any;
  procurementRequest?: any;
  vessel?: any;
}

export interface Notification {
  id: string;
  user_id: string; // "ALL_BROKERS" or actual user ID
  role: Role | 'ALL_BROKERS' | 'ALL';
  type: 'INFO' | 'ACTION_REQUIRED' | 'SUCCESS' | 'WARNING';
  title: string;
  message: string;
  entity_type: string;
  entity_id: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  performed_by: string;
  performed_by_role: string; // added to support the spec
  old_status?: string;
  new_status?: string;
  metadata?: any;
  timestamp: string;
}
