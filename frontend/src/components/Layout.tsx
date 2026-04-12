import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  Settings, 
  LayoutDashboard, Box, LogOut
} from 'lucide-react';

export function Layout() {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/produtos', label: 'Catálogo', icon: Box },
  ];

  return (
    <div className="flex h-screen bg-slate-950 font-sans overflow-hidden p-4 gap-4 text-slate-100">
      
      {/* SIDEBAR COMPLETA */}
      <aside className="w-72 bg-slate-900 rounded-[2.5rem] flex flex-col shadow-2xl border border-slate-800 overflow-hidden flex-shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-black text-xl">🚀</span>
            </div>
            <div className="flex flex-col">
              <span className="text-white font-bold leading-tight tracking-tight text-lg">RocketLab</span>
              <span className="text-cyan-400 text-[10px] uppercase font-black tracking-widest">Analytics</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3 px-6 py-4 rounded-full transition-all duration-300 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-700 text-white shadow-xl shadow-indigo-900/40' 
                    : 'text-slate-500 hover:bg-slate-800 hover:text-cyan-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:scale-110 transition-transform'}`} />
                <span className="font-bold text-sm tracking-wide">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* PERFIL E SUPORTE NA BASE DA SIDEBAR */}
        <div className="p-6 mt-auto space-y-4">
          <div className="bg-slate-800/40 p-4 rounded-3xl border border-slate-800/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-cyan-600 rounded-xl flex items-center justify-center text-white font-black text-xs">
                AS
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-slate-200 uppercase tracking-tighter">Admin Store</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase">System Admin</span>
              </div>
            </div>
            <div className="flex justify-between items-center border-t border-slate-700/50 pt-3">
              <button className="p-2 text-slate-500 hover:text-cyan-400 transition-colors">
                <Settings className="w-4 h-4" />
              </button>
              <button className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ÁREA DE CONTEÚDO (SEM HEADER SUPERIOR) */}
      <main className="flex-1 bg-slate-900/30 rounded-[2.5rem] p-8 overflow-auto border border-slate-800 shadow-2xl relative">
        <Outlet />
      </main>
    </div>
  );
}