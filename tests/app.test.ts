import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sessions } from '../src/schema.ts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createScribe } from '../src/scribe.ts';
import { createApp } from '../src/app.ts';
import { openDb } from '../src/db.ts';
import type { Directory } from '../src/pco.ts';

const person=(id:string,name:string,child=false,leader=false)=>({
  id,name,first:name.split(' ')[0],child,groups:[{id:'4',name:child?'RIZN - 7':'Table',leader}],
  registrations:[],teams:[],latest:0,signal:'',youthCheck:0
});
const list=[person('1001','Mary Example',false,true),person('1002','Lucas Example'),person('1003','Student A',true),person('1004','Group Leader',false,true),{...person('1005','Active Member'),latest:Date.now()}];
const directory:Directory={list,byId:new Map(list.map(p=>[p.id,p])),addresses:new Map([['1001','mary.example@example.com']])};
let opened: Awaited<ReturnType<typeof openDb>>, app:ReturnType<typeof createApp>;
beforeAll(async()=>{
  opened=await openDb('', 'memory://');
  app=createApp(opened.db,async()=>directory,createScribe(''));
},30000);
afterAll(async()=>opened.close());
async function signIn(id:string){
 const agent=request.agent(app);
 await agent.post('/api/signin').set('X-Pathway','practice').send({id}).expect(200);
 return agent;
}
describe('The Pilgrim’s Path',()=>{
 it('serves the map without an active session and requires sign-in to save',async()=>{
   await request(app).get('/').expect(200,/Pilgrim/);
   await request(app).get('/art/holy-land.jpg').expect(200);
   await request(app).post('/api/action').set('X-Pathway','practice').send({}).expect(401);
 });
 it('returns the festive inn for missing pages and keeps API errors in JSON',async()=>{
   await request(app).get('/bethlehem/lost').expect('Content-Type',/html/).expect(404,/No room at the inn/);
   await request(app).get('/inn.js').expect(200);
   const member=await signIn('1002');
   await member.get('/api/missing').expect('Content-Type',/json/).expect(404);
 });
 it('keeps Scribe input minimal and derives progress from the signed-in profile',async()=>{
   await request(app).post('/api/scribe').set('X-Pathway','practice').send({topic:1}).expect(401);
   const member=await signIn('1005');
   const post=(body:object)=>member.post('/api/scribe').set('X-Pathway','practice').send(body);
   await post({topic:1,note:'private'}).expect(400);
   await post({topic:1,earned:[0]}).expect(400);
   await post({topic:-1}).expect(400);
   await post({topic:'2'}).expect(400);
   await member.post('/api/action').set('X-Pathway','practice').send({kind:'badge',index:0,on:true}).expect(200);
   const {body}=await post({topic:2}).expect(200);
   expect(body).toMatchObject({source:'guide',title:'Rest',next:1,course:'Alpha'});
   expect((await member.get('/api/me')).body.earned).toEqual([0]);
   await member.post('/api/action').set('X-Pathway','practice').send({kind:'badge',index:0,on:false}).expect(200);
 });
 it('supports a practice email or name and excludes students from sign-in',async()=>{
   for(const q of ['mary.example@example.com','Mary','1001']){
     const {body}=await request(app).get('/api/people').query({q});expect(body.map((p:any)=>p.id)).toEqual(['1001']);
   }
   await request(app).post('/api/signin').set('X-Pathway','practice').send({id:'1003'}).expect(400);
   const member=await signIn('1002');
   await member.get('/api/care').expect(403);
 });
 it('persists badges per profile, checks answers, and counts one lantern per group member',async()=>{
   const member=await signIn('1002');
   const post=(body:object)=>member.post('/api/action').set('X-Pathway','practice').send(body);
   await post({kind:'badge',index:7,on:true}).expect(200);
   await post({kind:'badge',index:120,on:true}).expect(400);
   await post({kind:'verse',index:1,on:true,answer:2}).expect(400);
   await post({kind:'verse',index:1,on:true,answer:0}).expect(200);
   for(let i=0;i<2;i++)await post({kind:'lantern',on:true}).expect(200);
   const other=await signIn('1001');
   expect((await other.get('/api/me')).body).toMatchObject({earned:[],quest:{count:1,joined:false}});
   expect((await (await signIn('1002')).get('/api/me')).body).toMatchObject({earned:[7],solved:[1],quest:{count:1,joined:true,choice:null}});
   await member.post('/api/logout').set('X-Pathway','practice').send({}).expect(200);
   expect((await member.get('/api/me')).body).toBeNull();
 });
 it('shares only the requested step, prevents double claims and removes withdrawn requests',async()=>{
   const member=await signIn('1002'),lead=await signIn('1001'),other=await signIn('1004');
   const ask=(on:boolean)=>member.post('/api/action').set('X-Pathway','practice').send({kind:'help',index:1,on});
   await ask(true).expect(200);
   const {body}=await lead.get('/api/care').expect(200);
   expect(body.requests).toHaveLength(1);
   expect(body.requests[0]).not.toHaveProperty('earned');
   expect(body.youth.map((r:any)=>r.id)).toEqual(['1003']);
   expect(body.review.map((r:any)=>r.id)).not.toContain('1005');
   expect((await other.get('/api/care')).body.youth).toHaveLength(0);
   const task={ref:body.requests[0].ref,status:'Assigned'};
   await lead.post('/api/care').set('X-Pathway','practice').send(task).expect(200);
   await other.post('/api/care').set('X-Pathway','practice').send(task).expect(409);
   expect((await member.get('/api/me')).body.responses['1']).toBe('Assigned');
   const later=await lead.post('/api/care').set('X-Pathway','practice').send({...task,status:'Follow up'}).expect(200);
   expect(later.body.requests[0].due).toMatch(/^\d{4}-\d{2}-\d{2}$/);
   await ask(false).expect(200);
   expect((await lead.get('/api/care')).body.requests).toHaveLength(0);
   await lead.post('/api/care').set('X-Pathway','practice').send(task).expect(400);
 });
});

it('restores sessions, achievements, member choices and leader follow-ups after a cold restart',async()=>{
  const path=await mkdtemp(join(tmpdir(),'pilgrim-'));
  async function start(){
    const storage=await openDb('',path);
    const service=createApp(storage.db,async()=>directory,createScribe(''));
    return {...storage,service};
  }
  let server=await start();
  const login=async(id:string)=>{
    const res=await request(server.service).post('/api/signin').set('X-Pathway','practice').send({id}).expect(200);
    return res.headers['set-cookie'][0].split(';')[0];
  };
  const get=(cookie:string,path='/api/me')=>request(server.service).get(path).set('Cookie',cookie).expect(200);
  const post=(cookie:string,path:string,body:object)=>request(server.service).post(path)
    .set('Cookie',cookie).set('X-Pathway','practice').send(body);
  try{
    const member=await login('1002'),leader=await login('1001');
    const save=(fields:object)=>post(member,'/api/action',{on:true,...fields});
    await save({kind:'badge',index:1}).expect(200);
    await save({kind:'badge',index:8,team:'Production'}).expect(200);
    await save({kind:'verse',index:1,answer:0}).expect(200);
    await save({kind:'lantern',choice:3}).expect(400);
    await save({kind:'lantern',choice:0}).expect(200);
    await save({kind:'help',index:1}).expect(200);
    const task={ref:'help:1002:1',status:'Follow up'};
    const before=await post(leader,'/api/care',task).expect(200);
    expect(before.body.requests[0]).toMatchObject({...task,mine:true,due:expect.any(String)});

    await server.close();
    server=await start();
    const {body}=await get(member);
    expect(body.earned.sort()).toEqual([1,8]);
    expect(body).toMatchObject({me:{id:'1002'},team:'Production',solved:[1],responses:{1:'Follow up'},
      quest:{count:1,joined:true,choice:0}});
    expect((await get(leader)).body.quest).toMatchObject({count:1,joined:false,choice:null});
    expect((await get(leader,'/api/care')).body.requests).toEqual(before.body.requests);
    await post(member,'/api/logout',{}).expect(200);
    expect((await get(member)).body).toBeNull();
    await server.db.update(sessions).set({expires:new Date(0)});
    expect((await get(leader)).body).toBeNull();
  }finally{
    await server.close();
    await rm(path,{recursive:true,force:true});
  }
},30000);
