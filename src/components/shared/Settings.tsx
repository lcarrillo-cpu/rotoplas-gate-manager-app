import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Shield, UserPlus, X } from 'lucide-react';
import { Role, User } from '../../types';

export const Settings: React.FC = () => {
  const { users, addUser, updateUser } = useAppContext();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<User | null>(null);
  
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>('Team Member');

  const handleInvite = () => {
    if (newUserName && newUserEmail) {
      addUser({ name: newUserName, email: newUserEmail, role: newUserRole });
      setShowInviteModal(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserRole('Team Member');
    }
  };

  const handleSaveEdit = () => {
    if (showEditModal) {
      updateUser(showEditModal.id, { role: showEditModal.role });
      setShowEditModal(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 h-full relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Configuración y Permisos</h2>
          <p className="text-sm text-slate-500">Gestiona los niveles de acceso de las personas de la organización.</p>
        </div>
        <button 
          onClick={() => setShowInviteModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Invitar Usuario
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-semibold">Nombre</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Rol / Nivel de Acceso</th>
              <th className="px-4 py-3 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-slate-100">
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                    {user.name.charAt(0)}
                  </div>
                  {user.name}
                </td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-max
                    ${user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 
                      user.role === 'Project Manager' ? 'bg-blue-100 text-blue-700' : 
                      'bg-slate-100 text-slate-700'}`}
                  >
                    {user.role === 'Admin' && <Shield className="w-3 h-3" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button 
                    onClick={() => setShowEditModal(user)}
                    className="text-blue-600 hover:underline text-xs font-medium"
                  >
                    Editar Rol
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">Invitar Usuario</h3>
              <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo</label>
                <input 
                  type="text" 
                  className="w-full border rounded p-2 text-sm"
                  value={newUserName}
                  onChange={e => setNewUserName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
                <input 
                  type="email" 
                  className="w-full border rounded p-2 text-sm"
                  value={newUserEmail}
                  onChange={e => setNewUserEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
                <select 
                  className="w-full border rounded p-2 text-sm"
                  value={newUserRole}
                  onChange={e => setNewUserRole(e.target.value as Role)}
                >
                  <option value="Admin">Admin</option>
                  <option value="Project Manager">Project Manager</option>
                  <option value="Team Member">Team Member</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50 rounded-b-lg">
              <button onClick={() => setShowInviteModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded">Cancelar</button>
              <button onClick={handleInvite} className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">Invitar</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">Editar Rol</h3>
              <button onClick={() => setShowEditModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-slate-600">Modificando permisos para: <strong>{showEditModal.name}</strong></p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nuevo Rol</label>
                <select 
                  className="w-full border rounded p-2 text-sm"
                  value={showEditModal.role}
                  onChange={e => setShowEditModal({...showEditModal, role: e.target.value as Role})}
                >
                  <option value="Admin">Admin</option>
                  <option value="Project Manager">Project Manager</option>
                  <option value="Team Member">Team Member</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50 rounded-b-lg">
              <button onClick={() => setShowEditModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded">Cancelar</button>
              <button onClick={handleSaveEdit} className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
