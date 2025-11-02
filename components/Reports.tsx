import React from 'react';
import { Animal, Pasture, AnimalCategory, HealthStatus } from '../types';

interface ReportsProps {
  animals: Animal[];
  pastures: Pasture[];
}

const ReportCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="font-bold text-lg text-nexa-gray border-b pb-2 mb-3">{title}</h3>
        {children}
    </div>
);

const StatItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="flex justify-between items-center py-1">
        <p className="text-gray-600">{label}</p>
        <p className="font-semibold text-nexa-gray">{value}</p>
    </div>
);

const EventListItem: React.FC<{ animalId: string; date: string; name?: string }> = ({ animalId, date, name }) => {
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('pt-BR');
    return (
        <div className="flex justify-between items-center py-1.5 border-t">
            <p className="text-gray-600">Brinco: {animalId} {name && `(${name})`}</p>
            <p className="font-semibold text-nexa-gray">{formattedDate}</p>
        </div>
    )
};


export const Reports: React.FC<ReportsProps> = ({ animals, pastures }) => {
    
    const totalAnimals = animals.length;

    const animalsByCategory = animals.reduce((acc, animal) => {
        acc[animal.category] = (acc[animal.category] || 0) + 1;
        return acc;
    }, {} as Record<AnimalCategory, number>);
    
    const animalsByHealthStatus = animals.reduce((acc, animal) => {
        const status = animal.healthStatus || HealthStatus.SAUDAVEL;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<HealthStatus, number>);


    const animalsByPasture = pastures.map(pasture => ({
        name: pasture.name,
        count: animals.filter(animal => animal.pastureId === pasture.id).length
    }));

    const animalsByBreed = animals.reduce((acc, animal) => {
        acc[animal.breed] = (acc[animal.breed] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const upcomingBirths = animals
        .filter(a => a.category === AnimalCategory.PRE_PARTO && a.predictedBirthDate)
        .sort((a, b) => new Date(a.predictedBirthDate!).getTime() - new Date(b.predictedBirthDate!).getTime());

    const upcomingWeanings = animals
        .filter(a => (a.category === AnimalCategory.BEZERRO || a.category === AnimalCategory.BEZERRA) && a.predictedWeaningDate)
        .sort((a, b) => new Date(a.predictedWeaningDate!).getTime() - new Date(b.predictedWeaningDate!).getTime());

  return (
    <div className="p-4 space-y-4">
        <ReportCard title="Resumo Geral">
            <StatItem label="Total de Animais" value={totalAnimals} />
        </ReportCard>
        
        {upcomingBirths.length > 0 && (
            <ReportCard title="Próximos Partos">
                {upcomingBirths.map(animal => (
                    <EventListItem key={animal.id} animalId={animal.id} date={animal.predictedBirthDate!} name={animal.name}/>
                ))}
            </ReportCard>
        )}

        {upcomingWeanings.length > 0 && (
            <ReportCard title="Próximas Desmamas">
                {upcomingWeanings.map(animal => (
                    <EventListItem key={animal.id} animalId={animal.id} date={animal.predictedWeaningDate!} name={animal.name} />
                ))}
            </ReportCard>
        )}

        <ReportCard title="Saúde do Rebanho">
            {Object.entries(animalsByHealthStatus).map(([status, count]) => (
                <StatItem key={status} label={status} value={count} />
            ))}
        </ReportCard>

        <ReportCard title="Animais por Categoria">
            {Object.entries(animalsByCategory).map(([category, count]) => (
                <StatItem key={category} label={category} value={count} />
            ))}
        </ReportCard>

        <ReportCard title="Animais por Piquete">
            {animalsByPasture.map(p => (
                <StatItem key={p.name} label={p.name} value={p.count} />
            ))}
        </ReportCard>

        <ReportCard title="Animais por Raça">
             {Object.entries(animalsByBreed).map(([breed, count]) => (
                <StatItem key={breed} label={breed} value={count} />
            ))}
        </ReportCard>
        
        <div className="py-4">
            <button onClick={() => window.print()} className="w-full bg-nexa-orange text-white py-3 px-4 rounded-lg shadow-md hover:bg-orange-600 font-semibold">
                Exportar / Imprimir Relatório
            </button>
        </div>
    </div>
  );
};