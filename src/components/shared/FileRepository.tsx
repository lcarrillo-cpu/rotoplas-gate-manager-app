import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { FileText, Upload, Trash2, Download } from 'lucide-react';

export const FileRepository: React.FC = () => {
  const { files, activeProjectId, addFile, currentUser } = useAppContext();
  const [isUploading, setIsUploading] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  if (!activeProjectId) return <div>Seleccione un proyecto</div>;

  const projectFiles = files.filter(f => f.projectId === activeProjectId);

  const handleUpload = () => {
    if (!newFileName || !currentUser) return;
    addFile({
      projectId: activeProjectId,
      gate: 'L0', // Default, could be selectable
      name: newFileName,
      url: '#',
      uploadedBy: currentUser.id
    });
    setNewFileName('');
    setIsUploading(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-slate-800">Repositorio de Archivos</h2>
        <button 
          onClick={() => setIsUploading(!isUploading)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Subir Archivo
        </button>
      </div>

      {isUploading && (
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-lg flex gap-3 items-center">
          <input 
            type="text" 
            placeholder="Nombre del documento (ej. Acta de Constitución.pdf)" 
            className="flex-1 border rounded px-3 py-2 text-sm"
            value={newFileName}
            onChange={e => setNewFileName(e.target.value)}
          />
          <button onClick={handleUpload} className="bg-blue-600 text-white px-4 py-2 rounded text-sm">Guardar</button>
        </div>
      )}

      {projectFiles.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
          <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p>No hay archivos adjuntos en este proyecto.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectFiles.map(file => (
            <div key={file.id} className="border border-slate-200 rounded-lg p-4 flex items-start gap-3 hover:border-blue-300 transition-colors group">
              <div className="bg-blue-50 p-2 rounded text-blue-600">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</h4>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded">{file.gate}</span>
                  <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="text-slate-400 hover:text-blue-600"><Download className="w-4 h-4" /></button>
                <button className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
