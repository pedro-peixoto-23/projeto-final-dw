const secaoFeed = document.getElementById('feed-videos');
const mensagemFeedVazio = document.getElementById('mensagemFeedVazio');
const inputPesquisa = document.getElementById('pesquisa');
const botaoPesquisar = document.getElementById('botaoPesquisar');

let todosOsVideos = [];

async function componentizarVideo(video) {
    const link = document.createElement('a');
    link.className = 'card-video-link';
    link.href = `/video?id=${video.id}`;

    const article = document.createElement('article');
    article.className = 'card-video';

    const miniatura = document.createElement('img');
    miniatura.className = 'video-miniatura';
    miniatura.src = video.miniatura;
    miniatura.alt = video.titulo;

    const titulo = document.createElement('h3');
    titulo.className = 'video-titulo';
    titulo.textContent = video.titulo;

    const autor = document.createElement('p');
    autor.className = 'video-autor';
    autor.textContent = video.proprietario;

    const visualizacoes = document.createElement('p');
    visualizacoes.className = 'video-visualizacoes';
    visualizacoes.textContent = video.listaUsuariosQueVisualizaram.length + " Visualizações - " + video.dataPublicacao;

    article.appendChild(miniatura);
    article.appendChild(titulo);
    article.appendChild(autor);
    article.appendChild(visualizacoes);

    link.appendChild(article);

    secaoFeed.appendChild(link);
}

function exibirVideos(videos) {
    const cardsAnteriores = secaoFeed.querySelectorAll('.card-video-link');
    cardsAnteriores.forEach(card => card.remove());

    if (videos.length === 0) {
        mensagemFeedVazio.hidden = false;
        return;
    }

    mensagemFeedVazio.hidden = true;
    videos.forEach(video => {
        componentizarVideo(video);
    });
}

function pesquisarVideos() {
    const termo = inputPesquisa.value.trim().toLowerCase();
    const videosFiltrados = todosOsVideos.filter(video =>
        video.titulo.toLowerCase().includes(termo)
    );
    exibirVideos(videosFiltrados);
}

async function carregarVideos() {
    const resposta = await fetch('/feed/videos');
    todosOsVideos = await resposta.json();

    exibirVideos(todosOsVideos);
}

botaoPesquisar.addEventListener('click', pesquisarVideos);

inputPesquisa.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
        pesquisarVideos();
    }
});

carregarVideos();