import React, { useState } from 'react';
import { Account } from '../types';
import { formatUSD } from '../utils';

interface AccountsViewProps {
  accounts: Account[];
  onAddAccount: (acc: Omit<Account, 'id'>) => void;
  onUpdateAccountBalance: (id: string, amount: number) => void;
  onEditAccount: (id: string, updatedAcc: Partial<Account>) => void;
}

export default function AccountsView({
  accounts,
  onAddAccount,
  onUpdateAccountBalance,
  onEditAccount
}: AccountsViewProps) {
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState('Físico / Débito');
  const [newAccBalance, setNewAccBalance] = useState('');
  const [newAccCurrency, setNewAccCurrency] = useState('Dólar estadounidense');
  const [newAccDetail, setNewAccDetail] = useState('');

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName || !newAccBalance || isNaN(Number(newAccBalance))) {
      alert('Por favor complete los campos requeridos con valores correctos');
      return;
    }

    if (editingAccountId) {
      onEditAccount(editingAccountId, {
        name: newAccName,
        type: newAccType,
        balance: Number(newAccBalance),
        currency: newAccCurrency,
        detail: newAccDetail,
      });
    } else {
      onAddAccount({
        name: newAccName,
        type: newAccType,
        balance: Number(newAccBalance),
        currency: newAccCurrency,
        detail: newAccDetail || 'Conjuring token...',
        changePercent: 1.2,
        isUp: true
      });
    }

    setNewAccName('');
    setNewAccBalance('');
    setNewAccDetail('');
    setShowConnectForm(false);
    setEditingAccountId(null);
  };

  const handleOpenEdit = (acc: Account) => {
    setEditingAccountId(acc.id);
    setNewAccName(acc.name);
    
    // Map legacy types to new types
    let mappedType = acc.type;
    if (mappedType === 'physical') mappedType = 'Físico / Débito';
    if (mappedType === 'digital') mappedType = 'Digital / Débito';
    setNewAccType(mappedType);
    
    setNewAccBalance(acc.balance.toString());
    
    // Map legacy currencies
    let mappedCurrency = acc.currency;
    if (mappedCurrency === '$') mappedCurrency = 'Dólar estadounidense';
    if (mappedCurrency === '₿') mappedCurrency = 'Bitcoin';
    if (mappedCurrency === '₲') mappedCurrency = 'Dólar estadounidense'; // fallback
    setNewAccCurrency(mappedCurrency);
    
    setNewAccDetail(acc.detail);
    setShowConnectForm(true);
  };

  const calculateTotalWealthUSD = () => {
    return accounts.reduce((sum, acc) => {
      if (acc.currency === 'Dólar estadounidense') {
        return sum + acc.balance;
      } else if (acc.currency === 'Bitcoin') {
        // Assume Bitcoin conversion rate of $68,000 for realistic gothic wealth display
        return sum + (acc.balance * 68000);
      } else if (acc.currency === 'Sol peruano') {
        return sum + (acc.balance / 3.8);
      }
      return sum + acc.balance;
    }, 0);
  };

  const calculateTotalBitcoin = () => {
    const cryptoAcc = accounts.find(a => a.currency === 'Bitcoin');
    return cryptoAcc ? cryptoAcc.balance : 0;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header section with inline quick summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-[#e5e1e4]">Tus Cuentas</h2>
          <p className="text-sm text-gray-400 mt-1">Administra tus activos tradicionales y tenencias intangibles.</p>
        </div>
        <div className="flex items-center gap-3.5 bg-[#1A1A1E] py-2.5 px-5 rounded-xl border border-white/5 shadow-inner">
          <span className="text-gray-500 text-[11px] font-bold uppercase tracking-wider">Patrimonio Estimado:</span>
          <span className="font-display text-base font-extrabold text-[#bd93f9]">
            {formatUSD(calculateTotalWealthUSD())}
          </span>
        </div>
      </div>

      {/* Interactive Add Account Popup Form */}
      {showConnectForm && (
        <div className="bg-[#1A1A1E] border border-[#bd93f9]/30 rounded-2xl p-5 animate-[fadeIn_0.3s_ease-out]">
          <button
            onClick={() => {
              setShowConnectForm(false);
              setEditingAccountId(null);
            }}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
          
          <h3 className="font-display text-sm font-bold text-[#d7baff] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">{editingAccountId ? 'edit' : 'add_link'}</span>
            {editingAccountId ? 'Editar Oráculo Financiero (Cuenta)' : 'Vincular Nuevo Oráculo Financiero (Cuenta)'}
          </h3>

          <form onSubmit={handleConnect} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-gray-400 font-bold uppercase tracking-widest">Nombre de Entidad</label>
              <input
                type="text"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4]"
                placeholder="Ej. Chase, MetaMask, Nexo..."
                required
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-gray-400 font-bold uppercase tracking-widest">Saldo Inicial</label>
              <input
                type="number"
                step="any"
                value={newAccBalance}
                onChange={(e) => setNewAccBalance(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4]"
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 font-bold uppercase tracking-widest">Moneda</label>
              <select
                value={newAccCurrency}
                onChange={(e) => setNewAccCurrency(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4]"
              >
                <option value="Dólar estadounidense">Dólar estadounidense</option>
                <option value="Sol peruano">Sol peruano</option>
                <option value="Bitcoin">Bitcoin</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 font-bold uppercase tracking-widest">Tipo</label>
              <select
                value={newAccType}
                onChange={(e) => setNewAccType(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4]"
              >
                <option value="Físico / Débito">Físico / Débito</option>
                <option value="Físico / Crédito">Físico / Crédito</option>
                <option value="Digital / Débito">Digital / Débito</option>
                <option value="Digital / Crédito">Digital / Crédito</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-gray-400 font-bold uppercase tracking-widest">Detalle / ID Órbita (Opcional)</label>
              <input
                type="text"
                value={newAccDetail}
                onChange={(e) => setNewAccDetail(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4]"
                placeholder="Ej. **** 4829, 0x82...93aa"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end gap-3 mt-4 items-end">
              <button
                type="button"
                onClick={() => {
                  setShowConnectForm(false);
                  setEditingAccountId(null);
                }}
                className="px-4 py-2 rounded-xl text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#bd93f9] text-[#290055] font-bold hover:scale-105 active:scale-[0.98] transition-transform"
              >
                {editingAccountId ? 'Guardar Cambios' : 'Canalizar Conexión'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List / Grid of Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className={`glass-card rounded-2xl p-6 hover:shadow-[0_0_25px_rgba(189,147,249,0.12)] transition-all duration-300 group cursor-pointer flex flex-col justify-between min-h-[200px] relative overflow-hidden ${
              acc.type.includes('Digital') ? 'bg-gradient-to-br from-[#1A1A1E]/80 to-[#bd93f9]/5 border-[#bd93f9]/20' : ''
            }`}
          >
            {/* Top account details banner */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#131315] flex items-center justify-center border border-white/5 text-[#bd93f9]">
                  <span className="material-symbols-outlined text-[20px]">
                    {acc.currency === 'Bitcoin' ? 'currency_bitcoin' : acc.name.includes('Ahorro') ? 'savings' : 'credit_card'}
                  </span>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">{acc.name}</h3>
                  <p className="text-[10px] text-gray-500 font-sans mt-0.5">{acc.type}</p>
                </div>
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(acc); }}>
                <span className="material-symbols-outlined text-gray-500 hover:text-[#bd93f9] transition-colors p-1">
                  more_horiz
                </span>
              </button>
            </div>

            {/* Account progress block for savings card */}
            {acc.name.includes('Ahorro') && (
              <div className="mb-4">
                <div className="w-full bg-[#131115] rounded-full h-1.5 mb-2 overflow-hidden">
                  <div className="bg-[#3eec6f] h-full rounded-full relative" style={{ width: '65%' }}>
                    <div className="absolute inset-0 bg-white/15 w-full animate-pulse"></div>
                  </div>
                </div>
                <p className="text-[9px] text-[#3eec6f] text-right font-mono font-bold uppercase tracking-wider">Progreso Meta: 65%</p>
              </div>
            )}

            {/* Bottom balances */}
            <div className="mt-auto">
              <p className={`font-display text-2xl font-bold tracking-tight mb-2 ${acc.currency === 'Bitcoin' ? 'text-[#bd93f9]' : 'text-white'}`}>
                {acc.currency === 'Bitcoin' ? `₿ ${acc.balance.toFixed(4)}` : 
                 acc.currency === 'Sol peruano' ? `S/ ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 
                 `$ ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
              </p>
              
              <div className="flex justify-between items-center text-[11px] text-gray-500">
                <span className="font-mono text-[10px]">{acc.detail}</span>
                <span className={`flex items-center gap-0.5 text-[10px] font-bold ${acc.isUp ? 'text-[#3eec6f]' : 'text-red-400'}`}>
                  <span className="material-symbols-outlined text-[12px] font-bold">
                    {acc.isUp ? 'arrow_drop_up' : 'arrow_drop_down'}
                  </span>
                  <span>{acc.changePercent}% {acc.name.includes('Ahorro') ? 'APY' : ''}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>


      <div className="mt-8 flex justify-center">
        {/* Dotted summon account */}
        <button
          onClick={() => {
            setNewAccName('');
            setNewAccDetail('');
            setShowConnectForm(true);
          }}
          className="bg-[#131315] border-2 border-dashed border-[#bd93f9]/20 rounded-2xl w-full max-w-sm p-4 flex flex-col items-center justify-center gap-3 hover:border-[#bd93f9]/40 hover:bg-[#1A1A1E] transition-all group h-32"
        >
          <div className="w-10 h-10 rounded-full bg-[#bd93f9]/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-[#bd93f9] text-sm">add</span>
          </div>
          <span className="text-[11px] font-bold text-[#bd93f9]">Nueva Cuenta</span>
        </button>
      </div>

    </div>
  );
}
