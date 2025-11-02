import React, { useState, useCallback, useMemo } from 'react';
import { View, Animal, Pasture, HealthRecord, ManualAlert } from './types';
import { INITIAL_ANIMALS, INITIAL_PASTURES, INITIAL_HEALTH_RECORDS, INITIAL_MANUAL_ALERTS } from './constants';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './components/Dashboard';
import { AnimalList } from './components/AnimalList';
import { AnimalForm } from './components/AnimalForm';
import { PastureManager } from './components/PastureManager';
import { Reports } from './components/Reports';
import { AlertModal } from './components/AlertModal';
import { HealthManager } from './components/HealthManager';

const App: React.FC = () => {
    const [view, setView] = useState<View>('DASHBOARD');
    const [animals, setAnimals] = useState<Animal[]>(INITIAL_ANIMALS);
    const [pastures, setPastures] = useState<Pasture[]>(INITIAL_PASTURES);
    const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(INITIAL_HEALTH_RECORDS);
    const [manualAlerts, setManualAlerts] = useState<ManualAlert[]>(INITIAL_MANUAL_ALERTS);

    const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
    const [isAlertModalOpen, setAlertModalOpen] = useState(false);
    
    const isDateUpcoming = (dateString?: string, days: number = 7) => {
        if (!dateString) return false;
        const today = new Date();
        today.setHours(0,0,0,0);
        const eventDate = new Date(dateString + 'T00:00:00');
        const diffTime = eventDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= days;
    };

    const hasAlerts = useMemo(() => {
        const hasUpcomingPreParto = animals.some(a => isDateUpcoming(a.predictedBirthDate));
        const hasUpcomingWeaning = animals.some(a => isDateUpcoming(a.predictedWeaningDate));
        const hasUpcomingConfirmation = animals.some(a => isDateUpcoming(a.estimatedConfirmationDate));
        const hasUpcomingHealth = healthRecords.some(hr => isDateUpcoming(hr.nextApplicationDate));
        const hasManual = manualAlerts.some(ma => isDateUpcoming(ma.date, 30));
        return hasUpcomingPreParto || hasUpcomingWeaning || hasUpcomingConfirmation || hasUpcomingHealth || hasManual;
    }, [animals, healthRecords, manualAlerts]);

    const navigate = (newView: View) => {
        window.scrollTo(0, 0);
        setView(newView);
    };
    
    const handleSelectAnimal = (animalId: string) => {
        setSelectedAnimalId(animalId);
        navigate('ANIMAL_FORM');
    };

    const handleSaveAnimal = (animal: Animal) => {
        const existingIndex = animals.findIndex(a => a.id === animal.id);
        if (existingIndex > -1) {
            const updatedAnimals = [...animals];
            updatedAnimals[existingIndex] = animal;
            setAnimals(updatedAnimals);
        } else {
            setAnimals(prev => [...prev, animal]);
        }
        setSelectedAnimalId(null);
        navigate('ANIMALS');
    };
    
    const handleDeleteAnimal = (animalId: string) => {
        setAnimals(animals.filter(a => a.id !== animalId));
        setHealthRecords(healthRecords.filter(hr => hr.animalId !== animalId));
        setSelectedAnimalId(null);
        navigate('ANIMALS');
    }

    const handleAddPasture = (pastureData: Omit<Pasture, 'id'>) => {
        const newPasture: Pasture = {
            id: `pasture-${new Date().getTime()}`,
            ...pastureData,
        };
        setPastures(prev => [...prev, newPasture]);
    };

    const handleUpdatePasture = (updatedPasture: Pasture) => {
        setPastures(prev => prev.map(p => p.id === updatedPasture.id ? updatedPasture : p));
    };

    const handleDeletePasture = (pastureId: string, reassignToPastureId?: string) => {
        if (reassignToPastureId) {
            setAnimals(prev => prev.map(a => a.pastureId === pastureId ? { ...a, pastureId: reassignToPastureId } : a));
        } else {
            const animalsInPasture = animals.some(a => a.pastureId === pastureId);
            if(animalsInPasture) {
                alert('Não é possível remover o piquete pois ele contém animais e nenhum piquete de realocação foi escolhido.');
                return;
            }
        }
        setPastures(prev => prev.filter(p => p.id !== pastureId));
    };

    const handleSaveBulkHealthRecords = (recordData: Omit<HealthRecord, 'id' | 'animalId'>, animalIds: string[]) => {
        const newRecords: HealthRecord[] = animalIds.map(animalId => ({
            ...recordData,
            id: `hr-${Date.now()}-${animalId}`,
            animalId,
        }));
        setHealthRecords(prev => [...prev, ...newRecords]);
    };

    const handleSaveManualAlert = (alert: ManualAlert) => {
        const existingIndex = manualAlerts.findIndex(a => a.id === alert.id);
        if (existingIndex > -1) {
            const updatedAlerts = [...manualAlerts];
            updatedAlerts[existingIndex] = alert;
            setManualAlerts(updatedAlerts);
        } else {
            setManualAlerts(prev => [...prev, alert]);
        }
    };

    const handleDeleteManualAlert = (alertId: string) => {
        setManualAlerts(prev => prev.filter(a => a.id !== alertId));
    }
    
    const getHeaderTitle = () => {
        switch (view) {
            case 'DASHBOARD': return 'Vazantes Mineiras';
            case 'ANIMALS': return 'Animais';
            case 'ANIMAL_FORM': return selectedAnimalId ? 'Editar Animal' : 'Novo Animal';
            case 'PASTURES': return 'Piquetes';
            case 'REPORTS': return 'Relatórios';
            case 'HEALTH_MANAGEMENT': return 'Manejo Sanitário';
            default: return 'Gestão de Gado';
        }
    };
    
    const handleBack = () => {
        if (view === 'ANIMAL_FORM') {
            setSelectedAnimalId(null);
            navigate('ANIMALS');
        } else {
            navigate('DASHBOARD');
        }
    }

    const renderContent = () => {
        switch (view) {
            case 'DASHBOARD':
                return <Dashboard setView={navigate} />;
            case 'ANIMALS':
                return <AnimalList animals={animals} onAddAnimal={() => { setSelectedAnimalId(null); navigate('ANIMAL_FORM');}} onSelectAnimal={handleSelectAnimal} />;
            case 'ANIMAL_FORM':
                const selectedAnimal = animals.find(a => a.id === selectedAnimalId);
                return <AnimalForm animal={selectedAnimal} pastures={pastures} animals={animals} healthRecords={healthRecords} onSave={handleSaveAnimal} onDelete={handleDeleteAnimal} />;
            case 'PASTURES':
                return <PastureManager 
                            pastures={pastures} 
                            animals={animals} 
                            onUpdateAnimalPasture={() => {}}
                            onAddPasture={handleAddPasture}
                            onUpdatePasture={handleUpdatePasture}
                            onDeletePasture={handleDeletePasture}
                        />;
            case 'REPORTS':
                return <Reports animals={animals} pastures={pastures} />;
            case 'HEALTH_MANAGEMENT':
                return <HealthManager 
                            records={healthRecords} 
                            animals={animals}
                            pastures={pastures} 
                            onSaveRecords={handleSaveBulkHealthRecords} 
                        />
            default:
                return <Dashboard setView={navigate} />;
        }
    };

    return (
        <div className="min-h-screen bg-nexa-light-gray font-sans max-w-lg mx-auto shadow-2xl flex flex-col">
            <Header title={getHeaderTitle()} onBack={view !== 'DASHBOARD' ? handleBack : undefined} onAlertClick={() => setAlertModalOpen(true)} hasAlerts={hasAlerts} />
            <main className="flex-grow pb-24">
                {renderContent()}
            </main>
            {isAlertModalOpen && (
                 <AlertModal 
                    onClose={() => setAlertModalOpen(false)}
                    animals={animals}
                    healthRecords={healthRecords}
                    manualAlerts={manualAlerts}
                    onSaveManualAlert={handleSaveManualAlert}
                    onDeleteManualAlert={handleDeleteManualAlert}
                    onSelectAnimal={(animalId) => {
                        setAlertModalOpen(false);
                        handleSelectAnimal(animalId);
                    }}
                />
            )}
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 text-center w-full max-w-lg text-xs text-gray-400">
                <p>Nexa Resources</p>
            </div>
            <BottomNav currentView={view} setView={navigate} />
        </div>
    );
};

export default App;