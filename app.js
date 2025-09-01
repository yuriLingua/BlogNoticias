const express = require('express');   
const handlebars = require('express-handlebars');
const app = express();
const admin =require('./routes/admin');
const path = require('path');
const { default: mongoose, mongo } = require('mongoose');
const { glob } = require('fs');
const session = require('express-session')
const flash = require('connect-flash');
const router = require('./routes/admin');
require('./models/Postagem');
const Postagem = mongoose.model('postagens');
require('./models/categoria');  
const Categoria = mongoose.model('categorias');
const usuarios = require('./routes/usuario');
const passport = require('passport');
require('./config/auth')(passport);
require('dotenv').config(); 
// Config

//sessão

 app.use(session({
  secret: 'secret',
  resave: true,
  saveUninitialized: true
   
}));
// importante está neste  local para funcionar o passport
app.use(passport.initialize());
app.use(passport.session());

app.use(flash())
// Middleware for flash messages
app.use((req, res, next) => {  

  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');  
  res.locals.error = req.flash("error")
  res.locals.user = req.user || null
  next()
})

// helmets

// body-parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Handlebars
app.engine('handlebars', handlebars.engine({ defaultLayout: 'main' }));
app.set("view engine", "handlebars");
// mongoose
/*
  mongoose.Promise = global.Promise; // Use global Promise
  mongoose.connect('mongodb://localhost:27017/yourdatabase').then(() => {
    console.log("Connected to MongoDB");   
      }).catch(err => {
    console.error("Could not connect to MongoDB", err);})
    */
// Carrega as variáveis do .env
   
// Conectando ao MongoDB usando a URI do .env
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('Could not connect to MongoDB', err));

//PUBLIC
app.use(express.static(path.join(__dirname, 'public')));   
// Template Engine

// outros

app.get('/', (req, res) => {
  Postagem.find().lean().populate('categoria').sort({date: 'desc'}).then((postagens) => {
    res.render('index', {postagens: postagens});
  }).catch((err) => {
    req.flash('error_msg', 'Houve um erro interno');
    res.redirect('/404');
  });
});

app.get('/404', (req, res) => {
  res.send('Erro 404!');
});

app.get('/postagem/:slug', (req, res) => {
  Postagem.findOne({slug: req.params.slug}).lean().then((postagem) => {
    if(postagem){
      res.render('postagem/index', {postagem: postagem});
    }else{
      req.flash('error_msg', 'Esta postagem não existe');
      res.redirect('/');
    }
  }).catch((err) => {
    req.flash('error_msg', 'Houve um erro interno');
    res.redirect('/');
  }); 
});

app.get('/categorias', (req, res) => {
  Categoria.find().lean().then((categorias) => {
    res.render('categorias/index', {categorias: categorias});
  }).catch((err) => {
    req.flash('error_msg', 'Houve um erro interno ao listar as categorias');
    res.redirect('/');
  });
});

app.get('/categorias/:slug', (req, res) => {
  Categoria.findOne({slug: req.params.slug}).lean().then((categoria) => {

    if(categoria){
      Postagem.find({categoria: categoria._id}).lean().then((postagens) => {
        res.render('categorias/postagens', {postagens: postagens, categoria: categoria});
      }).catch((err) => {
        req.flash('error_msg', 'Houve um erro ao listar os posts!');
        res.redirect('/');
      }); 
    }else{
      req.flash('error_msg', 'Esta categoria não existe');  
      res.redirect('/');
    } 
  }).catch((err) => {
    req.flash('error_msg', 'Houve um erro interno ao carregar a página desta categoria');
    res.redirect('/');
  });
});


app.use('/admin', admin);

app.use('/usuarios', usuarios);


const PORT =  process.env.PORT || 8081;
app.listen(PORT, function() {
    console.log("Server is running on port " + PORT);
});