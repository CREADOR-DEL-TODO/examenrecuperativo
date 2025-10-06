export async function obtenerAprendicesFicha(urlFicha) {
    try {
        const respuesta = await fetch(urlFicha);
        if (!respuesta.ok) throw new Error("Error en la petición");
        const datos = await respuesta.json();
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        console.error("Error al obtener los datos de la ficha:", error);
        return [];
    }
}