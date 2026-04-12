import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { Produto } from './TabelaProdutos';

interface ModalAdicionarProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (produto: Partial<Produto>) => Promise<void> | void;
}

export function ModalAdicionar({ isOpen, onClose, onSave }: ModalAdicionarProps) {
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [preco, setPreco] = useState('');
  const [imagem, setImagem] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [largura, setLargura] = useState('');
  const [comprimento, setComprimento] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNome(''); setCategoria(''); setPreco(''); setImagem('');
      setPeso(''); setAltura(''); setLargura(''); setComprimento('');
      setSalvando(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    try {
      const novoProduto: any = { nome_produto: nome, categoria_produto: categoria };
      if (peso) novoProduto.peso_produto_gramas = parseFloat(peso);
      if (altura) novoProduto.altura_centimetros = parseFloat(altura);
      if (largura) novoProduto.largura_centimetros = parseFloat(largura);
      if (comprimento) novoProduto.comprimento_centimetros = parseFloat(comprimento);
      await onSave(novoProduto);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        
        <div className="flex justify-between items-center p-8 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Adicionar Novo Produto</h2>
            <p className="text-sm text-slate-500 mt-1">Preencha os dados básicos e dimensões do item.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-cyan-400 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider">Dados Básicos</h3>
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">Nome do Produto <span className="text-red-500">*</span></label>
                <input 
                  type="text" required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Teclado Mecânico RGB"
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Categoria <span className="text-red-500">*</span></label>
                  <input 
                    type="text" required value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ex: informatica_acessorios"
                    className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Preço (R$)</label>
                  <input 
                    type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0.00"
                    className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-800" />

            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider">Dimensões e Peso</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Peso (g)', val: peso, set: setPeso, ph: '500' },
                  { label: 'Altura (cm)', val: altura, set: setAltura, ph: '10' },
                  { label: 'Largura (cm)', val: largura, set: setLargura, ph: '20' },
                  { label: 'Compr. (cm)', val: comprimento, set: setComprimento, ph: '30' }
                ].map((item, idx) => (
                  <div key={idx}>
                    <label className="block text-sm font-bold text-slate-300 mb-2">{item.label}</label>
                    <input 
                      type="number" value={item.val} onChange={(e) => item.set(e.target.value)} placeholder={item.ph}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-slate-800" />

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">URL da Imagem</label>
              <input 
                type="url" value={imagem} onChange={(e) => setImagem(e.target.value)} placeholder="https://exemplo.com/imagem.jpg"
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-end gap-3 pt-6 border-t border-slate-800">
            <button type="button" onClick={onClose} disabled={salvando} className="px-6 py-3 font-bold text-slate-500 hover:text-white transition-colors">
              Cancelar
            </button>
            <button 
              type="submit" disabled={salvando}
              className="flex items-center px-6 py-3 font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-xl shadow-indigo-900/20 hover:opacity-90 transition-all"
            >
              {salvando ? 'Salvando...' : <><Check className="w-5 h-5 mr-2" /> Criar Produto</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}