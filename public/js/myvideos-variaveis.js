// Gerais

const botaoAdicionarVideo = document.getElementById('botaoAdicionarVideo');
const conteinerMeusVideos = document.getElementById('lista-meus-videos');


// Modal para adicionar novo vídeo

const modalNovoVideo = document.getElementById('modal-novo-video');
const botaoCancelarNovoVideo = document.getElementById('botaoCancelarNovoVideo');
const botaoFecharModalNovoVideo = document.getElementById('botaoFecharModalNovoVideo');
const formularioNovoVideo = document.getElementById('form-novo-video');

const campoArquivo = document.getElementById('campoArquivo');
const campoLink = document.getElementById('campoLink');

const inputArquivo = document.getElementById('novoVideoArquivo');
const inputLink = document.getElementById('novoVideoLink');

const opcoesTipoVideo = document.querySelectorAll('#form-novo-video input[name="tipoVideo"]');


// Modal para editar vídeo

const modalEditarVideo = document.getElementById('modal-editar-video');
const formularioEditarVideo = document.getElementById('form-editar-video');

const editarVideoId = document.getElementById('editarVideoId');
const editarVideoTitulo = document.getElementById('editarVideoTitulo');
const editarVideoDescricao = document.getElementById('editarVideoDescricao');

const botaoCancelarEditarVideo = document.getElementById('botaoCancelarEditarVideo');

const edicaoOpcoesTipoVideo = document.querySelectorAll('#form-editar-video input[name="tipoVideo"]');

const edicaoCampoArquivo = document.getElementById('edicaoCampoArquivo');
const edicaoCampoLink = document.getElementById('edicaoCampoLink');

const edicaoVideoArquivo = document.getElementById('edicaoVideoArquivo');
const edicaoVideoLink = document.getElementById('edicaoVideoLink');
