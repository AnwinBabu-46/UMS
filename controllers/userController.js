const User = require('../models/userModel');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const { render } = require('../routers/userRoute');
const randormstring = require("randomstring");
const config=require("../config/config")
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
            user: config.emailuser,
            pass: config.emailhostpassword
         }
      });
      const mailOptions = {
         from:config.emailuser,
         to: email,
         subject: 'for verification mail',
         html: '<p>Hi ' +
            name +
            ', please click here to <a href="http://localhost:3001/verify?id=' +
            user_id.toString()+
            '">verify</a> your mail</p>',
      }

      //  Debug #2: log the ID being passed into the mail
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
//for rest password sent mail
const sentResendPasswordMail = async (name, email, token) => {

   try {
      const mailTransport = nodemailer.createTransport({
         host: 'smtp.gmail.com',
         port: 587,
         secure: false,
         requireTLS: true,
         auth: {
            user: config.emailuser,
            pass: config.emailhostpassword
         }
      });
      const mailOptions = {
         from: config.emailuser,
         to: email,
         subject: 'for Rest the passsword',
         html: '<p>Hi ' +
            name +
            ', please click here to <a href="http://localhost:3001/forget-password?token=' +
            token+
            '">Rest you password</a> cilck the link</p>',
      }


      console.log("📩 Sending verification mail with ID:");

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

      const updateInfo = await User.updateOne({ _id: req.query.id }, { $set: { is_varified: 1 } });
      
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
     const userData= await User.findById({_id:req.session.user_id});
      res.render('home',{user:userData});
      
   } catch (error) {
      console.log(error.message);
   }
}
//logout secction deleted 
const logout= (req, res) => {
  try {
   
    // Destroy session
    req.session.destroy((err) => {
      if (err) {
        console.log(err);
        res.clearCookie('connect.sid',{path:'/'});
         res.redirect('/login');
      }
       res.clearCookie('connect.sid',{path:'/'});
      res.redirect('/login');
    });
  } catch (error) {
    console.log(error.message);
  }
};



//forget password code start

const forgetLoad= async(req,res)=>{
   try {
      res.render('forget')
   } catch (error) {
      console.log(error.message);
   }
}

const forgetVerify= async(req,res)=>{
   try {
      const email =req.body.email;
      const userData = await User.findOne({email:email});
      if(userData){
        
         if(userData.is_varified===0){
            res.render('forget',{message:"please verify you  mail"});
         }else{
             const randomstring = randormstring.generate();
              const updateData=await User.updateOne({email:email},{$set:{token:randomstring}});
              sentResendPasswordMail(userData.name,userData.email,randomstring);
              res.render('forget',{message:"pease check the mail"});
         }
      }else{
         res.render('forget',{message:"User email is  incorrect or email account is not register "})
      }
   } catch (error) {
       console.log(error.message);
   }
}
const forgerpasswordload= async(req,res)=>{
   try {
      const token=req.query.token;
      const tokenData =await User.findOne({token:token})
      if(tokenData){
          res.render('forget-password',{user_id:tokenData._id})
      }else{
         res.render('404',{message:"Token is invalid"})
      }
   } catch (error) {
       console.log(error.message);
   }
}

const resetPassword = async(req,res)=>{
   try {
      const password=req.body.password;
      const user_id=req.body.user_id;

      const secure_password =await securePassword(password);
       const updateData = await User.findByIdAndUpdate(
      user_id,
      { $set: { password: secure_password, token: "" } },
      { new: true }
    );

      res.redirect("/")
   } catch (error) {
      console.log(error.message);
   }
}

const verificatonLoad = async (req,res)=>{
   try {
    res.render('verification')  
   } catch (error) {
      console.log(error.message);
   }
}
const sentVerification =async (req,res)=>{
   try {
      const email= req.body.email;
       const userData = await User.findOne({email:email});
       if (userData) {
         sentVerfyMail (userData.name,userData.email,userData._id.toString() );
         res.render('verification',{message:"Reset verification mail sent your mail id ,plesae check email "})
       } else {
         res.render('verification',{message:"this mail not our data base"})
       }
   } catch (error) {
      console.log(error.message);
   }
}
// user edit 
const editLoad =async (req,res)=>{
   try {
        const id = req.query.id;
    const userData = await User.findById({ _id: id });

    if (userData) {
      res.render("edit", { user: userData });
    } else {
      res.redirect("/home");
    }
   } catch (error) {
     console.log(error.message); 
   }
}
const updateProfile=async(req,res)=>{
   try {
      const email = req.body.email;
    const name = req.body.name;
    const mobile = req.body.mobile;
    const id = req.body.user_id;

      if(req.file){
         const userData = await User.findByIdAndUpdate(
        { _id: id },
        {
          $set: {
            name: name,
            email: email,
            mobile: mobile,
            image: req.file.filename,
          },
        }
      );
         

      }else{
       const userData = await User.findByIdAndUpdate(
        { _id: id },
        { $set: { 
         name: name, 
         email: email, 
         mobile: mobile 
      } }
      );
    }

    res.redirect("/home");
      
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
   loadHome,
   logout,
   forgetLoad,
   forgetVerify,
   forgerpasswordload,
   resetPassword,
   verificatonLoad,
   sentVerification,
   editLoad,
   updateProfile
}

