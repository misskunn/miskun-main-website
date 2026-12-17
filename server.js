require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { MongoClient } = require('mongodb');
const path = require('path');
const app = express();
app.use(cors()); app.use(express.json({limit:'2mb'}));
const PORT = process.env.PORT || 3000;
let projects, admins, messages;
const DEFAULT = require('./projects.json').projects;

// Basic in-memory throttling for owner-code guesses (resets when the server restarts).
const ownerAttempts = new Map();
function safeSecretEqual(provided, expected){
 const a=Buffer.from(String(provided)); const b=Buffer.from(String(expected));
 return a.length===b.length && crypto.timingSafeEqual(a,b);
}
app.post('/api/owner/unlock',(req,res)=>{
 const ip=req.ip || req.socket.remoteAddress || 'unknown';
 const now=Date.now(); const record=ownerAttempts.get(ip) || {count:0, resetAt:now+15*60*1000};
 if(now>record.resetAt){record.count=0;record.resetAt=now+15*60*1000;}
 if(record.count>=5) return res.status(429).json({error:'Too many attempts. Please try again in 15 minutes.'});
 record.count++; ownerAttempts.set(ip,record);
 const expected=process.env.ADMIN_ACCESS_CODE;
 const supplied=String((req.body||{}).code||'');
 if(!expected || !safeSecretEqual(supplied,expected)) return res.status(403).json({error:'Incorrect access code.'});
 ownerAttempts.delete(ip);
 res.json({success:true});
});

async function start(){
 if(!process.env.MONGODB_URI || !process.env.JWT_SECRET || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_ACCESS_CODE) throw new Error('Missing required environment variables. See .env.example. ADMIN_ACCESS_CODE is also required.');
 const client = new MongoClient(process.env.MONGODB_URI); await client.connect();
 const db=client.db(process.env.DB_NAME || 'miskun_main_website'); projects=db.collection('projects'); admins=db.collection('admins'); messages=db.collection('messages');
 if(await projects.countDocuments()===0) await projects.insertMany(DEFAULT.map(p=>({...p, _id:p.id})));
 const adminUser=String(process.env.ADMIN_USERNAME).trim();
 const adminHash=String(process.env.ADMIN_PASSWORD_HASH).trim().replace(/^['"]|['"]$/g,'');
 if(!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(adminHash)) throw new Error('ADMIN_PASSWORD_HASH is not a valid bcrypt hash (60 characters starting with $2a$, $2b$ or $2y$). Regenerate it and paste it without quotes or spaces.');
 await admins.updateOne({username:adminUser},{$set:{passwordHash:adminHash}},{upsert:true});
 console.log('Admin account synced from environment variables.');
}
function auth(req,res,next){const h=req.headers.authorization||'';try{req.admin=jwt.verify(h.replace(/^Bearer\s+/i,''),process.env.JWT_SECRET);next();}catch(e){res.status(401).json({error:'Please sign in again.'});}}
app.post('/api/auth/login',async(req,res)=>{try{const b=req.body||{};const username=String(b.username||'').trim();const password=String(b.password||'');const a=username?await admins.findOne({username}):null;if(!a||!(await bcrypt.compare(password,a.passwordHash)))return res.status(401).json({error:'Incorrect username or password.'});res.json({token:jwt.sign({username:a.username},process.env.JWT_SECRET,{expiresIn:'12h'})});}catch(e){console.error('Login error:',e.message);res.status(500).json({error:'Server error. Please try again.'});}});
app.get('/api/projects',async(req,res)=>{const list=await projects.find({published:{$ne:false}},{projection:{_id:0}}).toArray();res.json({projects:list});});
app.get('/api/admin/projects',auth,async(req,res)=>{res.json({projects:await projects.find({},{projection:{_id:0}}).toArray()});});
app.post('/api/messages',async(req,res)=>{
 const body=req.body||{}; const name=String(body.name||'').trim().slice(0,100); const email=String(body.email||'').trim().slice(0,160); const message=String(body.message||'').trim().slice(0,5000);
 if(!name||!email||!message) return res.status(400).json({error:'Please complete all fields.'});
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Please enter a valid email address.'});
 await messages.insertOne({name,email,message,createdAt:new Date(),read:false}); res.status(201).json({success:true,message:'Your message has been sent.'});
});
app.get('/api/admin/messages',auth,async(req,res)=>{const list=await messages.find({}).sort({createdAt:-1}).limit(500).toArray();res.json({messages:list.map(m=>({...m,id:String(m._id),_id:undefined}))});});
app.delete('/api/admin/messages/:id',auth,async(req,res)=>{const {ObjectId}=require('mongodb');if(!ObjectId.isValid(req.params.id)) return res.status(400).json({error:'Invalid message ID.'});await messages.deleteOne({_id:new ObjectId(req.params.id)});res.json({success:true});});
app.post('/api/admin/projects',auth,async(req,res)=>{const p=req.body||{};if(!p.name||!p.category||!p.liveUrl)return res.status(400).json({error:'Name, category and live URL are required.'});p.id=p.id||`${String(p.name).toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now().toString(36)}`;p.isCore=false;p.updatedAt=Date.now();await projects.insertOne({...p,_id:p.id});res.status(201).json({project:p});});
app.put('/api/admin/projects/:id',auth,async(req,res)=>{const id=req.params.id;const old=await projects.findOne({_id:id});if(!old)return res.status(404).json({error:'Project not found.'});const p={...old,...req.body,id,_id:id,isCore:!!old.isCore,updatedAt:Date.now()};await projects.replaceOne({_id:id},p);delete p._id;res.json({project:p});});
app.delete('/api/admin/projects/:id',auth,async(req,res)=>{if(req.params.id==='miskun-electronics')return res.status(403).json({error:'The core project cannot be deleted.'});await projects.deleteOne({_id:req.params.id});res.json({success:true});});
app.patch('/api/admin/projects/:id/publish',auth,async(req,res)=>{await projects.updateOne({_id:req.params.id},{$set:{published:!!req.body.published,updatedAt:Date.now()}});res.json({success:true});});
app.use(express.static(path.join(__dirname)));
start().then(()=>app.listen(PORT,()=>console.log(`MISKUN MAIN API running on ${PORT}`))).catch(e=>{console.error(e);process.exit(1)});
