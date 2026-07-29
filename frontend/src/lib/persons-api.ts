import { api } from "@/lib/api";
import type {
  EducationRecord,
  FamilyRelationship,
  Person,
  PersonBasicData,
  PersonListResponse,
  PersonPhoto,
  PersonSearchResult,
  Phone,
} from "@/types/person";

// ---------------------------------------------------------------------------
// Personas (CRUD)
// ---------------------------------------------------------------------------

export async function listPersons(params: { search?: string; skip?: number; limit?: number }) {
  const { data } = await api.get<PersonListResponse>("/persons", { params });
  return data;
}

export async function searchPersonsLookup(query: string, excludeId?: string) {
  const { data } = await api.get<PersonSearchResult[]>("/persons/search-lookup", {
    params: { query, exclude_id: excludeId },
  });
  return data;
}

export async function getPerson(id: string) {
  const { data } = await api.get<Person>(`/persons/${id}`);
  return data;
}

export async function createPerson(payload: PersonBasicData) {
  const { data } = await api.post<Person>("/persons", payload);
  return data;
}

export async function updatePerson(id: string, payload: Partial<PersonBasicData>) {
  const { data } = await api.put<Person>(`/persons/${id}`, payload);
  return data;
}

export async function deletePerson(id: string) {
  await api.delete(`/persons/${id}`);
}

// ---------------------------------------------------------------------------
// Fotografías
// ---------------------------------------------------------------------------

export async function uploadPhotos(personId: string, files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  const { data } = await api.post<PersonPhoto[]>(`/persons/${personId}/photos`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function setPrimaryPhoto(personId: string, photoId: string) {
  const { data } = await api.patch<PersonPhoto>(`/persons/${personId}/photos/${photoId}/primary`);
  return data;
}

export async function deletePhoto(personId: string, photoId: string) {
  await api.delete(`/persons/${personId}/photos/${photoId}`);
}

// ---------------------------------------------------------------------------
// Firma
// ---------------------------------------------------------------------------

export async function uploadSignature(personId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<Person>(`/persons/${personId}/signature`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function deleteSignature(personId: string) {
  const { data } = await api.delete<Person>(`/persons/${personId}/signature`);
  return data;
}

// ---------------------------------------------------------------------------
// Teléfonos
// ---------------------------------------------------------------------------

export async function createPhone(personId: string, payload: Omit<Phone, "id" | "person_id">) {
  const { data } = await api.post<Phone>(`/persons/${personId}/phones`, payload);
  return data;
}

export async function updatePhone(
  personId: string,
  phoneId: string,
  payload: Partial<Omit<Phone, "id" | "person_id">>
) {
  const { data } = await api.put<Phone>(`/persons/${personId}/phones/${phoneId}`, payload);
  return data;
}

export async function deletePhone(personId: string, phoneId: string) {
  await api.delete(`/persons/${personId}/phones/${phoneId}`);
}

// ---------------------------------------------------------------------------
// Educación
// ---------------------------------------------------------------------------

export async function createEducationRecord(
  personId: string,
  payload: Omit<EducationRecord, "id" | "person_id">
) {
  const { data } = await api.post<EducationRecord>(`/persons/${personId}/education`, payload);
  return data;
}

export async function updateEducationRecord(
  personId: string,
  recordId: string,
  payload: Partial<Omit<EducationRecord, "id" | "person_id">>
) {
  const { data } = await api.put<EducationRecord>(`/persons/${personId}/education/${recordId}`, payload);
  return data;
}

export async function deleteEducationRecord(personId: string, recordId: string) {
  await api.delete(`/persons/${personId}/education/${recordId}`);
}

// ---------------------------------------------------------------------------
// Relaciones familiares
// ---------------------------------------------------------------------------

export async function createFamilyRelationship(
  personId: string,
  payload: Pick<FamilyRelationship, "relationship_type" | "related_person_id" | "related_person_name">
) {
  const { data } = await api.post<FamilyRelationship>(`/persons/${personId}/relationships`, payload);
  return data;
}

export async function deleteFamilyRelationship(personId: string, relationshipId: string) {
  await api.delete(`/persons/${personId}/relationships/${relationshipId}`);
}
