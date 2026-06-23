import React, { useState } from 'react';
import { Transaction, Account } from '../types';
import { formatUSD } from '../utils';

interface TransactionsViewProps {
  transactions: Transaction[];
  accounts: Account[];
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
}

export default function TransactionsView({
  transactions,
  accounts,
  onAddTransaction,
  onDeleteTransaction
}: TransactionsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Input States for Instant addition Form
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [account, setAccount] = useState('');

  const categories = ['All', 'Alimentación', 'Ahorros', 'Servicios', 'Entretenimiento', 'Transporte', 'Educación', 'Otros'];

  const filtered = transactions.filter((tx) => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || tx.category === categoryFilter;
    const matchesType = typeFilter === 'All' || tx.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleOpenForm = (type: 'income' | 'expense') => {
    if (accounts.length === 0) {
      alert('Es necesario registrar al menos una cuenta en la vista "Cuentas" antes de poder registrar movimientos.');
      return;
    }
    setFormType(type);
    setAccount(accounts[0].name);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0 || !description || !category) {
      alert('Por favor complete todos los datos con valores correctos');
      return;
    }

    onAddTransaction({
      amount: Number(amount),
      description,
      category,
      type: formType,
      date: 'Hoy',
      account
    });

    // Reset Form
    setAmount('');
    setDescription('');
    setCategory('');
    setShowForm(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header and main actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-[#e5e1e4]">Historial de Movimientos</h2>
          <p className="text-sm text-gray-400 mt-1">Sigue el flujo de ingresos y gastos de tus finanzas.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleOpenForm('expense')}
            className="px-5 py-2.5 rounded-xl border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-sans text-xs font-bold flex items-center gap-2 transition-all active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
            <span>Registrar Gasto</span>
          </button>
          <button
            onClick={() => handleOpenForm('income')}
            className="px-5 py-2.5 rounded-xl border border-[#3eec6f]/40 bg-[#3eec6f]/10 text-[#3eec6f] hover:bg-[#3eec6f]/20 font-sans text-xs font-bold flex items-center gap-2 transition-all shadow-[0_0_10px_rgba(62,236,111,0.05)] hover:shadow-[0_0_15px_rgba(62,236,111,0.15)] active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
            <span>Registrar Ingreso</span>
          </button>
        </div>
      </div>

      {/* Interactive Form Trigger Drawer */}
      {showForm && (
        <div className="bg-[#1A1A1E] border border-[#bd93f9]/30 rounded-2xl p-5 relative animate-[fadeIn_0.3s_ease-out] shadow-xl">
          <button
            onClick={() => setShowForm(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>

          <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-3">
            <span className={`material-symbols-outlined text-xl ${formType === 'income' ? 'text-[#3eec6f]' : 'text-red-400'}`}>
              {formType === 'income' ? 'add_circle' : 'remove_circle'}
            </span>
            <h3 className={`font-display text-base font-bold ${formType === 'income' ? 'text-[#3eec6f]' : 'text-red-400'}`}>
              {formType === 'income' ? 'Registrar Ingreso' : 'Registrar Gasto'}
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-gray-400 font-bold uppercase tracking-wide">Monto (GP)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₲</span>
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 pl-8 pr-4 text-[#e5e1e4] focus:outline-none focus:border-[#bd93f9]/40"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            {/* Category selection */}
            <div className="space-y-1.5">
              <label className="text-gray-400 font-bold uppercase tracking-wide">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4] focus:outline-none focus:border-[#bd93f9]/40"
                required
              >
                <option value="">Seleccionar Categoría</option>
                <option value="Alimentación">Alimentación</option>
                <option value="Ahorros">Ahorros</option>
                <option value="Servicios">Servicios</option>
                <option value="Entretenimiento">Entretenimiento</option>
                <option value="Transporte">Transporte</option>
                <option value="Educación">Educación</option>
                <option value="Otros">Otros</option>
              </select>
            </div>

            {/* Description */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-gray-400 font-bold uppercase tracking-wide">Descripción</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4] focus:outline-none focus:border-[#bd93f9]/40"
                placeholder="Motivo del movimiento"
                required
              />
            </div>

            {/* Account selection */}
            <div className="space-y-1.5 md:col-span-1">
              <label className="text-gray-400 font-bold uppercase tracking-wide">Cuenta Origen</label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full bg-[#131315] border border-white/5 rounded-xl py-2.5 px-4 text-[#e5e1e4] focus:outline-none focus:border-[#bd93f9]/40"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.name}>{acc.name} ({acc.currency})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex justify-end gap-3 mt-4 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#bd93f9] text-[#290055] font-bold shadow-[0_0_15px_rgba(189,147,249,0.2)] hover:scale-[1.02] transition-transform"
              >
                Guardar Movimiento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and search bar controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-2 rounded-2xl bg-[#1A1A1E]/60 border border-white/5">
        <div className="md:col-span-5 relative flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-gray-500 text-sm">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-none text-[#e5e1e4] text-xs placeholder:text-gray-500 focus:ring-0 pl-9 pr-4 py-2"
            placeholder="Filtrar movimientos específicos..."
          />
        </div>

        <div className="hidden md:block w-px bg-white/5 my-1.5 md:col-span-1 justify-self-center"></div>

        <div className="md:col-span-6 flex gap-2 overflow-x-auto no-scrollbar items-center">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#201f21] border border-white/5 rounded-full text-[11px] py-1.5 px-4 text-gray-300 focus:outline-none focus:border-[#bd93f9]/50"
          >
            <option value="All">Categorías (Todas)</option>
            {categories.slice(1).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-[#201f21] border border-white/5 rounded-full text-[11px] py-1.5 px-4 text-gray-300 focus:outline-none focus:border-[#bd93f9]/50"
          >
            <option value="All">Tipos (Todos)</option>
            <option value="income">Ingresos (+)</option>
            <option value="expense">Gastos (-)</option>
          </select>
        </div>
      </div>

      {/* Movement List Table */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-2xl">
            <span className="material-symbols-outlined text-4xl text-gray-600 block mb-2">ghost</span>
            <p className="text-sm text-gray-400">Ningún oráculo o pacto coincide con tus filtros activos</p>
          </div>
        ) : (
          filtered.slice().reverse().map((tx) => (
            <div
              key={tx.id}
              className="glass-card rounded-xl p-4 flex items-center justify-between group hover:bg-[#1A1A1E]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                  tx.type === 'income' 
                    ? 'bg-[#3eec6f]/10 border-[#3eec6f]/20 text-[#3eec6f]' 
                    : 'bg-[#1a1a1e] border-white/5 text-[#bd93f9]'
                }`}>
                  <span className="material-symbols-outlined text-[20px]">
                    {tx.type === 'income' ? 'military_tech' : tx.category === 'Potions & Elixirs' ? 'science' : 'local_bar'}
                  </span>
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-white group-hover:text-[#bd93f9] transition-colors">
                    {tx.description}
                  </h5>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                    {tx.category} • Origen: <span className="text-[#d7baff]">{tx.account}</span> • {tx.date}
                  </p>
                </div>
              </div>

              <div className="text-right flex items-center gap-4">
                <p className={`text-sm font-mono font-bold ${tx.type === 'income' ? 'text-[#3eec6f]' : 'text-red-400'}`}>
                  {tx.type === 'income' ? '+' : '-'} {formatUSD(tx.amount)}
                </p>
                <button
                  onClick={() => onDeleteTransaction(tx.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 transition-all focus:outline-none"
                  title="Expulsar Registro"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
