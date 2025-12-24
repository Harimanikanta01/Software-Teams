const mongoose=require("mongoose")
const teamleadDetails=new mongoose.Schema({
username:{
    required:true,
    type:String
},
password:{
    required:true,
    type:String
},
managername:{
   required:true,
    type:String 
}
})
module.exports=mongoose.model("TeamleadDetails",teamleadDetails)