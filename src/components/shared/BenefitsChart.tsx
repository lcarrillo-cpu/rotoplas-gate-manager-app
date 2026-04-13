import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Plus } from 'lucide-react';

export const BenefitsChart: React.FC = () => {
  const { benefits, activeProjectId, addBenefit } = useAppContext();
  const [isAdding, setIsAdding] = useState(false);
  const [newRecord, setNewRecord] = useState({ month: '', baseline: 0, forecast: 0, actual: 0 });

  if (!activeProjectId) return <div>Seleccione un proyecto</div>;

  const projectBenefits = benefits
    .filter(b => b.projectId === activeProjectId)
    .sort((a, b) => a.month.localeCompare(b.month));

  const handleAdd = () => {
    if (!newRecord.month) return;
    addBenefit({
      projectId: activeProjectId,
      month: newRecord.month,
      baseline: Number(newRecord.baseline),
      forecast: Number(newRecord.forecast),
      actual: Number(newRecord.actual)
    });
    setIsAdding(false);
    setNewRecord({ month: '', baseline: 0, forecast: 0, actual: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-slate-800">Captura de Beneficios (Ahorros / Ingresos)</h2>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Registrar Mes
          </button>
        </div>

        {isAdding && (
          <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-lg flex gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mes (YYYY-MM)</label>
              <input type="month" className="border rounded p-2 text-sm w-full" value={newRecord.month} onChange={e => setNewRecord({...newRecord, month: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Línea Base ($)</label>
              <input type="number" className="border rounded p-2 text-sm w-full" value={newRecord.baseline} onChange={e => setNewRecord({...newRecord, baseline: Number(e.target.value)})} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Forecast ($)</label>
              <input type="number" className="border rounded p-2 text-sm w-full" value={newRecord.forecast} onChange={e => setNewRecord({...newRecord, forecast: Number(e.target.value)})} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Real ($)</label>
              <input type="number" className="border rounded p-2 text-sm w-full" value={newRecord.actual} onChange={e => setNewRecord({...newRecord, actual: Number(e.target.value)})} />
            </div>
            <button onClick={handleAdd} className="bg-blue-600 text-white px-4 py-2 rounded text-sm h-[38px]">Guardar</button>
          </div>
        )}

        {projectBenefits.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projectBenefits} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => `$${value}`} />
                <Tooltip formatter={(value) => `$${value}`} />
                <Legend />
                <Line type="monotone" dataKey="baseline" name="Línea Base" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="actual" name="Real" stroke="#10b981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            No hay datos de beneficios registrados. Añade el primer mes para visualizar la gráfica.
          </div>
        )}
      </div>

      {projectBenefits.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-md font-bold text-slate-800 mb-4">Tabla de Datos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Mes</th>
                  <th className="px-4 py-3 font-semibold text-right">Línea Base</th>
                  <th className="px-4 py-3 font-semibold text-right">Forecast</th>
                  <th className="px-4 py-3 font-semibold text-right">Real</th>
                  <th className="px-4 py-3 font-semibold text-right">Desviación (Real vs Forecast)</th>
                </tr>
              </thead>
              <tbody>
                {projectBenefits.map((b) => {
                  const deviation = b.actual - b.forecast;
                  return (
                    <tr key={b.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-medium">{b.month}</td>
                      <td className="px-4 py-3 text-right text-slate-600">${b.baseline.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-slate-600">${b.forecast.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-medium">${b.actual.toLocaleString()}</td>
                      <td className={`px-4 py-3 text-right font-bold ${deviation >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {deviation > 0 ? '+' : ''}{deviation.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
