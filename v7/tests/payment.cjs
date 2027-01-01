const assert=require("node:assert/strict"),{settings,owner,signature,safeEqual,verifyRecord}=require("../source/server/payment.cjs");
assert.equal(settings(),null);
const k="fake-secret",uid="demo-user",oid="order_demo",pid="pay_demo";
const order={id:oid,amount:100,currency:"INR",status:"paid",notes:{owner:owner(uid,k)}},payment={order_id:oid,amount:100,currency:"INR",status:"captured"};
assert.ok(safeEqual(signature(oid,pid,k),signature(oid,pid,k)));assert.ok(!safeEqual("bad",signature(oid,pid,k)));
assert.ok(verifyRecord(order,payment,uid,k));assert.ok(!verifyRecord(order,payment,"another-user",k));assert.ok(!verifyRecord(order,{...payment,status:"authorized"},uid,k));assert.ok(!verifyRecord(order,{...payment,amount:200},uid,k));assert.ok(!verifyRecord(order,{...payment,order_id:"order_other"},uid,k));console.log("PASS: test-only mode, signature, ownership, captured status, amount and order matching");
