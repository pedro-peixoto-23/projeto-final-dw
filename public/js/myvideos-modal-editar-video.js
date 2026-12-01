function atualizarCamposEdicaoVideo() {
    const tipoSelecionado = document.querySelector('#form-editar-video input[name="tipoVideo"]:checked').value;

    if (tipoSelecionado === 'manter') {
        edicaoCampoArquivo.hidden = true;
        edicaoCampoLink.hidden = true;

        edicaoVideoArquivo.disabled = true;
        edicaoVideoLink.disabled = true;

        edicaoVideoArquivo.required = false;
        edicaoVideoLink.required = false;
    }

    if (tipoSelecionado === 'arquivo') {
        edicaoCampoArquivo.hidden = false;
        edicaoCampoLink.hidden = true;

        edicaoVideoArquivo.disabled = false;
        edicaoVideoLink.disabled = true;

        edicaoVideoArquivo.required = true;
        edicaoVideoLink.required = false;
    }

    if (tipoSelecionado === 'link') {
        edicaoCampoArquivo.hidden = true;
        edicaoCampoLink.hidden = false;

        edicaoVideoArquivo.disabled = true;
        edicaoVideoLink.disabled = false;

        edicaoVideoArquivo.required = false;
        edicaoVideoLink.required = true;
    }
}

edicaoOpcoesTipoVideo.forEach(opcao => {
    opcao.addEventListener('change', atualizarCamposEdicaoVideo);
});


let videoEmEdicao;

function editarVideo(video) {
    videoEmEdicao = video;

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