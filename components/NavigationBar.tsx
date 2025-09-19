import React, { useState, useRef, useEffect } from 'react';
import { View } from '../types';
import { HomeIcon } from './icons/HomeIcon';
import { TimelineIcon } from './icons/TimelineIcon';
import { GanttIcon } from './icons/GanttIcon';
import { ListIcon } from './icons/ListIcon';
import { MoreIcon } from './icons/MoreIcon';
import { InfoIcon } from './icons/InfoIcon';

interface NavigationBarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const mainNavItems: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Inicio', icon: <HomeIcon /> },
  { id: 'timeline', label: 'Cronograma', icon: <TimelineIcon /> },
  { id: 'gantt', label: 'Gantt', icon: <GanttIcon /> },
];

const moreNavItems: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: 'list', label: 'Exámenes', icon: <ListIcon /> },
    { id: 'about', label: 'Acerca de', icon: <InfoIcon /> },
];


const NavigationBar: React.FC<NavigationBarProps> = ({ activeView, onNavigate }) => {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMoreMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMoreMenuOpen(prev => !prev);
  }
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleNavigate = (view: View) => {
      onNavigate(view);
      setIsMoreMenuOpen(false);
  }

  const isMoreActive = moreNavItems.some(item => item.id === activeView);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-stone-950 border-t border-stone-800 shadow-[0_-2px_10px_rgba(0,0,0,0.2)] z-30">
        {isMoreMenuOpen && (
            <div 
                ref={menuRef}
                className="absolute bottom-full right-4 mb-2 w-56 bg-stone-800 border border-stone-700 rounded-xl shadow-lg p-2 animate-fade-in-up-sm"
            >
                <div className="space-y-1">
                    {moreNavItems.map(item => (
                         <button
                            key={item.id}
                            onClick={() => handleNavigate(item.id)}
                            className={`w-full flex items-center text-left p-3 rounded-lg transition-colors duration-200 ${activeView === item.id ? 'bg-amber-500/10 text-amber-400' : 'text-stone-300 hover:bg-stone-700'}`}
                        >
                            <div className="w-5 h-5 mr-3">{item.icon}</div>
                            <span className="font-semibold">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        )}

      <div className="max-w-7xl mx-auto flex justify-around p-2">
        {mainNavItems.map(item => {
          const isActive = activeView === item.id;
          const activeClass = isActive ? 'text-amber-400' : 'text-stone-400 hover:text-amber-400';

          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center w-20 p-2 rounded-lg transition-colors duration-200 ${activeClass}`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="w-6 h-6">{item.icon}</div>
              <span className={`text-xs mt-1 ${isActive ? 'font-bold' : 'font-semibold'}`}>{item.label}</span>
            </button>
          );
        })}
        <button
            onClick={toggleMoreMenu}
            className={`flex flex-col items-center justify-center w-20 p-2 rounded-lg transition-colors duration-200 ${isMoreActive ? 'text-amber-400' : 'text-stone-400 hover:text-amber-400'}`}
            aria-label="Más opciones"
        >
            <div className="w-6 h-6"><MoreIcon /></div>
            <span className={`text-xs mt-1 ${isMoreActive ? 'font-bold' : 'font-semibold'}`}>Más</span>
        </button>
      </div>
      <style>{`
        @keyframes fade-in-up-sm {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up-sm {
            animation: fade-in-up-sm 0.2s ease-out forwards;
        }
      `}</style>
    </nav>
  );
};

export default NavigationBar;