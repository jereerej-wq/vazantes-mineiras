import React, { useState, useMemo } from 'react';
import { Animal, AnimalCategory, HealthStatus } from '../types';
import { PlusIcon } from './icons';

interface AnimalListProps {
  animals: Animal[];
  onAddAnimal: () => void;
  onSelectAnimal: (animalId: string) => void;
}

const HealthStatusBadge: React.FC<{ status?: HealthStatus }> = ({ status }) => {
    if (!status || status === HealthStatus.SAUDAVEL) return null;
    
    const colors = {
        [HealthStatus.EM_TRATAMENTO]: 'bg-blue-100 text-blue-800',
        [HealthStatus.DOENTE]: 'bg-red-100 text-red-800',
    };
    
    return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${colors[status] || ''}`}>{status}</span>
    );
};

const AnimalCard: React.FC<{ animal: Animal, onClick: () => void }> = ({ animal, onClick }) => {
    const isPreParto = animal.category === AnimalCategory.PRE_PARTO;
    const isAguardando = animal.category === AnimalCategory.VACA_AGUARDANDO_CONFIRMACAO;
    
    let specialBorder = '';
    if (isPreParto) specialBorder = 'border-l-4 border-alert-yellow';
    if (isAguardando) specialBorder = 'border-l-4 border-purple-400';


    return (
        <div onClick={onClick} className={`bg-white p-4 rounded-lg shadow-md flex items-center space-x-4 cursor-pointer hover:shadow-lg transition-shadow ${specialBorder}`}>
            <div className="flex-shrink-0 w-12 h-12 bg-nexa-orange/20 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-nexa-orange">
                    {animal.sex === 'Macho' ? 'M' : 'F'}
                </span>
            </div>
            <div className="flex-grow">
                <div className="flex items-center gap-2">
                    <p className="font-bold text-nexa-gray">Brinco: {animal.id}</p>
                    <HealthStatusBadge status={animal.healthStatus} />
                </div>
                 {animal.name && <p className="text-sm text-gray-500">{animal.name}</p>}
                <p className={`text-sm ${isPreParto || isAguardando ? 'font-semibold' : 'text-gray-500'}`}>{animal.category}</p>
                <p className="text-xs text-gray-400">{animal.breed}</p>
            </div>
            <div className="text-right">
                 <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </div>
        </div>
    );
};


export const AnimalList: React.FC<AnimalListProps> = ({ animals, onAddAnimal, onSelectAnimal }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<string>('');

    const filteredAnimals = useMemo(() => {
        return animals.filter(animal => {
            const matchesSearch = searchTerm === '' || 
                animal.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                (animal.name && animal.name.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesCategory = filterCategory === '' || animal.category === filterCategory;

            return matchesSearch && matchesCategory;
        });
    }, [animals, searchTerm, filterCategory]);

    return (
        <div className="p-4 space-y-4">
            <div className="sticky top-16 bg-nexa-light-gray py-2 z-10">
                <input
                    type="text"
                    placeholder="Buscar por brinco ou nome..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-nexa-orange"
                />
                <select 
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="w-full mt-2 p-3 border rounded-lg shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-nexa-orange"
                >
                    <option value="">Todas as Categorias</option>
                    {Object.values(AnimalCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>
            
            <div className="space-y-3">
                {filteredAnimals.length > 0 ? (
                    filteredAnimals.map(animal => (
                        <AnimalCard key={animal.id} animal={animal} onClick={() => onSelectAnimal(animal.id)} />
                    ))
                ) : (
                    <p className="text-center text-gray-500 mt-8">Nenhum animal encontrado.</p>
                )}
            </div>

            <button
                onClick={onAddAnimal}
                className="fixed bottom-24 right-5 bg-nexa-orange text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-20 hover:bg-orange-600 transition-colors"
            >
                <PlusIcon className="w-8 h-8" />
            </button>
        </div>
    );
};