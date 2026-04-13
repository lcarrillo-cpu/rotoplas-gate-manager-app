import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Task, TaskStatus, Gate } from '../../types';
import { useAppContext } from '../../store/AppContext';
import { Plus, MoreVertical, Calendar, DollarSign, User as UserIcon, X } from 'lucide-react';

interface KanbanBoardProps {
  gate: Gate;
}

const COLUMNS: TaskStatus[] = ['To Do', 'In Progress', 'Review', 'Done'];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ gate }) => {
  const { tasks, activeProjectId, updateTask, addTask, users, deleteTask } = useAppContext();
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  if (!activeProjectId) return <div>Seleccione un proyecto</div>;

  const gateTasks = tasks.filter(t => t.projectId === activeProjectId && t.gate === gate);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId as TaskStatus;
    
    updateTask(taskId, { status: newStatus });
  };

  const handleAddTask = (status: TaskStatus) => {
    if (!newTaskTitle.trim()) return;
    addTask({
      projectId: activeProjectId,
      gate,
      title: newTaskTitle,
      description: '',
      status
    });
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const handleSaveEdit = () => {
    if (editingTask) {
      updateTask(editingTask.id, editingTask);
      setEditingTask(null);
    }
  };

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800">Tablero Kanban - {gate}</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Hito / Tarea
        </button>
      </div>

      {isAdding && (
        <div className="mb-4 p-4 bg-white border border-slate-200 rounded-lg shadow-sm flex gap-3 items-center">
          <input 
            autoFocus
            type="text" 
            placeholder="Título de la tarea..." 
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddTask('To Do')}
          />
          <button onClick={() => handleAddTask('To Do')} className="bg-blue-600 text-white px-4 py-2 rounded text-sm">Añadir</button>
          <button onClick={() => setIsAdding(false)} className="text-slate-500 px-4 py-2 text-sm">Cancelar</button>
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 h-full overflow-x-auto pb-4">
          {COLUMNS.map(status => {
            const columnTasks = gateTasks.filter(t => t.status === status);
            return (
              <div key={status} className="flex-1 min-w-[280px] bg-slate-100 rounded-lg flex flex-col">
                <div className="p-3 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-700 text-sm">{status}</h3>
                  <span className="bg-slate-200 text-slate-600 text-xs px-2 py-1 rounded-full font-medium">
                    {columnTasks.length}
                  </span>
                </div>
                
                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps} 
                      ref={provided.innerRef}
                      className={`flex-1 p-3 space-y-3 overflow-y-auto ${snapshot.isDraggingOver ? 'bg-slate-200/50' : ''}`}
                    >
                      {columnTasks.map((task, index) => (
                        // @ts-ignore
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`bg-white p-3 rounded shadow-sm border border-slate-200 group cursor-pointer ${snapshot.isDragging ? 'shadow-md ring-2 ring-blue-500' : 'hover:border-blue-300'}`}
                              onClick={() => setEditingTask(task)}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="text-sm font-medium text-slate-900">{task.title}</h4>
                              </div>
                              {task.description && (
                                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{task.description}</p>
                              )}
                              <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                  <Calendar className="w-3 h-3" />
                                  {task.endDate ? new Date(task.endDate).toLocaleDateString() : 'Sin fecha'}
                                </div>
                                {task.assigneeId && (
                                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold" title={users.find(u => u.id === task.assigneeId)?.name}>
                                    {users.find(u => u.id === task.assigneeId)?.name.charAt(0)}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">Editar Hito / Tarea</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
                <input 
                  type="text" 
                  className="w-full border rounded p-2 text-sm"
                  value={editingTask.title}
                  onChange={e => setEditingTask({...editingTask, title: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
                <textarea 
                  className="w-full border rounded p-2 text-sm h-24"
                  value={editingTask.description || ''}
                  onChange={e => setEditingTask({...editingTask, description: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fecha Inicio</label>
                  <input 
                    type="date" 
                    className="w-full border rounded p-2 text-sm"
                    value={editingTask.startDate || ''}
                    onChange={e => setEditingTask({...editingTask, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fecha Fin</label>
                  <input 
                    type="date" 
                    className="w-full border rounded p-2 text-sm"
                    value={editingTask.endDate || ''}
                    onChange={e => setEditingTask({...editingTask, endDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Responsable</label>
                  <select 
                    className="w-full border rounded p-2 text-sm"
                    value={editingTask.assigneeId || ''}
                    onChange={e => setEditingTask({...editingTask, assigneeId: e.target.value})}
                  >
                    <option value="">Sin asignar</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Costo ($)</label>
                  <input 
                    type="number" 
                    className="w-full border rounded p-2 text-sm"
                    value={editingTask.cost || ''}
                    onChange={e => setEditingTask({...editingTask, cost: Number(e.target.value)})}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-between bg-slate-50 rounded-b-lg">
              <button 
                onClick={() => {
                  deleteTask(editingTask.id);
                  setEditingTask(null);
                }}
                className="text-red-600 hover:bg-red-50 px-3 py-2 rounded text-sm font-medium"
              >
                Eliminar
              </button>
              <div className="flex gap-2">
                <button onClick={() => setEditingTask(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded">Cancelar</button>
                <button onClick={handleSaveEdit} className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">Guardar Cambios</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
