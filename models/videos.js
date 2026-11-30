class Comentario {
    constructor(id, proprietario, comentario) {
        this.id = id;
        this.proprietario = proprietario;
        this.comentario = comentario;
    }
}

class Video {
    constructor(id, miniatura, video, titulo, descricao, proprietario) {
        this.id = id;
        this.miniatura = miniatura;
        this.video = video;
        this.titulo = titulo;
        this.descricao = descricao;
        this.proprietario = proprietario;
        this.listaUsuariosQueVisualizaram = [];
        this.listaUsuariosQueCurtiram = [];
        this.listaComentarios = [];
        this.dataPublicacao = new Date().toLocaleDateString('pt-BR');
    }
}

let listaVideos = [];


function gerarIDVideo() {
    if (listaVideos.length === 0) {
        return 1;
    }

    const posicaoUltimoElemento = listaVideos.length - 1;
    const id = listaVideos[posicaoUltimoElemento].id + 1;

    return id;
}

function gerarIDComentario(idVideo) {
    const video = listaVideos.find(video => video.id === idVideo);

    if (!video || video.listaComentarios.length === 0) {
        return 1;
    }

    const posicaoUltimoElemento = video.listaComentarios.length - 1;
    const id = video.listaComentarios[posicaoUltimoElemento].id + 1;

    return id;
}

function buscarVideo(idVideo) {
    const video = listaVideos.find(video => video.id === idVideo);

    return video || null;
}

function buscarVideosDoUsuario(nomeUsuario) {
    return listaVideos.filter(video => video.proprietario === nomeUsuario);
}

function buscarTodosOsVideos() {
    return listaVideos;
}

function adicionarVideo(miniatura, arquivoVideo, titulo, descricao, proprietario) {
    const novoVideo = new Video(gerarIDVideo(), miniatura, arquivoVideo, titulo, descricao, proprietario);

    listaVideos.push(novoVideo);

    return novoVideo;
}

function removerVideo(idVideo) {
    listaVideos = listaVideos.filter(video => video.id !== idVideo);
}

function adicionarVisualizacao(idVideo, nomeUsuario) {
    const video = buscarVideo(idVideo);

    if (video.listaUsuariosQueVisualizaram.includes(nomeUsuario)) {
        return false;
    }

    video.listaUsuariosQueVisualizaram.push(nomeUsuario);

    return true;
}

function alternarCurtida(idVideo, nomeUsuario) {
    const video = buscarVideo(idVideo);

    if (video.listaUsuariosQueCurtiram.includes(nomeUsuario)) {
        video.listaUsuariosQueCurtiram = video.listaUsuariosQueCurtiram.filter(
            usuario => usuario != nomeUsuario
        );
        return false;
    }

    video.listaUsuariosQueCurtiram.push(nomeUsuario);

    return true;
}

function adicionarComentario(idVideo, nomeUsuario, textoComentario) {
    const video = buscarVideo(idVideo);

    const novoComentario = new Comentario(gerarIDComentario(idVideo), nomeUsuario, textoComentario);

    video.listaComentarios.push(novoComentario);

    return true;
}

function removerComentario(idVideo, idComentario) {
    const video = buscarVideo(idVideo)

    const quantidadeAntes = video.listaComentarios.length;

    video.listaComentarios = video.listaComentarios.filter(
        comentario => comentario.id !== idComentario
    );

    return video.listaComentarios.length < quantidadeAntes;
}

function editarVideo(idVideo, novoTitulo, novaDescricao, novaMiniatura, novoVideo) {
    const video = buscarVideo(idVideo);

    video.titulo = novoTitulo;
    video.descricao = novaDescricao;

    if (novaMiniatura !== null) {
        video.miniatura = novaMiniatura;
    }

    if (novoVideo !== null) {
        video.video = novoVideo;
    }

    return video;
}

module.exports = {
    buscarVideo,
    buscarVideosDoUsuario,
    buscarTodosOsVideos,
    adicionarVideo,
    removerVideo,
    adicionarVisualizacao,
    alternarCurtida,
    adicionarComentario,
    removerComentario,
    editarVideo
};