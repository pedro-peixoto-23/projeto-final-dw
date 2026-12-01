const botaoAdicionarComentario = document.getElementById('botaoAdicionarComentario');
const modalComentario = document.getElementById('modal-comentario');
const botaoCancelarComentario = document.getElementById('botaoCancelarComentario');
const botaoFecharModalComentario = document.getElementById('botaoFecharModalComentario');

botaoAdicionarComentario.addEventListener('click', () => {
    modalComentario.showModal();
});

botaoCancelarComentario.addEventListener('click', () => {
    modalComentario.close();
});

botaoFecharModalComentario.addEventListener('click', () => {
    modalComentario.close();
});

modalComentario.addEventListener('click', (event) => {
    if (event.target === modalComentario) {
        modalComentario.close();
    }
});
