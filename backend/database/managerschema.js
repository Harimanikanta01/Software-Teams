const mongoose=require("mongoose")
const managerLogin=new mongoose.Schema({
    managerid:{
        type:String,
      required :true
    },
    username:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    teamleads:{
        type:[String],
        default:[]
    }
})
module.exports=mongoose.model("ManagerLogin",managerLogin)