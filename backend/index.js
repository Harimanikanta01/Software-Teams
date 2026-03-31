const express=require("express")
const mongoose=require("mongoose")
const path=require("path")
const app=express()
const cors=require("cors")
const routing1=require("./routing/managers")
const router2=require("./routing/employees")
const { client1, connectRedis } = require("./database/redis/redisconnect");
const { error } = require("console")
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
connectRedis()

const ratelimiter1=async(req,res,next)=>{
    const ip=req.ip
    const key=`rate:${ip}`
   const count=await client1.incr(key)
if(count==1){
  await   client1.expire(key,60)
}
if(count>30){
    console.log("too many requests")
   return res.send("too many requests")
   

}
next()

}
app.use(ratelimiter1);

app.use("/twp",routing1)
app.use("/twp",router2)
const port =process.env.port 
app.listen(port,"0.0.0.0",()=>{
    console.log("server running on port 9000");
})
