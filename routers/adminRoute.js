const express =require ('express');
const admin_route= express();
const multer = require("multer");
const path = require('path');

const session =require ("express-session");
const config =require("../config/config");
admin_route.use(session({secret:config.sessionSecret}));

const bodyPraser= require ("body-parser");
admin_route.use(bodyPraser.json());
admin_route.use(bodyPraser.urlencoded({extended:true}));


//for view engine
admin_route.set('view engine','ejs')
admin_route.set("views", "./Views/admin");

const auth =require('../middleware/adminAuth');

const adminController =require("../controllers/adminController");
admin_route.use(express.static('public'))

//for storage image 
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/userImages'));

  }, filename: function (req, file, cb) {
    const name = Date.now() + '-' + file.originalname;
    cb(null, name);

  }
})
const upload = multer({ storage: storage });

admin_route.get('/',auth.isLogout,adminController.loadLogin);
admin_route.post('/',adminController.verifyLogin);
admin_route.get('/home',auth.isLogin,adminController.loadDashboard);
admin_route.get('/logout',auth.isLogout,adminController.logout);
admin_route.get('/forget',auth.isLogout,adminController.forgetLoad);
admin_route.post('/forget',adminController.forgetVerify);
admin_route.get('/forget-password',adminController.forgetPasswordLoad);
admin_route.post('/forget-password',adminController.forgetRestPasswordVerify);
admin_route.get('/dashboard',auth.isLogin,adminController.adminDashboard);
admin_route.get('/new-user',auth.isLogin,adminController.newUseLoad);
admin_route.post('/new-user',auth.isLogin,upload.single('image'),adminController.addNewUser);
admin_route.get('/edit-user',auth.isLogin, adminController.editUserLoad);
admin_route.post('/edit-user',adminController.updateUsers)
admin_route.get('/delete-user', adminController.deleteUser)

module.exports=admin_route;

