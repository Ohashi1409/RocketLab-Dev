import { Search, X, Filter } from 'lucide-react';

interface BarraBuscaProps {
  termoBusca: string;
  setTermoBusca: (termo: string) => void;
  onBuscar: () => void;
  carregando?: boolean;
  categorias: string[];
  categoriaSelecionada: string;
  setCategoriaSelecionada: (categoria: string) => void;
}

export function BarraBusca({ 
  termoBusca, 
  setTermoBusca, 
  onBuscar, 
  carregando = false,
  categorias,
  categoriaSelecionada,
  setCategoriaSelecionada
}: BarraBuscaProps) {

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (termoBusca.trim() !== '') onBuscar();
  };

  return (
    <div className="flex flex-col sm:flex-row w-full max-w-4xl gap-4 mb-6">
      <form onSubmit={handleSubmit} className="flex-1 relative flex items-center">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-500" />
        </div>
        <input
          type="text"
          placeholder="Buscar produto por ID ou nome..."
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          disabled={carregando}
          className="block w-full pl-11 pr-10 py-3.5 border border-slate-800 rounded-xl leading-5 bg-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-100 font-medium transition-all shadow-sm disabled:opacity-60"
          /* TEXT-SLATE-100 ADICIONADO PARA LEITURA */
        />
        {termoBusca && (
          <button type="button" onClick={() => setTermoBusca('')} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-cyan-400">
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="relative shrink-0 sm:w-64">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Filter className="h-4 w-4 text-slate-500" />
        </div>
        <select
          value={categoriaSelecionada}
          onChange={(e) => setCategoriaSelecionada(e.target.value)}
          className="block w-full pl-10 pr-10 py-3.5 border border-slate-800 rounded-xl bg-slate-900 text-slate-100 focus:ring-2 focus:ring-cyan-500 appearance-none cursor-pointer"
        >
          <option value="">Todas as Categorias</option>
          {categorias.map((cat, i) => (
            <option key={i} value={cat}>{cat.replace(/_/g, ' ').toUpperCase()}</option>
          ))}
        </select>
      </div>
    </div>
  );
}