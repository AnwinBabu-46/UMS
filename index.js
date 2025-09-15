const mongoose= require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/UMS");

const userRoute = require ("./routers/userRoute");
const express= require("express");
const app = express();
const serverp= 3001;


// for use app

 app.use('/',userRoute);



app.listen(serverp,function(){
    console.log("server is running"+serverp)
})