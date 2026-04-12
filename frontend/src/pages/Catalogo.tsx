import { useState, useEffect } from 'react';
import { Plus, Box, ChevronLeft, ChevronRight, Layers, Database } from 'lucide-react';
import { api } from '../services/api';
import { BarraBusca } from '../components/molecules/BarraBusca';
import { TabelaProdutos } from '../components/organisms/TabelaProdutos';
import { ModalEditar } from '../components/organisms/ModalEditar';
import { ModalAdicionar } from '../components/organisms/ModalAdicionar';
import type { Produto } from '../components/organisms/TabelaProdutos';
import { toast } from 'sonner'; 
import { ModalDetalhes } from '../components/organisms/ModalDetalhes';

interface ResumoDashboard {
  total_produtos: number;
  total_vendas: number;
  media_geral_avaliacoes: number;
}

export function Catalogo() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [resumo, setResumo] = useState<ResumoDashboard | null>(null);
  
  const [termoBusca, setTermoBusca] = useState('');
  const [categorias, setCategorias] = useState<string[]>([]);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('');
  
  const [produtoParaEditar, setProdutoParaEditar] = useState<Produto | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [produtoParaDetalhes, setProdutoParaDetalhes] = useState<Produto | null>(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);
  const [modalAdicionarAberto, setModalAdicionarAberto] = useState(false);

  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 10;

  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        const [respostaProdutos, respostaResumo, respostaCategorias] = await Promise.all([
          api.get('/produtos?limit=100000'),
          api.get('/dashboard/resumo'),
          api.get('/categorias')
        ]);
        
        const dados = Array.isArray(respostaProdutos.data) ? respostaProdutos.data : [];
        setProdutos(dados);
        setResumo(respostaResumo.data);
        setCategorias(Array.isArray(respostaCategorias.data) ? respostaCategorias.data : []);
      } catch (erro) {
        console.error("Erro ao buscar dados:", erro);
        toast.error("Erro ao carregar as informações do servidor.");
      } finally {
        setCarregando(false);
      }
    }
    carregarDados();
  }, []);

  const handleAdicionarProduto = async (novoProduto: Partial<Produto>) => {
    try {
      const resposta = await api.post('/produtos', novoProduto);
      setProdutos(prevProdutos => [resposta.data, ...prevProdutos]);
      toast.success('Produto criado com sucesso!');
      setModalAdicionarAberto(false);
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      toast.error('Erro ao adicionar o produto.');
    }
  };

  const handleRemoverProduto = async (id: string | number) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await api.delete(`/produtos/${id}`);
      setProdutos(prevProdutos => prevProdutos.filter(p => (p.id !== id && p.id_produto !== id)));
      toast.success('Produto removido com sucesso!');
    } catch (error) {
      console.error('Erro ao remover produto:', error);
      toast.error('Não foi possível excluir o produto.');
    }
  };

  const handleSalvarEdicao = async (id: string | number, payload: Partial<Produto>, metodo: 'PUT' | 'PATCH') => {
    try {
      if (metodo === 'PUT') {
        await api.put(`/produtos/${id}`, payload);
      } else {
        await api.patch(`/produtos/${id}`, payload);
      }
      setProdutos(prevProdutos => 
        prevProdutos.map(p => (p.id === id || p.id_produto === id) ? { ...p, ...payload } : p)
      );
      toast.success('Produto atualizado com sucesso!');
    } catch (error) {
      console.error(`Erro ao tentar atualizar:`, error);
      toast.error('Erro ao salvar as alterações.');
    }
  };

  const produtosFiltrados = (produtos || []).filter(produto => {
    const busca = termoBusca.toLowerCase();
    const nome = (produto?.nome_produto || "").toLowerCase();
    const cat = (produto?.categoria_produto || "").toLowerCase();
    const idPrincipal = String(produto?.id || "").toLowerCase();
    const idAlternativo = String(produto?.id_produto || "").toLowerCase();

    const passouBuscaTexto = nome.includes(busca) || cat.includes(busca) || idPrincipal.includes(busca) || idAlternativo.includes(busca);
    const passouFiltroCategoria = categoriaSelecionada === '' || produto.categoria_produto === categoriaSelecionada;
    return passouBuscaTexto && passouFiltroCategoria;
  });

  const totalPaginas = Math.ceil(produtosFiltrados.length / itensPorPagina);
  const indiceUltimoItem = paginaAtual * itensPorPagina;
  const indicePrimeiroItem = indiceUltimoItem - itensPorPagina;
  const produtosExibidos = produtosFiltrados.slice(indicePrimeiroItem, indiceUltimoItem);

  useEffect(() => {
    setPaginaAtual(1);
  }, [termoBusca, categoriaSelecionada]);

  const getPaginasVisiveis = () => {
    const paginas = [];
    const maxPaginasVisiveis = 5;
    let inicio = Math.max(paginaAtual - Math.floor(maxPaginasVisiveis / 2), 1);
    let fim = inicio + maxPaginasVisiveis - 1;
    if (fim > totalPaginas) {
      fim = totalPaginas;
      inicio = Math.max(fim - maxPaginasVisiveis + 1, 1);
    }
    for (let i = inicio; i <= fim; i++) paginas.push(i);
    return paginas;
  };

  return (
    <div className="max-w-7xl mx-auto pb-10 px-4 md:px-0">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Catálogo</h1>
          <p className="text-slate-400 font-medium mt-1">
            Gerencie seus produtos e monitore performance.
          </p>
        </div>
        <button 
          onClick={() => setModalAdicionarAberto(true)}
          className="flex items-center px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-indigo-900/20 font-bold text-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Adicionar Produto
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-slate-900 p-7 rounded-[2rem] border border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 p-4 opacity-10">
            <Box className="w-20 h-20 text-indigo-500" />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total de Itens</p>
          <h2 className="text-4xl font-black text-white mt-2">
            {resumo ? resumo.total_produtos.toLocaleString('pt-BR') : produtos.length}
          </h2>
        </div>

        {/* CARD CATEGORIAS COM ÍCONE */}
        <div className="bg-slate-900 p-7 rounded-[2rem] border border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 p-4 opacity-10">
            <Layers className="w-20 h-20 text-cyan-500" />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Categorias</p>
          <h2 className="text-4xl font-black text-white mt-2">
            {categorias.length > 0 ? categorias.length : [...new Set(produtos.map(p => p.categoria_produto))].length}
          </h2>
        </div>

        {/* CARD VENDAS COM ÍCONE */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-7 rounded-[2rem] shadow-xl shadow-indigo-900/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-20">
            <Database className="w-20 h-20 text-white" />
          </div>
          <p className="text-xs font-bold text-indigo-100 uppercase tracking-widest">Total de Vendas</p>
          <h2 className="text-4xl font-black text-white mt-2">
            {resumo ? resumo.total_vendas.toLocaleString('pt-BR') : '...'}
          </h2>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <BarraBusca 
            termoBusca={termoBusca} 
            setTermoBusca={setTermoBusca}
            onBuscar={() => setPaginaAtual(1)}
            categorias={categorias}
            categoriaSelecionada={categoriaSelecionada}
            setCategoriaSelecionada={setCategoriaSelecionada}
          />
        </div>

        <TabelaProdutos 
          produtos={produtosExibidos} 
          carregando={carregando} 
          onEditar={(produto) => { setProdutoParaEditar(produto); setModalAberto(true); }}
          onVerDetalhes={(produto) => { setProdutoParaDetalhes(produto); setModalDetalhesAberto(true); }}
          onExcluir={(produto) => {
            const idParaRemover = produto.id_produto || produto.id;
            if (idParaRemover) handleRemoverProduto(idParaRemover);
            else toast.error('Não foi possível identificar o ID deste produto.');
          }} 
        />

        {!carregando && totalPaginas > 1 && (
          <div className="flex items-center justify-between px-8 py-6 bg-slate-800/50 border-t border-slate-800">
            <div className="text-sm text-slate-400 font-medium">
              Mostrando <span className="font-bold text-cyan-400">{indicePrimeiroItem + 1}</span> a{' '}
              <span className="font-bold text-cyan-400">
                {Math.min(indiceUltimoItem, produtosFiltrados.length)}
              </span>{' '}
              de <span className="font-bold text-cyan-400">{produtosFiltrados.length}</span> produtos
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPaginaAtual(prev => Math.max(prev - 1, 1))}
                disabled={paginaAtual === 1}
                className="p-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-cyan-400 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1">
                {getPaginasVisiveis().map((pagina) => (
                  <button
                    key={pagina}
                    onClick={() => setPaginaAtual(pagina)}
                    className={`w-10 h-10 rounded-xl font-bold transition-all ${
                      paginaAtual === pagina
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 border-indigo-500'
                        : 'text-slate-500 bg-slate-800 border border-slate-700 hover:text-cyan-400'
                    }`}
                  >
                    {pagina}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setPaginaAtual(prev => Math.min(prev + 1, totalPaginas))}
                disabled={paginaAtual === totalPaginas}
                className="p-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-cyan-400 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ModalEditar isOpen={modalAberto} produto={produtoParaEditar} onClose={() => { setModalAberto(false); setProdutoParaEditar(null); }} onSave={handleSalvarEdicao} />
      <ModalDetalhes isOpen={modalDetalhesAberto} produto={produtoParaDetalhes} onClose={() => { setModalDetalhesAberto(false); setProdutoParaDetalhes(null); }} />
      <ModalAdicionar isOpen={modalAdicionarAberto} onClose={() => setModalAdicionarAberto(false)} onSave={handleAdicionarProduto} />
    </div>
  );
}