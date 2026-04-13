import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Bell, UserCircle, X, Check, Clock } from 'lucide-react';

export const Topbar: React.FC = () => {
  const { currentUser, users, setCurrentUser, addProject, notifications, markNotificationRead, simulateEmail, projects, tasks } = useAppContext();
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      addProject({ 
        name: newProjectName, 
        description: newProjectDesc || 'Nuevo proyecto', 
        currentGate: 'L0', 
        ownerId: currentUser?.id || 'u1',
        budget: 0,
        status: 'On Track'
      });
      setShowNewProjectModal(false);
      setNewProjectName('');
      setNewProjectDesc('');
    }
  };

  const unreadCount = (notifications || []).filter(n => !n.read).length;

  const handleSimulateCron = () => {
    // Simulate background job checking for delayed tasks or tasks due soon
    const today = new Date();
    const in3Days = new Date();
    in3Days.setDate(today.getDate() + 3);

    (tasks || []).forEach(task => {
      if (!task.endDate || !task.assigneeId || task.status === 'Done') return;

      const endDate = new Date(task.endDate);
      const project = projects.find(p => p.id === task.projectId);

      if (endDate < today) {
        simulateEmail(
          task.assigneeId,
          `URGENTE: Hito Retrasado - ${task.title}`,
          `El hito "${task.title}" del proyecto "${project?.name}" está retrasado. Fecha límite era: ${task.endDate}. Por favor actualiza el estado.`
        );
      } else if (endDate.toDateString() === today.toDateString()) {
        simulateEmail(
          task.assigneeId,
          `RECORDATORIO: Hito vence hoy - ${task.title}`,
          `El hito "${task.title}" del proyecto "${project?.name}" vence el día de hoy.`
        );
      } else if (endDate.toDateString() === in3Days.toDateString()) {
        simulateEmail(
          task.assigneeId,
          `AVISO: Hito vence en 3 días - ${task.title}`,
          `El hito "${task.title}" del proyecto "${project?.name}" vence en 3 días (${task.endDate}).`
        );
      }
    });

    alert("Simulación de Cron ejecutada. Revisa tus notificaciones (campana) para ver los correos generados.");
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-slate-800">
            Rotoplas Project Management
          </h1>
          <button 
            onClick={() => setShowNewProjectModal(true)}
            className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-700"
          >
            + Nuevo Proyecto
          </button>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={handleSimulateCron}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-amber-100 text-amber-700 rounded-md hover:bg-amber-200"
            title="Simular ejecución de tareas en segundo plano (Cron)"
          >
            <Clock className="w-3 h-3" />
            Simular Cron (Emails)
          </button>

          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-slate-500 hover:text-slate-700 relative p-2"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50 max-h-96 flex flex-col">
                <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-lg">
                  <h3 className="font-bold text-slate-800 text-sm">Notificaciones</h3>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                    {unreadCount} nuevas
                  </span>
                </div>
                <div className="overflow-y-auto flex-1 p-2 space-y-2">
                  {!(notifications || []).length ? (
                    <p className="text-center text-slate-500 text-sm py-4">No hay notificaciones</p>
                  ) : (
                    (notifications || []).map(notif => (
                      <div 
                        key={notif.id} 
                        className={`p-3 rounded-md border text-sm ${notif.read ? 'bg-white border-slate-100' : 'bg-blue-50 border-blue-100'}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-slate-800">{notif.title}</span>
                          {!notif.read && (
                            <button onClick={() => markNotificationRead(notif.id)} className="text-blue-600 hover:text-blue-800" title="Marcar como leída">
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-slate-600 text-xs mb-2">{notif.message}</p>
                        <span className="text-[10px] text-slate-400">{new Date(notif.createdAt).toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-900">{currentUser?.name}</div>
              <div className="text-xs text-slate-500">{currentUser?.role}</div>
            </div>
            <UserCircle className="w-8 h-8 text-slate-400" />
            
            <select 
              className="text-xs border rounded p-1 ml-2"
              value={currentUser?.id || ''}
              onChange={(e) => {
                const u = users.find(u => u.id === e.target.value);
                if (u) setCurrentUser(u);
              }}
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>Simular: {u.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">Crear Nuevo Proyecto</h3>
              <button onClick={() => setShowNewProjectModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del Proyecto</label>
                <input 
                  autoFocus
                  type="text" 
                  className="w-full border rounded p-2 text-sm"
                  placeholder="Ej. Nueva Planta Purificadora"
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descripción Inicial</label>
                <textarea 
                  className="w-full border rounded p-2 text-sm h-24"
                  placeholder="Breve descripción de la idea..."
                  value={newProjectDesc}
                  onChange={e => setNewProjectDesc(e.target.value)}
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50 rounded-b-lg">
              <button onClick={() => setShowNewProjectModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded">Cancelar</button>
              <button onClick={handleCreateProject} className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">Crear Proyecto</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
