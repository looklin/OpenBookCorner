import { Moon, Sun, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppStore } from '../lib/store';
import logoIcon from '../assert/logo.svg';
import logoPng from '../assert/logo.png';

export default function Navbar({ currentView, onViewChange }: { currentView: string, onViewChange: (v: any) => void }) {
  const [isDark, setIsDark] = useState(false);
  const { searchQuery, setSearchQuery } = useAppStore();

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) setIsDark(true);
  }, []);

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setIsDark(!isDark);
  };

  return (
    <nav className="fixed top-0 w-full z-10 bg-surface/20 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 sm:px-8 py-3">
        <div
          className="cursor-pointer flex items-center hover:opacity-80 transition-opacity"
          onClick={() => onViewChange('home')}
        >
          <img src={logoPng} alt="开放图书角" className="h-10 sm:h-12 object-contain" />
        </div>
        <div className="flex items-center gap-1 sm:gap-2 font-bold text-on-surface-variant text-sm sm:text-base">
          <button
            onClick={() => onViewChange('home')}
            className={`px-2 sm:px-4 py-2 rounded-xl transition-colors ${currentView === 'home' ? 'bg-duo-blue/10 text-duo-blue' : 'hover:bg-surface-container'}`}
          >
            探索
          </button>
          <button
            onClick={() => onViewChange('community')}
            className={`px-2 sm:px-4 py-2 rounded-xl transition-colors ${currentView === 'community' ? 'bg-duo-blue/10 text-duo-blue' : 'hover:bg-surface-container'}`}
          >
            需求与贡献
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索图书..."
              className="bg-surface-container border-2 border-outline rounded-2xl pl-10 pr-4 py-2 text-sm font-bold focus:border-duo-blue focus:bg-surface transition-all outline-none w-48 placeholder:text-outline-variant"
            />
          </div>
          <button onClick={toggleTheme} className="p-2 rounded-xl border-2 border-outline hover:bg-surface-container transition-colors" style={{ color: '#eee' }}>
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
