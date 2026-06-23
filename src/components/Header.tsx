import React, { useState } from 'react';

interface HeaderProps {
  onSearch: (term: string) => void;
  onOpenProfile: () => void;
  fullName?: string;
  avatarUrl?: string;
  isLoggedIn: boolean;
}

export default function Header({
  onSearch,
  onOpenProfile,
  fullName,
  avatarUrl,
  isLoggedIn
}: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  return (
    <header className="bg-[#131315]/85 backdrop-blur-xl fixed top-0 right-0 w-[calc(100%-280px)] z-40 border-b border-[#4a4451]/10 flex justify-between items-center h-20 px-8">
      {/* Search Input */}
      <div className="flex-1 max-w-sm">
        <div className="relative group focus-within:ring-1 focus-within:ring-[#bd93f9]/30 rounded-full transition-all">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#bd93f9] transition-colors text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full bg-[#1A1A1E] border border-white/5 rounded-full py-2.5 pl-11 pr-4 text-[#e5e1e4] text-xs placeholder:text-gray-500 focus:outline-none focus:border-[#bd93f9]/50 focus:bg-[#201f21] transition-colors"
            placeholder="Buscar..."
          />
        </div>
      </div>

      {/* Trailing Actions */}
      <div className="flex items-center gap-6">
        {/* Profile Avatar Button */}
        <div
          onClick={onOpenProfile}
          className="w-10 h-10 rounded-full border-2 border-dashed border-[#bd93f9]/30 hover:border-[#bd93f9]/70 overflow-hidden cursor-pointer transition-all bg-[#1A1A1E] flex items-center justify-center p-0.5"
          title="Ver Perfil"
        >
          <img
            alt="Avatar del Usuario"
            className="w-full h-full object-cover rounded-full"
            src={avatarUrl || "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80"}
          />
        </div>
      </div>
    </header>
  );
}
