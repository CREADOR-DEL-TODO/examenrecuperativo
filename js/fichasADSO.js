export async function obtenerFichas() {
  const URL = "https://raw.githubusercontent.com/CesarMCuellarCha/apis/refs/heads/main/JUICIOS_ADSO.json";
  try {
    const response = await fetch(URL);
    const data = await response.json();
    return data.fichas;
  } catch (error) {
    console.error("Error al obtener las fichas:", error);
    return [];
  }
}