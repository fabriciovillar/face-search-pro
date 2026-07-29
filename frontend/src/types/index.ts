/**
 * Tipos globales del proyecto Face Search Pro.
 *
 * Aquí se definirán en fases posteriores los tipos relacionados con:
 * - Resultados de búsqueda facial
 * - Perfiles de personas
 * - Nodos de árbol genealógico
 *
 * Por ahora solo se deja un tipo de ejemplo genérico.
 */

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
