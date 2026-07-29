// Tipos del módulo de Personas (Panel de Administración - Módulo 1)

export type Gender = "masculino" | "femenino" | "otro";
export type MaritalStatus = "soltero" | "casado" | "divorciado" | "viudo" | "union_libre";
export type PhoneType = "personal" | "trabajo" | "casa" | "otro";
export type PhoneStatus = "actual" | "historico";
export type AcademicStatus = "en_curso" | "egresado" | "titulado" | "abandonado" | "no_aplica";
export type FamilyRelationType =
  | "padre"
  | "madre"
  | "hermano"
  | "hermana"
  | "abuelo"
  | "abuela"
  | "hijo"
  | "hija"
  | "tio"
  | "tia"
  | "primo"
  | "prima";

export const GENDER_LABELS: Record<Gender, string> = {
  masculino: "Masculino",
  femenino: "Femenino",
  otro: "Otro",
};

export const MARITAL_STATUS_LABELS: Record<MaritalStatus, string> = {
  soltero: "Soltero(a)",
  casado: "Casado(a)",
  divorciado: "Divorciado(a)",
  viudo: "Viudo(a)",
  union_libre: "Unión libre",
};

export const PHONE_TYPE_LABELS: Record<PhoneType, string> = {
  personal: "Personal",
  trabajo: "Trabajo",
  casa: "Casa",
  otro: "Otro",
};

export const PHONE_STATUS_LABELS: Record<PhoneStatus, string> = {
  actual: "Actual",
  historico: "Histórico",
};

export const ACADEMIC_STATUS_LABELS: Record<AcademicStatus, string> = {
  en_curso: "En curso",
  egresado: "Egresado(a)",
  titulado: "Titulado(a)",
  abandonado: "Abandonado(a)",
  no_aplica: "No aplica",
};

export const FAMILY_RELATION_LABELS: Record<FamilyRelationType, string> = {
  padre: "Padre",
  madre: "Madre",
  hermano: "Hermano",
  hermana: "Hermana",
  abuelo: "Abuelo",
  abuela: "Abuela",
  hijo: "Hijo",
  hija: "Hija",
  tio: "Tío",
  tia: "Tía",
  primo: "Primo",
  prima: "Prima",
};

export interface PersonPhoto {
  id: string;
  file_path: string;
  is_primary: boolean;
  uploaded_at: string;
}

export interface Phone {
  id: string;
  person_id: string;
  number: string;
  operator: string | null;
  phone_type: PhoneType;
  registered_at: string;
  ended_at: string | null;
  status: PhoneStatus;
}

export interface EducationRecord {
  id: string;
  person_id: string;
  school: string | null;
  institute: string | null;
  university: string | null;
  career: string | null;
  academic_status: AcademicStatus;
}

export interface FamilyRelationship {
  id: string;
  person_id: string;
  relationship_type: FamilyRelationType;
  related_person_id: string | null;
  related_person_name: string | null;
  related_person_full_name: string | null;
  related_person_dni: string | null;
}

export interface PersonBasicData {
  full_name: string;
  dni: string;
  birth_date: string;
  gender: Gender;
  marital_status: MaritalStatus;
  birth_place: string;
  residence_place: string;
  email: string | null;
}

export interface Person extends PersonBasicData {
  id: string;
  age: number;
  signature_path: string | null;
  created_at: string;
  updated_at: string;
  photos: PersonPhoto[];
  phones: Phone[];
  education_records: EducationRecord[];
  relationships: FamilyRelationship[];
}

export interface PersonListItem {
  id: string;
  full_name: string;
  dni: string;
  age: number;
  gender: Gender;
  residence_place: string;
  primary_photo_path: string | null;
}

export interface PersonListResponse {
  items: PersonListItem[];
  total: number;
  skip: number;
  limit: number;
}

export interface PersonSearchResult {
  id: string;
  full_name: string;
  dni: string;
}
