class Usuario {
    constructor(nomeUsuario) {
        this.nomeUsuario = nomeUsuario;
    }
}

let listaUsuarios = [];

function buscarUsuario(nomeUsuario) {
    return listaUsuarios.find(usuario => usuario.nomeUsuario === nomeUsuario);
}

function adicionarUsuario(nomeUsuario) {
    if (buscarUsuario(nomeUsuario)) return false;

    const usuario = new Usuario(nomeUsuario);
    listaUsuarios.push(usuario);

    return true;
}

module.exports = {
    adicionarUsuario
};