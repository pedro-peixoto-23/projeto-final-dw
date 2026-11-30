function atualizarCamposEdicaoVideo() {
    const tipoSelecionado = document.querySelector('#form-editar-video input[name="tipoVideo"]:checked').value;

    if (tipoSelecionado === 'manter') {
        edicaoCampoArquivo.hidden = true;
        edicaoCampoLink.hidden = true;

        edicaoVideoArquivo.disabled = true;
        edicaoVideoLink.disabled = true;
    }

    if (tipoSelecionado === 'arquivo') {
        edicaoCampoArquivo.hidden = false;
        edicaoCampoLink.hidden = true;

        edicaoVideoArquivo.disabled = false;
        edicaoVideoLink.disabled = true;
    }

    if (tipoSelecionado === 'link') {
        edicaoCampoArquivo.hidden = true;
        edicaoCampoLink.hidden = false;

        edicaoVideoArquivo.disabled = true;
        edicaoVideoLink.disabled = false;
    }
}

edicaoOpcoesTipoVideo.forEach(opcao => {
    opcao.addEventListener('change', atualizarCamposEdicaoVideo);
});


let videoEmEdicao;
let cardEmEdicao;

function editarVideo(video, card) {
    videoEmEdicao = video;
    cardEmEdicao = card;

    formularioEditarVideo.reset();

    editarVideoId.value = video.id;
    editarVideoTitulo.value = video.titulo;
    editarVideoDescricao.value = video.descricao;

    edicaoOpcoesTipoVideo[0].checked = true;
    atualizarCamposEdicaoVideo();

    modalEditarVideo.showModal();
}

botaoCancelarEditarVideo.addEventListener('click', () => {
    modalEditarVideo.close();
});

formularioEditarVideo.addEventListener('submit', async (event) => {
    event.preventDefault();

    const dadosFormulario = new FormData(formularioEditarVideo);

    const resposta = await fetch(`/api/videos/editar/${editarVideoId.value}`, {
        method: 'PUT',
        body: dadosFormulario
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
    }

    carregarTodosMeusVideos();


    alert(resultado.mensagem);

    modalEditarVideo.close();
});