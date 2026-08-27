import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Paperclip, FileText, Search, Check, AlertCircle, Trash2, Loader2, Phone, Video, MoreVertical } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

export const BrokerNegotiations = () => {
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    brokerDashboardNegotiations, 
    negotiationMessages, 
    updateNegotiationStatus, 
    addNegotiationMessage, 
    deleteNegotiation,
    fetchBrokerNegotiations,
    fetchNegotiations
  } = useAppStore();
  
  // Polling for live sync
  useEffect(() => {
    fetchBrokerNegotiations();
    fetchNegotiations();
    const interval = setInterval(() => {
      fetchBrokerNegotiations();
      fetchNegotiations();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchBrokerNegotiations, fetchNegotiations]);

  const { id } = useParams();
  const stateNegId = id || location.state?.negotiationId;
  const activeNegotiation = stateNegId 
    ? brokerDashboardNegotiations.find(n => n.id === stateNegId) 
    : brokerDashboardNegotiations.length > 0 ? brokerDashboardNegotiations[0] : null;

  const quote = activeNegotiation ? activeNegotiation.brokerQuotation : null;
  const rfq = activeNegotiation ? activeNegotiation.rfq : null;
  
  // Use messages from the global store, fallback to nested if they exist
  const messages = activeNegotiation 
    ? (negotiationMessages.filter(m => m.negotiation_id === activeNegotiation.id || (m as any).negotiationId === activeNegotiation.id).length > 0
        ? negotiationMessages.filter(m => m.negotiation_id === activeNegotiation.id || (m as any).negotiationId === activeNegotiation.id)
        : activeNegotiation.messages || [])
    : [];

  const [inputText, setInputText] = useState('');
  const [inputRate, setInputRate] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleSend = () => {
    if (!inputText.trim() && !inputRate) return;
    if (!activeNegotiation || !user) return;

    if (inputRate) {
      updateNegotiationStatus(activeNegotiation.id, 'COUNTEROFFER', user);
    }

    addNegotiationMessage(activeNegotiation.id, inputText || `Revised Offer: $${inputRate}/MT`, user, inputRate ? parseFloat(inputRate) : undefined);

    setInputText('');
    setInputRate('');
  };

  const handleDeleteWorkspace = async () => {
    if (!activeNegotiation || !user) return;
    setIsDeleting(true);
    try {
      await deleteNegotiation(activeNegotiation.id, user);
      setShowDeleteModal(false);
      navigate('/broker/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!activeNegotiation || !quote || !rfq) {
    return (
      <div className="p-8 text-center text-slate-500">
        No active negotiation selected.
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col space-y-4">
      <PageHeader 
        title="Broker Negotiations" 
        description="Respond to counter offers and finalize fixtures."
        breadcrumbs={[{ label: 'Broker' }, { label: 'Negotiations' }]}
      />

      <div className="flex-1 flex gap-4 overflow-hidden rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm">
        
        {/* LEFT PANEL: RFQ List */}
        <div className="w-[280px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white mb-3">Active Negotiations</h2>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input placeholder="Search RFQ..." className="pl-9 h-9 bg-white dark:bg-slate-950 text-[13px]" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {brokerDashboardNegotiations.map((neg) => {
              const negRfq = neg.rfq;
              const isActive = neg.id === activeNegotiation.id;
              
              return (
                <div 
                  key={neg.id}
                  onClick={() => navigate(`/broker/negotiations/${neg.id}`)}
                  className={`p-4 border-b border-slate-100 dark:border-slate-800 cursor-pointer relative transition-colors ${
                    isActive ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 bg-white dark:bg-slate-950'
                  }`}
                >
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />}
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <Avatar className="h-10 w-10 border border-slate-200 dark:border-slate-700">
                        <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold text-[13px]">
                          {neg.charteringUser?.name?.charAt(0) || 'C'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {neg.charteringUser?.name || 'Chartering Officer'}
                        </h4>
                      </div>
                      <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300 truncate">{negRfq?.rfqId || 'Unknown RFQ'} - {negRfq?.commodity}</p>
                      <p className="text-[12px] text-slate-500 truncate mt-0.5 font-medium">Status: {neg.status.replace('_', ' ')} • Rate: ${neg.currentQuote.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER PANEL: Chat Interface */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
          {/* Chat Header */}
          <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-950 shrink-0">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold text-[14px]">
                  {activeNegotiation.charteringUser?.name?.charAt(0) || 'C'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-[16px] font-semibold text-slate-900 dark:text-white leading-tight">
                  {activeNegotiation.charteringUser?.name || 'Chartering Officer'}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-[12px] text-slate-500 font-medium">Active</span>
                  <span className="text-slate-300 dark:text-slate-700 px-1">•</span>
                  <span className="text-[12px] text-slate-500 font-medium text-blue-600 dark:text-blue-400">{rfq.rfqId}</span>
                  <span className="text-slate-300 dark:text-slate-700 px-1">•</span>
                  <span className="text-[12px] text-slate-500">{rfq.commodity}</span>
                  <span className="text-slate-300 dark:text-slate-700 px-1">•</span>
                  <span className="text-[12px] text-slate-500">{rfq.originPort} → {rfq.destinationPort}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" 
                title="Delete Negotiation Workspace"
                onClick={() => setShowDeleteModal(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-1"></div>
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-700"><MoreVertical className="h-4 w-4" /></Button>
            </div>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-900/30" ref={scrollRef}>
            <div className="space-y-6">
              {messages.map((msg, index) => {
                const isMine = msg.sender_role === 'SHIPBROKER';
                
                return (
                  <div key={msg.id} className={`flex gap-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex flex-col max-w-[75%] ${isMine ? 'items-end' : 'items-start'}`}>
                      <span className="text-[12px] font-medium text-slate-500 mb-1 px-1">
                        {isMine ? 'You' : 'Charterer'} <span className="text-slate-400 text-[11px] ml-1">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                      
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
                              <span className="text-[12px] font-semibold uppercase tracking-wider">{isMine ? 'Revised Offer' : 'Counter Offer Received'}</span>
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
          <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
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
            <div className="flex justify-between px-2 mt-2">
              <p className="text-[11px] text-slate-400">Provide revised offer rate if necessary.</p>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <Check className="h-3 w-3" /> Secure E2E Encryption
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Commercial Summary */}
        <div className="w-[340px] border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col">
          <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center bg-white dark:bg-slate-950 shrink-0">
            <h3 className="text-[16px] font-semibold text-slate-900 dark:text-white">Quotation Summary</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
            <Card className="shadow-sm border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-slate-900 text-white p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wider border">
                    {activeNegotiation.status.replace('_', ' ')}
                  </div>
                  <span className="text-[13px] text-slate-400">#{rfq.rfqId}</span>
                </div>
                <h4 className="text-[18px] font-semibold mb-1">{(() => {
                  try {
                    return JSON.parse(quote.notes).notes || quote.vessel?.vesselName;
                  } catch (e) {
                    return quote.notes || quote.vessel?.vesselName;
                  }
                })()}</h4>
                <p className="text-[13px] text-slate-400">{rfq.vesselClass} • {rfq.cargoQuantity} MT</p>
              </div>
              
              <CardContent className="p-0">
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-4 bg-white dark:bg-slate-950">
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] text-slate-500 font-medium">Original Quote</span>
                    <span className="text-[14px] font-semibold text-slate-400 line-through">${activeNegotiation.originalQuote.toFixed(2)} / MT</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] text-slate-500 font-medium">Final Quote</span>
                    <span className="text-[14px] font-semibold text-slate-700 dark:text-slate-300">
                      {activeNegotiation.finalQuote ? `$${activeNegotiation.finalQuote.toFixed(2)} / MT` : 'Pending'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] text-slate-500 font-medium">Vessel</span>
                    <span className="text-[14px] font-semibold text-slate-700 dark:text-slate-300">{quote.vessel?.vesselName || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] text-slate-500 font-medium">Broker Company</span>
                    <span className="text-[14px] font-semibold text-slate-700 dark:text-slate-300">{quote.broker?.companyName || 'Unknown'}</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30 mt-4">
                    <span className="text-[13px] font-bold text-blue-700 dark:text-blue-400">Current Quote</span>
                    <span className="text-[18px] font-bold text-blue-700 dark:text-blue-400">${activeNegotiation.currentQuote.toFixed(2)} / MT</span>
                  </div>
                </div>

                {activeNegotiation.status === 'AGREED' && (
                  <div className="p-5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-2 font-semibold">
                    <Check className="h-5 w-5" /> Agreement Reached
                  </div>
                )}
                {activeNegotiation.status !== 'AGREED' && (
                  <div className="p-5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 flex items-center gap-2 text-[13px] font-medium border-t border-amber-100 dark:border-amber-900/30">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    Waiting for Charterer to finalize fixture.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Negotiation Workspace?</h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              This will permanently delete the negotiation conversation, all chat messages, notifications, and audit entries related to this negotiation. The quotation will remain available so a new negotiation can be started later.
            </p>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="font-medium"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleDeleteWorkspace}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-2"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete Workspace
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
