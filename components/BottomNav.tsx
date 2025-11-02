import React from 'react';
import { View } from '../types';
import { HomeIcon, CowIcon, FenceIcon, ChartIcon, SyringeIcon } from './icons';

interface BottomNavProps {
  currentView: View;
  setView: (view: View) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  const activeClass = isActive ? 'text-nexa-orange' : 'text-gray-400';
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center flex-1 transition-colors duration-200 ${activeClass} hover:text-nexa-orange`}>
      {icon}
      <span className="text-xs mt-1 font-medium">{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, setView }) => {
  const isDashboardActive = currentView === 'DASHBOARD';
  const isAnimalsActive = ['ANIMALS', 'ANIMAL_DETAIL', 'ANIMAL_FORM'].includes(currentView);
  const isPasturesActive = currentView === 'PASTURES';
  const isHealthActive = currentView === 'HEALTH_MANAGEMENT';
  const isReportsActive = currentView === 'REPORTS';

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg w-full max-w-lg mx-auto h-20 grid grid-cols-5 items-center justify-around z-20">
      <NavItem
        icon={<HomeIcon className="w-7 h-7" />}
        label="Início"
        isActive={isDashboardActive}
        onClick={() => setView('DASHBOARD')}
      />
      <NavItem
        icon={<CowIcon className="w-7 h-7" />}
        label="Animais"
        isActive={isAnimalsActive}
        onClick={() => setView('ANIMALS')}
      />
      <NavItem
        icon={<SyringeIcon className="w-7 h-7" />}
        label="Sanitário"
        isActive={isHealthActive}
        onClick={() => setView('HEALTH_MANAGEMENT')}
      />
      <NavItem
        icon={<FenceIcon className="w-7 h-7" />}
        label="Piquetes"
        isActive={isPasturesActive}
        onClick={() => setView('PASTURES')}
      />
      <NavItem
        icon={<ChartIcon className="w-7 h-7" />}
        label="Relatórios"
        isActive={isReportsActive}
        onClick={() => setView('REPORTS')}
      />
    </footer>
  );
};