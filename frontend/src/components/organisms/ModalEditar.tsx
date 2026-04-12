import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import type { Produto } from './TabelaProdutos';

interface ModalEditarProps {
  produto: Produto | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string | number, payload: Partial<Produto>, metodo: 'PUT' | 'PATCH') => void;
}

export function ModalEditar({ produto, isOpen, onClose, onSave }: ModalEditarProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    if (produto) {
      const dadosIniciais = { ...produto };
      // Removemos apenas para não mostrar na tela como input editável
      delete dadosIniciais.id;
      delete dadosIniciais.id_produto;
      setFormData(dadosIniciais);
    }
  }, [produto]);

  if (!isOpen || !produto) return null;

  const handleChange = (chave: string, valor: string) => {
    setFormData(prev => ({
      ...prev,
      [chave]: valor
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const chavesEditaveis = Object.keys(formData);
    const camposAlterados: Record<string, any> = {};
    let mudouAlgo = false;

    chavesEditaveis.forEach(chave => {
      if (formData[chave] !== produto[chave]) {
        camposAlterados[chave] = formData[chave];
        mudouAlgo = true;
      }
    });

    if (!mudouAlgo) {
      onClose();
      return; 
    }

    const idOriginal = produto.id_produto || produto.id!;
    const isAlteracaoTotal = Object.keys(camposAlterados).length === chavesEditaveis.length;
    const metodo = isAlteracaoTotal ? 'PUT' : 'PATCH';
    
    const payload = isAlteracaoTotal 
      ? { ...formData, id_produto: idOriginal } 
      : camposAlterados;
    
    onSave(idOriginal, payload, metodo);
    onClose();
  };

  const chavesParaEditar = Object.keys(formData);

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-800">
        <div className="px-8 py-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 shrink-0">
          <div className="flex flex-col">
            <h3 className="font-bold text-white">Editar Produto</h3>
            <span className="text-[10px] text-cyan-500 font-mono font-bold uppercase tracking-widest">{produto.id_produto}</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <div className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900">
            {chavesParaEditar.map((chave) => {
              const labelFormatada = chave.replace(/_/g, ' ').toUpperCase();
              const ocupaLinhaInteira = chave.includes('nome') || chave.includes('descricao') || chave.includes('imagem');
              
              return (
                <div key={chave} className={ocupaLinhaInteira ? 'md:col-span-2' : ''}>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">
                    {labelFormatada}
                  </label>
                  <input 
                    type="text"
                    value={formData[chave] || ''}
                    onChange={(e) => handleChange(chave, e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 focus:ring-2 focus:ring-cyan-500 outline-none transition-all text-sm font-medium"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-8 pt-4 border-t border-slate-800 flex gap-3 shrink-0 bg-slate-900">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-500 hover:text-white transition-colors">
              Cancelar
            </button>
            <button type="submit" className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20 hover:opacity-90 transition-all">
              <Save className="w-4 h-4" />
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}