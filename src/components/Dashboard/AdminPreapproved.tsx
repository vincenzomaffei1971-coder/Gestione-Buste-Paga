import React, { useState } from 'react';
import { History, Trash2 } from 'lucide-react';

interface AdminPreapprovedProps {
  preapprovedList: any[];
  deletePreApproved: (email: string) => Promise<void>;
}

export const AdminPreapproved = ({ preapprovedList, deletePreApproved }: AdminPreapprovedProps) => {
  const [emailToDelete, setEmailToDelete] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-light tracking-tight mb-2">Pre-autorizzati</h1>
        <p className="text-zinc-500">Lista delle email e dei profili in attesa di primo accesso.</p>
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-100">
            <tr>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">Email</th>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">Data Aggiunta</th>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">Tipo</th>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {preapprovedList.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-zinc-400 text-sm">Nessun utente pre-autorizzato.</td>
              </tr>
            ) : (
              preapprovedList.map((item, idx) => (
                <tr key={idx} className="hover:bg-zinc-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center">
                        <History className="w-4 h-4 text-zinc-400" />
                      </div>
                      <span className="text-sm font-medium">{item.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500">
                    {item.addedAt ? new Date(item.addedAt).toLocaleDateString() : 'N/D'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-lg ${item.name ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {item.name ? 'Profilo' : 'Email'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setEmailToDelete(item.email)}
                      className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                      title="Elimina"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Pre-approved Confirmation Modal */}
      {emailToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-red-600">Elimina Pre-autorizzazione</h3>
            <p className="text-zinc-500 mb-8 leading-relaxed">
              Sei sicuro di voler rimuovere <span className="font-bold text-black">{emailToDelete}</span> dalla lista dei pre-autorizzati? Questa azione è irreversibile.
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setEmailToDelete(null)}
                className="flex-1 px-6 py-3 rounded-xl font-medium bg-zinc-100 hover:bg-zinc-200 transition-colors"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deletePreApproved(emailToDelete);
                  setEmailToDelete(null);
                }}
                className="flex-1 px-6 py-3 rounded-xl font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Elimina
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
