import React, { useState, useRef } from 'react';
// FIX: Import `InseminationRecord` to resolve type errors.
import { Animal, AnimalSex, AnimalCategory, Pasture, PregnancyStatus, HealthStatus, HealthRecord, InseminationRecord } from '../types';
import { CameraIcon, TrashIcon } from './icons';

interface AnimalFormProps {
  animal?: Animal;
  pastures: Pasture[];
  animals: Animal[];
  healthRecords: HealthRecord[];
  onSave: (animal: Animal) => void;
  onDelete?: (animalId: string) => void;
}

const PhotoUpload: React.FC<{
    photo?: string;
    onUpload: (base64: string) => void;
    onRemove?: () => void;
    isMain?: boolean;
}> = ({ photo, onUpload, onRemove, isMain = false }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                onUpload(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const sizeClass = isMain ? 'w-full h-48' : 'w-24 h-24';
    
    return (
        <div className={`relative ${sizeClass} rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50`}>
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
            />
            {photo ? (
                <>
                    <img src={photo} alt="Animal" className="w-full h-full object-cover rounded-lg" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-2 right-2 bg-white/80 p-1.5 rounded-full shadow-md"><CameraIcon className="w-5 h-5 text-nexa-gray" /></button>
                    {onRemove && <button type="button" onClick={onRemove} className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-full shadow-md"><TrashIcon className="w-5 h-5 text-red-500" /></button>}
                </>
            ) : (
                <button type="button" onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center text-gray-400 hover:text-nexa-orange">
                    <CameraIcon className="w-10 h-10" />
                    <span className="text-sm mt-1">{isMain ? 'Foto Principal' : 'Adicionar'}</span>
                </button>
            )}
        </div>
    );
};

export const AnimalForm: React.FC<AnimalFormProps> = ({ animal, pastures, animals, healthRecords, onSave, onDelete }) => {
  const [formData, setFormData] = useState<Partial<Animal>>({
    sex: AnimalSex.FEMALE,
    category: AnimalCategory.BEZERRA,
    pastureId: pastures[0]?.id || '',
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.SAUDAVEL,
    ...animal,
  });

  const isEditing = !!animal;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleInseminationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const field = name; // bullName or inseminationDate
    setFormData(prev => ({
        ...prev,
        inseminationHistory: [{
            ...(prev.inseminationHistory?.[0] || { id: `ins-${Date.now()}`, result: PregnancyStatus.AGUARDANDO }),
            [field]: value,
        } as InseminationRecord]
    }));
  };
  
  const handleConfirmPregnancy = () => {
    setFormData(prev => ({ ...prev, category: AnimalCategory.VACA_PRENHA, inseminationHistory: [{...(prev.inseminationHistory?.[0] || {}), result: PregnancyStatus.PRENHA } as InseminationRecord] }));
    alert('Status alterado para "Vaca Prenha". Salve as alterações para confirmar.');
  };

  const handlePhotoChange = (type: 'main' | 'other', value: string, index?: number) => {
    setFormData(prev => {
        const photos = { ...(prev.photos || { others: [] }) };
        if (type === 'main') {
            photos.main = value;
        } else {
            const others = [...(photos.others || [])];
            if (index !== undefined) {
                 others[index] = value;
            } else if (others.length < 3) {
                others.push(value);
            }
            photos.others = others;
        }
        return { ...prev, photos };
    });
  };

  const handleRemovePhoto = (type: 'main' | 'other', index?: number) => {
    setFormData(prev => {
        const photos = { ...(prev.photos || { others: [] }) };
        if (type === 'main') {
            photos.main = undefined;
        } else if (index !== undefined) {
            const others = [...(photos.others || [])];
            others.splice(index, 1);
            photos.others = others;
        }
        return { ...prev, photos };
    });
  }
  
  const femaleAnimals = animals.filter(a => a.sex === AnimalSex.FEMALE);
  const maleAnimals = animals.filter(a => a.category === AnimalCategory.TOURO);
  const animalHealthRecords = healthRecords.filter(hr => hr.animalId === animal?.id);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id || !formData.sex || !formData.breed || !formData.birthDate || !formData.category || !formData.pastureId) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    onSave(formData as Animal);
  };
  
  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      <div className="bg-white p-4 rounded-lg shadow-md space-y-4">
        <h3 className="text-lg font-bold text-nexa-gray">Fotos do Animal</h3>
        <PhotoUpload 
            isMain 
            photo={formData.photos?.main}
            onUpload={(base64) => handlePhotoChange('main', base64)}
            onRemove={() => handleRemovePhoto('main')}
        />
        <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map(i => (
                <PhotoUpload 
                    key={i}
                    photo={formData.photos?.others?.[i]}
                    onUpload={(base64) => handlePhotoChange('other', base64, i)}
                    onRemove={() => handleRemovePhoto('other', i)}
                />
            ))}
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md space-y-4">
        <h3 className="text-lg font-bold text-nexa-gray">Dados do Animal</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700">Número do Brinco *</label>
          <input type="text" name="id" value={formData.id || ''} onChange={handleChange} disabled={isEditing} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Nome (opcional)</label>
          <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Sexo *</label>
          <select name="sex" value={formData.sex} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            {Object.values(AnimalSex).map(sex => <option key={sex} value={sex}>{sex}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Raça *</label>
          <input type="text" name="breed" value={formData.breed || ''} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Data de Nascimento *</label>
          <input type="date" name="birthDate" value={formData.birthDate || ''} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Mãe (brinco da vaca)</label>
          <select name="motherId" value={formData.motherId || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            <option value="">Selecione a mãe</option>
            {femaleAnimals.map(a => <option key={a.id} value={a.id}>{a.id} - {a.name || ''}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Pai (nome do touro)</label>
          <select name="fatherName" value={formData.fatherName || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            <option value="">Selecione o pai</option>
             {maleAnimals.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Categoria *</label>
          <select name="category" value={formData.category} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            {Object.values(AnimalCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        
        {formData.category === AnimalCategory.VACA_AGUARDANDO_CONFIRMACAO && (
            <div className="bg-purple-50 p-3 rounded-md border border-purple-200 space-y-3">
                <h4 className="font-semibold text-purple-800">Dados da Cobertura/Inseminação</h4>
                <div>
                    <label className="block text-sm font-medium text-purple-700">Data da Cobertura *</label>
                    <input type="date" name="inseminationDate" value={formData.inseminationHistory?.[0]?.inseminationDate || ''} onChange={handleInseminationChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-purple-700">Touro *</label>
                    <input type="text" name="bullName" value={formData.inseminationHistory?.[0]?.bullName || ''} onChange={handleInseminationChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-purple-700">Data Prev. Confirmação *</label>
                    <input type="date" name="estimatedConfirmationDate" value={formData.estimatedConfirmationDate || ''} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                <button type="button" onClick={handleConfirmPregnancy} className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 font-semibold">Confirmar Prenhez</button>
            </div>
        )}
        
        {formData.category === AnimalCategory.PRE_PARTO && (
            <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200">
                <label className="block text-sm font-medium text-yellow-800">Data Prevista de Parto *</label>
                <input type="date" name="predictedBirthDate" value={formData.predictedBirthDate || ''} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
        )}

        {(formData.category === AnimalCategory.BEZERRO || formData.category === AnimalCategory.BEZERRA) && (
             <div className="bg-blue-50 p-3 rounded-md border border-blue-200">
                <label className="block text-sm font-medium text-blue-800">Data Prevista para Desmama</label>
                <input type="date" name="predictedWeaningDate" value={formData.predictedWeaningDate || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Status Sanitário</label>
          <select name="healthStatus" value={formData.healthStatus} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            {Object.values(HealthStatus).map(status => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Piquete *</label>
          <select name="pastureId" value={formData.pastureId} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white">
            {pastures.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Observações</label>
          <textarea name="observations" value={formData.observations || ''} onChange={handleChange} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"></textarea>
        </div>
      </div>
      
      {isEditing && (
        <div className="bg-white p-4 rounded-lg shadow-md space-y-4">
            <h3 className="text-lg font-bold text-nexa-gray">Histórico Sanitário</h3>
            {animalHealthRecords.length > 0 ? (
                <ul className="space-y-2 max-h-40 overflow-y-auto">
                    {animalHealthRecords.map(hr => (
                        <li key={hr.id} className="text-sm p-2 bg-gray-50 rounded-md border">
                            <p><strong>{hr.type}:</strong> {hr.productName}</p>
                            <p className="text-xs text-gray-500">Aplicado em: {new Date(hr.applicationDate + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                            {hr.nextApplicationDate && <p className="text-xs text-red-600 font-semibold">Próxima dose: {new Date(hr.nextApplicationDate + 'T00:00:00').toLocaleDateString('pt-BR')}</p>}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-gray-500">Nenhum registro sanitário encontrado.</p>
            )}
        </div>
      )}

      <div className="flex gap-4">
        <button type="submit" className="flex-1 w-full bg-nexa-orange text-white py-3 px-4 rounded-lg shadow-md hover:bg-orange-600 font-semibold">
          {isEditing ? 'Salvar Alterações' : 'Cadastrar Animal'}
        </button>
        {isEditing && onDelete && (
            <button type="button" onClick={() => { if(window.confirm('Tem certeza?')) onDelete(animal.id)}} className="flex-1 bg-red-500 text-white py-3 px-4 rounded-lg shadow-md hover:bg-red-600 font-semibold">
                Excluir
            </button>
        )}
      </div>
    </form>
  );
};