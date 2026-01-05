
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { RequestStatus, RequestType, RequestTicket, ApprovalStep, ApprovalWorkflow } from '../types';
import { CheckCircle, XCircle, Clock, FileText, Plus, X, Save, Filter, ChevronRight, User, Mail, DollarSign } from 'lucide-react';

const RequestManager: React.FC = () => {
  const { requests, createRequest, updateRequest, assets, approvalWorkflows, currentUser, t } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Form State
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqType, setNewReqType] = useState<RequestType>(RequestType.PURCHASE);
  const [newReqPriority, setNewReqPriority] = useState<'Thấp'|'Trung bình'|'Cao'>('Trung bình');
  const [newReqAsset, setNewReqAsset] = useState('');
  const [newReqCost, setNewReqCost] = useState<number>(0);
  const [newReqDesc, setNewReqDesc] = useState('');

  const translateStatus = (status: string) => {
    switch (status) {
      case 'Chờ duyệt': return t('req_status_pending');
      case 'Đang xử lý': return t('req_status_inprogress');
      case 'Đã duyệt': return t('req_status_approved');
      case 'Hoàn thành': return t('req_status_completed');
      case 'Từ chối': return t('req_status_rejected');
      default: return status;
    }
  };

  const translateType = (type: string) => {
      switch (type) {
          case 'Mua sắm': return t('req_type_purchase');
          case 'Sửa chữa': return t('req_type_maintenance');
          case 'Thanh lý': return t('req_type_liquidation');
          case 'Điều chuyển': return t('req_type_transfer');
          default: return type;
      }
  }

  const translatePriority = (p: string) => {
      switch (p) {
          case 'Thấp': return t('prio_low');
          case 'Trung bình': return t('prio_medium');
          case 'Cao': return t('prio_high');
          default: return p;
      }
  }

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.PENDING: return <span className="flex items-center gap-1 text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30 px-2 py-1 rounded text-xs font-semibold border border-yellow-200 dark:border-yellow-800"><Clock size={12}/> {translateStatus('Chờ duyệt')}</span>;
      case RequestStatus.IN_PROGRESS: return <span className="flex items-center gap-1 text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30 px-2 py-1 rounded text-xs font-semibold border border-blue-200 dark:border-blue-800"><Clock size={12}/> {translateStatus('Đang xử lý')}</span>;
      case RequestStatus.APPROVED: return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30 px-2 py-1 rounded text-xs font-semibold border border-emerald-200 dark:border-emerald-800"><CheckCircle size={12}/> {translateStatus('Đã duyệt')}</span>;
      case RequestStatus.COMPLETED: return <span className="flex items-center gap-1 text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30 px-2 py-1 rounded text-xs font-semibold border border-purple-200 dark:border-purple-800"><CheckCircle size={12}/> {translateStatus('Hoàn thành')}</span>;
      case RequestStatus.REJECTED: return <span className="flex items-center gap-1 text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30 px-2 py-1 rounded text-xs font-semibold border border-red-200 dark:border-red-800"><XCircle size={12}/> {translateStatus('Từ chối')}</span>;
    }
  };

  const checkPermission = (req: RequestTicket, workflow?: ApprovalWorkflow): boolean => {
      if (!workflow || req.status === RequestStatus.APPROVED || req.status === RequestStatus.REJECTED || req.status === RequestStatus.COMPLETED) return false;
      
      const currentStepIndex = req.currentStepIndex;
      if (currentStepIndex >= workflow.steps.length) return false;

      const step = workflow.steps[currentStepIndex];

      if (currentUser?.role === 'Admin') return true; // Admin always can approve (for demo)

      if (step.type === 'ROLE') {
          // Map user roles to step roles 
          if (step.value === 'Manager' && currentUser?.role === 'Manager') return true;
          if (step.value === 'Accountant' && currentUser?.username === 'accountant') return true;
          if (step.value === 'Director' && currentUser?.username === 'director') return true;
          return false;
      } else {
          // Specific User ID
          return currentUser?.id === step.value;
      }
  };

  const handleAction = async (id: string, action: 'approve' | 'reject' | 'complete') => {
    const req = requests.find(r => r.id === id);
    if (!req) return;

    let updatedReq = { ...req };
    const workflow = approvalWorkflows.find(w => w.id === req.workflowId);

    if (action === 'complete') {
         updatedReq.status = RequestStatus.COMPLETED;
    } else if (action === 'reject') {
        updatedReq.status = RequestStatus.REJECTED;
        updatedReq.approvalLogs = [...req.approvalLogs, {
            stepId: 'reject',
            stepName: t('btn_reject'),
            approverName: currentUser?.name || 'Unknown',
            action: 'REJECT',
            date: new Date().toLocaleString('vi-VN'),
            comment: 'Đã từ chối yêu cầu'
        }];
    } else if (action === 'approve' && workflow) {
        const currentStep = workflow.steps[req.currentStepIndex];
        
        // Simulate Email Notification
        const nextStepIndex = req.currentStepIndex + 1;
        if (nextStepIndex < workflow.steps.length) {
            const nextStep = workflow.steps[nextStepIndex];
            if (nextStep.notifyViaEmail) {
                alert(`${t('req_email_sent')}: ${nextStep.label}`);
            }
        }

        const newLogs = [...req.approvalLogs, {
            stepId: currentStep.id,
            stepName: currentStep.label,
            approverName: currentUser?.name || 'Unknown',
            action: 'APPROVE' as const,
            date: new Date().toLocaleString('vi-VN')
        }];

        updatedReq.approvalLogs = newLogs;

        // Check if this was the last step
        if (req.currentStepIndex + 1 >= workflow.steps.length) {
            updatedReq.status = RequestStatus.APPROVED;
            updatedReq.currentStepIndex = req.currentStepIndex + 1;
        } else {
            updatedReq.status = RequestStatus.IN_PROGRESS;
            updatedReq.currentStepIndex = req.currentStepIndex + 1;
        }
    }
    
    await updateRequest(updatedReq);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      const newRequest: RequestTicket = {
          id: '', // Backend generates ID
          type: newReqType,
          title: newReqTitle,
          description: newReqDesc,
          requester: currentUser?.name || 'User',
          date: new Date().toISOString().split('T')[0],
          status: RequestStatus.PENDING, // Will be updated by workflow logic
          priority: newReqPriority,
          costEstimate: newReqCost,
          assetId: newReqAsset || undefined,
          currentStepIndex: 0,
          approvalLogs: []
      };

      // Find matching workflow
      const matchedWorkflow = approvalWorkflows.find(w => {
          if (!w.isActive) return false;
          if (w.type !== 'ALL' && w.type !== newRequest.type) return false;
          const cost = newRequest.costEstimate || 0;
          if (w.minAmount && cost < w.minAmount) return false;
          if (w.maxAmount && cost > w.maxAmount) return false;
          return true;
      });

      // Notify first approver if configured
      if (matchedWorkflow && matchedWorkflow.steps.length > 0) {
          const firstStep = matchedWorkflow.steps[0];
          if (firstStep.notifyViaEmail) {
               alert(`${t('req_email_sent')}: ${firstStep.label}`);
          }
      }

      const requestWithWorkflow = {
          ...newRequest,
          workflowId: matchedWorkflow?.id,
          // If no workflow found, auto-approve or keep pending (here we keep Pending/In Progress logic simple)
          status: matchedWorkflow ? RequestStatus.IN_PROGRESS : RequestStatus.PENDING 
      };

      await createRequest(requestWithWorkflow);
      setIsModalOpen(false);
      
      // Reset form
      setNewReqTitle('');
      setNewReqDesc('');
      setNewReqCost(0);
      setNewReqAsset('');
  };

  const filteredRequests = requests.filter(req => {
      if (filterStatus === 'ALL') return true;
      if (filterStatus === RequestStatus.IN_PROGRESS) return req.status === RequestStatus.IN_PROGRESS || req.status === RequestStatus.PENDING;
      return req.status === filterStatus;
  });

  return (
    <div className="p-4 md:p-8 space-y-6 h-full flex flex-col animate-fade-in">
      {/* ... Header and Filters ... */}
      <div className="flex justify-between items-center flex-shrink-0">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">{t('req_title')}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{t('req_subtitle')}</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow flex items-center gap-2"> <Plus size={20} /> <span className="hidden md:inline">{t('req_btn_create')}</span> </button>
      </div>
      <div className="flex items-center gap-2 pb-4 border-b border-slate-200 dark:border-slate-800 flex-wrap"> <Filter size={18} className="text-slate-400" /> <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1"> {['ALL', RequestStatus.PENDING, RequestStatus.APPROVED, RequestStatus.COMPLETED, RequestStatus.REJECTED].map((status) => ( <button key={status} onClick={() => setFilterStatus(status)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border whitespace-nowrap ${ filterStatus === status ? 'bg-blue-100 dark:bg-blue-900/40 border-blue-500 text-blue-600 dark:text-blue-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700' }`} > {status === 'ALL' ? t('req_filter_all') : translateStatus(status === RequestStatus.PENDING ? 'Chờ duyệt' : status === RequestStatus.APPROVED ? 'Đã duyệt' : status === RequestStatus.COMPLETED ? 'Hoàn thành' : 'Từ chối')} </button> ))} </div> </div>
      <div className="grid grid-cols-1 gap-4 overflow-y-auto pb-10 min-h-0">
        {filteredRequests.length > 0 ? filteredRequests.map((req) => {
            const workflow = approvalWorkflows.find(w => w.id === req.workflowId);
            const canApprove = checkPermission(req, workflow);
            return (
            <div key={req.id} className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col gap-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
                <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start">
                    <div className={`p-3 md:p-4 rounded-lg hidden md:block ${req.priority === 'Cao' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-slate-100 dark:bg-slate-900/50'}`}> <FileText className={`${req.priority === 'Cao' ? 'text-red-500 dark:text-red-400' : 'text-slate-500'}`} size={24} /> </div>
                    <div className="flex-1 w-full">
                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1"> <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-slate-200">{req.title}</h3> {getStatusBadge(req.status)} <span className={`text-xs px-2 py-0.5 rounded border ${ req.priority === 'Cao' ? 'border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' : req.priority === 'Trung bình' ? 'border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800' }`}> {t('req_priority')}: {translatePriority(req.priority)} </span> </div>
                        <p className="text-slate-600 dark:text-slate-400 mb-3 text-sm">{req.description}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-500 font-mono items-center"> <span>{t('req_requester')}: <strong className="text-slate-700 dark:text-slate-400">{req.requester}</strong></span> <span className="hidden md:inline">•</span> <span>{t('req_date')}: {req.date}</span> <span className="hidden md:inline">•</span> <span>{t('table_type_group')}: {translateType(req.type)}</span> {req.costEstimate > 0 && ( <> <span className="hidden md:inline">•</span> <span className="text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1"><DollarSign size={10}/> {new Intl.NumberFormat('vi-VN').format(req.costEstimate)} đ</span> </> )} {req.assetId && ( <> <span className="hidden md:inline">•</span> <span className="text-blue-500 dark:text-blue-400 flex items-center gap-1">{t('table_asset')}: {assets.find(a => a.id === req.assetId)?.code || 'N/A'}</span> </> )} </div>
                    </div>
                    <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto md:min-w-[120px]"> {canApprove && ( <> <button onClick={() => handleAction(req.id, 'approve')} className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors shadow flex items-center justify-center gap-2" > <CheckCircle size={14}/> {t('btn_approve')} </button> <button onClick={() => handleAction(req.id, 'reject')} className="flex-1 px-4 py-2 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2" > <XCircle size={14}/> {t('btn_reject')} </button> </> )} {req.status === RequestStatus.APPROVED && ( <button onClick={() => handleAction(req.id, 'complete')} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors shadow flex items-center justify-center gap-2" > <CheckCircle size={14}/> {t('btn_complete')} </button> )} </div>
                </div>
                {workflow && req.status !== RequestStatus.REJECTED && ( 
                  <div className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-700/50"> 
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6"> 
                      <Filter size={12} /> {t('req_workflow')}: {workflow.name} 
                    </div> 
                    <div className="relative flex items-center justify-between px-4"> 
                      <div className="absolute top-[15px] left-4 right-4 h-0.5 bg-slate-200 dark:bg-slate-700 -z-10"></div> 
                      <div className="absolute top-[15px] left-4 h-0.5 bg-blue-600 -z-10 transition-all duration-500" style={{ width: `calc(${Math.min((Math.max(0, req.currentStepIndex) / (workflow.steps.length - 1)) * 100, 100)}% - 32px)` }} ></div> 
                      {workflow.steps.map((step, idx) => { 
                        const isCompleted = idx < req.currentStepIndex || req.status === RequestStatus.COMPLETED || req.status === RequestStatus.APPROVED; 
                        const isCurrent = idx === req.currentStepIndex && req.status === RequestStatus.IN_PROGRESS; 
                        const isRejected = req.status === RequestStatus.REJECTED && idx === req.currentStepIndex; 
                        return ( 
                          <div key={step.id} className="flex flex-col items-center gap-2 relative group"> 
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all border-2 bg-white dark:bg-slate-800 z-10 ${ isCompleted ? 'bg-blue-600 border-blue-600 text-white' : isCurrent ? 'border-blue-500 text-blue-500 dark:text-blue-400 ring-4 ring-blue-100 dark:ring-blue-900/30' : isRejected ? 'bg-red-100 dark:bg-red-900 border-red-500 text-red-500' : 'border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500' }`}> 
                              {isCompleted ? <CheckCircle size={14} /> : (idx + 1)} 
                            </div> 
                            <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center w-32 text-center"> 
                              <span className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isCurrent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>{t('req_step')} {idx + 1}</span> 
                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate w-full px-1">{step.label}</span> 
                              {req.approvalLogs && req.approvalLogs[idx] && ( 
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-full mt-1 border border-emerald-100 dark:border-emerald-800 flex items-center gap-1">
                                  <CheckCircle size={8} />
                                  {req.approvalLogs[idx].approverName}
                                </span> 
                              )} 
                            </div> 
                          </div> 
                        ) 
                      })} 
                    </div> 
                    <div className="h-20"></div> 
                  </div> 
                )}
            </div>
            );
        }) : ( <div className="flex flex-col items-center justify-center h-64 text-slate-500"> <FileText size={48} className="mb-4 opacity-50"/> <p>Không tìm thấy yêu cầu nào.</p> </div> )}
      </div>
      {isModalOpen && ( <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in"> <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-700 flex flex-col max-h-[90vh]"> <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 rounded-t-2xl"> <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t('req_modal_title')}</h3> <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X size={24}/></button> </div> <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-6 space-y-4"> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_title')} <span className="text-red-500">*</span></label> <input required type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" placeholder={t('req_ph_title')} value={newReqTitle} onChange={e => setNewReqTitle(e.target.value)} /> </div> <div className="grid grid-cols-2 gap-4"> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_type')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={newReqType} onChange={e => setNewReqType(e.target.value as RequestType)} > {Object.values(RequestType).map(t => ( <option key={t} value={t}>{translateType(t)}</option> ))} </select> </div> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_priority')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={newReqPriority} onChange={e => setNewReqPriority(e.target.value as any)} > <option value="Thấp">{translatePriority('Thấp')}</option> <option value="Trung bình">{translatePriority('Trung bình')}</option> <option value="Cao">{translatePriority('Cao')}</option> </select> </div> </div> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_asset')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={newReqAsset} onChange={e => setNewReqAsset(e.target.value)} > <option value="">-- {t('issue_select_device')} --</option> {assets.map(a => ( <option key={a.id} value={a.id}>{a.code} - {a.name}</option> ))} </select> </div> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_cost')}</label> <input type="number" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={newReqCost || ''} onChange={e => setNewReqCost(Number(e.target.value))} placeholder="0" /> </div> <div> <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('req_lbl_desc')}</label> <textarea className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none h-24 resize-none" placeholder={t('req_ph_desc')} value={newReqDesc} onChange={e => setNewReqDesc(e.target.value)} /> </div> </form> <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl flex justify-end gap-3"> <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors"> {t('cancel')} </button> <button onClick={handleCreateSubmit} disabled={!newReqTitle} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"> {t('req_btn_create')} </button> </div> </div> </div> )}
    </div>
  );
};

export default RequestManager;
