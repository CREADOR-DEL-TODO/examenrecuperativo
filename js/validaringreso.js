export function validarIngreso(usuario, contrasena) {
    const usuarioValido = "jorgecrucerira";
    const contrasenaValida = "06102025";

    if (usuario === usuarioValido && contrasena === contrasenaValida) {
        localStorage.setItem("usuario", usuario);
        return true;
    }
    return false;
}