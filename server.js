const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const usuarios = require('./models/usuarios');
const videos = require('./models/videos');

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
    storage: storage,

    limits: {
        fileSize: 500 * 1024 * 1024
    }
});

// ACESSO A ARQUIVOS

app.use('/', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(pastaUploads));

// ROTAS

app.get('/', (request, response) => {
    if (request.session.nomeUsuarioAtual) {
        response.redirect('/feed');
    } else {
        response.sendFile(__dirname + '/views/index.html');
    }    
});

// rota para apresentar o feed
app.get('/feed', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.redirect('/');
    } else {
        response.sendFile(__dirname + '/views/feed.html');
    }
});

// rota para cadastrar o usuário na sessão
app.post('/entrar', (request, response) => {
    const nomeUsuario = request.body.nome;

    usuarios.adicionarUsuario(nomeUsuario);

    request.session.nomeUsuarioAtual = nomeUsuario;

    response.redirect('/feed');
});

// rota para retornar o array de vídeos
app.get('/feed/videos', (request, response) => {
    const listaVideos = videos.buscarTodosOsVideos();

    response.json(listaVideos);
});

app.get('/myvideos', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.redirect('/');
    } else {
        response.sendFile(__dirname + '/views/myVideos.html');
    }
});

// rota para acessar um vídeo (passando um parâmetro com o id do vídeo)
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

    response.sendFile(__dirname + '/views/video.html');
});

app.get('/api/videos', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado'
        });
        return;
    }

    const idVideo = Number(request.query.id);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado'
        });
        return;
    }

    videos.adicionarVisualizacao(idVideo, nomeUsuario);

    const jaCurtiu = video.listaUsuariosQueCurtiram.includes(nomeUsuario);

    response.json({
        video: video,
        jaCurtiu: jaCurtiu
    });
});

app.post('/api/videos/curtida', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado'
        });
        return;
    }

    const idVideo = Number(request.query.id);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado'
        });
        return;
    }

    const jaCurtiu = videos.alternarCurtida(idVideo, nomeUsuario);

    response.json({
        jaCurtiu: jaCurtiu,
        quantidadeCurtidas: video.listaUsuariosQueCurtiram.length
    });
});

app.get('/api/usuario-atual', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado'
        });
        return;
    }

    response.json({
        nomeUsuario: request.session.nomeUsuarioAtual
    });
});

app.post('/api/videos/comentario/adicionar', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.query.idVideo);
    const textoComentario = request.body.comentario;
    const nomeUsuario = request.session.nomeUsuarioAtual;

    if (!textoComentario || !textoComentario.trim()) {
        response.status(400).json({
            mensagem: 'Digite um comentário.'
        });
        return;
    }

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    videos.adicionarComentario(idVideo, nomeUsuario, textoComentario.trim());

    const comentarioAdicionado = video.listaComentarios[video.listaComentarios.length - 1];

    response.json({
        mensagem: 'Comentário adicionado!',
        comentario: comentarioAdicionado,
        quantidadeComentarios: video.listaComentarios.length
    });
});

app.delete('/api/videos/:idVideo/comentarios/:idComentario', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado'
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
        quantidadeComentarios: video.listaComentarios.length
    });
});

app.post('/api/meus-videos/postar', upload.fields( [ { name: 'miniatura', maxCount: 1 }, { name: 'video', maxCount: 1 } ] ), (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const miniatura = `/uploads/${request.files['miniatura'][0].filename}`;


    const tipoVideo = request.body.tipoVideo;
    let arquivoVideo;

    if (tipoVideo === 'arquivo') {
        arquivoVideo = `/uploads/${request.files['video'][0].filename}`;
    } else {
        arquivoVideo = request.body.linkVideo;
    }

    const titulo = request.body.titulo;
    const descricao = request.body.descricao;
    const proprietario = request.session.nomeUsuarioAtual;

    const videoAdicionado = videos.adicionarVideo(miniatura, arquivoVideo, titulo, descricao, proprietario, tipoVideo);

    response.json({
        mensagem: 'Vídeo publicado com sucesso!',
        videoAdicionado: videoAdicionado
    });
});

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


app.put('/api/videos/editar/:id', upload.fields( [ { name: 'miniatura', maxCount: 1 }, { name: 'video', maxCount: 1 } ] ), (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.id);
    const titulo = request.body.titulo;
    const descricao = request.body.descricao;
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    if (video.proprietario !== nomeUsuario) {
        response.status(403).json({
            mensagem: 'Você não pode editar este vídeo.'
        });
        return;
    }

    if (!titulo || !titulo.trim() || !descricao || !descricao.trim()) {
        response.status(400).json({
            mensagem: 'Preencha o título e a descrição.'
        });
        return;
    }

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


app.delete('/api/meus-videos/remover/:id', (request, response) => {
    if (!request.session.nomeUsuarioAtual) {
        response.status(401).json({
            mensagem: 'Usuário não identificado.'
        });
        return;
    }

    const idVideo = Number(request.params.id);
    const nomeUsuario = request.session.nomeUsuarioAtual;

    const video = videos.buscarVideo(idVideo);

    if (!video) {
        response.status(404).json({
            mensagem: 'Vídeo não encontrado.'
        });
        return;
    }

    if (video.proprietario !== nomeUsuario) {
        response.status(403).json({
            mensagem: 'Você não pode excluir este vídeo.'
        });
        return;
    }

    videos.removerVideo(idVideo);

    response.json({
        mensagem: 'Vídeo removido com sucesso!'
    });
});

app.post('/sair-sessao', (request, response) => {
    delete request.session.nomeUsuarioAtual;

    response.redirect('/');
});

app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor iniciado!');
    console.log('Acesse: http://localhost:3000');
});