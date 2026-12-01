async function excluirVideo(idVideo) {
    const confirmar = confirm('Deseja realmente excluir este vídeo?');

    if (!confirmar) {
        return;
    }

    const resposta = await fetch(`/api/meus-videos/remover/${idVideo}`, {
        method: 'DELETE'
    });

    const dados = await resposta.json();

    if (!resposta.ok) { 
        alert(dados.mensagem);
        return;
    }

    await carregarTodosMeusVideos();

    alert(dados.mensagem);
}