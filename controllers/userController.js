const User = require('../models/userModel');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const { render } = require('../routers/userRoute');

const securePassword = async (password) => {
   try {
      const passwordHash = await bcrypt.hash(password, 10);
      return passwordHash;
   } catch (error) {
      console.log(error.message);
   }
}

//for sent mail
const sentVerfyMail = async (name, email, user_id) => {

   try {
      const mailTransport = nodemailer.createTransport({
         host: 'smtp.gmail.com',
         port: 587,
         secure: false,
         requireTLS: true,
         auth: {
            user: "bup397695@gmail.com",
            pass: 'bbut ueeg myap ajoh'
         }
      });
      const mailOptions = {
         from: 'bup397695@gmail.com',
         to: email,
         subject: 'for verification mail',
         html: '<p>Hi ' +
            name +
            ', please click here to <a href="http://localhost:3001/verify?id=' +
            user_id.toString()+
            '">verify</a> your mail</p>',
      }

      // 🔎 Debug #2: log the ID being passed into the mail
      console.log("📩 Sending verification mail with ID:", user_id);

      mailTransport.sendMail(mailOptions, function (error, info) {
         if (error) {
            console.log(error);
         } else {
            console.log("Email has be sent :- ", info.response);
         }
      })
   } catch (error) {
      console.log(error.message);
   }
}

const loadRegister = async (req, res) => {
   try {
      res.render('register');
   } catch (error) {
      console.log(error.message);
   };
}

const insertUser = async (req, res) => {
   try {
      const spassword = await securePassword(req.body.password);
      const user = new User({
         name: req.body.name,
         email: req.body.email,
         mobile: req.body.mobile,
         image: req.file.filename,
         password: spassword,
         is_admin: 0
      });
      const userData = await user.save();

      // 🔎 Debug #1: check the saved user ID
      console.log("✅ User saved with ID:", userData?._id);

      if (userData) {
         sentVerfyMail(req.body.name, req.body.email, userData._id);
         res.render('register', { message: "Your registration has been succesfully please verify your mail" });
      } else {
         res.render('register', { message: "Your registrations has been failed" })
      }
   } catch (error) {
      console.log(error.message)
   }
}

const verifyMail = async (req, res) => {
   try {
      // 🔎 Debug #3: log query parameters
      console.log("🔎 Verify route query:", req.query);

      const updateInfo = await User.updateOne({ _id: req.query.id }, { $set: { is_varified: 1 } });
      console.log(updateInfo);
      res.render("email-verfied")
   } catch (error) {
      console.log(error.message);
   }
}
// login user methods started

const loginLoad =async(req,res)=>{
   try {
      res.render('login')
   } catch (error) 
   {
      console.log(error.message)
      
   }
}
//verfied login
const verifyLogin = async (req,res)=>{
   try {
      const email=req.body.email;
      const password=req.body.password;
      const userData= await User.findOne({email:email});

      if(userData){
          const passWordsMatch =await bcrypt.compare(password,userData.password);

          if (passWordsMatch) {
            if (userData.is_varified === 0) {
               res.render('login',{message:"please verify your mail."})
            } else {
               req.session.user_id= userData._id;
               res.redirect('/home')
            }
          } else {
            res.render('login',{message:"Email and password is incorrect"})
          }
      }else{
         res.render('login',{message:"Email and password is incorrect"})
      }
      
   } catch (error) {
      console.log(error.message);
      
   }
}

const loadHome =async(req,res)=>{
   try {
      res.render('home')
   } catch (error) {
      console.log(error.message);
   }
}

module.exports = {
   loadRegister,
   insertUser,
   verifyMail,
   loginLoad,
   verifyLogin,
   loadHome
}

