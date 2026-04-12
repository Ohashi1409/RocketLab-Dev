import { useState, useEffect, useCallback } from 'react'; // Adicionado useCallback
import { Package, TrendingUp, Star, Users, Trophy, Activity } from 'lucide-react';
import { api } from '../services/api';
import { toast } from 'sonner';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

// Tipagens para o TypeScript
interface Resumo {
  total_produtos: number;
  total_vendas: number;
  media_geral_avaliacoes: number;
}
interface Vendedor { 
  nome_vendedor: string; 
  total_vendas: number; 
}

interface Consumidor { 
  nome_consumidor: string; 
  total_pedidos: number; 
}

interface Status { 
  status: string; 
  quantidade: number; 
}

interface ProdutoTop { 
  id_produto: string; 
  nome_produto: string; 
  total_vendas: number; 
  media_avaliacoes: number; 
  score: number; 
}

// PALETA DEEP ENGINEERING ATUALIZADA: Tons técnicos vibrantes
const CORES_PIE = [
  '#6366f1', // Indigo (Entregue)
  '#06b6d4', // Cyan (Em processamento)
  '#8b5cf6', // Violet (Faturado)
  '#10b981', // Emerald (Criado)
  '#f43f5e', // Rose (Cancelado/Indisponível)
  '#3b82f6'  // Blue (Enviado)
];

export function Dashboard() {
  const [carregando, setCarregando] = useState(true);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [topVendedores, setTopVendedores] = useState<Vendedor[]>([]);
  const [topConsumidores, setTopConsumidores] = useState<Consumidor[]>([]);
  const [statusPedidos, setStatusPedidos] = useState<Status[]>([]);
  const [topProdutos, setTopProdutos] = useState<ProdutoTop[]>([]);

  // Estado para controlar qual item do gráfico de pizza está em destaque
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Função de carregamento refatorada para suportar atualizações em background
  const carregarDashboard = useCallback(async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) setCarregando(true);
      
      const [
        resResumo, resVendedores, resConsumidores, resStatus, resProdutos
      ] = await Promise.all([
        api.get('/dashboard/resumo'),
        api.get('/dashboard/top-vendedores?limite=5'),
        api.get('/dashboard/top-consumidores?limite=5'),
        api.get('/dashboard/status-pedidos'),
        api.get('/dashboard/produtos-bem-avaliados?limite=5')
      ]);

      setResumo(resResumo.data);
      setTopVendedores(resVendedores.data);
      setTopConsumidores(resConsumidores.data);
      setStatusPedidos(resStatus.data);
      setTopProdutos(resProdutos.data);

    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
      if (isInitialLoad) toast.error("Erro ao carregar dados do painel.");
    } finally {
      if (isInitialLoad) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    // Execução inicial
    carregarDashboard(true);

    // Configura o intervalo de 30 segundos para atualização automática
    const intervalo = setInterval(() => {
      carregarDashboard(false);
    }, 30000);

    // Limpa o intervalo ao desmontar o componente
    return () => clearInterval(intervalo);
  }, [carregarDashboard]);

  if (carregando) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-slate-500">
        <Activity className="w-10 h-10 animate-pulse mb-4 text-cyan-500" />
        <p className="font-bold tracking-widest uppercase text-xs">Acessando Clusters de Dados...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-10 px-4 md:px-0 animate-in fade-in duration-500 bg-slate-950 min-h-screen">
      
      {/* CABEÇALHO */}
      <div className="mb-10 pt-10">
        <h1 className="text-4xl font-black text-white tracking-tight">Visão Geral</h1>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">
          Monitoramento de Ativos e Performance de Engenharia
        </p>
      </div>

      {/* CARDS DE RESUMO RÁPIDO - Estilo Slate/Dark */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900 p-7 rounded-[2rem] border border-slate-800 shadow-xl flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total em Cluster</p>
            <h2 className="text-3xl font-black text-white mt-1">{resumo?.total_produtos.toLocaleString('pt-BR')}</h2>
          </div>
        </div>

        <div className="bg-slate-900 p-7 rounded-[2rem] border border-slate-800 shadow-xl flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/20">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Volume Processado</p>
            <h2 className="text-3xl font-black text-white mt-1">{resumo?.total_vendas.toLocaleString('pt-BR')}</h2>
          </div>
        </div>

        <div className="bg-slate-900 p-7 rounded-[2rem] border border-slate-800 shadow-xl flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/20">
            <Star className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Qualidade do Dado</p>
            <h2 className="text-3xl font-black text-white mt-1">{resumo?.media_geral_avaliacoes} / 5</h2>
          </div>
        </div>
      </div>

      {/* ÁREA DOS GRÁFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* SCORE DE SUCESSO */}
        <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl">
          <h3 className="text-lg font-bold text-cyan-400 mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5" /> Sucesso do Produto (Score Analítico)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProdutos} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1e293b" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="nome_produto" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                  width={120} 
                  tickFormatter={(val) => val.length > 15 ? `${val.substring(0, 15)}...` : val}
                />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{ backgroundColor: '#020617', border: 'none', borderRadius: '1rem', color: '#f8fafc' }}
                  formatter={(value, _, props) => {
                    const { total_vendas, media_avaliacoes } = props.payload;
                    return [`${value} pts (Nota: ${media_avaliacoes} | Vendas: ${total_vendas})`, 'Score'];
                  }}
                />
                <Bar dataKey="score" fill="#06B6D4" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SAÚDE DO PIPELINE - GRÁFICO INTERATIVO */}
        <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl">
          <h3 className="text-lg font-bold text-indigo-400 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5" /> Saúde do Pipeline (Status)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPedidos}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={0}
                  dataKey="quantidade"
                  nameKey="status"
                  stroke="none"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {statusPedidos.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CORES_PIE[index % CORES_PIE.length]} 
                      style={{
                        transition: 'all 0.3s ease',
                        opacity: activeIndex === null || activeIndex === index ? 1 : 0.3,
                        cursor: 'pointer',
                        transform: activeIndex === index ? 'scale(1.05)' : 'scale(1)',
                        transformOrigin: 'center'
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#020617', border: 'none', borderRadius: '1rem', color: '#f8fafc' }} />
                <Legend 
                  iconType="circle" 
                  wrapperStyle={{ fontSize: '11px', color: '#94a3b8', paddingTop: '20px' }}
                  onMouseEnter={(data, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* RANKINGS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* VENDEDORES */}
        <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-indigo-400" /> Top Nodes (Vendedores)
          </h3>
          <div className="space-y-4">
            {topVendedores.map((vendedor, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-950/50 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${index === 0 ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                    {index + 1}
                  </div>
                  <span className="font-medium text-slate-300">{vendedor.nome_vendedor}</span>
                </div>
                <span className="text-xs font-bold text-indigo-400">{vendedor.total_vendas} itens</span>
              </div>
            ))}
          </div>
        </div>

        {/* CONSUMIDORES */}
        <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" /> Top Endpoints (Consumidores)
          </h3>
          <div className="space-y-4">
            {topConsumidores.map((cliente, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-950/50 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-cyan-500/10 text-cyan-500 flex items-center justify-center font-bold">
                    {cliente.nome_consumidor.charAt(0)}
                  </div>
                  <span className="font-bold text-slate-300">{cliente.nome_consumidor}</span>
                </div>
                <div className="text-right">
                  <span className="block font-black text-cyan-500">{cliente.total_pedidos}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Hits</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}