import axios from "axios";

/**
 * Cliente HTTP centralizado para comunicarse con el backend (FastAPI).
 * La URL base se define mediante variable de entorno pública de Next.js.
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Construye la URL completa de un archivo servido por el backend
 * (ej. fotos y firmas guardadas en /uploads/...).
 */
export function getFileUrl(relativePath: string | null | undefined): string | null {
  if (!relativePath) return null;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
  const origin = apiUrl.replace(/\/api\/v1\/?$/, "");
  return `${origin}${relativePath}`;
}
