const videoPlayer = document.getElementById('video-player');
const videoTitulo = document.getElementById('videoTitulo');
const videoVisualizacoes = document.getElementById('videoVisualizacoes');
const botaoCurtir = document.getElementById('botaoCurtir');
const videoCurtidas = document.getElementById('videoCurtidas');
const canalNome = document.getElementById('canalNome');
const videoDescricao = document.getElementById('videoDescricao');
const videoQtdComentarios = document.getElementById('totalComentarios');
const videoComentarios = document.getElementById('listaComentarios');
const modalFormularioComentarios = document.getElementById('modal-comentario');
const formularioComentarioModal = document.getElementById('form-comentario');
const textoComentarioModal = document.getElementById('textoComentario');
const mensagemSemComentarios = document.getElementById('mensagemSemComentarios');

const parametrosURL = new URLSearchParams(window.location.search);

const idVideo = parametrosURL.get('id');

let nomeUsuarioAtual = null;

async function buscarUsuarioAtual() {
    const resposta = await fetch('/api/usuario-atual');
    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.mensagem);
        return null;
    }

    nomeUsuarioAtual = dados.nomeUsuario;

    return nomeUsuarioAtual;
}

function atualizarBotaoCurtir(estadoNovo) {
    if (estadoNovo) {
        botaoCurtir.innerHTML = `
            <img src="/images/coracaovermelho.png" alt="Curtir">
        `;
        botaoCurtir.setAttribute('aria-pressed', true);
    } else {
        botaoCurtir.innerHTML = `
            <img src="/images/coracao.png" alt="Curtir">
        `;
        botaoCurtir.setAttribute('aria-pressed', false);
    }
}

function atualizarQtdComentarios(novoValor) {
    videoQtdComentarios.textContent = novoValor;
}

function criarCardComentario(comentario) {
    const card = document.createElement('article');
    card.classList.add('card-comentario');

    const autor = document.createElement('h4');
    autor.classList.add('comentario-autor');
    autor.textContent = comentario.proprietario;

    const texto = document.createElement('p');
    texto.classList.add('comentario-texto');
    texto.textContent = comentario.comentario;

    card.appendChild(autor);
    card.appendChild(texto);

    if (nomeUsuarioAtual == comentario.proprietario) {
        const botaoExcluir = document.createElement('button');
        botaoExcluir.type = 'button';
        botaoExcluir.classList.add('btn-excluir');
        botaoExcluir.textContent = 'Excluir';

        botaoExcluir.addEventListener('click', () => {
            excluirComentario(comentario.id);
        });

        card.appendChild(botaoExcluir);
    }

    return card;
}

function carregarTodosComentarios(listaComentarios) {
    videoComentarios.innerHTML = ``;

    if (listaComentarios.length === 0) {
        mensagemSemComentarios.hidden = false;
        return;
    }

    mensagemSemComentarios.hidden = true;

    listaComentarios.forEach(comentario => {
        const cardComentario = criarCardComentario(comentario);
        videoComentarios.appendChild(cardComentario);
    });
}

async function carregarInformacoesVideo() {
    const resposta = await fetch(`/api/videos/${idVideo}`);
    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.mensagem);
        return;
    }

    const video = dados.video;

    videoPlayer.src = video.video;
    videoTitulo.textContent = video.titulo;
    videoVisualizacoes.textContent = `${video.listaUsuariosQueVisualizaram.length} visualizações`;
    videoCurtidas.textContent = video.listaUsuariosQueCurtiram.length;
    canalNome.textContent = video.proprietario;
    videoDescricao.textContent = video.descricao;

    atualizarBotaoCurtir(dados.jaCurtiu);

    atualizarQtdComentarios(video.listaComentarios.length);

    carregarTodosComentarios(video.listaComentarios);
}

async function botaoCurtirPressionado() {
    const resposta = await fetch(`/api/videos/curtida/${idVideo}`, {
        method: 'POST'
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.mensagem);
        return;
    }

    atualizarBotaoCurtir(dados.jaCurtiu);

    videoCurtidas.textContent = dados.quantidadeCurtidas;
}

async function adicionarComentario(textoComentario) {
    const resposta = await fetch(`/api/videos/comentarios/adicionar/${idVideo}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            comentario: textoComentario
        })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.mensagem);
        return;
    }

    carregarTodosComentarios(dados.listaComentarios);
    atualizarQtdComentarios(dados.listaComentarios.length);

    textoComentarioModal.value = '';

    modalFormularioComentarios.close();
}

async function excluirComentario(idComentario) {
    const resposta = await fetch(`/api/videos/${idVideo}/comentarios/${idComentario}`, {
        method: 'DELETE'
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.mensagem);
        return;
    }

    carregarTodosComentarios(dados.listaComentarios);
    atualizarQtdComentarios(dados.listaComentarios.length);
}

botaoCurtir.addEventListener('click', () => {
    botaoCurtirPressionado();
});

formularioComentarioModal.addEventListener('submit', async (event) => {
    event.preventDefault();

    const comentario = textoComentarioModal.value;

    await adicionarComentario(comentario);
});

async function iniciarPagina() {
    await buscarUsuarioAtual();
    await carregarInformacoesVideo();
}

iniciarPagina();