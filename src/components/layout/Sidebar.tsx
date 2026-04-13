import React from 'react';
import { useAppContext } from '../../store/AppContext';
import { Gate } from '../../types';
import { 
  LayoutDashboard, 
  Lightbulb, 
  Microscope, 
  Briefcase, 
  CalendarDays, 
  TrendingUp, 
  BarChart3,
  Settings,
  FolderOpen
} from 'lucide-react';
import { cn } from '../../lib/utils';

const gates: { id: Gate; label: string; icon: React.ElementType }[] = [
  { id: 'L0', label: 'L0: Idea & Acta', icon: Lightbulb },
  { id: 'L1', label: 'L1: Viabilidad', icon: Microscope },
  { id: 'L2', label: 'L2: Caso de Negocio', icon: Briefcase },
  { id: 'L3', label: 'L3: Cronograma', icon: CalendarDays },
  { id: 'L4', label: 'L4: Beneficios', icon: TrendingUp },
  { id: 'L5', label: 'L5: Rendimiento', icon: BarChart3 },
];

export const Sidebar: React.FC = () => {
  const { projects, activeProjectId, setActiveProject, currentView, setCurrentView } = useAppContext();
  const activeProject = projects.find(p => p.id === activeProjectId);

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col">
      <div className="p-4 flex items-center gap-3 text-white font-bold text-xl border-b border-slate-800">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
          <span className="text-white">R</span>
        </div>
        L-Gate Manager
      </div>

      <div className="p-4 border-b border-slate-800">
        <label className="text-xs uppercase text-slate-500 font-semibold mb-2 block">Proyecto Activo</label>
        <select 
          className="w-full bg-slate-800 border-none rounded p-2 text-sm text-white focus:ring-2 focus:ring-blue-500"
          value={activeProjectId || ''}
          onChange={(e) => setActiveProject(e.target.value)}
        >
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Vista Ejecutiva
        </div>
        <nav className="space-y-1 px-2 mb-6">
          <button 
            className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", currentView === 'Dashboard' ? "bg-blue-600 text-white" : "hover:bg-slate-800 hover:text-white")}
            onClick={() => setCurrentView('Dashboard')}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard PMI
          </button>
        </nav>

        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Fases del Proyecto
        </div>
        <nav className="space-y-1 px-2">
          {gates.map((gate) => {
            const Icon = gate.icon;
            const isActive = currentView === gate.id;
            return (
              <button
                key={gate.id}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-blue-600 text-white" 
                    : "hover:bg-slate-800 hover:text-white"
                )}
                onClick={() => setCurrentView(gate.id)}
              >
                <Icon className="w-4 h-4" />
                {gate.label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 mt-8 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Recursos y Archivos
        </div>
        <nav className="space-y-1 px-2">
          <button 
            className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", currentView === 'Repository' ? "bg-blue-600 text-white" : "hover:bg-slate-800 hover:text-white")}
            onClick={() => setCurrentView('Repository')}
          >
            <FolderOpen className="w-4 h-4" />
            Repositorio Documental
          </button>
          <button 
            className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", currentView === 'Settings' ? "bg-blue-600 text-white" : "hover:bg-slate-800 hover:text-white")}
            onClick={() => setCurrentView('Settings')}
          >
            <Settings className="w-4 h-4" />
            Configuración y Permisos
          </button>
        </nav>
      </div>
    </div>
  );
};
