 const User =require('../models/userModel');

 const loadRegister =async(req,res)=>{
    try{
        res.render('register');
    }catch(error){
        console.log(error.message);
    };
    
 }
 const insertUser = async (req,res)=>{
    try {
       const user= new User({
        name:req.body.name,
        email:req.body.email,
        mobile:req.body.mobile,
        image:req.file.filename,
        password:req.body.password,
        is_admin:0
       });
        const userData =await user.save();

 if(userData){
    res.render('register',{message:"Your registration has been succesfully please verify your mail"});
 }else{
    res.render('register',{message:"Your registrations has been failed"})
 }
    } catch (error) {
       console.log(error.message) 
    }

 }



 module.exports = {
    loadRegister,
    insertUser
 }