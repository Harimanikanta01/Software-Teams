const jwt=require("jsonwebtoken")
function Verifttoken(req,res,next){
    const barrer=req.headers['authorization'];
    if(barrer){
        const token=barrer.split(' ')[1];
        jwt.verify(token,'12341234',(err,decoded)=>{
            if(err){
                res.send("invalid token")
            }
            else{
                req.user=decoded
                next()
            }
        })
    }
}
module.exports=Verifttoken