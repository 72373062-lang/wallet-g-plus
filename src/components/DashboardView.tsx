import { Transaction, SavingsGoal } from '../types';
import { formatUSD, getXpRequiredForLevel } from '../utils';

interface DashboardViewProps {
  totalWealthGP: number;
  monthlyYieldGP: number;
  expensesGP: number;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  familiarLevel: number;
  xpPoints: number;
  onNavigateToTab: (tab: string) => void;
  onDeleteTransaction: (id: string) => void;
}

export default function DashboardView({
  totalWealthGP,
  monthlyYieldGP,
  expensesGP,
  transactions,
  savingsGoals,
  familiarLevel,
  xpPoints,
  onNavigateToTab,
  onDeleteTransaction
}: DashboardViewProps) {
  // Get latest 4 transactions
  const baseTransactions = transactions.slice().reverse();
  const recentRituals = baseTransactions.slice(0, 4);

  // Group transactions by the last 7 days
  const today = new Date();
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const dailyTotals = last7Days.map(d => {
    const dateStr = d.toISOString().split('T')[0];
    const dayTransactions = transactions.filter(t => t.date.startsWith(dateStr));
    const total = dayTransactions.reduce((acc, t) => acc + t.amount, 0);
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return {
      day: dayNames[d.getDay()],
      total,
      dateStr
    };
  });

  const maxDaily = Math.max(...dailyTotals.map(d => d.total), 1); // fallback to 1 to avoid / 0

  const chartBars = dailyTotals.map((d, i) => {
    const percentage = Math.round((d.total / maxDaily) * 100);
    const isToday = i === 6;
    return {
      day: d.day,
      val: `${percentage}%`,
      fill: d.total > 0 ? (isToday ? 'bg-[#bd93f9] shadow-[0_0_15px_rgba(189,147,249,0.4)]' : 'bg-[#bd93f9]') : 'bg-gray-800',
      raw: formatUSD(d.total),
      active: isToday
    };
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-[#e5e1e4]">Visión General</h2>
          <p className="text-sm text-gray-400 mt-1">Bienvenido de vuelta a tu plataforma financiera.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Estado del Sistema</p>
          <div className="flex items-center gap-1.5 justify-end text-[#3eec6f] font-semibold mt-1 text-xs">
            <span className="w-2 h-2 rounded-full bg-[#3eec6f] animate-pulse block"></span>
            <span>Estable y Seguro</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Total Wealth Core Glass Panel Grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card rounded-2xl p-7 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            {/* Ambient decorative glowing bubble */}
            <div className="absolute -right-16 -top-16 w-48 h-48 bg-[#bd93f9]/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-widest flex items-center gap-2 font-bold">
                <span className="material-symbols-outlined text-[16px] text-[#bd93f9]">account_balance_wallet</span>
                Riqueza Total Acumulada
              </p>
              <h3 className="font-display text-4xl font-extrabold text-[#e5e1e4] mt-3.5 tracking-tight">
                {formatUSD(totalWealthGP)}
              </h3>
            </div>

            <div className="flex gap-10 mt-6 border-t border-white/5 pt-5">
              <div>
                <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wide">Rendimiento Mensual</p>
                <p className="text-sm text-[#3eec6f] flex items-center gap-0.5 font-bold mt-1">
                  <span className="material-symbols-outlined text-[18px]">arrow_drop_up</span>
                  +{formatUSD(monthlyYieldGP)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wide">Gastos Registrados</p>
                <p className="text-sm text-red-400 flex items-center gap-0.5 font-bold mt-1">
                  <span className="material-symbols-outlined text-[18px]">arrow_drop_down</span>
                  -{formatUSD(expensesGP)}
                </p>
              </div>
            </div>
          </div>

          {/* Spectral flow Chart widgets */}
          <div className="glass-card rounded-2xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-base font-bold text-[#e5e1e4] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#bd93f9]">bar_chart</span>
                Flujo de Movimientos (7 días)
              </h3>
              <div className="text-xs text-[#bd93f9] bg-[#bd93f9]/10 border border-[#bd93f9]/20 px-3 py-1 rounded-lg font-bold">
                Movimientos USD
              </div>
            </div>

            {/* simulated interactive bars */}
            <div className="flex-grow min-h-[160px] flex items-end gap-3 sm:gap-6 relative pt-4 pb-2">
              {/* horizontal guides */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5">
                <div className="w-full border-b border-white"></div>
                <div className="w-full border-b border-white"></div>
                <div className="w-full border-b border-white"></div>
              </div>

              {chartBars.map((b, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center group cursor-pointer">
                  <div className="w-full bg-[#1A1A1E] rounded-t-lg h-36 flex items-end overflow-hidden relative border border-white/5">
                    {/* Active representation */}
                    <div
                      style={{ height: b.val }}
                      className={`w-full ${b.fill} rounded-t transition-all duration-500 group-hover:brightness-110 relative`}
                    >
                      {/* wave light highlight */}
                      <div className="absolute inset-0 bg-white/10 w-full animate-pulse"></div>
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-500 font-bold mt-2 group-hover:text-white transition-colors">{b.day}</span>
                  {/* Hover tool-tip */}
                  <div className="absolute bottom-16 bg-neutral-900 border border-[#bd93f9]/30 text-white rounded px-2 py-1 text-[10px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl font-mono">
                    {b.raw}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pet Capsule Sidebar section */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card rounded-2xl p-6 relative flex flex-col items-center text-center">
            {/* status active floating badge */}
            <span className="absolute top-4 right-4 bg-[#bd93f9]/10 border border-[#bd93f9]/20 text-[#d7baff] text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md tracking-wider">
              Nivel de Mascota
            </span>

            {/* Circular frame containing V-Cat */}
            <div className="w-28 h-28 rounded-full overflow-hidden mb-4 border-2 border-[#bd93f9]/30 shadow-[0_0_15px_rgba(189,147,249,0.2)] bg-[#131315] p-1.5 transition-all hover:scale-105 duration-300 relative group cursor-pointer" onClick={() => onNavigateToTab('guild')}>
              <img
                alt="Mascota acompañante de ahorros"
                className="w-full h-full object-cover rounded-full mix-blend-screen scale-110"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdT1x7MJQwkn18Zvls2QcnRRVIzH_lVvWInvZ_BCT229NA35f2YYLDkT36Q5nH0Go8BSMuQkh2Tv9nXtn5lAz1gFUD2tnC9PdmdINcNuJGvYGZEb6iL0MyCscRNhamjJ3IunYS-n5IlbsCIpCMel-sniTcuylYOf3nG7OwfJ2tdbHizQ-J_3BkyYfsThUrKkAh8yYa2Ek8c_ohIBFLTNitmvLSYmHP2WmMD612j_O4kKuiufFuOPBpF1ioDDTJVTh2derVZrG9ZsE"
              />
              <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[9px] font-bold py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                VER METAS
              </div>
            </div>

            <h4 className="font-display text-lg font-extrabold text-[#e5e1e4]">Gato del Ahorro</h4>
            <p className="text-xs text-[#968e9c]">Nivel {familiarLevel} • {xpPoints}/{getXpRequiredForLevel(familiarLevel)} XP</p>
            
            {/* Progress bar container */}
            <div className="w-full bg-[#1A1A1E] rounded-full h-2 mt-3.5 border border-white/5 overflow-hidden">
              <div
                style={{ width: `${(xpPoints / getXpRequiredForLevel(familiarLevel)) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#bd93f9] to-[#75d4e8] rounded-full shadow-[0_0_10px_rgba(189,147,249,0.8)]"
              ></div>
            </div>

            <div className="w-full flex justify-between items-center text-[10px] text-gray-500 mt-1 font-mono">
              <span>{xpPoints} XP</span>
              <span>{getXpRequiredForLevel(familiarLevel) - xpPoints} XP para level {familiarLevel + 1}</span>
            </div>

          </div>

          {/* Recent ritual actions panel */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex justify-between items-center mb-5">
              <h4 className="font-display text-sm font-bold text-[#e5e1e4]">Movimientos Recientes</h4>
              <button
                onClick={() => onNavigateToTab('transactions')}
                className="text-xs text-[#bd93f9] hover:underline hover:text-[#d7baff]"
              >
                Ver todos
              </button>
            </div>

            {recentRituals.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-500">
                Aún no hay movimientos registrados.
              </div>
            ) : (
              <div className="space-y-3.5">
                {recentRituals.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-[#1A1A1E]/50 border border-transparent hover:border-[#4a4451]/20 transition-all group relative"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#201f21] flex items-center justify-center text-[#bd93f9]">
                        <span className="material-symbols-outlined text-[18px]">
                          {tx.type === 'income' ? 'military_tech' : tx.type === 'transfer' ? 'sync_alt' : 'sentiment_sad'}
                        </span>
                      </div>
                      <div className="max-w-[120px] sm:max-w-none">
                        <p className="text-xs font-semibold text-white truncate">{tx.description}</p>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5">{tx.category} • {tx.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-mono font-bold ${tx.type === 'income' ? 'text-[#3eec6f]' : 'text-red-400'}`}>
                        {tx.type === 'income' ? '+' : '-'} {formatUSD(tx.amount)}
                      </span>
                      {/* delete action triggered silently */}
                      <button
                        onClick={() => onDeleteTransaction(tx.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all"
                        title="Eliminar movimiento"
                      >
                        <span className="material-symbols-outlined text-[14px]">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
