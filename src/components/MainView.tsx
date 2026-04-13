import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { KanbanBoard } from './shared/KanbanBoard';
import { GanttChart } from './shared/GanttChart';
import { BenefitsChart } from './shared/BenefitsChart';
import { ResourcePlanner } from './shared/ResourcePlanner';
import { FileRepository } from './shared/FileRepository';
import { Settings } from './shared/Settings';
import { ExecutiveDashboard } from './shared/ExecutiveDashboard';
import { TransitionModal } from './forms/TransitionModal';
import { FolderPlus, Send, X } from 'lucide-react';
import { Gate } from '../types';

export const MainView: React.FC = () => {
  const { currentView, activeProjectId, projects, users } = useAppContext();
  const [showTransitionModal, setShowTransitionModal] = useState(false);

  if (!activeProjectId && currentView !== 'Settings' && currentView !== 'Dashboard') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white rounded-lg border border-slate-200 border-dashed">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <FolderPlus className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Bienvenido a L-Gate Manager</h2>
        <p className="text-slate-500 max-w-md text-center mb-6">
          Para comenzar, selecciona un proyecto existente en el menú lateral o crea uno nuevo usando el botón superior.
        </p>
      </div>
    );
  }

  const activeProject = projects.find(p => p.id === activeProjectId);

  const getNextGate = (current: Gate): Gate | null => {
    const gates: Gate[] = ['L0', 'L1', 'L2', 'L3', 'L4', 'L5'];
    const idx = gates.indexOf(current);
    return idx >= 0 && idx < gates.length - 1 ? gates[idx + 1] : null;
  };

  const renderApprovalButton = () => {
    if (currentView === 'Settings' || currentView === 'Repository' || currentView === 'Dashboard' || currentView === 'L5') return null;
    
    const nextGate = getNextGate(currentView as Gate);
    
    return (
      <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
        <button 
          onClick={() => setShowTransitionModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-md text-sm font-bold hover:bg-blue-700 flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
        >
          <Send className="w-5 h-5" />
          Completar Entregables y Solicitar Paso a {nextGate}
        </button>
      </div>
    );
  };

  return (
    <>
      {(() => {
        switch (currentView) {
          case 'Dashboard':
            return <ExecutiveDashboard />;
          case 'L0':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">Acta de Constitución: {activeProject?.name}</h2>
                      <p className="text-sm text-slate-500">Fase L0 - Definición inicial de la idea y el proyecto</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm bg-slate-50 p-4 rounded-md border border-slate-100">
                    <div>
                      <span className="text-slate-500 block mb-1 font-semibold uppercase text-xs">Descripción del Proyecto</span>
                      <p className="font-medium text-slate-800">{activeProject?.description || 'Sin descripción'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-1 font-semibold uppercase text-xs">Propietario (Sponsor)</span>
                      <p className="font-medium text-slate-800 flex items-center gap-2">
                        <span className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                          {users.find(u => u.id === activeProject?.ownerId)?.name.charAt(0) || '?'}
                        </span>
                        {users.find(u => u.id === activeProject?.ownerId)?.name || 'No asignado'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-[400px]">
                  <KanbanBoard gate="L0" />
                </div>
                {renderApprovalButton()}
              </div>
            );
          case 'L1':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-2">L1: Viabilidad Técnica</h2>
                  <p className="text-sm text-slate-600">En esta fase se analiza la viabilidad técnica del proyecto.</p>
                </div>
                <div className="flex-1 min-h-[400px]">
                  <KanbanBoard gate="L1" />
                </div>
                {renderApprovalButton()}
              </div>
            );
          case 'L2':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-2">L2: Caso de Negocio</h2>
                  <p className="text-sm text-slate-600">Desarrollo y aprobación del caso de negocio.</p>
                </div>
                <div className="flex-1 min-h-[400px]">
                  <KanbanBoard gate="L2" />
                </div>
                {renderApprovalButton()}
              </div>
            );
          case 'L3':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-2">L3: Cronograma de Proyecto</h2>
                  <p className="text-sm text-slate-600">Planificación detallada, asignación de responsables, costos y dependencias.</p>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 min-h-[400px]">
                  <div className="flex flex-col h-full">
                    <KanbanBoard gate="L3" />
                  </div>
                  <div className="flex flex-col h-full space-y-6">
                    <div className="h-1/2">
                      <GanttChart />
                    </div>
                    <div className="h-1/2">
                      <ResourcePlanner />
                    </div>
                  </div>
                </div>
                {renderApprovalButton()}
              </div>
            );
          case 'L4':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-2">L4: Captura de Beneficios</h2>
                  <p className="text-sm text-slate-600">Seguimiento mensual de beneficios económicos (Línea base, Forecast, Real).</p>
                </div>
                <div className="flex-1">
                  <BenefitsChart />
                </div>
                {renderApprovalButton()}
              </div>
            );
          case 'L5':
            return (
              <div className="space-y-6 h-full flex flex-col">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-2">L5: Análisis de Rendimiento</h2>
                  <p className="text-sm text-slate-600">Análisis del rendimiento del proyecto a 5 años de su finalización.</p>
                </div>
                <div className="flex-1">
                  <BenefitsChart />
                </div>
              </div>
            );
          case 'Repository':
            return <FileRepository />;
          case 'Settings':
            return <Settings />;
          default:
            return null;
        }
      })()}

      <TransitionModal 
        isOpen={showTransitionModal} 
        onClose={() => setShowTransitionModal(false)} 
        currentGate={currentView as Gate} 
        nextGate={getNextGate(currentView as Gate)} 
      />
    </>
  );
};
