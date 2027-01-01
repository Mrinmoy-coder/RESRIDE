const crypto=require("node:crypto");
const {endpoint,gateway,owner}=require("../../server/payment.cjs");
module.exports=endpoint("POST",async(req,c,uid)=>{const order=await gateway("orders",c,{amount:100,currency:"INR",receipt:"test_"+crypto.randomUUID().replaceAll("-","").slice(0,28),notes:{owner:owner(uid,c.secret),purpose:"resride-test-only"}});if(order.amount!==100||order.currency!=="INR")throw Error("Unexpected order");return {id:order.id,amount:order.amount,currency:order.currency,key:c.key}});
