import React, { useState } from 'react';
import { Animal, ManualAlert, HealthRecord, AnimalCategory, ManualAlertType } from '../types';
import { CloseIcon, PlusIcon, TrashIcon } from './icons';

type ActiveTab = 'DESMAME' | 'PRE_PARTO' | 'IMPORTANTE';

const isDateUpcoming = (dateString?: string, days: number = 15) => {
    if (!dateString) return false;
    const today = new Date();
    today.setHours(0,0,0,0);
    const eventDate = new Date(dateString + 'T00:00:00');
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= days;
};

const formatDate = (dateString: string) => new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR');

const ManualAlertForm: React.FC<{
    onSave: (alert: ManualAlert) => void;
    onClose: () => void;
}> = ({ onSave, onClose }) => {
    const [title, setTitle] = useState('');
    const [type, setType] = useState(ManualAlertType.LEMBRETE);
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = () => {
        if(!title || !description) {
            alert('Título e descrição são obrigatórios.');
            return;
        }
        onSave({ id: `ma-${Date.now()}`, title, type, description, date });
        onClose();
    };

    return (
        <div className="p-4 bg-gray-50 rounded-lg border space-y-3">
             <h4 className="font-bold text-nexa-gray">Novo Alerta Manual</h4>
             <input type="text" placeholder="Título" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border rounded-md"/>
             <select value={type} onChange={e => setType(e.target.value as ManualAlertType)} className="w-full p-2 border rounded-md bg-white">
                 {Object.values(ManualAlertType).map(t => <option key={t} value={t}>{t}</option>)}
             </select>
             <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border rounded-md"/>
             <textarea placeholder="Descrição" value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 border rounded-md" rows={2}></textarea>
             <div className="flex gap-2 justify-end">
                <button onClick={onClose} className="py-2 px-4 bg-gray-200 text-gray-700 rounded-lg text-sm">Cancelar</button>
                <button onClick={handleSubmit} className="py-2 px-4 bg-nexa-orange text-white rounded-lg text-sm">Salvar</button>
             </div>
        </div>
    );
};


export const AlertModal: React.FC<{
  onClose: () => void;
  animals: Animal[];
  healthRecords: HealthRecord[];
  manualAlerts: ManualAlert[];
  onSaveManualAlert: (alert: ManualAlert) => void;
  onDeleteManualAlert: (alertId: string) => void;
  onSelectAnimal: (animalId: string) => void;
}> = ({ onClose, animals, healthRecords, manualAlerts, onSaveManualAlert, onDeleteManualAlert, onSelectAnimal }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('IMPORTANTE');
    const [showManualForm, setShowManualForm] = useState(false);

    const prePartoAlerts = animals.filter(a => a.category === AnimalCategory.PRE_PARTO && isDateUpcoming(a.predictedBirthDate));
    const weaningAlerts = animals.filter(a => (a.category === AnimalCategory.BEZERRO || a.category === AnimalCategory.BEZERRA) && isDateUpcoming(a.predictedWeaningDate));
    const confirmationAlerts = animals.filter(a => a.category === AnimalCategory.VACA_AGUARDANDO_CONFIRMACAO && isDateUpcoming(a.estimatedConfirmationDate));
    const healthAlerts = healthRecords.filter(hr => isDateUpcoming(hr.nextApplicationDate));
    
    const tabClass = (tab: ActiveTab) => `py-2 px-4 font-semibold text-sm rounded-t-lg transition-colors ${activeTab === tab ? 'bg-white text-nexa-orange' : 'bg-gray-100 text-gray-500'}`;

    const renderContent = () => {
        switch (activeTab) {
            case 'PRE_PARTO':
                return prePartoAlerts.length > 0 ? prePartoAlerts.map(a => (
                    <button key={a.id} onClick={() => onSelectAnimal(a.id)} className="w-full text-left p-2 hover:bg-gray-100 rounded">
                        Brinco {a.id}: Parto previsto em {formatDate(a.predictedBirthDate!)}
                    </button>
                )) : <p className="text-gray-500 text-center p-4">Nenhum parto previsto.</p>;
            case 'DESMAME':
                 return weaningAlerts.length > 0 ? weaningAlerts.map(a => (
                    <button key={a.id} onClick={() => onSelectAnimal(a.id)} className="w-full text-left p-2 hover:bg-gray-100 rounded">
                        Brinco {a.id}: Desmama prevista para {formatDate(a.predictedWeaningDate!)}
                    </button>
                )) : <p className="text-gray-500 text-center p-4">Nenhuma desmama prevista.</p>;
            case 'IMPORTANTE':
                const allImportant = [...confirmationAlerts, ...healthAlerts, ...manualAlerts];
                return (
                    <div className="space-y-3">
                        {showManualForm ? (
                            <ManualAlertForm onSave={onSaveManualAlert} onClose={() => setShowManualForm(false)} />
                        ) : (
                            <button onClick={() => setShowManualForm(true)} className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-nexa-orange text-white rounded-lg hover:bg-orange-600 font-semibold">
                                <PlusIcon className="w-5 h-5"/> Criar Alerta Manual
                            </button>
                        )}
                        
                        {confirmationAlerts.map(a => (
                            <button key={a.id} onClick={() => onSelectAnimal(a.id)} className="w-full text-left p-2 hover:bg-gray-100 rounded border-l-4 border-purple-400">
                                <p className="font-semibold">Confirmar Prenhez</p>
                                Brinco {a.id}: Prazo em {formatDate(a.estimatedConfirmationDate!)}
                            </button>
                        ))}
                         {healthAlerts.map(hr => (
                            <button key={hr.id} onClick={() => onSelectAnimal(hr.animalId)} className="w-full text-left p-2 hover:bg-gray-100 rounded border-l-4 border-red-400">
                                <p className="font-semibold">Aplicação Pendente</p>
                                Brinco {hr.animalId}: {hr.productName} em {formatDate(hr.nextApplicationDate!)}
                            </button>
                        ))}
                         {manualAlerts.map(ma => (
                            <div key={ma.id} className="p-2 border-l-4 border-gray-400">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold">{ma.title} ({formatDate(ma.date)})</p>
                                        <p className="text-xs text-gray-600">{ma.description}</p>
                                    </div>
                                    <button onClick={() => onDeleteManualAlert(ma.id)}><TrashIcon className="w-4 h-4 text-red-500"/></button>
                                </div>
                            </div>
                        ))}

                        {allImportant.length === 0 && !showManualForm && <p className="text-gray-500 text-center p-4">Nenhum alerta importante.</p>}
                    </div>
                );
        }
    }
    
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-nexa-gray">Painel de Alertas</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-gray-500" /></button>
                </div>
                
                <div className="flex border-b bg-gray-50">
                   <button onClick={() => setActiveTab('IMPORTANTE')} className={`${tabClass('IMPORTANTE')} text-red-500`}>Importante</button>
                   <button onClick={() => setActiveTab('PRE_PARTO')} className={`${tabClass('PRE_PARTO')} text-yellow-600`}>Pré-Parto</button>
                   <button onClick={() => setActiveTab('DESMAME')} className={`${tabClass('DESMAME')} text-blue-500`}>Desmame</button>
                </div>

                <div className="overflow-y-auto p-4 space-y-2 text-sm">
                   {renderContent()}
                </div>
            </div>
        </div>
    );
};