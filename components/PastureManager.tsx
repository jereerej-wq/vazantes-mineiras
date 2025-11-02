import React, { useState } from 'react';
import { Animal, Pasture } from '../types';
import { CloseIcon, PlusIcon, PencilIcon, TrashIcon } from './icons';

interface PastureManagerProps {
  pastures: Pasture[];
  animals: Animal[];
  onUpdateAnimalPasture: (animalId: string, newPastureId: string) => void;
  onAddPasture: (pasture: Omit<Pasture, 'id'>) => void;
  onUpdatePasture: (pasture: Pasture) => void;
  onDeletePasture: (pastureId: string, reassignToPastureId?: string) => void;
}

const PastureModal: React.FC<{
    pasture?: Pasture;
    onClose: () => void;
    onSave: (pasture: Omit<Pasture, 'id'> | Pasture) => void;
}> = ({ pasture, onClose, onSave }) => {
    const [name, setName] = useState(pasture?.name || '');
    const [capacity, setCapacity] = useState(pasture?.capacity || 0);
    const [observations, setObservations] = useState(pasture?.observations || '');

    const handleSubmit = () => {
        if (!name || capacity <= 0) {
            alert('Nome e capacidade (maior que zero) são obrigatórios.');
            return;
        }
        onSave({ ...pasture, name, capacity: Number(capacity), observations });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-nexa-gray">{pasture ? 'Editar' : 'Adicionar'} Piquete</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-gray-500" /></button>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Nome do Piquete</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Capacidade Máxima</label>
                    <input type="number" value={capacity} onChange={e => setCapacity(Number(e.target.value))} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Observações</label>
                    <textarea value={observations} onChange={e => setObservations(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"></textarea>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="py-2 px-4 bg-gray-200 text-gray-700 rounded-lg">Cancelar</button>
                    <button onClick={handleSubmit} className="py-2 px-4 bg-nexa-orange text-white rounded-lg">Salvar</button>
                </div>
            </div>
        </div>
    );
};


const DeletePastureModal: React.FC<{
    pasture: Pasture;
    otherPastures: Pasture[];
    animalsInPastureCount: number;
    onClose: () => void;
    onDelete: (pastureId: string, reassignToPastureId?: string) => void;
}> = ({ pasture, otherPastures, animalsInPastureCount, onClose, onDelete }) => {
    const [reassignTo, setReassignTo] = useState<string | undefined>(otherPastures[0]?.id);

    const handleDelete = () => {
        if (animalsInPastureCount > 0 && !reassignTo) {
            alert('Por favor, selecione um piquete para realocar os animais.');
            return;
        }
        onDelete(pasture.id, reassignTo);
        onClose();
    };

    return (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 space-y-4">
                 <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-red-600">Remover Piquete</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-gray-500" /></button>
                </div>
                <p>Tem certeza que deseja remover o piquete <strong>{pasture.name}</strong>?</p>
                {animalsInPastureCount > 0 && (
                    <div>
                        <p className="text-sm text-yellow-700 bg-yellow-100 p-2 rounded-md">Este piquete contém {animalsInPastureCount} animal(is). Por favor, selecione um novo piquete para realocá-los.</p>
                        <select value={reassignTo} onChange={e => setReassignTo(e.target.value)} className="w-full mt-2 p-3 border rounded-lg shadow-sm bg-white">
                            {otherPastures.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                )}
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="py-2 px-4 bg-gray-200 text-gray-700 rounded-lg">Cancelar</button>
                    <button onClick={handleDelete} className="py-2 px-4 bg-red-500 text-white rounded-lg">Remover</button>
                </div>
            </div>
         </div>
    );
}


export const PastureManager: React.FC<PastureManagerProps> = ({ pastures, animals, onAddPasture, onUpdatePasture, onDeletePasture }) => {
    const [modal, setModal] = useState<'ADD' | 'EDIT' | 'DELETE' | null>(null);
    const [selectedPasture, setSelectedPasture] = useState<Pasture | null>(null);

    const handleSavePasture = (pastureData: Omit<Pasture, 'id'> | Pasture) => {
        if ('id' in pastureData) {
            onUpdatePasture(pastureData as Pasture);
        } else {
            onAddPasture(pastureData as Omit<Pasture, 'id'>);
        }
    };
    
    const animalsByPasture = (pastureId: string) => animals.filter(a => a.pastureId === pastureId).length;

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-3">
        {pastures.map(pasture => (
            <div key={pasture.id} className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-nexa-gray text-lg">{pasture.name}</h3>
                        <p className="text-sm text-gray-500">
                            Ocupação: {animalsByPasture(pasture.id)} / {pasture.capacity}
                        </p>
                        {pasture.observations && <p className="text-xs text-gray-400 mt-1">{pasture.observations}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => { setSelectedPasture(pasture); setModal('EDIT'); }} className="p-2 text-gray-500 hover:text-nexa-orange"><PencilIcon className="w-5 h-5"/></button>
                        <button onClick={() => { setSelectedPasture(pasture); setModal('DELETE'); }} className="p-2 text-gray-500 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                    </div>
                </div>
            </div>
        ))}
      </div>

      <button
          onClick={() => { setSelectedPasture(null); setModal('ADD'); }}
          className="fixed bottom-24 right-5 bg-nexa-orange text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-20 hover:bg-orange-600 transition-colors"
      >
          <PlusIcon className="w-8 h-8" />
      </button>

      {(modal === 'ADD' || (modal === 'EDIT' && selectedPasture)) && (
          <PastureModal 
            pasture={modal === 'EDIT' ? selectedPasture! : undefined}
            onClose={() => setModal(null)}
            onSave={handleSavePasture}
          />
      )}
      
      {modal === 'DELETE' && selectedPasture && (
          <DeletePastureModal
            pasture={selectedPasture}
            otherPastures={pastures.filter(p => p.id !== selectedPasture.id)}
            animalsInPastureCount={animalsByPasture(selectedPasture.id)}
            onClose={() => setModal(null)}
            onDelete={onDeletePasture}
          />
      )}

    </div>
  );
};
