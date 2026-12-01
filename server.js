// IMPORTAÇÕES

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

const usuarios = require('./models/usuarios');
const videos = require('./models/videos');


// CONFIGURAÇÕES DO SERVIDOR

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
    session({
        secret: 'minha-chave-secreta',
        resave: false,
        saveUninitialized: false
    })
);


// CONFIGURAÇÕES DE UPLOAD

const pastaUploads = path.join(__dirname, 'uploads');

if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads);
}

const storage = multer.diskStorage({
    destination: (request, file, callback) => {
        callback(null, pastaUploads);
    },

    filename: (request, file, callback) => {
        const nome = Date.now() + path.extname(file.originalname);

        callback(null, nome);
    }
});

const upload = multer({
    storage: storage
});


// ACESSO A ARQUIVOS ESTÁTICOS

app.use('/', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(pastaUploads));


// ROTAS DE SESSÃO E USUÁRIO

// Entrar na sessão
app.post('/entrar', (request, response) => {
    const nomeUsuario = request.body.nome;

    usuarios.adicionarUsuario(nomeUsuario);

    request.session.nomeUsuarioAtual = nomeUsuario;

    response.redirect('/feed');
});

// Buscar o usuário atual
app.get('/api/usuario-atual', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    response.json({
        nomeUsuario: request.session.nomeUsuarioAtual
    });
});

// Sair da sessão
app.post('/sair-sessao', (request, response) => {
    delete request.session.nomeUsuarioAtual;

    response.redirect('/');
});


// ROTAS DE NAVEGAÇÃO

// Apresentar a página inicial
app.get('/', (request, response) => {
    if (request.session.nomeUsuarioAtual) {
        response.redirect('/feed');
        return;
    }

    response.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Apresentar o feed
app.get('/feed', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.redirect('/');
        return;
    }

    response.sendFile(path.join(__dirname, 'views', 'feed.html'));
});

// Apresentar a página de gerenciamento de vídeos
app.get('/myvideos', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.redirect('/');
        return;
    }

    response.sendFile(path.join(__dirname, 'views', 'myVideos.html'));
});

// Apresentar a página de um vídeo
app.get('/video', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.redirect('/');
        return;
    }

    const idVideo = Number(request.query.id);

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.redirect('/feed');
        return;
    }

    response.sendFile(path.join(__dirname, 'views', 'video.html'));
});


// ROTAS DE VISUALIZAÇÃO DE VÍDEOS

// Buscar todos os vídeos
app.get('/feed/videos', (request, response) => {
    const listaVideos = videos.buscarTodosOsVideos();

    response.json(listaVideos);
});

// Buscar um vídeo e registrar a visualização
app.get('/api/videos/:idVideo', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    videos.adicionarVisualizacao(idVideo, nomeUsuario);

    const jaCurtiu = video.listaUsuariosQueCurtiram.includes(nomeUsuario);

    response.json({
        video: video,
        jaCurtiu: jaCurtiu
    });
});

// Alternar a curtida de um vídeo
app.post('/api/videos/curtida/:idVideo', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    const jaCurtiu = videos.alternarCurtida(idVideo, nomeUsuario);

    response.json({
        jaCurtiu: jaCurtiu,
        quantidadeCurtidas: video.listaUsuariosQueCurtiram.length
    });
});


// ROTAS DE COMENTÁRIOS

// Adicionar um comentário
app.post('/api/videos/comentarios/adicionar/:idVideo', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);
    const textoComentario = request.body.comentario;
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    videos.adicionarComentario(idVideo, nomeUsuario, textoComentario.trim());

    response.json({
        mensagem: 'Comentário adicionado!',
        listaComentarios: video.listaComentarios
    });
});

// Excluir um comentário
app.delete('/api/videos/:idVideo/comentarios/:idComentario', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);
    const idComentario = Number(request.params.idComentario);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    const comentario = video.listaComentarios.find(
        comentario => comentario.id === idComentario
    );

    if (!comentario || comentario.proprietario !== nomeUsuario) {
        response.status(403).json({
            mensagem: 'Você não pode excluir este comentário.'
        });
        return;
    }

    videos.removerComentario(idVideo, idComentario);

    response.json({
        mensagem: 'Comentário excluído!',
        listaComentarios: video.listaComentarios
    });
});


// ROTAS DE GERENCIAMENTO DE VÍDEOS

// Buscar os vídeos do usuário atual
app.get('/api/meus-videos', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const nomeUsuario = request.session.nomeUsuarioAtual;

    const meusVideos = videos.buscarVideosDoUsuario(nomeUsuario);

    response.json(meusVideos);
});

// Publicar um vídeo
app.post('/api/meus-videos/postar', upload.fields([{ name: 'miniatura', maxCount: 1 }, { name: 'video', maxCount: 1 }]), (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const titulo = request.body.titulo;
    const descricao = request.body.descricao;
    const tipoVideo = request.body.tipoVideo;
    const proprietario = request.session.nomeUsuarioAtual;

    const miniatura = `/uploads/${request.files['miniatura'][0].filename}`;

    let arquivoVideo;

    if (tipoVideo === 'arquivo') {
        arquivoVideo = `/uploads/${request.files['video'][0].filename}`;
    } else {
        arquivoVideo = request.body.linkVideo;
    }

    const videoAdicionado = videos.adicionarVideo(miniatura, arquivoVideo, titulo, descricao, proprietario, tipoVideo);

    response.json({
        mensagem: 'Vídeo publicado com sucesso!',
        videoAdicionado: videoAdicionado
    });
});

// Editar um vídeo
app.put('/api/videos/editar/:idVideo', upload.fields([{ name: 'miniatura', maxCount: 1 }, { name: 'video', maxCount: 1 }]), (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);
    const titulo = request.body.titulo;
    const descricao = request.body.descricao;
    const tipoVideo = request.body.tipoVideo;

    let miniatura = null;
    let arquivoVideo = null;

    if (request.files['miniatura']) {
        miniatura = `/uploads/${request.files['miniatura'][0].filename}`;
    }

    if (tipoVideo === 'arquivo') {
        arquivoVideo = `/uploads/${request.files['video'][0].filename}`;
    } else if (tipoVideo === 'link') {
        arquivoVideo = request.body.linkVideo.trim();
    }

    const videoEditado = videos.editarVideo(idVideo, titulo.trim(), descricao.trim(), miniatura, arquivoVideo);

    response.json({
        mensagem: 'Vídeo atualizado com sucesso!',
        video: videoEditado
    });
});

// Excluir um vídeo
app.delete('/api/meus-videos/remover/:idVideo', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.idVideo);

    const video = videos.buscarVideo(idVideo);

    fs.unlinkSync(path.join(pastaUploads, path.basename(video.miniatura)));

    if (video.video.startsWith('/uploads/')) {
        fs.unlinkSync(path.join(pastaUploads, path.basename(video.video)));
    }

    videos.removerVideo(idVideo);

    response.json({
        mensagem: 'Vídeo removido com sucesso!'
    });
});


// INICIALIZAÇÃO DO SERVIDOR

app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor iniciado!');
    console.log('Acesse: http://localhost:3000');
});