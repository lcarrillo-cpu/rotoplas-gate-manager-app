import React from 'react';
import { useAppContext } from '../../store/AppContext';
import { UserCircle } from 'lucide-react';

export const ResourcePlanner: React.FC = () => {
  const { users, tasks, activeProjectId } = useAppContext();

  if (!activeProjectId) return null;

  const projectTasks = tasks.filter(t => t.projectId === activeProjectId);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-bold text-slate-800 mb-6">Planeación de Recursos</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => {
          const userTasks = projectTasks.filter(t => t.assigneeId === user.id);
          const totalCost = userTasks.reduce((acc, t) => acc + (t.cost || 0), 0);
          
          return (
            <div key={user.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50">
              <div className="flex items-center gap-3 mb-4 border-b border-slate-200 pb-3">
                <UserCircle className="w-10 h-10 text-slate-400" />
                <div>
                  <h3 className="font-bold text-slate-800">{user.name}</h3>
                  <p className="text-xs text-slate-500">{user.role}</p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tareas asignadas:</span>
                  <span className="font-semibold">{userTasks.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Costo asociado:</span>
                  <span className="font-semibold text-blue-600">${totalCost.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase text-slate-500">Hitos / Tareas</h4>
                {userTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Sin tareas asignadas</p>
                ) : (
                  <ul className="space-y-1">
                    {userTasks.map(t => (
                      <li key={t.id} className="text-xs bg-white border border-slate-200 p-2 rounded flex justify-between items-center">
                        <span className="truncate pr-2">{t.title}</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-600 shrink-0">{t.gate}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
