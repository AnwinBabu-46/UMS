const express = require("express");
const user_route = express();
const session = require("express-session");
const nocahe =require ("../middleware/nocache")

const config =require("../config/config")

user_route.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));


const auth =require("../middleware/auth");

user_route.set('view engine', "ejs");
user_route.set('views', './views/User')

user_route.use(express.static('public'));

const bodyParser = require('body-parser');

user_route.use(bodyParser.json());
user_route.use(bodyParser.urlencoded({ extended: true }));

const multer = require("multer");
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/userImages'));

  }, filename: function (req, file, cb) {
    const name = Date.now() + '-' + file.originalname;
    cb(null, name);

  }
})

const upload = multer({ storage: storage })

const userController = require('../controllers/userController');


user_route.get('/register',auth.isLogout ,userController.loadRegister);

user_route.post('/register',  upload.single('image'), userController.insertUser);

user_route.get('/verify', userController.verifyMail);

user_route.get('/',auth.isLogout,userController.loginLoad)

user_route.get('/login',auth.isLogout ,userController.loginLoad);

user_route.post('/login',userController.verifyLogin);

user_route.get('/home',nocahe,auth.isLogin ,userController.loadHome);

user_route.get('/logout',userController.logout);


user_route.get('/forget',auth.isLogout,userController.forgetLoad);

user_route.post('/forget',userController.forgetVerify);

user_route.get('/forget-password',userController.forgerpasswordload);

user_route.post('/forget-password',userController.resetPassword)

user_route.get('/verification',userController.verificatonLoad);

user_route.post('/verification',userController.sentVerification);

user_route.get('/edit',nocahe,auth.isLogin,userController.editLoad);


user_route.post('/edit',upload.single('image'),auth.isLogin,userController.updateProfile)




module.exports = user_route;