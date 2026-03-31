const express = require("express");
const router1 = express.Router();
const managerschema = require("../database/managerschema");
const jwt=require("jsonwebtoken")
const verify = require("../middleware/authorization");
const teamleaddetails = require("../database/teamleaddetails");
const {client1}=require("../database/redis/redisconnect")
router1.use(express.json());

const key="manager"

router1.post("/managerlogin", async (req, res) => {
  try {
    const { managerid, username, password } = req.body;

    if (!managerid || !username || !password) {
      return res.status(400).send({ message: "Missing credentials" });
    }

    
    const manager = await managerschema.findOne({ managerid, username, password });

    if (!manager) {
      return res.status(401).send({ message: "Invalid credentials" });
    }
const token=jwt.sign({managerid:manager.managerid,usernam:manager.username},'12341234',{expiresIn:'1h'})
    res.status(200).json({
      message: "Login successful",
      "token":token
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});
router1.get("/security", verify, async(req, res) => {
  
  const cachedData=await client2.get(key)
  if(cachedData){
    
    return res.status(200).json(JSON.parse(cachedData))
    
  }
 responseData={
   message: "Secure data",
    user: req.user
 } 
 await client1.set(key,JSON.stringify(responseData))
 return  res.status(200).json(responseData)
});


router1.post("/managersignup", async (req, res) => {
  try {
    const { managerid, username, password } = req.body;

    if (!managerid || !username || !password) {
      return res.status(400).send("Missing credentials");
    }

    const newManager = new managerschema({
      managerid,
      username,
      password
    });

    await newManager.save();

    res.status(200).send("Account created successfully");
  } catch (error) {
    res.status(400).send(error.message);
  }
});
//teaml lead details
router1.post("/teamleaddetails",async(req,res)=>{
 
    const{username,password,managername}=req.body;
    if(username && password){
        const teamlead=new teamleaddetails({
            username:username,
            password:password,
            managername:managername
        })
        await teamlead.save();
        res.status(200).send("team lead added successfully")
    }
    else{
         res.status(400).send("missing credentials")
    }
})
const key1="teamleads"
//get teamlead details
router1.get("/getteamleads",async(req,res)=>{
 const  start=Date.now()
  cachedData=await client1.get(key1)
  if(cachedData){
    const end=Date.now()
 console.log(end-start,"ms","from redis")
  return   res.status(200).json(JSON.parse(cachedData))
  }
  
   
        const teamleads=await teamleaddetails.find(); 
         res.status(200).json(teamleads);
         const end=Date.now()
         console.log("from db",end-start,"ms")
 return  await client1.set(key1,JSON.stringify(teamleads))
    
})
//delete teamlead
router1.delete("/deleteteamlead/:id",async(req,res)=>{
  
    const id=req.params.id;
      try{
         await teamleaddetails.findByIdAndDelete(id);
         await client1.del(key1)
         res.status(200).send("team lead deleted successfully");
      }  
      catch(error){
         res.status(500).send({error:error.message});
      }     
})

//update teamlead
router1.put("/updateteamlead/:id",async(req,res)=>{
    const id=req.params.id;
    const{username,password}=req.body;
      try{  

         await teamleaddetails.findByIdAndUpdate(id,{username:username,password:password});
         await client1.del(key1)
         res.status(200).send("team lead updated successfully");
      }  
      catch(error){  

         res.status(500).send({error:error.message});
      }                 
})
//teamlead login

router1.post("/teamleadlogin", async (req, res) => {
  try {
    const { username, password } = req.body; 
      if (!username || !password) {
      return res.status(400).send({ message: "Missing credentials" });
      }

      const teamlead = await teamleaddetails.findOne({ username, password });

      if (!teamlead) {
      return res.status(401).send({ message: "Invalid credentials" });
      }     
      const token=jwt.sign({username:teamlead.username},'12341234',{expiresIn:'1h'})
      res.status(200).json({
      message: "Login successful",
      "token":token
      });
  }
   catch (error) {   
      res.status(500).send({ error: error.message });
   }
});
router1.get("/teamleadsecurity", verify, (req, res) => {
  res.send({
    message: "Secure data",
    user: req.user
  });
});

module.exports = router1;
