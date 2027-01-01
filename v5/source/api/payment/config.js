const {settings,response}=require("../../server/payment.cjs");
module.exports=(req,res)=>req.method==="GET"?response(res,200,{enabled:!!settings(),mode:"test"}):response(res,405,{error:"Method not allowed"});
