function criarCardMeuVideo(video) {
    const card = document.createElement('article');
    card.classList.add('card-meu-video');

    const link = document.createElement('a');
    link.classList.add('meu-video-link');
    link.href = `/video?id=${video.id}`;

    const miniatura = document.createElement('img');
    miniatura.classList.add('video-miniatura');
    miniatura.src = video.miniatura;
    miniatura.alt = video.titulo;

    const informacoes = document.createElement('div');

    const titulo = document.createElement('h3');
    titulo.classList.add('video-titulo');
    titulo.textContent = video.titulo;

    const visualizacoes = document.createElement('p');
    visualizacoes.classList.add('video-visualizacoes');
    visualizacoes.textContent =
        `${video.listaUsuariosQueVisualizaram.length} visualizações`;

    informacoes.appendChild(titulo);
    informacoes.appendChild(visualizacoes);

    link.appendChild(miniatura);
    link.appendChild(informacoes);

    const acoes = document.createElement('div');
    acoes.classList.add('acoes-meu-video');

    const botaoEditar = document.createElement('button');
    botaoEditar.type = 'button';
    botaoEditar.classList.add('btn-editar');
    botaoEditar.textContent = 'Editar';

    botaoEditar.addEventListener('click', () => {
        editarVideo(video, card);
    });

    const botaoExcluir = document.createElement('button');
    botaoExcluir.type = 'button';
    botaoExcluir.classList.add('btn-excluir');
    botaoExcluir.textContent = 'Excluir';

    botaoExcluir.addEventListener('click', () => {
        excluirVideo(video.id, card);
    });

    acoes.appendChild(botaoEditar);
    acoes.appendChild(botaoExcluir);

    card.appendChild(link);
    card.appendChild(acoes);

    return card;
}

async function carregarTodosMeusVideos() {
   const resposta = await fetch('/api/meus-videos');
    const listaMeusVideos = await resposta.json();

    conteinerMeusVideos.innerHTML = "";

    listaMeusVideos.forEach(video => {
        const card = criarCardMeuVideo(video);
        conteinerMeusVideos.appendChild(card);
    });
}

function iniciarPagina() {
    carregarTodosMeusVideos();
} 

iniciarPagina();
