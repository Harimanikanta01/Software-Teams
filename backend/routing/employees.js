const express = require('express');
const router = express.Router();
const employeeschema = require('../database/employee');
const uploads = require("../middleware/multer");
const verify=require("../middleware/authorization");
const jwt=require("jsonwebtoken");
const {client1}=require("../database/redis/redisconnect")
router.use(express.json());
 const key="employess"
router.post('/addemployee', uploads.single('file'), async (req, res) => {
  cc2=client1.get(key)
  
    try {
        const { name, password, teamlead } = req.body;
       
        if (!name || !password || !teamlead) {
            return res.status(400).send({ message: "Missing employee details" });
        }

        const newEmployee = new employeeschema({
            name,
            password,
            teamlead,
            task: [],
            docs: req.file ? [req.file.filename] : []
        });

        await newEmployee.save();
        await client1.del(key)
        return res.status(200).send({ message: "Employee added successfully" });
        

    } catch (error) {
        console.error(error);
        return res.status(500).send({ error: error.message });
    }
});

router.get('/employees', async (req, res) => {
  const start=Date.now()

 const catchedkey=await client1.get(key)
 if(catchedkey){
  
  res.status(200).json(JSON.parse(catchedkey))
  const end=Date.now()
  console.log("sended from redis",`times=>${end-start}ms`)
 }
 else{
  const employees = await employeeschema.find();
  cc=await client1.set(key,JSON.stringify(employees))
 
  res.send(employees)
   const end=Date.now()
  console.log(end-start,"ms")
 }
   
});

router.delete('/deleteemployee/:id', async (req, res) => {
    try {
        await employeeschema.findByIdAndDelete(req.params.id);
        await client1.del(key)
        return res.status(200).send({ message: "Employee deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).send({ error: error.message });
    }
});

router.put('/updateemployee/:id', uploads.single("file"), async (req, res) => {
    try {
        let { name, password, teamlead, task, docs } = req.body;

        if (!name || !password || !teamlead) {
            return res.status(400).send({ message: "Missing update details" });
        }

        task = task ? JSON.parse(task) : [];
        docs = docs ? JSON.parse(docs) : [];

        task = task.map(t => ({
            ...t,
            date: t.date ? new Date(t.date) : new Date()
        }));

        if (req.file) {
            docs.push(req.file.filename);
        }

        await employeeschema.findByIdAndUpdate(
            req.params.id,
            { name, password, teamlead, task, docs },
            { new: true }
        );
await client1.del(key)
        return res.status(200).send({ message: "Employee updated successfully" });

    } catch (error) {
        console.error(error);
        return res.status(500).send({ error: error.message });
    }
});

router.put('/addtask/:id', uploads.single("file"), async (req, res) => {
    try {
        const employee = await employeeschema.findById(req.params.id);
        if (!employee) return res.status(404).send({ message: "Employee not found" });

        const newTask = {
            _id: Date.now().toString(),
            description: req.body.description || "",
            file: req.file ? req.file.filename : "",
            date: req.body.date ? new Date(req.body.date) : new Date()
        };

        employee.task.push(newTask);
        await employee.save();
 await client1.delete(key)
        return res.status(200).send({ message: "Task added successfully", employee });

    } catch (error) {
        console.error(error);
        return res.status(500).send({ error: error.message });
    }
});

router.put("/deletetask/:id", async (req, res) => {
  try {
    const employeeId = req.params.id;
    const { taskId } = req.body;

    if (!taskId) {
      return res.status(400).json({ message: "taskId is required" });
    }

    const updatedEmployee = await employeeschema.findOneAndUpdate(
      { _id: employeeId },
      { $pull: { task: { _id: taskId } } },
      { new: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }
await client1.delete(key)
    res.json({
      message: "Task removed successfully",
      data: updatedEmployee,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error", error });
  }
});
router.post("/employeecheck",async(req,res)=>{
    const{name,password}=req.body;
    try{
        const employee=await employeeschema.findOne({name:name,password:password});
        if(employee){
         const token= jwt.sign({name:employee.name,password:employee.password},'12341234',{expiresIn:'1h'}) 
            res.status(200).send({message:"employee found","token":token}); 
        }
        else{
            res.status(404).send({message:"employee not found"});
        }
    }

    catch(error){           
        res.status(500).send({error:error.message});
    }
   
});
const key1="accounts"
 router.post("/employeeprofile",verify,async(req,res)=>{
  cacheddata=await client1.get(key1)
  if(cacheddata){
    res.status(200).json(JSON.parse(cacheddata))
  }
     const responseData = {
      message: "secure data",
      user: req.user
    };

    client1.set(key,responseData)
    return res.status(200).json(responseData);
 });

router.put("/updatetaskstatus/:id", async (req, res) => {
  const cachedData=await client1.get(key)

  try {
    const employeeId = req.params.id;
    const { taskId, status } = req.body;

    console.log("Updating task status:", { employeeId, taskId, status });

    if (!employeeId || employeeId === "undefined") {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    if (!taskId || !status) {
      return res.status(400).json({ message: "taskId and status required" });
    }

    const employee = await employeeschema.findOneAndUpdate(
      {
        _id: employeeId,
        "task._id": taskId
      },
      {
        $set: { 
          "task.$.status": status,
          "task.$.updatedAt": new Date()
        }
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee or Task not found" });
    }
await cachedData.del(employee)
    return res.status(200).json({
      message: "Task status updated successfully",
      data: employee
    });

  } catch (error) {
    console.error("Error in updatetaskstatus:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Route to update task progress
router.put("/updatetaskprogress/:id", async (req, res) => {
  
  try {
    const employeeId = req.params.id;
    const { taskId, progress } = req.body;

    console.log("Updating task progress:", { employeeId, taskId, progress });

    if (!employeeId || employeeId === "undefined") {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    if (!taskId || progress === undefined) {
      return res.status(400).json({ message: "taskId and progress required" });
    }

    const employee = await employeeschema.findOneAndUpdate(
      {
        _id: employeeId,
        "task._id": taskId
      },
      {
        $set: { 
          "task.$.progress": progress,
          "task.$.updatedAt": new Date()
        }
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee or Task not found" });
    }
await client1.del(key)
    return res.status(200).json({
      message: "Task progress updated successfully",
      data: employee
    });

  } catch (error) {
    console.error("Error in updatetaskprogress:", error);
    return res.status(500).json({ error: error.message });
  }
});
module.exports = router;
