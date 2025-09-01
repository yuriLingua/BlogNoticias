module.exports = {
    eAdmin: function(req, res , next ){
        console.log("usuario logado:", req.user)

        if(req.isAuthenticated() && Number(req.user.eAdmin) === 1){
            return next()
        }
        req.flash("error_msg", "você deve estar logado para entrar aqui")
        res.redirect("/")
    }
}