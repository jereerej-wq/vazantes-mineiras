import React from 'react';
import { ArrowLeftIcon, BellIcon } from './icons';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  onAlertClick: () => void;
  hasAlerts: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, onBack, onAlertClick, hasAlerts }) => {
  return (
    <header className="bg-white shadow-md sticky top-0 z-30 w-full max-w-lg mx-auto">
      <div className="flex items-center justify-between p-4 h-16">
        <div className="w-10">
            {onBack && (
            <button onClick={onBack} className="text-nexa-gray p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            )}
        </div>
        <h1 className="text-xl font-bold text-nexa-gray text-center truncate px-2">{title}</h1>
        <div className="w-10 flex justify-end">
          <button onClick={onAlertClick} className="relative p-2 text-nexa-gray">
            <BellIcon className="w-6 h-6" />
            {hasAlerts && (
              <span className="absolute top-1.5 right-1.5 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white animate-pulse"></span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};