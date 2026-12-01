function atualizarCamposVideo() {
    const tipoSelecionado = document.querySelector('#form-novo-video input[name="tipoVideo"]:checked').value;

    if (tipoSelecionado === 'arquivo') {
        campoArquivo.hidden = false;
        campoLink.hidden = true;

        inputArquivo.disabled = false;
        inputLink.disabled = true;

        inputArquivo.required = true;
        inputLink.required = false;
    }

    if (tipoSelecionado === 'link') {
        campoArquivo.hidden = true;
        campoLink.hidden = false;

        inputArquivo.disabled = true;
        inputLink.disabled = false;

        inputArquivo.required = false;
        inputLink.required = true;
    }
}

opcoesTipoVideo.forEach(opcao => {
    opcao.addEventListener('change', atualizarCamposVideo);
});

botaoAdicionarVideo.addEventListener('click', () => {
    modalNovoVideo.showModal();
});

botaoCancelarNovoVideo.addEventListener('click', () => {
    modalNovoVideo.close();
});

botaoFecharModalNovoVideo.addEventListener('click', () => {
    modalNovoVideo.close();
});

modalNovoVideo.addEventListener('click', (event) => {
    if (event.target === modalNovoVideo) {
        modalNovoVideo.close();
    }
});

async function adicionarNovoVideo() {
    const dadosFormulario = new FormData(formularioNovoVideo);

    const resposta = await fetch("/api/meus-videos/postar", {
        method: "POST",
        body: dadosFormulario
    });
    const dados = await resposta.json();

    if (!resposta.ok) {
        alert("Erro ao publicar o vídeo.");
        return;
    }

    alert("Vídeo publicado com sucesso!");

    formularioNovoVideo.reset();
    atualizarCamposVideo();
    carregarTodosMeusVideos();
    modalNovoVideo.close();
}

formularioNovoVideo.addEventListener("submit", (event) => {
    event.preventDefault();

    adicionarNovoVideo();
});