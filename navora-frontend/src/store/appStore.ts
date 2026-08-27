import { create } from 'zustand';
const uuidv4 = () => crypto.randomUUID();
import { 
  User, ProcurementRequest, RFQ, Broker, Vessel, BrokerQuotation, 
  Negotiation, NegotiationMessage, Tender, Voyage, Notification, AuditLog,
  ProcurementRequestStatus, RFQStatus, QuoteStatus, NegotiationStatus, TenderStatus, VoyageStatus
} from '@/types';
import { procurementApi } from '@/api/procurementApi';
import { rfqApi } from '@/api/rfqApi';
import { quotationApi } from '@/api/quotationApi';
import { negotiationApi } from '@/api/negotiationApi';
import { tenderApi } from '@/api/tenderApi';
import { voyageApi } from '@/api/voyageApi';
import { notificationApi } from '@/api/notificationApi';
import { auditApi } from '@/api/auditApi';
import { userApi } from '@/api/userApi';
import { vesselApi } from '@/api/vesselApi';
import { brokerApi } from '@/api/brokerApi';

// ==========================================
// STORE INTERFACE
// ==========================================

interface AppState {
  users: User[];
  procurementRequests: ProcurementRequest[];
  rfqs: RFQ[];
  brokers: Broker[];
  vessels: Vessel[];
  brokerQuotations: BrokerQuotation[];
  negotiations: Negotiation[];
  negotiationMessages: NegotiationMessage[];
  tenders: Tender[];
  voyages: Voyage[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  
  // Dedicated Broker Data
  brokerDashboardQuotes: any[];
  brokerDashboardContracts: any[];
  brokerDashboardNegotiations: any[];
  
  // Base Actions
  fetchUsers: () => Promise<void>;
  fetchBrokers: () => Promise<void>;
  fetchVessels: () => Promise<void>;
  addAuditLog: (action: string, entity_type: string, entity_id: string, performed_by: User, old_status?: string, new_status?: string, metadata?: any) => void;
  addNotification: (user_id: string, role: any, type: any, title: string, message: string, entity_type: string, entity_id: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchAuditLogs: () => Promise<void>;
  
  // Procurement Actions
  fetchProcurementRequests: () => Promise<void>;
  fetchRFQs: () => Promise<void>;
  createProcurementRequest: (data: Partial<ProcurementRequest>, user: User) => Promise<void>;
  submitProcurementRequest: (id: string, user: User) => Promise<void>;
  
  // Chartering Actions
  receiveProcurementRequest: (id: string, user: User) => Promise<void>;
  createRFQ: (data: Partial<RFQ>, user: User) => Promise<void>;
  publishRFQ: (id: string, user: User) => Promise<void>;
  
  // Broker Actions
  fetchQuotations: () => Promise<void>;
  fetchBrokerQuotations: () => Promise<void>;
  fetchBrokerContracts: () => Promise<void>;
  fetchBrokerNegotiations: () => Promise<void>;
  submitQuotation: (data: Partial<BrokerQuotation>, user: User) => Promise<any>;
  
  // Evaluation & Negotiation Actions
  fetchNegotiations: () => Promise<void>;
  validateQuotation: (id: string, status: 'VALIDATED' | 'REJECTED', user: User) => Promise<void>;
  selectWinningQuotation: (id: string, user: User) => Promise<void>;
  startNegotiation: (rfq_id: string, quote_id: string, user: User) => Promise<void>;
  addNegotiationMessage: (negotiationId: string, message: string, sender: User, proposedRate?: number) => Promise<void>;
  updateNegotiationStatus: (id: string, status: NegotiationStatus, user: User, finalRate?: number) => Promise<void>;
  deleteNegotiation: (id: string, user: User) => Promise<void>;
  
  // Tender Actions
  fetchTenders: () => Promise<void>;
  createTender: (data: Partial<Tender>, user: User) => Promise<void>;
  approveTender: (id: string, user: User) => Promise<void>;
  rejectTender: (id: string, reason: string, user: User) => Promise<void>;
  
  // Port Operations Actions
  fetchVoyages: () => Promise<void>;
  createVoyage: (tenderId: string, user: User) => Promise<void>;
  clearVoyage: (id: string, user: User) => Promise<void>;
  updateVoyageStatus: (id: string, status: VoyageStatus, user: User) => Promise<void>;
  completeVoyage: (id: string, user: User) => Promise<void>;
  
  // App initialization
  fetchAllData: () => Promise<void>;
}

// ==========================================
// STORE IMPLEMENTATION
// ==========================================

export const useAppStore = create<AppState>((set, get) => ({
  users: [],
  brokers: [],
  vessels: [],
  
  procurementRequests: [],
  rfqs: [],
  brokerQuotations: [],
  negotiations: [],
  negotiationMessages: [],
  tenders: [],
  voyages: [],
  notifications: [],
  auditLogs: [],
  brokerDashboardQuotes: [],
  brokerDashboardContracts: [],
  brokerDashboardNegotiations: [],
  
  fetchAllData: async () => {
    await Promise.all([
      get().fetchProcurementRequests(),
      get().fetchRFQs(),
      get().fetchQuotations(),
      get().fetchNegotiations(),
      get().fetchTenders(),
      get().fetchVoyages(),
      get().fetchNotifications(),
      get().fetchAuditLogs(),
      get().fetchBrokerQuotations(),
      get().fetchBrokerContracts(),
      get().fetchBrokerNegotiations(),
      get().fetchUsers(),
      get().fetchBrokers(),
      get().fetchVessels()
    ]);
  },

  fetchUsers: async () => {
    try {
      const response = await userApi.getAll();
      if (response.success) {
        set({ users: response.data });
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  },

  fetchBrokers: async () => {
    try {
      const response = await brokerApi.getAll();
      if (response.success) {
        const mapped = response.data.map((b: any) => ({
          ...b,
          company_name: b.companyName,
          contact_name: b.contactName
        }));
        set({ brokers: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch brokers:', error);
    }
  },

  fetchVessels: async () => {
    try {
      const response = await vesselApi.getAll();
      if (response.success) {
        const mapped = response.data.map((v: any) => ({
          ...v,
          vessel_name: v.vesselName,
          imo_number: v.imoNumber,
          vessel_type: v.vesselType,
          vessel_age: v.vesselAge,
          service_speed: v.serviceSpeed,
          availability_status: v.availabilityStatus,
          broker_id: v.brokerId
        }));
        set({ vessels: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch vessels:', error);
    }
  },

  addAuditLog: (action, entity_type, entity_id, performed_by, old_status, new_status, metadata) => {
    // The backend automatically creates most audit logs during workflow transitions.
    // We fetch them dynamically, so we don't strictly need to push them locally.
    // If needed in the future, we could call an auditApi.create here.
  },

  fetchNotifications: async () => {
    try {
      const response = await notificationApi.getAll();
      if (response.success) {
        const mapped = response.data.map((n: any) => ({
          ...n,
          user_id: n.userId,
          entity_type: n.entityType,
          entity_id: n.entityId,
          is_read: n.isRead,
          created_at: n.createdAt
        }));
        set({ notifications: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  },

  fetchAuditLogs: async () => {
    try {
      const response = await auditApi.getAll();
      if (response.success) {
        const mapped = response.data.map((a: any) => ({
          ...a,
          entity_type: a.entityType,
          entity_id: a.entityId,
          performed_by: a.performedBy,
          performed_by_role: a.performedByRole,
          old_status: a.oldStatus,
          new_status: a.newStatus
        }));
        set({ auditLogs: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    }
  },

  addNotification: async (user_id, role, type, title, message, entity_type, entity_id) => {
    try {
      await notificationApi.create({
        user_id: user_id,
        role,
        type,
        title,
        message,
        entity_type: entity_type,
        entity_id: entity_id
      });
      await get().fetchNotifications();
    } catch (error) {
      console.error('Failed to add notification:', error);
    }
  },

  markNotificationRead: async (id) => {
    try {
      await notificationApi.markAsRead(id);
      await get().fetchNotifications();
    } catch (error) {
      console.error('Failed to mark notification read:', error);
    }
  },

  fetchProcurementRequests: async () => {
    try {
      const response = await procurementApi.getAll();
      if (response.success) {
        // Map backend fields to frontend fields (e.g. requestId -> request_id)
        const mapped = response.data.map((pr: any) => ({
          ...pr,
          request_id: pr.requestId,
          created_by: pr.createdBy,
          cargo_quantity: pr.cargoQuantity,
          origin_country: pr.originCountry,
          origin_port: pr.originPort,
          destination_port: pr.destinationPort,
          destination_state: pr.destinationState,
          required_delivery_date: pr.requiredDeliveryDate,
          procurement_type: pr.procurementType,
          ml_recommendation: pr.mlRecommendation,
          ml_confidence: pr.mlConfidence,
          request_reason: pr.requestReason,
          created_at: pr.createdAt,
          updated_at: pr.updatedAt,
          tenders: pr.tenders
        }));
        set({ procurementRequests: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch procurement requests:', error);
    }
  },

  createProcurementRequest: async (data, user) => {
    try {
      // Map frontend fields to backend expected fields
      const backendData = {
        ...data,
        cargoQuantity: data.cargo_quantity,
        originCountry: data.origin_country,
        originPort: data.origin_port,
        destinationPort: data.destination_port,
        destinationState: data.destination_state,
        requiredDeliveryDate: data.required_delivery_date,
        procurementType: data.procurement_type,
        mlRecommendation: data.ml_recommendation,
        mlConfidence: data.ml_confidence,
        requestReason: data.request_reason
      };
      
      const response = await procurementApi.create(backendData);
      
      if (response.success) {
        // Refetch to ensure state is in sync with backend
        await get().fetchProcurementRequests();
      }
    } catch (error) {
      console.error('Failed to create procurement request:', error);
      throw error;
    }
  },

  submitProcurementRequest: async (id, user) => {
    try {
      const response = await procurementApi.update(id, { status: 'SUBMITTED' });
      if (response.success) {
        await get().fetchProcurementRequests();
      }
    } catch (error) {
      console.error('Failed to submit procurement request:', error);
      throw error;
    }
  },

  fetchRFQs: async () => {
    try {
      const response = await rfqApi.getAll();
      if (response.success) {
        const mapped = response.data.map((r: any) => ({
          ...r,
          rfq_id: r.rfqId,
          procurement_request_id: r.procurementRequestId,
          created_by: r.createdBy,
          cargo_quantity: r.cargoQuantity,
          vessel_class: r.vesselClass,
          origin_port: r.originPort,
          destination_port: r.destinationPort,
          submission_deadline: r.submissionDeadline,
          target_rate: r.targetRate,
          special_conditions: r.specialConditions,
          quotation_id: r.quotationId,
          quotation_status: r.quotationStatus,
          negotiation_id: r.negotiationId,
          negotiation_status: r.negotiationStatus,
          published_at: r.publishedAt,
          created_at: r.createdAt,
          updated_at: r.updatedAt
        }));
        set({ rfqs: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch RFQs:', error);
    }
  },

  receiveProcurementRequest: async (id, user) => {
    const { addAuditLog } = get();
    
    try {
      const response = await procurementApi.update(id, { status: 'RECEIVED_BY_CHARTERING' });
      if (response.success) {
        await get().fetchProcurementRequests();
        addAuditLog('REQUEST_RECEIVED_BY_CHARTERING', 'ProcurementRequest', id, user, 'SUBMITTED', 'RECEIVED_BY_CHARTERING');
      }
    } catch (error) {
      console.error('Failed to receive procurement request:', error);
    }
  },

  createRFQ: async (data, user) => {
    try {
      // Map frontend keys to backend
      const backendData = {
        procurement_request_id: data.procurement_request_id,
        cargo_quantity: data.cargo_quantity,
        commodity: data.commodity,
        vessel_class: data.vessel_class,
        origin_port: data.origin_port,
        destination_port: data.destination_port,
        submission_deadline: data.submission_deadline,
        target_rate: data.target_rate,
        special_conditions: data.special_conditions
      };
      const response = await rfqApi.create(backendData);
      
      if (response.success) {
        await get().fetchRFQs();
        await get().fetchProcurementRequests();
      }
    } catch (error) {
      console.error('Failed to create RFQ:', error);
    }
  },

  publishRFQ: async (id, user) => {
    const { addNotification } = get();
    try {
      const response = await rfqApi.update(id, { status: 'PUBLISHED' });
      if (response.success) {
        await get().fetchRFQs();
        await get().fetchProcurementRequests();
        addNotification('ALL_BROKERS', 'SHIPBROKER', 'INFO', 'New RFQ Published', `New RFQ is open for bidding.`, 'RFQ', id);
      }
    } catch (error) {
      console.error('Failed to publish RFQ:', error);
    }
  },

  fetchQuotations: async () => {
    try {
      const response = await quotationApi.getAll();
      if (response.success) {
        const mapped = response.data.map((q: any) => {
          let parsedNotes = q.notes;
          let extra: any = {};
          try {
            if (q.notes && q.notes.startsWith('{')) {
              extra = JSON.parse(q.notes);
              parsedNotes = extra.notes;
            }
          } catch (e) {}

          return {
            ...q,
            rfq_id: q.rfqId,
            broker_id: q.brokerId,
            vessel_id: q.vesselId,
            broker_name: q.broker?.companyName || 'Unknown Broker',
            vessel_name: q.vessel?.vesselName || 'Unknown Vessel',
            imo_number: q.vessel?.imoNumber || '',
            dwt: q.vessel?.dwt || 0,
            quoted_rate: q.quotedRate,
            quoted_amount: q.quotedAmount,
            laycan_start: q.laycanStart,
            laycan_end: q.laycanEnd,
            notes: parsedNotes,
            demurrage_rate: extra.demurrage_rate || undefined,
            detention_value: extra.detention_value || undefined,
            dispatch_rate: extra.dispatch_rate || undefined,
            compatibility_status: q.compatibilityStatus,
            compatibility_score: q.compatibilityScore,
            operational_risk_score: q.operationalRiskScore,
            prediction_confidence: q.predictionConfidence,
            submitted_at: q.submittedAt,
            updated_at: q.updatedAt
          };
        });
        set({ brokerQuotations: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch quotations:', error);
    }
  },

  submitQuotation: async (data, user) => {
    const { addNotification } = get();
    try {
      const backendData = {
        rfq_id: data.rfq_id,
        vessel_name: data.vessel_name,
        imo_number: data.imo_number,
        dwt: data.dwt,
        loa: (data as any).loa,
        draft: (data as any).draft,
        quoted_rate: data.quoted_rate,
        laycan_start: data.laycan_start,
        laycan_end: data.laycan_end,
        validity: data.validity,
        notes: data.notes
      };
      const response = await quotationApi.create(backendData);
      if (response.success) {
        await get().fetchQuotations();
        await get().fetchBrokerQuotations(); // Sync immediately
        await get().fetchProcurementRequests();
        await get().fetchRFQs();
        addNotification('ALL', 'CHARTERING_OFFICER', 'INFO', 'New Quotation', `Received quotation for RFQ.`, 'RFQ', data.rfq_id!);
        return response; // Return the full response containing quotation and negotiation
      }
    } catch (error) {
      console.error('Failed to submit quotation:', error);
      throw error;
    }
  },

  validateQuotation: async (id, status, user) => {
    try {
      const response = await quotationApi.update(id, { status, compatibility_status: status });
      if (response.success) {
        await get().fetchQuotations();
      }
    } catch (error) {
      console.error('Failed to validate quotation:', error);
    }
  },

  selectWinningQuotation: async (id, user) => {
    try {
      const response = await quotationApi.selectWinning(id);
      if (response.success) {
        await get().fetchQuotations();
        await get().fetchProcurementRequests();
        await get().fetchNegotiations();
      }
    } catch (error) {
      console.error('Failed to select winning quotation:', error);
    }
  },

  startNegotiation: async (rfq_id, quote_id, user) => {
    const { addNotification } = get();
    try {
      const response = await negotiationApi.create({ rfq_id, quote_id });
      if (response.success) {
        await get().fetchNegotiations();
        await get().fetchQuotations();
        await get().fetchBrokerNegotiations(); // Sync immediately
        
        // Ensure Chartering Dashboard data is also live immediately
        await get().fetchProcurementRequests();
        await get().fetchRFQs();

        addNotification('ALL', 'SHIPBROKER', 'ACTION_REQUIRED', 'Negotiation Started', `A new negotiation has started for RFQ ${rfq_id}.`, 'Negotiation', response.data.id);
      }
    } catch (error) {
      console.error('Failed to start negotiation:', error);
    }
  },

  fetchNegotiations: async () => {
    try {
      const response = await negotiationApi.getAll();
      if (response.success) {
        const mapped = response.data.map((n: any) => ({
          ...n,
          procurement_request_id: n.procurementRequestId,
          rfq_id: n.rfqId,
          quote_id: n.quoteId,
          initiated_by: n.initiatedBy,
          original_quote: n.originalQuote,
          current_quote: n.currentQuote,
          final_quote: n.finalQuote,
          benchmark_rate: n.benchmarkRate,
          savings_per_mt: n.savingsPerMt,
          total_savings: n.totalSavings,
          created_at: n.createdAt,
          completed_at: n.completedAt,
          brokerQuotation: n.brokerQuotation,
          rfq: n.rfq
        }));
        
        const mappedMessages = response.data.flatMap((n: any) => 
          n.messages.map((m: any) => ({
            ...m,
            negotiation_id: m.negotiationId,
            sender_id: m.senderId,
            sender_role: m.senderRole,
            quoted_rate: m.quotedRate,
            timestamp: m.timestamp
          }))
        );

        set({ negotiations: mapped, negotiationMessages: mappedMessages });
      }
    } catch (error) {
      console.error('Failed to fetch negotiations:', error);
    }
  },

  addNegotiationMessage: async (negotiationId, message, sender, proposedRate) => {
    const { addNotification } = get();
    try {
      const backendData = {
        message,
        quoted_rate: proposedRate
      };
      const response = await negotiationApi.addMessage(negotiationId, backendData);
      
      if (response.success) {
        await get().fetchNegotiations();
        await get().fetchBrokerNegotiations(); // Sync
        const targetRole = sender.role === 'SHIPBROKER' ? 'CHARTERING_OFFICER' : 'SHIPBROKER';
        addNotification('ALL', targetRole, 'INFO', 'New Negotiation Message', `New message received regarding a quotation.`, 'Negotiation', negotiationId);
      }
    } catch (error) {
      console.error('Failed to add negotiation message:', error);
    }
  },

  updateNegotiationStatus: async (id, status, user, finalRate) => {
    try {
      const response = await negotiationApi.updateStatus(id, { status, final_quote: finalRate });
      if (response.success) {
        await get().fetchNegotiations();
        await get().fetchBrokerNegotiations(); // Sync
      }
    } catch (error) {
      console.error('Failed to update negotiation status:', error);
    }
  },

  deleteNegotiation: async (id, user) => {
    try {
      const response = await negotiationApi.delete(id);
      if (response.success) {
        await get().fetchNegotiations();
        await get().fetchQuotations();
        await get().fetchNotifications();
      }
    } catch (error) {
      console.error('Failed to delete negotiation:', error);
      throw error;
    }
  },

  fetchTenders: async () => {
    try {
      const response = await tenderApi.getAll();
      if (response.success) {
        const mapped = response.data.map((t: any) => ({
          ...t,
          tender_id: t.tenderId,
          procurement_request_id: t.procurementRequestId,
          rfq_id: t.rfqId,
          selected_quote_id: t.selectedQuoteId,
          selected_broker_id: t.selectedBrokerId,
          selected_vessel_id: t.selectedVesselId,
          initial_rate: t.initialRate,
          final_negotiated_rate: t.finalNegotiatedRate,
          ml_benchmark_rate: t.mlBenchmarkRate,
          savings_per_mt: t.savingsPerMt,
          total_savings: t.totalSavings,
          justification: t.justification,
          created_by: t.createdBy,
          submitted_for_approval_at: t.submittedForApprovalAt,
          approved_at: t.approvedAt,
          approved_by: t.approvedBy,
          rejection_reason: t.rejectionReason,
          rfq: t.rfq,
          broker: t.broker,
          brokerQuotation: t.brokerQuotation,
          vessel: t.vessel,
          procurementRequest: t.procurementRequest
        }));
        set({ tenders: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch tenders:', error);
    }
  },

  createTender: async (data, user) => {
    const { addNotification } = get();
    try {
      const backendData = {
        procurement_request_id: data.procurement_request_id,
        rfq_id: data.rfq_id,
        selected_quote_id: data.selected_quote_id,
        selected_broker_id: data.selected_broker_id,
        selected_vessel_id: data.selected_vessel_id,
        initial_rate: data.initial_rate,
        final_negotiated_rate: data.final_negotiated_rate,
        ml_benchmark_rate: data.ml_benchmark_rate,
        savings_per_mt: data.savings_per_mt,
        total_savings: data.total_savings,
        justification: data.justification
      };

      const response = await tenderApi.create(backendData);
      if (response.success) {
        await get().fetchTenders();
        await get().fetchProcurementRequests();
        addNotification('ALL', 'TENDER_COMMITTEE', 'ACTION_REQUIRED', 'Tender Approval Required', `New Tender requires committee approval.`, 'Tender', response.data.id);
      }
    } catch (error) {
      console.error('Failed to create tender:', error);
    }
  },

  approveTender: async (id, user) => {
    const { addNotification } = get();
    try {
      const response = await tenderApi.updateStatus(id, { status: 'APPROVED' });
      if (response.success) {
        await get().fetchTenders();
        await get().fetchProcurementRequests();
        await get().fetchVoyages(); // Refetch voyages since backend auto-created one
        
        const tender = response.data;
        addNotification('ALL', 'PORT_OPERATIONS', 'ACTION_REQUIRED', 'Voyage Ready', `Tender ${tender.tenderId} is approved and requires port review.`, 'Tender', tender.id);
        addNotification('ALL', 'PROCUREMENT_HEAD', 'SUCCESS', 'Tender Approved', `Your request for ${tender.tenderId} has been approved.`, 'ProcurementRequest', tender.procurementRequestId);
      }
    } catch (error) {
      console.error('Failed to approve tender:', error);
    }
  },

  rejectTender: async (id, reason, user) => {
    try {
      const response = await tenderApi.updateStatus(id, { status: 'REJECTED', rejection_reason: reason });
      if (response.success) {
        await get().fetchTenders();
        await get().fetchProcurementRequests();
      }
    } catch (error) {
      console.error('Failed to reject tender:', error);
    }
  },

  fetchVoyages: async () => {
    try {
      const response = await voyageApi.getAll();
      if (response.success) {
        const mapped = response.data.map((v: any) => ({
          ...v,
          tender_id: v.tenderId,
          procurement_request_id: v.procurementRequestId,
          vessel_id: v.vesselId,
          vessel_name: v.vesselName,
          origin_port: v.originPort,
          destination_port: v.destinationPort,
          cargo_quantity: v.cargoQuantity,
          loading_date: v.loadingDate,
          expected_arrival: v.expectedArrival,
          expected_delivery: v.expectedDelivery,
          waiting_time: v.waitingTime,
          allowed_laytime: v.allowedLaytime,
          demurrage_risk: v.demurrageRisk,
          berth_status: v.berthStatus,
          vessel_compatibility: v.vesselCompatibility,
          cargo_delivery_status: v.cargoDeliveryStatus,
          voyage_status: v.voyageStatus,
          completed_at: v.completedAt,
          tender: v.tender,
          procurementRequest: v.procurementRequest,
          vessel: v.vessel
        }));
        set({ voyages: mapped });
      }
    } catch (error) {
      console.error('Failed to fetch voyages:', error);
    }
  },

  createVoyage: async (tenderId, user) => {
    try {
      const response = await voyageApi.create({ tender_id: tenderId });
      if (response.success) {
        await get().fetchVoyages();
      }
    } catch (error) {
      console.error('Failed to create voyage:', error);
    }
  },

  clearVoyage: async (id, user) => {
    const { addNotification } = get();
    try {
      const response = await voyageApi.updateStatus(id, { status: 'CLEARED' });
      if (response.success) {
        await get().fetchVoyages();
        addNotification('ALL', 'PORT_OPERATIONS', 'INFO', 'Voyage Cleared', `Voyage has been cleared.`, 'Voyage', id);
      }
    } catch (error) {
      console.error('Failed to clear voyage:', error);
    }
  },

  updateVoyageStatus: async (id, status, user) => {
    try {
      const response = await voyageApi.updateStatus(id, { status });
      if (response.success) {
        await get().fetchVoyages();
        await get().fetchProcurementRequests();
      }
    } catch (error) {
      console.error('Failed to update voyage status:', error);
    }
  },

  completeVoyage: async (id, user) => {
    const { addNotification } = get();
    try {
      const response = await voyageApi.updateStatus(id, { status: 'COMPLETED' });
      if (response.success) {
        await get().fetchVoyages();
        await get().fetchProcurementRequests();
        addNotification('ALL', 'PROCUREMENT_HEAD', 'SUCCESS', 'Procurement Completed', `Procurement Request has been completed successfully.`, 'ProcurementRequest', response.data.procurementRequestId);
      }
    } catch (error) {
      console.error('Failed to complete voyage:', error);
    }
  },

  fetchBrokerQuotations: async () => {
    try {
      const response = await brokerApi.getQuotations();
      if (response.success) {
        set({ brokerDashboardQuotes: response.data });
      }
    } catch (error) {
      console.error('Failed to fetch broker quotations:', error);
    }
  },

  fetchBrokerContracts: async () => {
    try {
      const response = await brokerApi.getContracts();
      if (response.success) {
        set({ brokerDashboardContracts: response.data });
      }
    } catch (error) {
      console.error('Failed to fetch broker contracts:', error);
    }
  },

  fetchBrokerNegotiations: async () => {
    try {
      const response = await brokerApi.getNegotiations();
      if (response.success) {
        set({ brokerDashboardNegotiations: response.data });
      }
    } catch (error) {
      console.error('Failed to fetch broker negotiations:', error);
    }
  },
}));
