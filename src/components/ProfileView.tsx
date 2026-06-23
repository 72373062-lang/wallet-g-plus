import { useState, useMemo } from 'react';

interface ProfileViewProps {
  fullName: string;
  email: string;
  avatarUrl: string;
  familiarLevel: number;
  xpPoints: number;
  onLogout: () => void;
  onResetData: () => void;
  onUpdateAvatar: (url: string) => void;
}

const SAVINGS_TIPS = [
  "Define metas claras para motivar tu ahorro mensual.",
  "El ahorro constante, aunque sea pequeño, construye riqueza a largo plazo.",
  "Revisa tus gastos hormiga: pequeños montos perdidos suman grandes cantidades.",
  "Utiliza la regla 50/30/20 para distribuir tus ingresos entre necesidades, deseos y metas.",
  "Automatiza tus ahorros al recibir tus ingresos para asegurar tu patrimonio de forma consistente."
];

const AVATARS = [
  { id: 'cat1', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80', reqLevel: 1, name: 'Gato Base' },
  { id: 'cat2', url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=150&h=150&q=80', reqLevel: 2, name: 'Gato Curioso' },
  { id: 'cat3', url: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=150&h=150&q=80', reqLevel: 4, name: 'Gato Refinado' },
  { id: 'cat4', url: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=150&h=150&q=80', reqLevel: 7, name: 'Gato Elegante' },
  { id: 'cat5', url: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=150&h=150&q=80', reqLevel: 10, name: 'Gato Cósmico' },
];

export default function ProfileView({
  fullName,
  email,
  avatarUrl,
  familiarLevel,
  xpPoints,
  onLogout,
  onResetData,
  onUpdateAvatar,
}: ProfileViewProps) {
  const [showAvatarSelect, setShowAvatarSelect] = useState(false);

  // Pick a random tip when component mounts
  const currentTip = useMemo(() => SAVINGS_TIPS[Math.floor(Math.random() * SAVINGS_TIPS.length)], []);
  return (
    <div className="space-y-8 animate-fade-in text-xs">
      <div>
        <h2 className="font-display text-3xl font-extrabold text-[#e5e1e4]">Mi Perfil</h2>
        <p className="text-sm text-gray-400 mt-1">Configuración y estado general de la cuenta y mascota del ahorro.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side: stats and cards */}
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-4 border-b border-white/5 pb-5">
            <div className="relative group">
              <div 
                onClick={() => setShowAvatarSelect(!showAvatarSelect)}
                className="w-16 h-16 rounded-full border-2 border-[#bd93f9] bg-[#1A1A1E] flex items-center justify-center p-1 cursor-pointer hover:border-[#75d4e8] transition-colors"
              >
                <img
                  alt="Avatar"
                  className="w-full h-full object-cover rounded-full"
                  src={avatarUrl}
                />
                <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="material-symbols-outlined text-white text-sm">edit</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">{fullName || 'Usuario'}</h3>
              <p className="text-[#bd93f9] font-sans text-xs mt-0.5">{email || 'usuario@ejemplo.com'}</p>
            </div>
          </div>

          {showAvatarSelect && (
            <div className="bg-[#131315] border border-white/5 rounded-xl p-4 animate-fade-in">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Selecciona tu Avatar (Desbloqueos por Nivel)</h4>
              <div className="grid grid-cols-5 gap-2">
                {AVATARS.map(avatar => {
                  const isUnlocked = familiarLevel >= avatar.reqLevel;
                  const isSelected = avatarUrl === avatar.url;
                  return (
                    <div 
                      key={avatar.id}
                      onClick={() => {
                        if (isUnlocked) {
                          onUpdateAvatar(avatar.url);
                          setShowAvatarSelect(false);
                        }
                      }}
                      className={`relative w-full aspect-square rounded-full flex items-center justify-center overflow-hidden border-2 transition-all ${isUnlocked ? 'cursor-pointer hover:scale-110' : 'cursor-not-allowed opacity-40'} ${isSelected ? 'border-[#3eec6f]' : 'border-transparent'}`}
                    >
                      <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                      {!isUnlocked && (
                         <div className="absolute inset-0 bg-black/60 flex items-center justify-center flex-col">
                           <span className="material-symbols-outlined text-white text-[12px]">lock</span>
                           <span className="text-[8px] font-bold text-white mt-0.5">Lv {avatar.reqLevel}</span>
                         </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-[#131315] border border-white/5 rounded-xl p-3.5 space-y-1">
              <p className="text-gray-500 font-bold uppercase tracking-widest text-[9px]">Nivel de Mascota</p>
              <p className="text-lg font-display font-extrabold text-[#bd93f9]">{familiarLevel}</p>
            </div>
            <div className="bg-[#131315] border border-white/5 rounded-xl p-3.5 space-y-1">
              <p className="text-gray-500 font-bold uppercase tracking-widest text-[9px]">Puntos XP</p>
              <p className="text-lg font-display font-extrabold text-[#75d4e8]">{xpPoints}</p>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/5 pt-5 text-gray-400 leading-relaxed text-xs">
            <p className="flex justify-between">
              <span>Estado del Sistema:</span>
              <strong className="text-white font-mono">En Línea</strong>
            </p>
          </div>
        </div>

        {/* Right Side Settings & Controls */}
        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-display text-sm font-bold text-white border-b border-white/5 pb-2">Consejos de Ahorro</h4>
            <p className="text-[#968e9c] leading-relaxed italic text-sm py-4">
              "{currentTip}"
            </p>
          </div>

          <div className="pt-6 border-t border-white/5 flex gap-3 mt-6">
            <button
              onClick={onLogout}
              className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold py-3 rounded-xl transition-all"
            >
              Desvincular Cuenta (Salir)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
