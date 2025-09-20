const User =require("../models/userModel");
const bcrypt =require('bcrypt');
const randomstring =require('randomstring');
const config =require('../config/config');
const nodemailer=require("nodemailer");



//for Secure Password Function
const securePassword = async (password) => {
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    return passwordHash;
  } catch (error) {
    console.log(error.message);
  }
};


//for reset password send mail 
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
            ', please click here to <a href="http://localhost:3001/admin/forget-password?token=' +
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

//for sent mail
const addNewUserMail = async (name,password, email, user_id) => {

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
         subject: 'Admin Added Your and verify mail ',
         html: '<p>Hi ' +
            name +
            ', please click here to <a href="http://localhost:3001/verify?id=' +
            user_id.toString()+
            '">verify</a> your mail</p>. <br> <b> Email:-</b>'+email+'<br><b>password:-</b>'+password+'<br><br> Thank You</b>',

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

const loadLogin =async (re,res) =>{
    try {
        res.render('login');
    } catch (error) {
        console.log(error.message);
        
    }
}
const verifyLogin=async (req,res)=>{
    try {
        
        const email= req.body.email;
        const password =req.body.password;

        const userData =await User.findOne({email:email});
        if (userData) {
           const passwordMacth= await bcrypt.compare(password,userData.password);
           if (passwordMacth) {
            if (userData.is_admin ===0) {
                res.render('login',{message:"Email and password is incorrect "});
            } else {
                req.session.user_id = userData._id;
               
               res.redirect("/admin/home") ;
            }

           } else {
            res.render('login',{message:"Email and password is incorrect "});
           }
        } else {
            res.render('login',{message:"Email and password is incorrect "});
        }

    } catch (error) {
        console.log(error.message);
    }
}
const loadDashboard =async(req,res)=>{
    try {
       const userData = await User.findById({_id:req.session.user_id})
        res.render('home',{admin:userData})
    } catch (error) {
        console.log(error.message);
    }
}
const logout =async(req,res)=>{
    try {
        req.session.destroy();
       res.redirect("/admin") ;
    } catch (error) {
        console.log(error.message);
    }
}
const forgetLoad = async (req,res)=>{
    try {
        res.render('forget')
    } catch (error) {
        console.log(error.message);
    }
}
const forgetVerify = async (req,res) => {
  try {
    const email = req.body.email
    const userData = await User.findOne({email:email})
    
    if(userData){
      if(userData.is_admin === 0){
        res.render("forget", {message: 'Your not a admin'})
      }else{
        const randomString = randomstring.generate();
        const updatedData = await User.updateOne({email:email}, {$set : {token:randomString}})
        sentResendPasswordMail(userData.name, userData.email, randomString)
        res.render('forget', {message: "Please check your mail to reset your password"})
      }
    }else{
      res.render("forget", {message: 'User not found'})
    }
  } catch (error) {
    console.log(error.message);
  }
}
const forgetPasswordLoad=async(req,res)=>{
    try {
      const token=req.query.token; 
      const tokenData=await User.findOne({token:token});
      if (tokenData) {
        res.render('forget-password',{user_id:tokenData._id});
      } else {
        res.render('404',{message:"invalid Link"});
      }
    } catch (error) {
        console.log(error.message);
    }
}
const forgetRestPasswordVerify= async(req,res)=>{
    try {
        const passsword=req.body.password;
        const userId=req.body.user_id;

        const securePass=await securePassword(passsword);
        const updatedData= await User.findByIdAndUpdate({_id:userId},{$set:{password:securePass,token:''}});
        
        res.redirect('/admin');


    } catch (error) {
         console.log(error.message);
    }
}
const adminDashboard= async (req,res)=>{
  try {
    const userData= await User.find({is_admin: 0 })
    res.render('dashboard',{admin:userData})
  } catch (error) {
    console.log(error.message);
  }
}
//add new user
const newUseLoad =async(req,res)=>{
  try {
    res.render('new-user');
  } catch (error) {
    console.log(error.message);
  }
}
const addNewUser=async(req,res)=>{
  try {
    const name =req.body.name;
    const email =req.body.email;
    const moblie =req.body.mobile;
    const image =req.file.filename;
    const password=randomstring.generate(8);
    const sPassword=await securePassword(password)
     const user =new User({
      name:name,
      email:email,
      mobile:moblie,
      image:image,
      password:sPassword,
      is_admin:0
     })
     const userData= await user.save();
     if (userData) {
      addNewUserMail(name,password,email,userData._id);
    res.redirect("/admin/dashboard")

     } else {
       res.render('new-user',{message:"something went worng"});
     }
  } catch (error) {
    console.log(error.message);
  }
}
//for Edit and Update Users Page Function
const editUserLoad = async (req,res) => {
  try {
    const id = req.query.id

    const admin_Data = await User.findById({_id:id})

    if(admin_Data){
      res.render("edit", {user:admin_Data})
    }else{
      res.redirect('/admin/dasboard')
    }
  } catch (error) {
    console.log(error.message);
  }
}
const updateUsers= async (req,res)=>{
  try {
    const id = req.body.id
    const name = req.body.name
    const email = req.body.email
    const mobile = req.body.mobile
    const verify = req.body.verify

    const updetedUser = await User.findByIdAndUpdate({ _id : id}, {$set: { name: name, email:email, mobile:mobile, is_varified : verify}})
    
    if(updetedUser){
      res.redirect('/admin/dashboard')
    }else{
      res.render('edit', {message: "Somthing weent wrong"})
    }
  } catch (error) {
    console.log(error.message);
  }
}
//for delelte the user from the admin controller
const deleteUser = async (req,res) => {
  try {
    const id = req.query.id

    await User.findByIdAndDelete({ _id : id}, { _id : id})
    res.redirect('/admin/dashboard')
  } catch (error) {
    console.log(error.message);
  }
}

module.exports = {
    loadLogin,
    verifyLogin,
    loadDashboard,
    logout ,
    forgetLoad,
    forgetVerify,
    forgetPasswordLoad,
    forgetRestPasswordVerify,
    adminDashboard,
    newUseLoad,
    addNewUser,
    addNewUserMail,
    editUserLoad,
    updateUsers ,
    deleteUser

}