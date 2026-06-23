import React, { useState } from 'react';
import { SavingsGoal, Account } from '../types';
import { formatUSD, getXpRequiredForLevel } from '../utils';

interface SavingsGuildViewProps {
  savingsGoals: SavingsGoal[];
  accounts: Account[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateGoalProgress: (goalId: string, amount: number, accountName: string) => void;
  familiarLevel: number;
  xpPoints: number;
}

export default function SavingsGuildView({
  savingsGoals,
  accounts,
  onAddGoal,
  onUpdateGoalProgress,
  familiarLevel,
  xpPoints,
}: SavingsGuildViewProps) {
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalFundName, setGoalFundName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');

  // Add Funds Modal State
  const [fundingGoalId, setFundingGoalId] = useState<string | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundAccount, setFundAccount] = useState('');

  // Floating text feedback state
  const [feedGlow, setFeedGlow] = useState(false);
  const [feedMsg, setFeedMsg] = useState('');

  const handleOpenAddFunds = (goalId: string) => {
    setFundingGoalId(goalId);
    setFundAmount('');
    setFundAccount(accounts.length > 0 ? accounts[0].name : '');
  };

  const handleSubmitFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundingGoalId || !fundAmount || !fundAccount) return;
    
    const amount = parseFloat(fundAmount);
    if (!isNaN(amount) && amount > 0) {
      onUpdateGoalProgress(fundingGoalId, amount, fundAccount);
      
      setFeedGlow(true);
      const messages = [
        '¡Progreso guardado!',
        '¡Excelente ahorro!',
        'Mascota alimentada con tu progreso',
        '¡Tu afinidad financiera aumenta!',
      ];
      const randMsg = messages[Math.floor(Math.random() * messages.length)];
      setFeedMsg(randMsg);
      setTimeout(() => {
        setFeedGlow(false);
      }, 1200);
    }
    
    setFundingGoalId(null);
  };

  const handleAddGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTarget || isNaN(Number(goalTarget)) || Number(goalTarget) <= 0) {
      alert('Por favor complete los campos de meta requeridos.');
      return;
    }

    const currentAmount = goalCurrent && !isNaN(Number(goalCurrent)) ? Number(goalCurrent) : 0;

    onAddGoal({
      name: goalName,
      fundName: goalFundName || 'Fondo General',
      current: currentAmount,
      target: Number(goalTarget),
      status: currentAmount >= Number(goalTarget) * 0.8 ? 'near-goal' : 'active',
    });

    setGoalName('');
    setGoalFundName('');
    setGoalTarget('');
    setGoalCurrent('');
    setShowGoalForm(false);
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Gamification Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-[#bd93f9] flex items-center gap-3">
            <span className="material-symbols-outlined shadow-[0_0_15px_rgba(189,147,249,0.3)] rounded-full text-glow">
              savings
            </span>
            <span>Metas de Ahorro y Mascota</span>
          </h2>
          <p className="text-sm text-gray-400 mt-1">Cumple tus metas de ahorro para alimentar a tu mascota y subir de nivel.</p>
        </div>

        {/* Level and XP Meter */}
        <div className="flex flex-col items-end gap-2 w-full lg:w-72 bg-[#1A1A1E] border border-white/5 p-4 rounded-2xl relative">
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Afinidad con Mascota</span>
            <div className="flex items-center gap-1.5 bg-[#bd93f9]/10 px-2 py-0.5 rounded-full border border-[#bd93f9]/20">
              <span className="text-[9px] text-gray-400 font-bold uppercase">NIVEL</span>
              <span className="text-[#bd93f9] font-bold text-xs">{familiarLevel}</span>
            </div>
          </div>

          <div className="w-full bg-[#131315] rounded-full h-2 overflow-hidden border border-white/5 relative">
            <div
              style={{ width: `${(xpPoints / getXpRequiredForLevel(familiarLevel)) * 100}%` }}
              className="h-full bg-gradient-to-r from-[#bd93f9] to-[#75d4e8] rounded-full shadow-[0_0_10px_rgba(189,147,249,0.5)] transition-all duration-300"
            ></div>
          </div>

          <div className="w-full flex justify-between text-[10px] text-gray-500 font-mono">
            <span>{xpPoints} XP</span>
            <span>{getXpRequiredForLevel(familiarLevel) - xpPoints} XP para Level {familiarLevel + 1}</span>
          </div>
        </div>
      </div>

      {/* Main interactive center structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
        {/* Left Side Active Goals (Widget 1) */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-[#75d4e8]">bookmark</span>
            <span>Fórmula de Metas</span>
          </h3>

          {savingsGoals.filter(goal => goal.status === 'active').map(goal => {
            const percentage = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <div
                key={goal.id}
                className="bg-[#1A1A1E]/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden group hover:border-[#bd93f9]/40 hover:bg-[#201f21]/80 transition-all cursor-pointer shadow-lg"
              >
                <div className="absolute right-4 top-4 w-12 h-12 bg-[#bd93f9]/5 blur-[15px] rounded-full"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <div className="w-9 h-9 rounded-xl bg-[#131315] flex items-center justify-center border border-white/5 text-[#75d4e8]">
                    <span className="material-symbols-outlined text-[18px]">directions_car</span>
                  </div>
                  <span className="bg-[#131315] text-[#75d4e8] text-[9px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-md border border-[#75d4e8]/20 tracking-wider">
                    Activa
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white mb-0.5">{goal.name}</h4>
                <p className="text-[10px] text-gray-500 font-sans mb-4">{goal.fundName}</p>

                <div className="flex justify-between items-end mb-1.5 text-xs text-gray-400">
                  <span className="font-bold text-[#bd93f9]">{formatUSD(goal.current)}</span>
                  <span className="font-mono text-[10px]">/ {formatUSD(goal.target)}</span>
                </div>

                <div className="w-full bg-[#131315] rounded-full h-1.5 overflow-hidden mb-3">
                  <div
                    style={{ width: `${percentage}%` }}
                    className="h-full bg-[#75d4e8] rounded-full shadow-[0_0_8px_rgba(117,212,232,0.6)]"
                  ></div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleOpenAddFunds(goal.id); }}
                  className="w-full bg-[#bd93f9]/10 hover:bg-[#bd93f9]/20 text-[#d7baff] text-xs font-bold py-1.5 rounded-lg border border-[#bd93f9]/20 transition-all flex justify-center items-center gap-1 mt-2"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  Ahorrar
                </button>
              </div>
            );
          })}
        </div>

        {/* Center pedestal showing 3D interactive floating V-Cat */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative min-h-[380px] p-6">
          {/* Ambient Platform Shadow and Glows */}
          <div className="absolute bottom-6 w-[80%] h-12 bg-[#bd93f9]/15 blur-[45px] rounded-full transform -rotate-2"></div>
          <div className="absolute bottom-10 w-[55%] h-8 bg-[#bd93f9]/20 blur-[30px] rounded-full"></div>

          {/* V-Cat mascot image */}
          <div className={`relative z-10 w-full max-w-[340px] drop-shadow-[0_15px_30px_rgba(0,0,0,0.7)] transition-all duration-300 ${
            feedGlow ? 'scale-110 rotate-1' : 'hover:scale-[1.03] animate-float'
          }`}>
            <img
              alt="Mascota del Ahorro en monedas"
              className="w-full h-auto object-contain transition-all"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBd4jnN_Mxmz46ElKg3CKLXRzKiY8LSaJzyg2nTVKV3EfYKkf9qTzdheGaL2CVwRn37Cwxmlb2IgqW0lWpT93YjvP90jjD8GDkDLh3sv1fUVOc6J9zWbN2wcsLo1Gu5Qg74tYSrv2v2GZygS2qmCQ2tG5-2w5Yy9rV5MQj09vxdtvVRKeh7cL4Gs4XxkIdPFulChMkFpON3-jzI45nBAqrcAEtDWEHc8P5uVv3aajMGEmeNt_2rjDr1UvoxfA5ESIDEDZfyWmqCArU"
            />
            {/* Feedback tooltip next to cat */}
            {feedGlow && (
              <div className="absolute top-10 right-4 bg-[#bd93f9]/90 border border-white/20 text-black rounded-2xl px-4 py-2 font-display text-xs font-bold animate-bounce z-20 shadow-2xl">
                {feedMsg}
              </div>
            )}
          </div>

          {/* Companion Action */}
          <div className="mt-6 relative z-15 flex flex-col items-center gap-2">
            <span className="text-[10px] text-gray-500 font-sans italic px-8 text-center mt-2">Cumple tus metas agregando fondos para que la mascota gane puntos de experiencia y suba de nivel automáticamente.</span>
          </div>
        </div>

        {/* Right Side Active Goals with near goal statuses + New Add Action */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-[#3eec6f]">check_circle</span>
            <span>Metas por Lograr</span>
          </h3>

          {savingsGoals.filter(goal => goal.status === 'near-goal').map(goal => {
            const percentage = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <div
                key={goal.id}
                className="bg-[#1A1A1E]/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden group hover:border-[#3eec6f]/40 hover:bg-[#201f21]/80 transition-all cursor-pointer shadow-lg"
              >
                <div className="absolute left-4 bottom-4 w-12 h-12 bg-[#3eec6f]/5 blur-[15px] rounded-full"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <div className="w-9 h-9 rounded-xl bg-[#131315] flex items-center justify-center border border-white/5 text-[#3eec6f]">
                    <span className="material-symbols-outlined text-[18px]">local_bar</span>
                  </div>
                  <span className="bg-[#3eec6f]/10 text-[#3eec6f] text-[9px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-md border border-[#3eec6f]/20 tracking-wider">
                    Casi Lista
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white mb-0.5">{goal.name}</h4>
                <p className="text-[10px] text-gray-500 font-sans mb-4">{goal.fundName}</p>

                <div className="flex justify-between items-end mb-1.5 text-xs text-gray-400">
                  <span className="font-bold text-[#3eec6f]">{formatUSD(goal.current)}</span>
                  <span className="font-mono text-[10px]">/ {formatUSD(goal.target)}</span>
                </div>

                <div className="w-full bg-[#131315] rounded-full h-1.5 overflow-hidden mb-3">
                  <div
                    style={{ width: `${percentage}%` }}
                    className="h-full bg-[#3eec6f] rounded-full shadow-[0_0_8px_rgba(62,236,111,0.6)]"
                  ></div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleOpenAddFunds(goal.id); }}
                  className="w-full bg-[#3eec6f]/10 hover:bg-[#3eec6f]/20 text-[#3eec6f] text-xs font-bold py-1.5 rounded-lg border border-[#3eec6f]/20 transition-all flex justify-center items-center gap-1 mt-2"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  Ahorrar
                </button>
              </div>
            );
          })}

          {/* Add custom savings goal CTA Card */}
          {showGoalForm ? (
            <form
              onSubmit={handleAddGoalSubmit}
              className="bg-[#1A1A1E] border border-[#bd93f9]/30 rounded-2xl p-4 space-y-3.5 text-xs animate-[fadeIn_0.3s_ease-out]"
            >
              <h4 className="font-display text-xs font-bold text-[#d7baff] border-b border-white/5 pb-2">Crear Nueva Meta</h4>
              
              <div className="space-y-1">
                <label className="text-gray-400 font-bold uppercase tracking-widest text-[9px]">Nombre de la Meta</label>
                <input
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full bg-[#131315] border border-white/5 rounded-xl p-2 text-white"
                  placeholder="Ej. Viaje, Automóvil..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 font-bold uppercase tracking-widest text-[9px]">Fondo / Etiqueta</label>
                <input
                  type="text"
                  value={goalFundName}
                  onChange={(e) => setGoalFundName(e.target.value)}
                  className="w-full bg-[#131315] border border-white/5 rounded-xl p-2 text-white"
                  placeholder="Ej. Inmobiliaria, Bebidas..."
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-gray-400 font-bold uppercase tracking-widest text-[9px]">Actual ($)</label>
                  <input
                    type="number"
                    value={goalCurrent}
                    onChange={(e) => setGoalCurrent(e.target.value)}
                    className="w-full bg-[#131315] border border-white/5 rounded-xl p-2 text-white"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 font-bold uppercase tracking-widest text-[9px]">Objetivo ($)</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="w-full bg-[#131315] border border-white/5 rounded-xl p-2 text-white"
                    placeholder="25000"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => setShowGoalForm(false)}
                  className="px-2.5 py-1 text-gray-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#bd93f9] text-black font-semibold shadow-md"
                >
                  Guardar Meta
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowGoalForm(true)}
              className="w-full bg-[#1A1A1E]/30 border border-dashed border-[#4a4451]/45 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:border-[#bd93f9]/50 hover:bg-[#201f21]/40 transition-all group min-h-[140px] focus:outline-none"
            >
              <div className="w-11 h-11 rounded-full bg-[#1A1A1E] flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_20px_rgba(189,147,249,0.15)] text-[#d7baff]">
                <span className="material-symbols-outlined text-[22px]">add</span>
              </div>
              <span className="text-[10px] font-bold text-gray-500 group-hover:text-[#bd93f9] transition-colors uppercase tracking-widest">
                Crear Meta
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Add Funds Modal */}
      {fundingGoalId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A1E] border border-[#bd93f9]/30 rounded-2xl w-full max-w-md p-6 animate-fade-in shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#bd93f9] to-[#75d4e8]"></div>
            
            <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#75d4e8]">savings</span>
              Ahorrar para Meta
            </h3>
            
            <form onSubmit={handleSubmitFunds} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Cuenta de Origen</label>
                <select
                  value={fundAccount}
                  onChange={(e) => setFundAccount(e.target.value)}
                  className="w-full bg-[#131315] border border-white/5 rounded-xl p-3 text-white appearance-none"
                  required
                >
                  <option value="" disabled>Selecciona una cuenta</option>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.name}>
                      {acc.name} (Saldo: {formatUSD(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Cantidad a Ahorrar ($)</label>
                <input
                  type="number"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  className="w-full bg-[#131315] border border-white/5 rounded-xl p-3 text-white font-mono text-lg"
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setFundingGoalId(null)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#bd93f9] to-[#75d4e8] text-black font-bold shadow-[0_0_15px_rgba(189,147,249,0.3)] hover:shadow-[0_0_25px_rgba(189,147,249,0.5)] transition-all"
                >
                  Depositar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
