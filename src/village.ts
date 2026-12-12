import type { Request, Response } from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { and, count, eq, inArray, like, sql } from 'drizzle-orm';
import type { Db } from './db.ts';
import { journal, lights } from './schema.ts';

const milestones=['badge:1','badge:8','badge:7','badge:9'];
const kindness=['seat','invite','encourage','help'];

// A presenter starts a fresh circle without deleting an earlier gathering.
// The goal is part of the code so all phones and projectors see the same target.
export async function village(db:Db,req:Request,res:Response,week:string){
  const code=req.query.circle;
  if(code!==undefined && (typeof code!=='string'||!/^([1-9]\d?)-[a-f0-9]{24}$/.test(code))){
    res.status(400).json({error:'Invalid gathering link. Please scan the code again.'});
    return;
  }
  const circle=code??'week-'+week;
  const goal=code?Number(code.split('-')[0]):8;
  let key=req.headers.cookie?.match(/(?:^|;\s*)village=([a-f0-9-]{36})(?:;|$)/)?.[1];
  if(!key){
    if(req.method==='POST'){
      res.status(400).json({error:'Enable cookies and reload to light one lantern per browser.'});
      return;
    }
    key=randomUUID();
    res.cookie('village',key,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',
      path:'/api/village',maxAge:30*86400000});
  }
  const visitor=createHash('sha256').update(circle+':'+key).digest('hex');
  const here=eq(lights.circle,circle);
  if(req.method==='POST'){
    const body=req.body;
    if(!body||Object.keys(body).length!==1 || (body.choice!==null&&!kindness.includes(body.choice))){
      res.status(400).json({error:'Choose one of the four acts of kindness.'});
      return;
    }
    if(body.choice===null)await db.delete(lights).where(and(here,eq(lights.visitor,visitor)));
    else await db.insert(lights).values({circle,visitor,choice:body.choice}).onConflictDoNothing();
  }

  // Aggregate in Postgres. No member identifiers, teams or other guests' choices leave the server.
  const [[guests],marks,[group]]=await Promise.all([
    db.select({total:count(),mine:sql<string|null>`max(case when ${lights.visitor} = ${visitor} then ${lights.choice} end)`})
      .from(lights).where(here),
    db.select({item:journal.item,total:count()}).from(journal).where(inArray(journal.item,milestones)).groupBy(journal.item),
    code?Promise.resolve([{total:0}]):db.select({total:count()}).from(journal).where(like(journal.item,'lantern:'+week+':%'))
  ]);
  const [fires,homes,river,travellers]=milestones.map(item=>marks.find(m=>m.item===item)?.total??0);
  res.json({goal,total:guests.total+group.total,mine:guests.mine,group:group.total,fires,homes,river,travellers});
}
