import { useState, useEffect } from 'react';
import { X, Package, Tag, Scale, Ruler, Image as ImageIcon, Loader2, Star, MessageSquare } from 'lucide-react';
import { MAPA_IMAGENS, type Produto } from './TabelaProdutos'; 
import { api } from '../../services/api'; 

interface ModalDetalhesProps {
  produto: Produto | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ModalDetalhes({ produto, isOpen, onClose }: ModalDetalhesProps) {
  const [detalhesCompletos, setDetalhesCompletos] = useState<Produto | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (isOpen && produto) {
      const buscarDetalhes = async () => {
        setCarregando(true);
        try {
          const id = produto.id_produto || produto.id;
          const resposta = await api.get(`/produtos/${id}/detalhes`); 
          setDetalhesCompletos(resposta.data);
        } catch (erro) {
          console.error("Erro ao buscar detalhes do produto:", erro);
          setDetalhesCompletos(produto);
        } finally {
          setCarregando(false);
        }
      };
      
      buscarDetalhes();
    } else {
      setDetalhesCompletos(null);
    }
  }, [isOpen, produto]);

  if (!isOpen || !produto) return null;

  const formatarLabel = (texto: string) => {
    return texto.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatarValorExibicao = (valor: any) => {
    if (valor === null || valor === undefined) return '-';
    if (typeof valor === 'object') return JSON.stringify(valor); 
    return String(valor);
  };

  const renderizarEstrelas = (nota: number) => {
    return (
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star 
            key={index} 
            className={`w-3.5 h-3.5 ${index < nota ? 'fill-yellow-500 text-yellow-500' : 'fill-slate-700 text-slate-700'}`} 
          />
        ))}
      </div>
    );
  };

  const produtoExibido = detalhesCompletos || produto;
  const categoriaNormalizada = produtoExibido.categoria_produto?.trim().toLowerCase() || "";
  const imagemExibida = produtoExibido.imagem || MAPA_IMAGENS[categoriaNormalizada];

  const temAvaliacoes = Array.isArray(produtoExibido.avaliacoes) && produtoExibido.avaliacoes.length > 0;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-800">
        
        {/* CABEÇALHO - Agora com fundo Slate e Gradient sutil */}
        <div className="px-8 py-6 border-b border-slate-800 flex justify-between items-start bg-slate-900 shrink-0">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 bg-slate-800 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-slate-700 shadow-xl shrink-0">
              {imagemExibida ? (
                <img
                  src={imagemExibida}
                  alt={produtoExibido.nome_produto}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.currentTarget;
                    const parent = target.parentElement;
                    if (parent) {
                      target.style.display = 'none'; 
                      parent.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;
                    }
                  }}
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-slate-600" />
              )}
            </div>

            <div className="flex flex-col justify-center">
              <h2 className="text-2xl font-black text-white leading-tight tracking-tight">
                {produtoExibido.nome_produto || 'Produto Sem Nome'}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="bg-slate-800 text-slate-400 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border border-slate-700">
                  ID: {produtoExibido.id_produto || produtoExibido.id}
                </span>
                <span className="bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-indigo-500/20">
                  <Tag className="w-3 h-3" />
                  {produtoExibido.categoria_produto || 'Sem Categoria'}
                </span>
              </div>
            </div>
          </div>
          
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500 hover:text-cyan-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* CORPO DO MODAL - Fundo Slate 900 */}
        <div className="p-8 overflow-y-auto flex-1 bg-slate-900">
          {carregando ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
              <span className="text-xs font-black uppercase tracking-widest">Querying Asset Data...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
              
              {/* INFORMAÇÕES GERAIS */}
              {Object.entries(produtoExibido).filter(([chave]) => 
                !['id', 'id_produto', 'nome_produto', 'categoria_produto', 'imagem', 'avaliacoes', 'total_vendas', 'media_avaliacoes'].includes(chave) &&
                !chave.includes('centimetro') && !chave.includes('grama')
              ).length > 0 && (
                <div className="md:col-span-2">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
                    <Package className="w-4 h-4 text-indigo-500" /> Informações Gerais
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(produtoExibido).map(([chave, valor]) => {
                      if (['id', 'id_produto', 'nome_produto', 'categoria_produto', 'imagem', 'avaliacoes', 'total_vendas', 'media_avaliacoes'].includes(chave)) return null;
                      if (chave.includes('centimetro') || chave.includes('grama')) return null;

                      return (
                        <div key={chave} className="bg-slate-800/40 p-4 rounded-xl border border-slate-800/50">
                          <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                            {formatarLabel(chave)}
                          </span>
                          <span className="font-bold text-slate-200 break-words">
                            {formatarValorExibicao(valor)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* AVALIAÇÕES DOS CLIENTES - Dark Style */}
              {temAvaliacoes && (
                <div className="md:col-span-2">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-cyan-400" /> Client Logs (Feedback)
                  </h3>
                  <div 
                    className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-2" 
                    style={{ scrollbarWidth: 'thin' }} 
                  >
                    {produtoExibido.avaliacoes.map((av: any) => (
                      <div key={av.id_avaliacao} className="bg-slate-800/30 p-4 rounded-xl border border-slate-800 shadow-sm hover:border-slate-700 transition-all shrink-0">
                        <div className="flex justify-between items-start mb-2 gap-4">
                          <h4 className="font-bold text-slate-100 flex-1">{av.titulo_comentario || 'Sem título'}</h4>
                          <div className="shrink-0 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                            {renderizarEstrelas(av.avaliacao || 0)}
                          </div>
                        </div>
                        {av.comentario && (
                          <p className="text-sm text-slate-400 leading-relaxed italic">
                            "{av.comentario}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LOGÍSTICA E DIMENSÕES */}
              <div className="md:col-span-2">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-violet-400" /> Logística e Dimensões
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { l: 'Peso', v: `${produtoExibido.peso_produto_gramas || 0}g`, i: Scale },
                    { l: 'Compr.', v: `${produtoExibido.comprimento_centimetros || 0}cm`, i: Ruler },
                    { l: 'Largura', v: `${produtoExibido.largura_centimetros || 0}cm`, i: Ruler },
                    { l: 'Altura', v: `${produtoExibido.altura_centimetros || 0}cm`, i: Ruler }
                  ].map((dim, i) => (
                    <div key={i} className="bg-slate-800/40 p-4 rounded-xl border border-slate-800/50 flex flex-col items-center text-center hover:bg-slate-800 transition-colors">
                      <dim.i className="w-5 h-5 text-slate-500 mb-2" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">{dim.l}</span>
                      <span className="font-black text-slate-200">{dim.v}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* RODAPÉ - Botão em Gradiente */}
        <div className="p-6 border-t border-slate-800 bg-slate-900 shrink-0">
          <button 
            onClick={onClose} 
            className="w-full py-4 bg-gradient-to-r from-indigo-700 to-violet-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/20 hover:scale-[1.01]"
          >
            Fechar Detalhes
          </button>
        </div>

      </div>
    </div>
  );
}