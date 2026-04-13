import React, { useMemo } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Task } from '../../types';
import { format, differenceInDays, addDays, min, max } from 'date-fns';

export const GanttChart: React.FC = () => {
  const { tasks, activeProjectId, users } = useAppContext();
  
  const projectTasks = useMemo(() => {
    return tasks
      .filter(t => t.projectId === activeProjectId && t.startDate && t.endDate)
      .sort((a, b) => new Date(a.startDate!).getTime() - new Date(b.startDate!).getTime());
  }, [tasks, activeProjectId]);

  if (!activeProjectId) return <div>Seleccione un proyecto</div>;
  if (projectTasks.length === 0) return <div className="p-8 text-center text-slate-500">No hay tareas con fechas definidas para mostrar en el Gantt. Añade fechas a las tareas en el Kanban.</div>;

  const minDate = min(projectTasks.map(t => new Date(t.startDate!)));
  const maxDate = max(projectTasks.map(t => new Date(t.endDate!)));
  const totalDays = differenceInDays(maxDate, minDate) + 1;

  // Generate an array of dates for the header
  const dates = Array.from({ length: totalDays }).map((_, i) => addDays(minDate, i));

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <h2 className="text-lg font-bold text-slate-800">Cronograma del Proyecto (Gantt)</h2>
        <div className="text-sm text-slate-500">
          {format(minDate, 'dd MMM yyyy')} - {format(maxDate, 'dd MMM yyyy')}
        </div>
      </div>
      
      <div className="overflow-auto flex-1">
        <div className="min-w-max">
          {/* Header */}
          <div className="flex border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
            <div className="w-64 shrink-0 p-3 font-semibold text-sm text-slate-700 border-r border-slate-200 sticky left-0 bg-slate-50 z-20">
              Tarea / Hito
            </div>
            <div className="w-32 shrink-0 p-3 font-semibold text-sm text-slate-700 border-r border-slate-200">
              Responsable
            </div>
            <div className="w-24 shrink-0 p-3 font-semibold text-sm text-slate-700 border-r border-slate-200">
              Costo ($)
            </div>
            <div className="flex">
              {dates.map((date, i) => (
                <div key={i} className="w-10 shrink-0 border-r border-slate-200 flex flex-col items-center justify-center py-1">
                  <span className="text-[10px] text-slate-400 uppercase">{format(date, 'MMM')}</span>
                  <span className="text-xs font-medium text-slate-700">{format(date, 'dd')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="relative">
            {projectTasks.map((task, index) => {
              const startOffset = differenceInDays(new Date(task.startDate!), minDate);
              const duration = differenceInDays(new Date(task.endDate!), new Date(task.startDate!)) + 1;
              const assignee = users.find(u => u.id === task.assigneeId);

              return (
                <div key={task.id} className="flex border-b border-slate-100 hover:bg-slate-50 group">
                  <div className="w-64 shrink-0 p-3 text-sm text-slate-800 border-r border-slate-200 sticky left-0 bg-white group-hover:bg-slate-50 z-10 truncate">
                    {task.title}
                  </div>
                  <div className="w-32 shrink-0 p-3 text-sm text-slate-600 border-r border-slate-200 truncate">
                    {assignee?.name || 'Sin asignar'}
                  </div>
                  <div className="w-24 shrink-0 p-3 text-sm text-slate-600 border-r border-slate-200 text-right">
                    {task.cost ? `$${task.cost.toLocaleString()}` : '-'}
                  </div>
                  <div className="flex relative items-center py-2">
                    {/* Grid lines */}
                    {dates.map((_, i) => (
                      <div key={i} className="w-10 shrink-0 border-r border-slate-100 h-full absolute top-0" style={{ left: `${i * 40}px` }} />
                    ))}
                    
                    {/* Task Bar */}
                    <div 
                      className="absolute h-6 bg-blue-500 rounded-sm shadow-sm flex items-center px-2 text-[10px] text-white font-medium overflow-hidden whitespace-nowrap z-10"
                      style={{ 
                        left: `${startOffset * 40}px`, 
                        width: `${duration * 40}px`,
                        top: '50%',
                        transform: 'translateY(-50%)'
                      }}
                      title={`${task.title} (${format(new Date(task.startDate!), 'dd/MM')} - ${format(new Date(task.endDate!), 'dd/MM')})`}
                    >
                      {duration > 1 && task.title}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
