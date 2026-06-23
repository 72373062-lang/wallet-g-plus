interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenLogModal: () => void;
  isLoggedIn: boolean;
  onLogout?: () => void;
  fullName?: string;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  onOpenLogModal,
  isLoggedIn,
  onLogout,
  fullName,
}: SidebarProps) {
  return (
    <nav className="bg-[#131315] border-r border-[#4a4451]/10 fixed h-screen w-[280px] left-0 top-0 z-50 flex flex-col p-6 shadow-[0_0_20px_rgba(189,147,249,0.05)]">
      {/* Brand Header */}
      <div className="flex items-center gap-3.5 mb-10 pl-1">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#201f21] to-[#353437] border border-white/5 flex items-center justify-center overflow-hidden">
          <img
            alt="Mascota del Ahorro"
            className="w-full h-full object-cover opacity-80 mix-blend-screen scale-110"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdT1x7MJQwkn18Zvls2QcnRRVIzH_lVvWInvZ_BCT229NA35f2YYLDkT36Q5nH0Go8BSMuQkh2Tv9nXtn5lAz1gFUD2tnC9PdmdINcNuJGvYGZEb6iL0MyCscRNhamjJ3IunYS-n5IlbsCIpCMel-sniTcuylYOf3nG7OwfJ2tdbHizQ-J_3BkyYfsThUrKkAh8yYa2Ek8c_ohIBFLTNitmvLSYmHP2WmMD612j_O4kKuiufFuOPBpF1ioDDTJVTh2derVZrG9ZsE"
          />
        </div>
        <div>
          <h1 className="font-display text-[19px] leading-tight font-bold text-[#bd93f9]">G-Wallet</h1>
          <p className="font-sans text-[10px] text-gray-500 uppercase tracking-widest mt-0.5 font-bold">Patrimonio Total</p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-col gap-1.5 flex-grow">
        {/* Dashboard */}
        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-left transition-all duration-300 group ${
            currentTab === 'dashboard'
              ? 'text-[#bd93f9] font-bold border-r-2 border-[#bd93f9] bg-[#bd93f9]/5 shadow-[inset_4px_0_0_0_rgba(189,147,249,0.2)]'
              : 'text-gray-400 hover:bg-[#bd93f9]/10 hover:text-[#bd93f9]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
            dashboard
          </span>
          <span className="text-sm font-sans">Dashboard</span>
        </button>

        {/* Transactions / Movimientos */}
        <button
          onClick={() => setCurrentTab('transactions')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-left transition-all duration-300 group ${
            currentTab === 'transactions'
              ? 'text-[#bd93f9] font-bold border-r-2 border-[#bd93f9] bg-[#bd93f9]/5 shadow-[inset_4px_0_0_0_rgba(189,147,249,0.2)]'
              : 'text-gray-400 hover:bg-[#bd93f9]/10 hover:text-[#bd93f9]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
            receipt_long
          </span>
          <span className="text-sm font-sans">Movimientos</span>
        </button>

        {/* Accounts / Cuentas */}
        <button
          onClick={() => setCurrentTab('accounts')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-left transition-all duration-300 group ${
            currentTab === 'accounts'
              ? 'text-[#bd93f9] font-bold border-r-2 border-[#bd93f9] bg-[#bd93f9]/5 shadow-[inset_4px_0_0_0_rgba(189,147,249,0.2)]'
              : 'text-gray-400 hover:bg-[#bd93f9]/10 hover:text-[#bd93f9]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
            credit_card
          </span>
          <span className="text-sm font-sans">Cuentas</span>
        </button>

        {/* Savings Guild */}
        <button
          onClick={() => setCurrentTab('guild')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-left transition-all duration-300 group ${
            currentTab === 'guild'
              ? 'text-[#bd93f9] font-bold border-r-2 border-[#bd93f9] bg-[#bd93f9]/5 shadow-[inset_4px_0_0_0_rgba(189,147,249,0.2)]'
              : 'text-gray-400 hover:bg-[#bd93f9]/10 hover:text-[#bd93f9]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
            savings
          </span>
          <span className="text-sm font-sans">Metas de Ahorro</span>
        </button>

        {/* Profile (Auth switch if logged in) */}
        <button
          onClick={() => setCurrentTab('profile')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-left transition-all duration-300 mt-auto group ${
            currentTab === 'profile'
              ? 'text-[#bd93f9] font-bold border-r-2 border-[#bd93f9] bg-[#bd93f9]/5 shadow-[inset_4px_0_0_0_rgba(189,147,249,0.2)]'
              : 'text-gray-400 hover:bg-[#bd93f9]/10 hover:text-[#bd93f9]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
            person
          </span>
          <span className="text-sm font-sans">
            {isLoggedIn ? `Perfil: ${fullName || 'Usuario'}` : 'Acceso'}
          </span>
        </button>
      </div>

      {/* Footer Controls */}
      <div className="flex flex-col gap-2 pt-4 border-t border-[#4a4451]/10 mt-2">
        {isLoggedIn && onLogout && (
          <button
            onClick={onLogout}
            className="flex items-center gap-4 px-4 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-xs text-left"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Salir de cuenta</span>
          </button>
        )}

        <button
          onClick={onOpenLogModal}
          className="mt-3 w-full bg-[#bd93f9] text-[#290055] font-semibold py-3 px-4 rounded-xl shadow-[0_0_15px_rgba(189,147,249,0.3)] hover:shadow-[0_0_20px_rgba(189,147,249,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all relative overflow-hidden group text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px] font-bold">add</span>
          <span>Registrar Movimiento</span>
        </button>
      </div>
    </nav>
  );
}
