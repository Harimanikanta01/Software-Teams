const express=require("express")
const mongoose=require("mongoose")
const path=require("path")
const app=express()
const cors=require("cors")
const routing1=require("./routing/managers")
const router2=require("./routing/employees")

require("dotenv").config()
app.use(cors())
app.use(express.json())
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const url=process.env.url
try{
    mongoose.connect(url)
    console.log("db comnnected")
}
catch(error){
    console.log(error)
}
app.use("/twp",routing1)
app.use("/twp",router2)
const port =process.env.port 
app.listen(port,"0.0.0.0",()=>{
    console.log("server running on port 9000");
})
