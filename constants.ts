import { Animal, Pasture, AnimalSex, AnimalCategory, PregnancyStatus, CalfStatus, HealthStatus, HealthRecord, HealthManagementType, ManualAlert, ManualAlertType } from './types';

export const INITIAL_PASTURES: Pasture[] = [
  { id: 'piquete-1', name: 'Piquete 1', capacity: 50, observations: 'Pasto de verão, boa drenagem.' },
  { id: 'piquete-2', name: 'Piquete 2', capacity: 40 },
  { id: 'pasto-curral', name: 'Pasto Curral', capacity: 100, observations: 'Área de manejo principal.' },
  { id: 'maternidade', name: 'Maternidade', capacity: 20, observations: 'Para vacas paridas e bezerros recém-nascidos.' },
];

export const INITIAL_ANIMALS: Animal[] = [
  {
    id: '101',
    name: 'Mimosa',
    sex: AnimalSex.FEMALE,
    breed: 'Nelore',
    birthDate: '2020-01-15',
    category: AnimalCategory.VACA_PARIDA,
    pastureId: 'piquete-1',
    motherId: 'V05',
    fatherName: 'Golias',
    inseminationHistory: [
      { id: 'ins-1', inseminationDate: '2023-05-20', bullName: 'Imperador', result: PregnancyStatus.PRENHA }
    ],
    observations: 'Vaca de boa cria.',
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.SAUDAVEL,
  },
  {
    id: 'B201',
    sex: AnimalSex.MALE,
    breed: 'Nelore',
    birthDate: '2024-02-28',
    category: AnimalCategory.BEZERRO,
    pastureId: 'maternidade',
    motherId: '101',
    fatherName: 'Imperador',
    calfStatus: CalfStatus.MAMANDO,
    birthWeight: 32,
    photos: { main: undefined, others: [] },
    predictedWeaningDate: new Date(new Date().setDate(new Date().getDate() + 20)).toISOString().split('T')[0], // 20 days from now
    healthStatus: HealthStatus.SAUDAVEL,
  },
  {
    id: '102',
    name: 'Pretinha',
    sex: AnimalSex.FEMALE,
    breed: 'Angus',
    birthDate: '2019-03-10',
    category: AnimalCategory.PRE_PARTO,
    predictedBirthDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString().split('T')[0], // 15 days from now
    pastureId: 'piquete-1',
    fatherName: 'Tornado',
    inseminationHistory: [
        { id: 'ins-2', inseminationDate: '2023-11-10', bullName: 'Netuno', result: PregnancyStatus.PRENHA }
    ],
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.EM_TRATAMENTO,
  },
  {
    id: '205',
    sex: AnimalSex.FEMALE,
    breed: 'Nelore',
    birthDate: '2022-07-22',
    category: AnimalCategory.NOVILHA,
    pastureId: 'piquete-2',
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.SAUDAVEL,
  },
  {
    id: 'T01',
    name: 'Imperador',
    sex: AnimalSex.MALE,
    breed: 'Nelore PO',
    birthDate: '2018-05-01',
    category: AnimalCategory.TOURO,
    pastureId: 'pasto-curral',
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.SAUDAVEL,
  },
  {
    id: '103',
    name: 'Estrela',
    sex: AnimalSex.FEMALE,
    breed: 'Girolando',
    birthDate: '2021-02-01',
    category: AnimalCategory.VACA_AGUARDANDO_CONFIRMACAO,
    pastureId: 'piquete-2',
    observations: 'Inseminada em 15/03/2024.',
    inseminationHistory: [{ id: 'ins-3', inseminationDate: '2024-03-15', bullName: 'Rei', result: PregnancyStatus.AGUARDANDO }],
    estimatedConfirmationDate: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString().split('T')[0], // 10 days from now
    photos: { main: undefined, others: [] },
    healthStatus: HealthStatus.SAUDAVEL,
  },
];

export const INITIAL_HEALTH_RECORDS: HealthRecord[] = [
    {
        id: 'hr-1',
        animalId: '102',
        type: HealthManagementType.TRATAMENTO,
        productName: 'Antibiótico X',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString().split('T')[0],
        nextApplicationDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0],
        responsiblePerson: 'Dr. João',
        observations: 'Tratamento para infecção.'
    }
];

export const INITIAL_MANUAL_ALERTS: ManualAlert[] = [
    {
        id: 'ma-1',
        title: 'Verificar cerca Piquete 2',
        type: ManualAlertType.URGENTE,
        description: 'Reparar arame rompido no canto leste.',
        date: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0],
        location: 'Piquete 2',
    }
];