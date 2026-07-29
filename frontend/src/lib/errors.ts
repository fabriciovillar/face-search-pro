import axios from "axios";

/**
 * Extrae un mensaje de error legible de una excepción, ya sea de axios
 * (respuesta de FastAPI con campo "detail") o de un Error genérico.
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      // Errores de validación de Pydantic: [{ loc, msg, type }, ...]
      return detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join(" | ");
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado.";
}
