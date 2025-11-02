import React, { useState, useMemo } from 'react';
import { HealthRecord, Animal, HealthManagementType, Pasture, AnimalCategory } from '../types';
import { PlusIcon, CloseIcon, ArrowLeftIcon } from './icons';

type SelectionType = 'INDIVIDUAL' | 'PASTURE' | 'CATEGORY';
type Step = 'SELECT_TARGET' | 'SELECT_ANIMALS' | 'FILL_FORM';

const HealthRecordModal: React.FC<{
    animals: Animal[];
    pastures: Pasture[];
    onSave: (recordData: Omit<HealthRecord, 'id' | 'animalId'>, animalIds: string[]) => void;
    onClose: () => void;
}> = ({ animals, pastures, onSave, onClose }) => {
    const [step, setStep] = useState<Step>('SELECT_TARGET');
    const [selectionType, setSelectionType] = useState<SelectionType>('INDIVIDUAL');
    const [selectedGroup, setSelectedGroup] = useState<string>('');
    const [selectedAnimalIds, setSelectedAnimalIds] = useState<string[]>([]);
    
    const [formData, setFormData] = useState<Partial<Omit<HealthRecord, 'id' | 'animalId'>>>({
        type: HealthManagementType.VACINA,
        applicationDate: new Date().toISOString().split('T')[0],
    });

    const animalsForSelection = useMemo(() => {
        if (selectionType === 'PASTURE') {
            return animals.filter(a => a.pastureId === selectedGroup);
        }
        if (selectionType === 'CATEGORY') {
            return animals.filter(a => a.category === selectedGroup);
        }
        return animals; // For INDIVIDUAL
    }, [animals, selectionType, selectedGroup]);

    const handleSelectAnimal = (animalId: string) => {
        setSelectedAnimalIds(prev =>
            prev.includes(animalId) ? prev.filter(id => id !== animalId) : [...prev, animalId]
        );
    };
    
    const handleSelectAll = () => {
        const allIds = animalsForSelection.map(a => a.id);
        if (selectedAnimalIds.length === allIds.length) {
            setSelectedAnimalIds([]);
        } else {
            setSelectedAnimalIds(allIds);
        }
    };
    
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedAnimalIds.length === 0) {
            alert('Selecione ao menos um animal.');
            return;
        }
        if (!formData.type || !formData.productName || !formData.applicationDate) {
            alert('Por favor, preencha os campos obrigatórios do manejo.');
            return;
        }
        onSave(formData as Omit<HealthRecord, 'id' | 'animalId'>, selectedAnimalIds);
        onClose();
    };
    
    const renderStep = () => {
        switch (step) {
            case 'SELECT_TARGET':
                return (
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-nexa-gray">1. Selecionar Destinatários</h3>
                        <button onClick={() => { setSelectionType('PASTURE'); setStep('SELECT_ANIMALS'); }} className="w-full text-left p-4 bg-gray-100 rounded-lg hover:bg-gray-200">Por Piquete</button>
                        <button onClick={() => { setSelectionType('CATEGORY'); setStep('SELECT_ANIMALS'); }} className="w-full text-left p-4 bg-gray-100 rounded-lg hover:bg-gray-200">Por Categoria</button>
                        <button onClick={() => { setSelectionType('INDIVIDUAL'); setStep('SELECT_ANIMALS'); }} className="w-full text-left p-4 bg-gray-100 rounded-lg hover:bg-gray-200">Individualmente</button>
                    </div>
                );
            case 'SELECT_ANIMALS':
                return (
                     <div className="space-y-3">
                         {selectionType === 'PASTURE' && (
                            <select onChange={e => setSelectedGroup(e.target.value)} value={selectedGroup} className="w-full p-2 border rounded-md bg-white">
                                <option value="">Selecione um Piquete</option>
                                {pastures.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                         )}
                         {selectionType === 'CATEGORY' && (
                            <select onChange={e => setSelectedGroup(e.target.value)} value={selectedGroup} className="w-full p-2 border rounded-md bg-white">
                                <option value="">Selecione uma Categoria</option>
                                {Object.values(AnimalCategory).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                         )}
                         { (selectedGroup || selectionType === 'INDIVIDUAL') && (
                            <>
                                <div className="max-h-48 overflow-y-auto border rounded-lg p-2 space-y-2">
                                    <label className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                                        <input type="checkbox" checked={selectedAnimalIds.length === animalsForSelection.length && animalsForSelection.length > 0} onChange={handleSelectAll} className="h-5 w-5 rounded text-nexa-orange focus:ring-nexa-orange"/>
                                        <span className="font-semibold">Selecionar Todos</span>
                                    </label>
                                    {animalsForSelection.map(a => (
                                        <label key={a.id} className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md">
                                            <input type="checkbox" checked={selectedAnimalIds.includes(a.id)} onChange={() => handleSelectAnimal(a.id)} className="h-5 w-5 rounded text-nexa-orange focus:ring-nexa-orange"/>
                                            <span>Brinco {a.id} ({a.name || a.category})</span>
                                        </label>
                                    ))}
                                </div>
                                <button onClick={() => setStep('FILL_FORM')} disabled={selectedAnimalIds.length === 0} className="w-full p-3 bg-nexa-orange text-white rounded-lg disabled:bg-gray-300">
                                    Avançar ({selectedAnimalIds.length} selecionado(s))
                                </button>
                            </>
                         )}
                    </div>
                );
            case 'FILL_FORM':
                 return (
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tipo *</label>
                            <select name="type" value={formData.type} onChange={handleFormChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
                                {Object.values(HealthManagementType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Produto/Medicamento *</label>
                            <input type="text" name="productName" value={formData.productName || ''} onChange={handleFormChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Data de Aplicação *</label>
                            <input type="date" name="applicationDate" value={formData.applicationDate || ''} onChange={handleFormChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Próxima Aplicação (opcional)</label>
                            <input type="date" name="nextApplicationDate" value={formData.nextApplicationDate || ''} onChange={handleFormChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Observações</label>
                            <textarea name="observations" value={formData.observations || ''} onChange={handleFormChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" rows={2}></textarea>
                        </div>
                    </div>
                 );
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 space-y-4">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                         {step !== 'SELECT_TARGET' && <button type="button" onClick={() => setStep(step === 'FILL_FORM' ? 'SELECT_ANIMALS' : 'SELECT_TARGET')}><ArrowLeftIcon className="w-5 h-5"/></button>}
                         <h3 className="text-lg font-bold text-nexa-gray">Novo Registro Sanitário</h3>
                    </div>
                    <button type="button" onClick={onClose}><CloseIcon className="w-6 h-6 text-gray-500" /></button>
                </div>
                
                {renderStep()}
                
                {step === 'FILL_FORM' && (
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 text-gray-700 rounded-lg">Cancelar</button>
                        <button type="submit" className="py-2 px-4 bg-nexa-orange text-white rounded-lg">Salvar Registro</button>
                    </div>
                )}
            </form>
        </div>
    );
};

export const HealthManager: React.FC<{
    records: HealthRecord[];
    animals: Animal[];
    pastures: Pasture[];
    onSaveRecords: (recordData: Omit<HealthRecord, 'id' | 'animalId'>, animalIds: string[]) => void;
}> = ({ records, animals, pastures, onSaveRecords }) => {
    const [isFormOpen, setFormOpen] = useState(false);

    const sortedRecords = [...records].sort((a,b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime());

    return (
        <div className="p-4 space-y-4">
            {sortedRecords.length > 0 ? (
                sortedRecords.map(rec => (
                    <div key={rec.id} className="bg-white p-4 rounded-lg shadow-md">
                        <p className="font-bold text-nexa-gray">Brinco: {rec.animalId}</p>
                        <p className="text-sm"><strong>{rec.type}:</strong> {rec.productName}</p>
                        <p className="text-xs text-gray-500">Aplicado em {new Date(rec.applicationDate + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                         {rec.nextApplicationDate && <p className="text-xs text-red-600 font-semibold">Próxima: {new Date(rec.nextApplicationDate + 'T00:00:00').toLocaleDateString('pt-BR')}</p>}
                    </div>
                ))
            ) : (
                <p className="text-center text-gray-500 mt-8">Nenhum registro sanitário encontrado.</p>
            )}
            
            <button
                onClick={() => setFormOpen(true)}
                className="fixed bottom-24 right-5 bg-nexa-orange text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-20 hover:bg-orange-600 transition-colors"
            >
                <PlusIcon className="w-8 h-8" />
            </button>
            
            {isFormOpen && (
                <HealthRecordModal 
                    animals={animals}
                    pastures={pastures}
                    onSave={onSaveRecords}
                    onClose={() => setFormOpen(false)}
                />
            )}
        </div>
    );
};