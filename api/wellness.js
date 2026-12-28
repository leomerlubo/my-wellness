import { neon } from '@neondatabase/serverless';
import { currentUser,configured } from '../server/auth.js';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

const schemas={
 CalorieEntry:z.object({type:z.enum(['food','activity']),name:z.string().trim().min(1).max(300),calories:z.number().finite().nonnegative(),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)}),
 FastingSession:z.object({start_time:z.string().datetime({offset:true}),end_time:z.string().datetime({offset:true}).nullable().optional(),duration_minutes:z.number().nonnegative().nullable().optional(),status:z.enum(['active','completed','cancelled'])}),
 SavedMenu:z.object({name:z.string().trim().min(1).max(300),default_calories:z.number().finite().nonnegative()}),
 SavedActivity:z.object({name:z.string().trim().min(1).max(300),speed_kmh:z.string().optional(),calories_per_hour:z.number().finite().nonnegative()}),
 TimerSession:z.object({start_time:z.string().datetime({offset:true}),paused_at:z.string().datetime({offset:true}).nullable().optional(),accumulated_seconds:z.number().nonnegative().optional(),status:z.enum(['running','paused','stopped'])})
};
const profile=z.object({name:z.string().max(200).optional(),height_cm:z.number().positive().nullable().optional(),weight_kg:z.number().positive().nullable().optional(),birth_date:z.string().max(20).optional(),gender:z.string().max(30).optional(),activity_level:z.string().max(30).optional(),calorie_limit_type:z.string().max(30).optional(),manual_calorie_limit:z.union([z.number(),z.string()]).nullable().optional(),calorie_limit:z.number().positive().optional(),bmr:z.number().nullable().optional(),timezone_offset:z.string().max(10).optional(),custom_colors:z.record(z.string().regex(/^#[0-9a-f]{6}$/i)).optional(),hashtag_mode:z.string().max(30).optional(),custom_hashtag:z.string().max(200).optional()});
let sql,init;
function database(){
 if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL missing');
 return sql??=neon(process.env.DATABASE_URL);
}
async function ensure(){
 const db=database();
 if(!init)init=(async()=>{
 await db`CREATE TABLE IF NOT EXISTS wellness_records (owner text NOT NULL, entity text NOT NULL, id text NOT NULL, data jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(owner,entity,id))`;
 await db`CREATE INDEX IF NOT EXISTS wellness_records_owner_entity ON wellness_records(owner,entity,created_at DESC)`;
 })().catch(e=>{init=undefined;throw e});
 await init;return db;
}
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const row=(r)=>({...r.data,id:r.id,created_date:new Date(r.created_at).toISOString(),updated_date:new Date(r.updated_at).toISOString()});
export async function POST(req){
 if(!configured()||!process.env.DATABASE_URL)return json({error:'App setup is incomplete. Configure the database and sign-in.'},503);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Invalid request origin'},403);
 let actor;try{actor=await currentUser(req)}catch{return json({error:'Authentication unavailable'},503)}
 if(!actor)return json({error:'Sign in required'},401);
 const owner=actor.id;
 try{
 const {action,entity,id,data,filter}=await req.json();
 const db=await ensure();
 if(action==='profile'){
 const [r]=await db`SELECT data FROM wellness_records WHERE owner=${owner} AND entity='Profile' AND id='profile'`;
 return json({name:actor.name,email:actor.email,...(r?.data??{})});
 }
 if(action==='updateProfile'){
 const clean=profile.parse(data);
 // Save effective-dated goal changes atomically in the profile. The existing
 // goal becomes the baseline for dates before the first recorded change.
 const [r]=await db`
 INSERT INTO wellness_records(owner,entity,id,data)
 SELECT ${owner},'Profile','profile',patch ||
   CASE WHEN patch ? 'calorie_limit' THEN jsonb_build_object(
     'calorie_limit_baseline',1800,
     'calorie_limit_history',jsonb_build_object((CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila')::date::text,patch->'calorie_limit')
   ) ELSE '{}'::jsonb END
 FROM (SELECT ${JSON.stringify(clean)}::jsonb AS patch) p WHERE TRUE
 ON CONFLICT(owner,entity,id) DO UPDATE SET
   data=wellness_records.data || (EXCLUDED.data - 'calorie_limit_baseline' - 'calorie_limit_history') ||
   CASE WHEN EXCLUDED.data ? 'calorie_limit' AND
     COALESCE(wellness_records.data->'calorie_limit','1800'::jsonb) IS DISTINCT FROM EXCLUDED.data->'calorie_limit'
   THEN jsonb_build_object(
     'calorie_limit_baseline',COALESCE(wellness_records.data->'calorie_limit_baseline',wellness_records.data->'calorie_limit','1800'::jsonb),
     'calorie_limit_history',COALESCE(wellness_records.data->'calorie_limit_history','{}'::jsonb) ||
       jsonb_build_object((CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila')::date::text,EXCLUDED.data->'calorie_limit')
   ) ELSE '{}'::jsonb END,
   updated_at=now()
 RETURNING data`;
 return json({name:actor.name,email:actor.email,...r.data});
 }
 if(action==='setDailyLimit'){
 const {date,calorie_limit:limit}=z.object({
   date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
   calorie_limit:z.number().finite().positive().nullable()
 }).parse(data);
 const parsed=new Date(date+'T00:00:00Z');
 const today=new Date(Date.now()+8*60*60*1000).toISOString().slice(0,10);
 if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date>=today)return json({error:'Choose a valid previous date.'},400);
 // Explicit overrides affect one historical date only. A null removes an override.
 const override=JSON.stringify(limit===null?{}:{[date]:limit});
 const [r]=await db`
 INSERT INTO wellness_records(owner,entity,id,data)
 VALUES(${owner},'Profile','profile',jsonb_build_object('calorie_limit_overrides',${override}::jsonb))
 ON CONFLICT(owner,entity,id) DO UPDATE SET
 data=wellness_records.data || jsonb_build_object('calorie_limit_overrides',
   (COALESCE(wellness_records.data->'calorie_limit_overrides','{}'::jsonb) - ${date}::text) ||
   (EXCLUDED.data->'calorie_limit_overrides')),
 updated_at=now()
 RETURNING data`;
 return json({name:actor.name,email:actor.email,...r.data});
 }
 const schema=Object.hasOwn(schemas,entity)?schemas[entity]:null;if(!schema)return json({error:'Unknown entity'},400);
 if(action==='list'){
 const criteria=filter??{};if(Object.keys(criteria).some(k=>k!=='date')||('date' in criteria&&!/^\d{4}-\d{2}-\d{2}$/.test(criteria.date)))return json({error:'Invalid filter'},400);
 const rows=await db`SELECT * FROM wellness_records WHERE owner=${owner} AND entity=${entity} AND data @> ${JSON.stringify(criteria)}::jsonb ORDER BY created_at DESC LIMIT 10000`;
 return json(rows.map(row));
 }
 if(action==='create'){
 const clean=schema.parse(data);
 const [r]=await db`INSERT INTO wellness_records(owner,entity,id,data) VALUES(${owner},${entity},${randomUUID()},${JSON.stringify(clean)}::jsonb) RETURNING *`;
 return json(row(r),201);
 }
 if(typeof id!=='string'||id.length>100)return json({error:'Invalid record ID'},400);
 if(action==='update'){
 const clean=schema.partial().parse(data);
 const [r]=await db`UPDATE wellness_records SET data=data||${JSON.stringify(clean)}::jsonb,updated_at=now() WHERE owner=${owner} AND entity=${entity} AND id=${id} RETURNING *`;
 return r?json(row(r)):json({error:'Record not found'},404);
 }
 if(action==='delete'){
 const [r]=await db`DELETE FROM wellness_records WHERE owner=${owner} AND entity=${entity} AND id=${id} RETURNING id`;
 return r?json({success:true}):json({error:'Record not found'},404);
 }
 return json({error:'Unknown action'},400);
 }catch(e){if(e instanceof z.ZodError)return json({error:'Invalid record data'},400);console.error('Wellness request failed',e?.code||e?.name);return json({error:'Unable to load or save records. Please try again.'},500)}
}
