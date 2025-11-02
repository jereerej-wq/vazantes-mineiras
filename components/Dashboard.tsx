import React from 'react';
import { View } from '../types';
import { CowIcon, FenceIcon, ChartIcon, SyringeIcon } from './icons';

interface DashboardProps {
  setView: (view: View) => void;
}

const DashboardButton: React.FC<{
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
}> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="bg-white rounded-xl shadow-md p-4 flex flex-col items-center justify-center text-center text-nexa-gray hover:bg-nexa-orange hover:text-white transition-all duration-300 transform hover:-translate-y-1 aspect-square">
        <div className="mb-2">{icon}</div>
        <span className="font-semibold text-sm">{label}</span>
    </button>
);

export const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
  return (
    <div className="p-4">
        <div className="grid grid-cols-2 gap-4 pt-2">
            <DashboardButton 
                icon={<CowIcon className="w-12 h-12" />}
                label="Animais"
                onClick={() => setView('ANIMALS')}
            />
            <DashboardButton
                icon={<SyringeIcon className="w-12 h-12" />}
                label="Manejo Sanitário"
                onClick={() => setView('HEALTH_MANAGEMENT')}
            />
            <DashboardButton
                icon={<FenceIcon className="w-12 h-12" />}
                label="Piquetes"
                onClick={() => setView('PASTURES')}
            />
             <DashboardButton
                icon={<ChartIcon className="w-12 h-12" />}
                label="Relatórios"
                onClick={() => setView('REPORTS')}
            />
         </div>
    </div>
  );
};