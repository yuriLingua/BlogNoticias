const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Usuario = new Schema({
    nome: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true

    },
    eAdmin:{
        type: String,
        default: 0
    },
    senha: {
        type: String,
        required: true
    },
    data: {
        type: Date,
        default: Date.now
    }
});
mongoose.model('usuarios', Usuario);