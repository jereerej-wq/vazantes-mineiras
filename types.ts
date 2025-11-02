export enum AnimalSex {
  MALE = 'Macho',
  FEMALE = 'Fêmea',
}

export enum AnimalCategory {
  VACA_PRENHA = 'Vaca Prenha',
  PRE_PARTO = 'Pré-Parto',
  VACA_PARIDA = 'Vaca Parida',
  VACA_EM_PROTOCOLO = 'Vaca em Protocolo',
  VACA_AGUARDANDO_CONFIRMACAO = 'Vaca Aguardando Confirmação',
  VACA_INSEMINADA = 'Vaca Inseminada',
  BEZERRO = 'Bezerro',
  BEZERRA = 'Bezerra',
  BEZERRO_DESMAMADO = 'Bezerro Desmamado',
  BEZERRA_DESMAMADA = 'Bezerra Desmamada',
  NOVILHA = 'Novilha',
  TOURO = 'Touro',
  GARROTE = 'Garrote',
}

export enum PregnancyStatus {
  PRENHA = 'Prenhe',
  NAO_PRENHA = 'Não Prenhe',
  AGUARDANDO = 'Aguardando Confirmação',
}

export enum CalfStatus {
    MAMANDO = 'Mamando',
    DESMAMADO = 'Desmamado'
}

export enum HealthStatus {
  SAUDAVEL = 'Saudável',
  EM_TRATAMENTO = 'Em Tratamento',
  DOENTE = 'Doente',
}

export enum HealthManagementType {
  VACINA = 'Vacina',
  VERMIFUGO = 'Vermífugo',
  EXAME = 'Exame',
  TRATAMENTO = 'Tratamento',
  OBSERVACAO = 'Observação',
}

export enum ManualAlertType {
  INFORMATIVO = 'Informativo',
  URGENTE = 'Urgente',
  LEMBRETE = 'Lembrete',
}

export interface HealthRecord {
  id: string;
  animalId: string;
  type: HealthManagementType;
  productName: string;
  dose?: string;
  applicationMethod?: string;
  applicationDate: string;
  nextApplicationDate?: string;
  responsiblePerson?: string;
  observations?: string;
  photo?: string; // base64
}

export interface ManualAlert {
  id: string;
  title: string;
  type: ManualAlertType;
  description: string;
  date: string;
  location?: string;
}


export interface InseminationRecord {
  id: string;
  inseminationDate: string;
  bullName: string;
  result: PregnancyStatus;
}

export interface Animal {
  id: string; // Earring number
  name?: string;
  sex: AnimalSex;
  breed: string;
  birthDate: string;
  motherId?: string; // Earring number of the cow
  fatherName?: string; // Name of the bull
  category: AnimalCategory;
  pastureId: string;
  observations?: string;
  inseminationHistory?: InseminationRecord[];
  calfStatus?: CalfStatus;
  birthWeight?: number;
  photos?: {
    main?: string; // base64 string
    others?: string[]; // array of base64 strings
  };
  predictedBirthDate?: string;
  predictedWeaningDate?: string;
  estimatedConfirmationDate?: string;
  healthStatus?: HealthStatus;
}

export interface Pasture {
  id: string;
  name: string;
  capacity: number;
  observations?: string;
}

export type View = 
  | 'DASHBOARD'
  | 'ANIMALS'
  | 'ANIMAL_DETAIL'
  | 'ANIMAL_FORM'
  | 'PASTURES'
  | 'REPORTS'
  | 'REPRODUCTION'
  | 'BIRTHS'
  | 'HEALTH_MANAGEMENT';