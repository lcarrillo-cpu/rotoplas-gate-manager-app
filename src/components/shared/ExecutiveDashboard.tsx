import React from 'react';
import { useAppContext } from '../../store/AppContext';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export const ExecutiveDashboard: React.FC = () => {
  const { projects, tasks, benefits } = useAppContext();

  // PMI Metrics Calculations
  const calculateMetrics = (projectId: string) => {
    const projectTasks = (tasks || []).filter(t => t.projectId === projectId);
    const project = (projects || []).find(p => p.id === projectId);
    
    const bac = project?.budget || 0; // Budget at Completion
    
    // EV (Earned Value) = % complete * BAC
    const completedTasks = projectTasks.filter(t => t.status === 'Done');
    const percentComplete = projectTasks.length ? completedTasks.length / projectTasks.length : 0;
    const ev = percentComplete * bac;

    // AC (Actual Cost) = Sum of actual costs of completed tasks
    const ac = completedTasks.reduce((sum, t) => sum + (t.cost || 0), 0);

    // PV (Planned Value) = Sum of costs of tasks that SHOULD be completed by today
    const today = new Date();
    const plannedTasks = projectTasks.filter(t => t.endDate && new Date(t.endDate) <= today);
    const pv = plannedTasks.reduce((sum, t) => sum + (t.cost || 0), 0) || 1; // Avoid div by 0

    const cpi = ac === 0 ? 1 : ev / ac; // Cost Performance Index
    const spi = ev / pv; // Schedule Performance Index

    return { cpi, spi, percentComplete, ev, ac, pv, bac };
  };

  return (
    <div className="space-y-6 h-full overflow-y-auto">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          Dashboard Ejecutivo (PMI)
        </h2>
        <p className="text-sm text-slate-600">Visión global del portafolio de proyectos y métricas de rendimiento.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Proyectos Activos</p>
            <p className="text-2xl font-bold text-slate-800">{(projects || []).length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Hitos Completados</p>
            <p className="text-2xl font-bold text-slate-800">{(tasks || []).filter(t => t.status === 'Done').length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Tareas en Riesgo/Retraso</p>
            <p className="text-2xl font-bold text-slate-800">
              {(tasks || []).filter(t => t.status !== 'Done' && t.endDate && new Date(t.endDate) < new Date()).length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800">Estado del Portafolio</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Proyecto</th>
                <th className="px-4 py-3 font-semibold">Fase Actual</th>
                <th className="px-4 py-3 font-semibold">Progreso</th>
                <th className="px-4 py-3 font-semibold text-center" title="Schedule Performance Index (>1 es bueno)">SPI</th>
                <th className="px-4 py-3 font-semibold text-center" title="Cost Performance Index (>1 es bueno)">CPI</th>
                <th className="px-4 py-3 font-semibold text-right">Presupuesto (BAC)</th>
                <th className="px-4 py-3 font-semibold text-center">Estado</th>
              </tr>
            </thead>
            <tbody>
              {(projects || []).map(project => {
                const metrics = calculateMetrics(project.id);
                const isDelayed = metrics.spi < 0.95;
                const isOverBudget = metrics.cpi < 0.95;
                
                let statusColor = 'bg-green-100 text-green-700';
                let statusText = 'On Track';
                
                if (isDelayed || isOverBudget) {
                  statusColor = 'bg-amber-100 text-amber-700';
                  statusText = 'At Risk';
                }
                if (metrics.spi < 0.8) {
                  statusColor = 'bg-red-100 text-red-700';
                  statusText = 'Delayed';
                }

                return (
                  <tr key={project.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-4 font-medium text-slate-800">{project.name}</td>
                    <td className="px-4 py-4">
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">{project.currentGate}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-200 rounded-full h-2 max-w-[100px]">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${metrics.percentComplete * 100}%` }}></div>
                        </div>
                        <span className="text-xs text-slate-500">{(metrics.percentComplete * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className={`px-4 py-4 text-center font-bold ${metrics.spi >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                      {metrics.spi.toFixed(2)}
                    </td>
                    <td className={`px-4 py-4 text-center font-bold ${metrics.cpi >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                      {metrics.cpi.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-right text-slate-600">
                      ${metrics.bac.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                        {statusText}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
