import React, { useState } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthViewProps {
  onLogin: (fullName: string, email: string) => void;
}

export default function AuthView({ onLogin }: AuthViewProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  
  // form input fields state
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');

  const [registerEmail, setRegisterEmail] = useState('');
  const [registerFullName, setRegisterFullName] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Por favor ingrese todos los datos.');
      return;
    }
    
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // App.tsx onAuthStateChanged listener will auto-detect this and update global state
    } catch (err: any) {
      alert('Error de inicio de sesión: ' + (err.message || err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerEmail || !registerFullName || !registerPassword) {
      alert('Por favor complete todos los datos requeridos.');
      return;
    }
    
    setIsLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, registerEmail, registerPassword);
      // Initialize User Profile Document in firestore
      const userRef = doc(db, 'users', cred.user.uid);
      await setDoc(userRef, {
        email: registerEmail,
        fullName: registerFullName,
        level: 1,
        xp: 0,
        avatarUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'
      });
    } catch (err: any) {
      alert('Error al crear la cuenta: ' + (err.message || err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const res = await signInWithPopup(auth, provider);
      const user = res.user;
      
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          email: user.email || '',
          fullName: user.displayName || user.email?.split('@')[0] || 'Usuario',
          level: 1,
          xp: 0,
          avatarUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'
        });
      }
    } catch (err: any) {
      alert('Error de inicio de sesión con Google: ' + (err.message || err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    const demoEmail = 'demo@gwallet.com';
    const demoPassword = 'demopassword123';
    try {
      // Try to sign in
      await signInWithEmailAndPassword(auth, demoEmail, demoPassword);
    } catch (err: any) {
      // If user does not exist, join/register them
      if (err.code === 'auth/user-not-found' || err.message?.includes('user-not-found') || err.message?.includes('INVALID_LOGIN_CREDENTIALS')) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, demoEmail, demoPassword);
          const userRef = doc(db, 'users', cred.user.uid);
          await setDoc(userRef, {
            email: demoEmail,
            fullName: 'Usuario Demo',
            level: 1,
            xp: 0,
            avatarUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'
          });
        } catch (regErr: any) {
          alert('Error de demo: ' + regErr.message);
        }
      } else {
        alert('Error de demo: ' + err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0B0B0C] relative overflow-hidden font-sans">
      
      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-[#bd93f9]/5 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-[#75d4e8]/5 blur-[80px]"></div>
      </div>

      {/* Main split glass card */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden glass-card shadow-[0_0_45px_rgba(189,147,249,0.06)] relative z-10 border border-[#bd93f9]/15">
        
        {/* Left column illustration panel */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-[#1A1A1E]/40 border-r border-white/5 relative overflow-hidden">
          {/* subtle glow banner */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#bd93f9]/10 to-transparent pointer-events-none"></div>

          <div className="relative z-10 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#bd93f9] text-2xl font-bold">account_balance_wallet</span>
              <span className="text-xl font-display font-extrabold text-[#bd93f9] tracking-tight">G-Wallet</span>
            </div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Plataforma de Ahorros Profesional</p>
          </div>

          <div className="relative z-10 flex-grow flex items-center justify-center mt-6">
            <img
              alt="Plataforma de finanzas"
              className="max-w-[75%] drop-shadow-[0_20px_50px_rgba(189,147,249,0.25)] hover:scale-105 transition-transform duration-500 animate-float"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBd4jnN_Mxmz46ElKg3CKLXRzKiY8LSaJzyg2nTVKV3EfYKkf9qTzdheGaL2CVwRn37Cwxmlb2IgqW0lWpT93YjvP90jjD8GDkDLh3sv1fUVOc6J9zWbN2wcsLo1Gu5Qg74tYSrv2v2GZygS2qmCQ2tG5-2w5Yy9rV5MQj09vxdtvVRKeh7cL4Gs4XxkIdPFulChMkFpON3-jzI45nBAqrcAEtDWEHc8P5uVv3aajMGEmeNt_2rjDr1UvoxfA5ESIDEDZfyWmqCArU"
            />
          </div>

          <div className="relative z-10">
            <p className="text-xs text-gray-400 italic">"Gestiona de manera profesional tus cuentas y metas de ahorro con la máxima visibilidad."</p>
          </div>
        </div>

        {/* Right column Form Panel */}
        <div className="p-8 md:p-12 relative flex flex-col justify-center bg-[#131315]/80">
          
          {/* Mobile responsive logo */}
          <div className="md:hidden flex items-center gap-3 mb-8">
            <span className="material-symbols-outlined text-[#bd93f9] text-3xl font-bold">account_balance_wallet</span>
            <span className="font-display text-xl text-[#bd93f9] font-extrabold tracking-tight">G-Wallet</span>
          </div>

          {/* Form Selector Tabs */}
          <div className="flex border-b border-white/10 mb-8 text-xs font-bold uppercase tracking-widest relative">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 pb-4 text-center transition-all ${
                activeTab === 'login'
                  ? 'text-[#bd93f9] border-b-2 border-[#bd93f9]'
                  : 'text-gray-500 hover:text-white border-b-2 border-transparent'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 pb-4 text-center transition-all ${
                activeTab === 'register'
                  ? 'text-[#bd93f9] border-b-2 border-[#bd93f9]'
                  : 'text-gray-500 hover:text-white border-b-2 border-transparent'
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {/* Active Tab rendering */}
          {activeTab === 'login' ? (
            <div className="animate-fade-in space-y-5">
              <form onSubmit={handleLoginSubmit} className="space-y-5 text-xs">
                <div className="space-y-1.5">
                  <label className="block text-gray-400 font-bold uppercase tracking-wide">Correo Electrónico</label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#bd93f9]/40"
                    placeholder="usuario@ejemplo.com"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[11px]">
                    <label className="text-gray-400 font-bold uppercase tracking-wide">Contraseña</label>
                    <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Si olvidaste tu contraseña, acude al administrador o intenta con Google.'); }} className="text-[#bd93f9] hover:underline">¿Olvidaste tu contraseña?</a>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#bd93f9]/40"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#bd93f9] text-[#290055] font-display text-sm font-extrabold py-3.5 rounded-xl mt-4 shadow-[0_0_15px_rgba(189,147,249,0.3)] hover:shadow-[0_0_25px_rgba(189,147,249,0.5)] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                </button>
              </form>
            </div>
          ) : (
            <div className="animate-fade-in space-y-5">
              <form onSubmit={handleRegisterSubmit} className="space-y-5 text-xs">
                <div className="space-y-1.5">
                  <label className="block text-gray-400 font-bold uppercase tracking-wide">Nombre Completo</label>
                  <input
                    type="text"
                    value={registerFullName}
                    onChange={(e) => setRegisterFullName(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#bd93f9]/40"
                    placeholder="Ej. Juan Pérez"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-gray-400 font-bold uppercase tracking-wide">Correo Electrónico</label>
                  <input
                    type="email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#bd93f9]/40"
                    placeholder="usuario@ejemplo.com"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-gray-400 font-bold uppercase tracking-wide">Contraseña</label>
                  <input
                    type="password"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#bd93f9]/40"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#bd93f9] text-[#290055] font-display text-sm font-extrabold py-3.5 rounded-xl mt-4 shadow-[0_0_15px_rgba(189,147,249,0.3)] hover:shadow-[0_0_25px_rgba(189,147,249,0.5)] transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
                </button>
              </form>
            </div>
          )}

          {/* Social login divider */}
          <div className="my-8 flex items-center text-[10px] text-gray-500 uppercase tracking-widest font-bold">
            <div className="flex-grow border-t border-white/5"></div>
            <span className="px-3">O continúa con</span>
            <div className="flex-grow border-t border-white/5"></div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
            <button
              onClick={handleDemoLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/5 hover:bg-white/5 text-gray-300 hover:text-white transition-all bg-[#1A1A1E] disabled:opacity-[0.4]"
            >
              <span className="material-symbols-outlined text-[#bd93f9] text-base">fingerprint</span>
              <span>Cuenta Demo</span>
            </button>
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/5 hover:bg-white/5 text-gray-300 hover:text-white transition-all bg-[#1A1A1E] disabled:opacity-[0.4]"
            >
              <span className="material-symbols-outlined text-[#3eec6f] text-base">account_circle</span>
              <span>Google</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
