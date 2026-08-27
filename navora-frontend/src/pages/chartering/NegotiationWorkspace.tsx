import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Paperclip, CheckCheck, FileText, AlertCircle, TrendingDown, MoreVertical, Search, Check, Trash2, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useNavigate, useLocation } from 'react-router-dom';

export const NegotiationWorkspace = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    negotiations, 
    negotiationMessages, 
    brokerQuotations, 
    rfqs, 
    brokers, 
    updateNegotiationStatus, 
    addNegotiationMessage, 
    deleteNegotiation, 
    fetchNegotiations 
  } = useAppStore();
  
  // Polling for live sync
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNegotiations();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchNegotiations]);
  
  // 1. Group negotiations by RFQ
  const rfqIdsWithNegotiations = Array.from(new Set(negotiations.map(n => n.rfq_id)));
  const activeRfqs = rfqs.filter(r => rfqIdsWithNegotiations.includes(r.id));

  // Determine active RFQ
  const stateRfqId = location.state?.rfqId;
  const stateNegId = location.state?.negotiationId;
  
  const initialRfqId = stateRfqId || (stateNegId ? negotiations.find(n => n.id === stateNegId)?.rfq_id : activeRfqs[0]?.id);
  
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(initialRfqId || null);
  const [selectedBrokerNegId, setSelectedBrokerNegId] = useState<string | null>(stateNegId || null);

  // When RFQ changes, select the first broker's negotiation by default
  useEffect(() => {
    if (selectedRfqId) {
      const rfqNegs = negotiations.filter(n => n.rfq_id === selectedRfqId);
      if (rfqNegs.length > 0 && (!selectedBrokerNegId || !rfqNegs.find(n => n.id === selectedBrokerNegId))) {
        setSelectedBrokerNegId(rfqNegs[0].id);
      }
    }
  }, [selectedRfqId, negotiations]);

  const activeRfq = rfqs.find(r => r.id === selectedRfqId);
  const rfqNegotiations = negotiations.filter(n => n.rfq_id === selectedRfqId);
  const activeNegotiation = negotiations.find(n => n.id === selectedBrokerNegId);
  
  const quote = activeNegotiation ? brokerQuotations.find(q => q.id === activeNegotiation.quote_id) : null;
  const messages = activeNegotiation ? negotiationMessages.filter(m => m.negotiation_id === activeNegotiation.id) : [];

  const getBrokerName = (neg: any, fallbackQuote?: any) => {
    return neg?.brokerQuotation?.broker?.companyName ||
           neg?.brokerQuotation?.broker?.name ||
           fallbackQuote?.broker_name ||
           'Broker';
  };

  const [inputText, setInputText] = useState('');
  const [inputRate, setInputRate] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, selectedBrokerNegId]);

  const handleSend = () => {
    if (!inputText.trim() && !inputRate) return;
    if (!activeNegotiation || !user) return;

    addNegotiationMessage(
      activeNegotiation.id, 
      inputText || `Counter Offer: $${inputRate}/MT`, 
      user, 
      inputRate ? parseFloat(inputRate) : undefined
    );

    setInputText('');
    setInputRate('');
  };

  const handleFinalize = () => {
    if (!activeNegotiation || !user) return;
    updateNegotiationStatus(activeNegotiation.id, 'AGREED', user, activeNegotiation.current_quote);
  };

  const handleDeleteThread = async () => {
    if (!activeNegotiation || !user) return;
    setIsDeleting(true);
    try {
      await deleteNegotiation(activeNegotiation.id, user);
      setShowDeleteModal(false);
      // Auto-select another thread or RFQ if it was deleted
      setSelectedBrokerNegId(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!activeRfqs.length) {
    return (
      <div className="p-8 text-center text-slate-500">
        No active negotiation workspaces.
      </div>
    );
  }

  const mlBenchmark = activeNegotiation?.benchmark_rate || activeRfq?.target_rate || 0;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col space-y-4">
      <PageHeader 
        title="Negotiation Workspace" 
        description="Unified commercial negotiation center."
        breadcrumbs={[{ label: 'Chartering' }, { label: 'Negotiations' }]}
      />

      <div className="flex-1 flex gap-0 overflow-hidden rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm">
        
        {/* LEFT PANEL: RFQ List */}
        <div className="w-[280px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white mb-3">Negotiations</h2>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input placeholder="Search RFQ..." className="pl-9 h-9 bg-white dark:bg-slate-950 text-[13px]" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {activeRfqs.map((r) => {
              const isActive = r.id === selectedRfqId;
              const brokersCount = negotiations.filter(n => n.rfq_id === r.id).length;
              
              return (
                <div 
                  key={r.id}
                  onClick={() => setSelectedRfqId(r.id)}
                  className={`p-4 border-b border-slate-100 dark:border-slate-800 cursor-pointer relative transition-colors ${
                    isActive ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 bg-white dark:bg-slate-950'
                  }`}
                >
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />}
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className="text-[14px] font-semibold text-slate-900 dark:text-white truncate">
                          {r.rfq_id}
                        </h4>
                      </div>
                      <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300 truncate">{r.commodity}</p>
                      <p className="text-[12px] text-slate-500 truncate mt-0.5 font-medium">{brokersCount} broker(s) negotiating</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER + RIGHT: Main Workspace for active RFQ */}
        {activeRfq && (
          <div className="flex-1 flex flex-col min-w-0">
            {/* RFQ HEADER */}
            <div className="h-20 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-950 shrink-0">
              <div>
                <h3 className="text-[18px] font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                  {activeRfq.rfq_id} <span className="text-slate-400 font-normal">|</span> {activeRfq.commodity}
                </h3>
                <div className="flex items-center gap-1.5 mt-1 text-[13px] text-slate-600 dark:text-slate-400 font-medium">
                  <span>{activeRfq.origin_port}</span>
                  <span className="text-slate-400">→</span>
                  <span>{activeRfq.destination_port}</span>
                  <span className="text-slate-300 dark:text-slate-700 px-2">•</span>
                  <span>{activeRfq.cargo_quantity.toLocaleString()} MT</span>
                  <span className="text-slate-300 dark:text-slate-700 px-2">•</span>
                  <span className="flex items-center gap-1">
                    ML Benchmark: <span className="font-semibold text-slate-800 dark:text-slate-200">{mlBenchmark > 0 ? `$${mlBenchmark.toFixed(2)}` : 'Pending'}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* CHAT THREAD PANEL */}
              <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950 relative">
                
                {/* BROKER TABS */}
                <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 px-2 overflow-x-auto">
                  {rfqNegotiations.map(neg => {
                    const negQuote = brokerQuotations.find(q => q.id === neg.quote_id);
                    const broker = brokers.find(b => b.id === negQuote?.broker_id);
                    const isActiveBroker = neg.id === selectedBrokerNegId;
                    
                    return (
                      <button
                        key={neg.id}
                        onClick={() => setSelectedBrokerNegId(neg.id)}
                        className={`flex items-center gap-2 px-4 py-3 min-w-[160px] border-b-2 transition-colors ${
                          isActiveBroker 
                            ? 'border-blue-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold' 
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                        }`}
                      >
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-blue-100 text-blue-700 text-[10px]">
                            {getBrokerName(neg, negQuote).charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col items-start text-left">
                          <span className="text-[13px] truncate max-w-[100px]">{getBrokerName(neg, negQuote)}</span>
                          <span className={`text-[11px] ${isActiveBroker ? 'text-blue-600' : 'text-slate-400'}`}>${neg.current_quote.toFixed(2)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeNegotiation && quote ? (
                  <>
                    {/* Chat Header Details */}
                    <div className="py-2 px-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white/50 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span className="text-[12px] text-slate-500 font-medium">{getBrokerName(activeNegotiation, quote)} is Online</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 h-8 w-8" 
                        title="Delete Broker Thread"
                        onClick={() => setShowDeleteModal(true)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-900/30" ref={scrollRef}>
                      <div className="flex justify-center mb-6">
                        <div className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full">
                          Today
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        {messages.map((msg, index) => {
                          const isMine = msg.sender_role === 'CHARTERING_OFFICER';
                          const showAvatar = index === 0 || messages[index - 1].sender_role !== msg.sender_role;
                          
                          return (
                            <div key={msg.id} className={`flex gap-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
                              {!isMine && showAvatar ? (
                                <Avatar className="h-8 w-8 shrink-0 mt-1">
                                  <AvatarFallback className="bg-blue-100 text-blue-700 text-[11px] font-bold">
                                    {getBrokerName(activeNegotiation, quote).charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                              ) : (
                                !isMine && <div className="w-8 shrink-0"></div>
                              )}
                              
                              <div className={`flex flex-col max-w-[75%] ${isMine ? 'items-end' : 'items-start'}`}>
                                {showAvatar && (
                                  <span className="text-[12px] font-medium text-slate-500 mb-1 px-1">
                                    {isMine ? 'You' : getBrokerName(activeNegotiation, quote)} <span className="text-slate-400 text-[11px] ml-1">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </span>
                                )}
                                
                                <div className={`relative group px-4 py-3 shadow-sm ${
                                  isMine 
                                    ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-sm'
                                }`}>
                                  {msg.quoted_rate && (
                                    <div className={`mb-3 p-3 rounded-xl border ${
                                      isMine 
                                        ? 'bg-blue-700 border-blue-500 text-white' 
                                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                                    }`}>
                                      <div className="flex items-center gap-2 mb-1 opacity-90">
                                        <FileText className="h-4 w-4" />
                                        <span className="text-[12px] font-semibold uppercase tracking-wider">{isMine ? 'Counter Offer Submitted' : 'Offer Received'}</span>
                                      </div>
                                      <div className="text-[20px] font-bold tracking-tight">
                                        ${msg.quoted_rate.toFixed(2)} <span className="text-[14px] font-medium opacity-80">/ MT</span>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {msg.message && (
                                    <p className={`text-[14px] leading-relaxed ${isMine ? 'text-blue-50' : 'text-slate-700 dark:text-slate-300'}`}>
                                      {msg.message}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Chat Input */}
                    <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shrink-0">
                      <div className="flex items-end gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-200 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-lg shrink-0">
                          <Paperclip className="h-5 w-5" />
                        </Button>
                        
                        <div className="flex-1 flex flex-col">
                          <Input 
                            placeholder="Type a message..." 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 px-2 h-10 text-[14px]"
                            disabled={activeNegotiation.status === 'AGREED'}
                          />
                        </div>
                        
                        <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg pr-1 pl-3 h-10 shrink-0">
                          <span className="text-slate-400 text-[14px] font-medium">$</span>
                          <Input 
                            type="number" 
                            placeholder="Rate" 
                            value={inputRate}
                            onChange={(e) => setInputRate(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            className="w-20 bg-transparent border-none shadow-none focus-visible:ring-0 px-2 h-9 text-[14px] font-semibold text-blue-700 dark:text-blue-400"
                            disabled={activeNegotiation.status === 'AGREED'}
                          />
                        </div>
                        
                        <Button onClick={handleSend} disabled={activeNegotiation.status === 'AGREED'} size="icon" className="h-10 w-10 bg-blue-600 hover:bg-blue-700 rounded-lg shrink-0 transition-200 shadow-sm">
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-400">
                    Select a broker thread to view conversation.
                  </div>
                )}
              </div>

              {/* COMMERCIAL SUMMARY PANEL (RIGHT) */}
              <div className="w-[340px] border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col shrink-0">
                <div className="h-12 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center bg-slate-100 dark:bg-slate-900 shrink-0">
                  <h3 className="text-[13px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Commercial Summary</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                  
                  {/* COMPETING BROKERS */}
                  <div>
                    <h4 className="text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-3">Competing Brokers</h4>
                    <div className="space-y-3">
                      {rfqNegotiations.map(neg => {
                        const bQuote = brokerQuotations.find(q => q.id === neg.quote_id);
                        const broker = brokers.find(b => b.id === bQuote?.broker_id);
                        const isBelow = mlBenchmark > 0 && neg.current_quote <= mlBenchmark;
                        const diff = mlBenchmark > 0 ? Math.abs(mlBenchmark - neg.current_quote) : 0;
                        
                        return (
                          <div key={neg.id} className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[14px] font-semibold text-slate-900 dark:text-white">{getBrokerName(neg, bQuote)}</span>
                              <span className="text-[14px] font-bold text-blue-700 dark:text-blue-400">${neg.current_quote.toFixed(2)}</span>
                            </div>
                            
                            {mlBenchmark > 0 && (
                              <div className="flex items-center gap-1.5 text-[12px] font-medium">
                                {isBelow ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                                    <span className="text-emerald-600">${diff.toFixed(2)} below benchmark</span>
                                  </>
                                ) : (
                                  <>
                                    <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                                    <span className="text-amber-600">${diff.toFixed(2)} above benchmark</span>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTIVE THREAD DETAILS */}
                  {activeNegotiation && quote && (
                    <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                      <h4 className="text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-3">Selected Broker Details</h4>
                      <div className="space-y-3 text-[13px]">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Broker</span>
                          <span className="font-medium">{getBrokerName(activeNegotiation, quote)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Vessel</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">{quote.notes || quote.vessel_id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Original Quote</span>
                          <span className="font-medium text-slate-400 line-through">${activeNegotiation.original_quote.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Current Agreed</span>
                          <span className="font-bold text-blue-600">${activeNegotiation.current_quote.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="mt-6">
                        {activeNegotiation.status === 'AGREED' ? (
                          <div className="space-y-3">
                            <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center justify-center font-semibold gap-2">
                              <Check className="h-4 w-4" /> Finalized
                            </div>
                            <Button 
                              className="w-full bg-blue-600 hover:bg-blue-700 font-semibold" 
                              onClick={() => navigate('/chartering/tender', { state: { negotiationId: activeNegotiation.id } })}
                            >
                              Proceed to Tender
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[14px] shadow-sm"
                            onClick={handleFinalize}
                          >
                            Finalize Quotation
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Broker Thread?</h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              This will permanently delete this specific broker's negotiation thread and messages. The RFQ and other brokers' threads will NOT be affected.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>
                Cancel
              </Button>
              <Button onClick={handleDeleteThread} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white">
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Delete Thread
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
