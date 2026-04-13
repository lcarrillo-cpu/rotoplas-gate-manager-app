import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Gate, L0Form, L1Form, L2Form, L3Form, L4Form, L5Form } from '../../types';
import { Save, Plus, Trash2, Upload, CheckCircle2, X, Send, ChevronRight, ChevronLeft } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface TransitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGate: Gate;
  nextGate: Gate | null;
}

export const TransitionModal: React.FC<TransitionModalProps> = ({ isOpen, onClose, currentGate, nextGate }) => {
  const { activeProjectId, projects, users, updateProject, requestGateApproval } = useAppContext();
  const project = projects.find(p => p.id === activeProjectId);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedApprovers, setSelectedApprovers] = useState<string[]>([]);

  // Local state for forms
  const [l0Form, setL0Form] = useState<L0Form>({
    executiveSummary: '', strategicAlignment: '', objectives: '', successCriteria: '', highLevelScope: '', outOfScope: '', estimatedBudget: 0, highLevelRisks: '', stakeholders: [], charterFileUrl: ''
  });
  const [l1Form, setL1Form] = useState<L1Form>({
    detailedScope: '', requirementsMatrix: '', technicalArchitecture: '', alternativesAnalysis: '', assumptions: '', constraints: '', resourceRequirements: '', architectureFileUrl: ''
  });
  const [l2Form, setL2Form] = useState<L2Form>({
    businessCase: '', capex: 0, opex: 0, roi: 0, npv: 0, irr: 0, paybackPeriod: 0, risksMatrix: [], businessCaseFileUrl: ''
  });
  const [l3Form, setL3Form] = useState<L3Form>({
    wbs: '', communicationPlan: '', qualityPlan: '', procurementPlan: '', scheduleBaselineApproved: false, projectManagementPlanUrl: ''
  });
  const [l4Form, setL4Form] = useState<L4Form>({
    issueLog: [], changeRequests: [], cpi: 1, spi: 1, qualityMetrics: '', acceptanceAct: false, acceptanceFileUrl: ''
  });
  const [l5Form, setL5Form] = useState<L5Form>({
    longTermPerformance: '', roiMet: false, budgetVariance: 0, lessonsLearned: '', handoverChecklist: [], resourcesReleased: false, finalReportFileUrl: ''
  });

  useEffect(() => {
    if (project?.forms) {
      if (project.forms.L0) setL0Form(project.forms.L0);
      if (project.forms.L1) setL1Form(project.forms.L1);
      if (project.forms.L2) setL2Form(project.forms.L2);
      if (project.forms.L3) setL3Form(project.forms.L3);
      if (project.forms.L4) setL4Form(project.forms.L4);
      if (project.forms.L5) setL5Form(project.forms.L5);
    }
  }, [project, isOpen]);

  if (!isOpen || !project || !nextGate) return null;

  const handleSaveDraft = () => {
    if (!activeProjectId) return;
    const updatedForms = { ...(project?.forms || {}) };
    switch (currentGate) {
      case 'L0': updatedForms.L0 = l0Form; break;
      case 'L1': updatedForms.L1 = l1Form; break;
      case 'L2': updatedForms.L2 = l2Form; break;
      case 'L3': updatedForms.L3 = l3Form; break;
      case 'L4': updatedForms.L4 = l4Form; break;
      case 'L5': updatedForms.L5 = l5Form; break;
    }
    updateProject(activeProjectId, { forms: updatedForms });
    alert('Borrador guardado exitosamente.');
  };

  const validateCurrentForm = (): boolean => {
    switch (currentGate) {
      case 'L0': return !!(l0Form.executiveSummary && l0Form.strategicAlignment && l0Form.objectives && l0Form.successCriteria && l0Form.highLevelScope && l0Form.estimatedBudget > 0 && l0Form.stakeholders.length > 0 && l0Form.charterFileUrl);
      case 'L1': return !!(l1Form.detailedScope && l1Form.requirementsMatrix && l1Form.technicalArchitecture && l1Form.alternativesAnalysis && l1Form.architectureFileUrl);
      case 'L2': return !!(l2Form.businessCase && l2Form.capex > 0 && l2Form.roi !== 0 && l2Form.risksMatrix.length > 0 && l2Form.businessCaseFileUrl);
      case 'L3': return !!(l3Form.wbs && l3Form.communicationPlan && l3Form.qualityPlan && l3Form.scheduleBaselineApproved && l3Form.projectManagementPlanUrl);
      case 'L4': return !!(l4Form.cpi > 0 && l4Form.spi > 0 && l4Form.qualityMetrics && l4Form.acceptanceAct && l4Form.acceptanceFileUrl);
      case 'L5': return !!(l5Form.longTermPerformance && l5Form.lessonsLearned && l5Form.handoverChecklist.length > 0 && l5Form.resourcesReleased && l5Form.finalReportFileUrl);
      default: return false;
    }
  };

  const handleNextStep = () => {
    if (validateCurrentForm()) {
      handleSaveDraft(); // Auto-save on next
      setStep(2);
    } else {
      alert('Por favor, completa todos los campos obligatorios y adjunta los documentos requeridos antes de continuar.');
    }
  };

  const handleSubmitApproval = () => {
    if (activeProjectId && selectedApprovers.length > 0) {
      requestGateApproval(activeProjectId, currentGate, nextGate, selectedApprovers);
      onClose();
      setStep(1);
      setSelectedApprovers([]);
      alert(`Solicitud enviada a los aprobadores seleccionados para avanzar a ${nextGate}. (Emails simulados)`);
    }
  };

  const toggleApprover = (userId: string) => {
    setSelectedApprovers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      setter(`simulated-url-${file.name}`);
    }
  };

  // Helper for rendering form fields
  const renderField = (label: string, value: string | number, onChange: (val: any) => void, type: 'text' | 'textarea' | 'number' = 'text', placeholder: string = '') => (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
      {type === 'textarea' ? (
        <textarea className="w-full border border-slate-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows={3} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input type={type} className="w-full border border-slate-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={value} onChange={e => onChange(type === 'number' ? Number(e.target.value) : e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-800 text-white p-5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Transición de Fase: {currentGate} ➔ {nextGate}</h2>
            <p className="text-slate-300 text-sm mt-1">Proyecto: {project.name}</p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <div className={`flex-1 py-3 text-center text-sm font-bold border-b-2 ${step === 1 ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'}`}>
            1. Entregables Obligatorios ({currentGate})
          </div>
          <div className={`flex-1 py-3 text-center text-sm font-bold border-b-2 ${step === 2 ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'}`}>
            2. Selección de Aprobadores
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {step === 1 && (
            <div className="space-y-8">
              <div className="bg-blue-50 border border-blue-100 text-blue-800 p-4 rounded-lg text-sm">
                <strong>Instrucciones:</strong> Para solicitar el paso a la siguiente fase, debes completar toda la documentación requerida por la metodología PMI para la fase actual ({currentGate}).
              </div>

              {/* L0 FORM */}
              {currentGate === 'L0' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Información Estratégica</h3>
                    {renderField('Resumen Ejecutivo', l0Form.executiveSummary, val => setL0Form({...l0Form, executiveSummary: val}), 'textarea', 'Breve descripción del proyecto')}
                    {renderField('Alineación Estratégica', l0Form.strategicAlignment, val => setL0Form({...l0Form, strategicAlignment: val}), 'textarea', '¿Cómo apoya este proyecto a los objetivos de la empresa?')}
                    {renderField('Objetivos SMART', l0Form.objectives, val => setL0Form({...l0Form, objectives: val}), 'textarea', 'Específicos, Medibles, Alcanzables, Relevantes, a Tiempo')}
                    {renderField('Criterios de Éxito', l0Form.successCriteria, val => setL0Form({...l0Form, successCriteria: val}), 'textarea', '¿Qué define que el proyecto fue exitoso?')}
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Alcance y Recursos</h3>
                    {renderField('Alcance de Alto Nivel', l0Form.highLevelScope, val => setL0Form({...l0Form, highLevelScope: val}), 'textarea', 'Qué incluye el proyecto')}
                    {renderField('Fuera de Alcance', l0Form.outOfScope, val => setL0Form({...l0Form, outOfScope: val}), 'textarea', 'Qué NO incluye el proyecto')}
                    {renderField('Presupuesto Estimado (USD)', l0Form.estimatedBudget, val => setL0Form({...l0Form, estimatedBudget: val}), 'number')}
                    {renderField('Riesgos de Alto Nivel', l0Form.highLevelRisks, val => setL0Form({...l0Form, highLevelRisks: val}), 'textarea', 'Principales amenazas identificadas')}
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Registro de Interesados (Stakeholders)</h3>
                    <button onClick={() => setL0Form({...l0Form, stakeholders: [...l0Form.stakeholders, { id: uuidv4(), name: '', role: '', influence: 'Alto' }]})} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-sm font-medium hover:bg-slate-300 flex items-center gap-1"><Plus className="w-4 h-4"/> Añadir Stakeholder</button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {l0Form.stakeholders.map((sh, idx) => (
                        <div key={sh.id} className="flex gap-2 items-center bg-white p-3 rounded border shadow-sm">
                          <input type="text" placeholder="Nombre" className="border rounded p-1 text-sm flex-1" value={sh.name} onChange={e => { const newSh = [...l0Form.stakeholders]; newSh[idx].name = e.target.value; setL0Form({...l0Form, stakeholders: newSh}); }} />
                          <input type="text" placeholder="Rol" className="border rounded p-1 text-sm flex-1" value={sh.role} onChange={e => { const newSh = [...l0Form.stakeholders]; newSh[idx].role = e.target.value; setL0Form({...l0Form, stakeholders: newSh}); }} />
                          <select className="border rounded p-1 text-sm" value={sh.influence} onChange={e => { const newSh = [...l0Form.stakeholders]; newSh[idx].influence = e.target.value; setL0Form({...l0Form, stakeholders: newSh}); }}>
                            <option>Alto</option><option>Medio</option><option>Bajo</option>
                          </select>
                          <button onClick={() => setL0Form({...l0Form, stakeholders: l0Form.stakeholders.filter(s => s.id !== sh.id)})} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Project Charter</h3>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL0Form({...l0Form, charterFileUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l0Form.charterFileUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* L1 FORM */}
              {currentGate === 'L1' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Alcance y Requisitos</h3>
                    {renderField('Alcance Detallado', l1Form.detailedScope, val => setL1Form({...l1Form, detailedScope: val}), 'textarea', 'Descripción exhaustiva del alcance')}
                    {renderField('Matriz de Requisitos', l1Form.requirementsMatrix, val => setL1Form({...l1Form, requirementsMatrix: val}), 'textarea', 'Requisitos funcionales y no funcionales')}
                    {renderField('Supuestos', l1Form.assumptions, val => setL1Form({...l1Form, assumptions: val}), 'textarea', 'Condiciones que se asumen como verdaderas')}
                    {renderField('Restricciones', l1Form.constraints, val => setL1Form({...l1Form, constraints: val}), 'textarea', 'Limitaciones de tiempo, costo, alcance')}
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Viabilidad Técnica</h3>
                    {renderField('Arquitectura Técnica', l1Form.technicalArchitecture, val => setL1Form({...l1Form, technicalArchitecture: val}), 'textarea', 'Descripción de la solución técnica')}
                    {renderField('Análisis de Alternativas', l1Form.alternativesAnalysis, val => setL1Form({...l1Form, alternativesAnalysis: val}), 'textarea', 'Opciones evaluadas y justificación de la elegida')}
                    {renderField('Requerimientos de Recursos', l1Form.resourceRequirements, val => setL1Form({...l1Form, resourceRequirements: val}), 'textarea', 'Personal, equipos, licencias necesarias')}
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Documento de Arquitectura / Viabilidad</h3>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL1Form({...l1Form, architectureFileUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l1Form.architectureFileUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* L2 FORM */}
              {currentGate === 'L2' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Caso de Negocio</h3>
                    {renderField('Resumen del Business Case', l2Form.businessCase, val => setL2Form({...l2Form, businessCase: val}), 'textarea', 'Justificación financiera del proyecto')}
                    <div className="grid grid-cols-2 gap-4">
                      {renderField('CAPEX (Inversión)', l2Form.capex, val => setL2Form({...l2Form, capex: val}), 'number')}
                      {renderField('OPEX (Gasto Operativo)', l2Form.opex, val => setL2Form({...l2Form, opex: val}), 'number')}
                      {renderField('ROI (%)', l2Form.roi, val => setL2Form({...l2Form, roi: val}), 'number')}
                      {renderField('TIR (%)', l2Form.irr, val => setL2Form({...l2Form, irr: val}), 'number')}
                      {renderField('VAN / NPV', l2Form.npv, val => setL2Form({...l2Form, npv: val}), 'number')}
                      {renderField('Payback (Meses)', l2Form.paybackPeriod, val => setL2Form({...l2Form, paybackPeriod: val}), 'number')}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Gestión de Riesgos</h3>
                    <button onClick={() => setL2Form({...l2Form, risksMatrix: [...l2Form.risksMatrix, { id: uuidv4(), risk: '', probability: 1, impact: 1, response: 'Mitigar', mitigation: '' }]})} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-sm font-medium hover:bg-slate-300 flex items-center gap-1"><Plus className="w-4 h-4"/> Añadir Riesgo</button>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                      {l2Form.risksMatrix.map((risk, idx) => (
                        <div key={risk.id} className="bg-white p-3 rounded border shadow-sm flex flex-col gap-2">
                          <div className="flex gap-2">
                            <input type="text" placeholder="Descripción del Riesgo" className="border rounded p-1 text-sm flex-1" value={risk.risk} onChange={e => { const newR = [...l2Form.risksMatrix]; newR[idx].risk = e.target.value; setL2Form({...l2Form, risksMatrix: newR}); }} />
                            <button onClick={() => setL2Form({...l2Form, risksMatrix: l2Form.risksMatrix.filter(r => r.id !== risk.id)})} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                          </div>
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <label className="text-xs text-slate-500">Prob (1-5)</label>
                              <input type="number" min="1" max="5" className="border rounded p-1 text-sm w-full" value={risk.probability} onChange={e => { const newR = [...l2Form.risksMatrix]; newR[idx].probability = Number(e.target.value); setL2Form({...l2Form, risksMatrix: newR}); }} />
                            </div>
                            <div className="flex-1">
                              <label className="text-xs text-slate-500">Imp (1-5)</label>
                              <input type="number" min="1" max="5" className="border rounded p-1 text-sm w-full" value={risk.impact} onChange={e => { const newR = [...l2Form.risksMatrix]; newR[idx].impact = Number(e.target.value); setL2Form({...l2Form, risksMatrix: newR}); }} />
                            </div>
                            <div className="flex-[2]">
                              <label className="text-xs text-slate-500">Estrategia</label>
                              <select className="border rounded p-1 text-sm w-full" value={risk.response} onChange={e => { const newR = [...l2Form.risksMatrix]; newR[idx].response = e.target.value; setL2Form({...l2Form, risksMatrix: newR}); }}>
                                <option>Mitigar</option><option>Evitar</option><option>Transferir</option><option>Aceptar</option>
                              </select>
                            </div>
                          </div>
                          <input type="text" placeholder="Plan de Mitigación" className="border rounded p-1 text-sm w-full" value={risk.mitigation} onChange={e => { const newR = [...l2Form.risksMatrix]; newR[idx].mitigation = e.target.value; setL2Form({...l2Form, risksMatrix: newR}); }} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Caso de Negocio Aprobado (Finanzas)</h3>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL2Form({...l2Form, businessCaseFileUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l2Form.businessCaseFileUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* L3 FORM */}
              {currentGate === 'L3' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Planificación Ejecutiva</h3>
                    {renderField('WBS / EDT', l3Form.wbs, val => setL3Form({...l3Form, wbs: val}), 'textarea', 'Estructura de Desglose del Trabajo')}
                    {renderField('Plan de Comunicaciones', l3Form.communicationPlan, val => setL3Form({...l3Form, communicationPlan: val}), 'textarea', 'Cómo y cuándo se comunicará el estado del proyecto')}
                    {renderField('Plan de Calidad', l3Form.qualityPlan, val => setL3Form({...l3Form, qualityPlan: val}), 'textarea', 'Estándares de calidad a cumplir')}
                    {renderField('Plan de Adquisiciones', l3Form.procurementPlan, val => setL3Form({...l3Form, procurementPlan: val}), 'textarea', 'Compras y contrataciones necesarias')}
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Líneas Base</h3>
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                      <p className="text-sm text-amber-800 mb-3">
                        Antes de avanzar, asegúrate de haber configurado todas las tareas, dependencias y asignaciones de recursos en el <strong>Gantt</strong> y <strong>Resource Planner</strong> de la vista principal.
                      </p>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" checked={l3Form.scheduleBaselineApproved} onChange={e => setL3Form({...l3Form, scheduleBaselineApproved: e.target.checked})} className="mt-1 w-5 h-5 text-blue-600 rounded" />
                        <span className="text-sm font-medium text-slate-800">Confirmo que la Línea Base del Cronograma y Costos ha sido formalmente aprobada por el Sponsor.</span>
                      </label>
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Project Management Plan</h3>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL3Form({...l3Form, projectManagementPlanUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l3Form.projectManagementPlanUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* L4 FORM */}
              {currentGate === 'L4' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Métricas de Ejecución (EVM)</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {renderField('CPI (Cost Performance Index)', l4Form.cpi, val => setL4Form({...l4Form, cpi: val}), 'number')}
                      {renderField('SPI (Schedule Performance Index)', l4Form.spi, val => setL4Form({...l4Form, spi: val}), 'number')}
                    </div>
                    {renderField('Métricas de Calidad', l4Form.qualityMetrics, val => setL4Form({...l4Form, qualityMetrics: val}), 'textarea', 'Resultados de pruebas y aseguramiento de calidad')}
                    
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2 mt-6">Control de Cambios</h3>
                    <button onClick={() => setL4Form({...l4Form, changeRequests: [...l4Form.changeRequests, { id: uuidv4(), description: '', status: 'Aprobado' }]})} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-sm font-medium hover:bg-slate-300 flex items-center gap-1"><Plus className="w-4 h-4"/> Añadir Solicitud de Cambio</button>
                    {l4Form.changeRequests.map((cr, idx) => (
                      <div key={cr.id} className="flex gap-2 items-center bg-white p-2 rounded border shadow-sm">
                        <input type="text" placeholder="Descripción del cambio" className="border rounded p-1 text-sm flex-1" value={cr.description} onChange={e => { const newCR = [...l4Form.changeRequests]; newCR[idx].description = e.target.value; setL4Form({...l4Form, changeRequests: newCR}); }} />
                        <select className="border rounded p-1 text-sm" value={cr.status} onChange={e => { const newCR = [...l4Form.changeRequests]; newCR[idx].status = e.target.value; setL4Form({...l4Form, changeRequests: newCR}); }}>
                          <option>Aprobado</option><option>Rechazado</option>
                        </select>
                        <button onClick={() => setL4Form({...l4Form, changeRequests: l4Form.changeRequests.filter(c => c.id !== cr.id)})} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Registro de Problemas (Issue Log)</h3>
                    <button onClick={() => setL4Form({...l4Form, issueLog: [...l4Form.issueLog, { id: uuidv4(), issue: '', impact: '', resolution: '', status: 'Abierto' }]})} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-sm font-medium hover:bg-slate-300 flex items-center gap-1"><Plus className="w-4 h-4"/> Añadir Problema</button>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                      {l4Form.issueLog.map((issue, idx) => (
                        <div key={issue.id} className="bg-white p-3 rounded border shadow-sm flex flex-col gap-2">
                          <div className="flex gap-2">
                            <input type="text" placeholder="Problema" className="border rounded p-1 text-sm flex-1" value={issue.issue} onChange={e => { const newI = [...l4Form.issueLog]; newI[idx].issue = e.target.value; setL4Form({...l4Form, issueLog: newI}); }} />
                            <button onClick={() => setL4Form({...l4Form, issueLog: l4Form.issueLog.filter(i => i.id !== issue.id)})} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                          </div>
                          <input type="text" placeholder="Impacto" className="border rounded p-1 text-sm w-full" value={issue.impact} onChange={e => { const newI = [...l4Form.issueLog]; newI[idx].impact = e.target.value; setL4Form({...l4Form, issueLog: newI}); }} />
                          <div className="flex gap-2">
                            <input type="text" placeholder="Resolución" className="border rounded p-1 text-sm flex-1" value={issue.resolution} onChange={e => { const newI = [...l4Form.issueLog]; newI[idx].resolution = e.target.value; setL4Form({...l4Form, issueLog: newI}); }} />
                            <select className="border rounded p-1 text-sm w-28" value={issue.status} onChange={e => { const newI = [...l4Form.issueLog]; newI[idx].status = e.target.value; setL4Form({...l4Form, issueLog: newI}); }}>
                              <option>Abierto</option><option>Cerrado</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Acta de Aceptación</h3>
                    <label className="flex items-start gap-3 cursor-pointer mb-4">
                      <input type="checkbox" checked={l4Form.acceptanceAct} onChange={e => setL4Form({...l4Form, acceptanceAct: e.target.checked})} className="mt-1 w-5 h-5 text-blue-600 rounded" />
                      <span className="text-sm font-medium text-slate-800">Confirmo que el cliente interno ha firmado el Acta de Aceptación del Entregable.</span>
                    </label>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL4Form({...l4Form, acceptanceFileUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l4Form.acceptanceFileUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* L5 FORM */}
              {currentGate === 'L5' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Rendimiento Post-Implementación</h3>
                    {renderField('Análisis de Rendimiento a Largo Plazo', l5Form.longTermPerformance, val => setL5Form({...l5Form, longTermPerformance: val}), 'textarea', '¿Cómo se ha comportado el producto/servicio en operaciones?')}
                    {renderField('Variación del Presupuesto Final (USD)', l5Form.budgetVariance, val => setL5Form({...l5Form, budgetVariance: val}), 'number')}
                    <label className="flex items-start gap-3 cursor-pointer bg-white p-3 border rounded shadow-sm">
                      <input type="checkbox" checked={l5Form.roiMet} onChange={e => setL5Form({...l5Form, roiMet: e.target.checked})} className="mt-1 w-5 h-5 text-blue-600 rounded" />
                      <span className="text-sm font-medium text-slate-800">¿Se cumplió el ROI proyectado en la fase L2?</span>
                    </label>
                    {renderField('Lecciones Aprendidas', l5Form.lessonsLearned, val => setL5Form({...l5Form, lessonsLearned: val}), 'textarea', 'Qué salió bien, qué salió mal, qué mejorar')}
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Cierre Administrativo</h3>
                    <label className="flex items-start gap-3 cursor-pointer bg-white p-3 border rounded shadow-sm mb-4">
                      <input type="checkbox" checked={l5Form.resourcesReleased} onChange={e => setL5Form({...l5Form, resourcesReleased: e.target.checked})} className="mt-1 w-5 h-5 text-blue-600 rounded" />
                      <span className="text-sm font-medium text-slate-800">Liberación de Recursos (contratos cerrados, personal reasignado).</span>
                    </label>
                    
                    <h4 className="font-semibold text-sm text-slate-700">Checklist de Transición a Operaciones</h4>
                    <button onClick={() => setL5Form({...l5Form, handoverChecklist: [...l5Form.handoverChecklist, { id: uuidv4(), item: '', completed: false }]})} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-xs font-medium hover:bg-slate-300 flex items-center gap-1"><Plus className="w-3 h-3"/> Añadir Item</button>
                    <div className="space-y-2">
                      {l5Form.handoverChecklist.map((item, idx) => (
                        <div key={item.id} className="flex gap-2 items-center bg-white p-2 rounded border shadow-sm">
                          <input type="checkbox" checked={item.completed} onChange={e => { const newC = [...l5Form.handoverChecklist]; newC[idx].completed = e.target.checked; setL5Form({...l5Form, handoverChecklist: newC}); }} className="w-4 h-4 text-blue-600 rounded" />
                          <input type="text" placeholder="Elemento a entregar" className="border-none bg-transparent p-1 text-sm flex-1 focus:ring-0" value={item.item} onChange={e => { const newC = [...l5Form.handoverChecklist]; newC[idx].item = e.target.value; setL5Form({...l5Form, handoverChecklist: newC}); }} />
                          <button onClick={() => setL5Form({...l5Form, handoverChecklist: l5Form.handoverChecklist.filter(i => i.id !== item.id)})} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-4 mt-4 bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <h3 className="font-bold text-slate-800">Documento Requerido: Informe Final del Proyecto</h3>
                    <div className="flex items-center gap-4">
                      <input type="file" onChange={e => handleFileUpload(e, url => setL5Form({...l5Form, finalReportFileUrl: url}))} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      {l5Form.finalReportFileUrl && <span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Adjuntado</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="max-w-2xl mx-auto space-y-6 py-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Solicitar Aprobación Formal</h3>
                <p className="text-slate-600 mt-2">
                  La documentación de la fase <strong>{currentGate}</strong> está completa. Selecciona a los Sponsors o Directores que deben autorizar el paso a la fase <strong>{nextGate}</strong>.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
                <label className="block text-sm font-bold text-slate-700 mb-4">Selecciona los Aprobadores:</label>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {users.filter(u => u.role === 'Admin' || u.role === 'Sponsor').map(user => (
                    <label key={user.id} className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer border transition-colors ${selectedApprovers.includes(user.id) ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                      <input 
                        type="checkbox" 
                        checked={selectedApprovers.includes(user.id)}
                        onChange={() => toggleApprover(user.id)}
                        className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{user.name}</p>
                        <p className="text-sm text-slate-500">{user.role} • {user.email}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-white border-t border-slate-200 p-5 flex justify-between items-center">
          {step === 1 ? (
            <>
              <button onClick={handleSaveDraft} className="text-slate-600 font-medium hover:text-slate-900 px-4 py-2 flex items-center gap-2">
                <Save className="w-4 h-4" /> Guardar Borrador
              </button>
              <button onClick={handleNextStep} className="bg-blue-600 text-white px-6 py-2 rounded-md font-bold hover:bg-blue-700 flex items-center gap-2 shadow-sm">
                Siguiente Paso <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="text-slate-600 font-medium hover:text-slate-900 px-4 py-2 flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" /> Volver a Documentación
              </button>
              <button 
                onClick={handleSubmitApproval}
                disabled={selectedApprovers.length === 0}
                className="bg-green-600 text-white px-8 py-3 rounded-md font-bold hover:bg-green-700 flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-5 h-5" /> Enviar Solicitud Formal
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
