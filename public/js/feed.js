const secaoFeed = document.getElementById('feed-videos');
const mensagemFeedVazio = document.getElementById('mensagemFeedVazio');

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

async function carregarVideos() {
    const resposta = await fetch('/feed/videos');
    const listaVideos = await resposta.json();

    if (listaVideos.length === 0) {
        mensagemFeedVazio.hidden = false;
        return;
    }

    listaVideos.forEach(video => {
        componentizarVideo(video);
    });
}

carregarVideos();