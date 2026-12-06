import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
mkdirSync('.data',{recursive:true});
process.env.TTT_DATABASE_PATH=join(process.cwd(),'.data',`test-${randomUUID()}.sqlite`);
const {authenticate,sessionUser,revokeSession,db,saveProfile,profileFor,saveTest,testsFor,deleteTest}=await import('../lib/data/database.ts');
const {chlorineInput,chlorineAdvice}=await import('../lib/data/test-validation.ts');
const storage=await import('../lib/data/database.ts');
function load(file,mocks={}) {
 const exports={}; const source=readFileSync(new URL(file,import.meta.url),'utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,Response,Request,File,FormData,Uint8Array,URL,Date,Buffer,require(name){if(name in mocks)return mocks[name];throw new Error(`Unexpected dependency ${name}`);}});
 return exports;
}

test('server accounts hash passwords, reject wrong credentials, expire and revoke sessions',()=>{
 const token=authenticate('one@example.test','A-long-test-password',true);
 const user=sessionUser(token);assert.ok(user);assert.equal(sessionUser('invented'),null);
 const row=db().prepare('SELECT * FROM users WHERE id=?').get(user.id);
 assert.notEqual(row.password,'A-long-test-password');assert.notEqual(db().prepare('SELECT token FROM sessions').get().token,token);
 assert.throws(()=>authenticate(user.email,'wrong-password',false));
 assert.throws(()=>authenticate(user.email,'A-long-test-password',true));
 revokeSession(token);assert.equal(sessionUser(token),null);
});
test('personal records and photos remain isolated between accounts and delete together',()=>{
 const one=sessionUser(authenticate('a@example.test','long-password-one',true));
 const two=sessionUser(authenticate('b@example.test','long-password-two',true));
 saveProfile(one.id,{name:'Test',address:'Test street 1',postcode:'2000',city:'Antwerp',housing:'tenant'});
 assert.equal(profileFor(two.id),null);assert.equal(profileFor(one.id).name,'Test');
 assert.equal(db().prepare('SELECT address FROM profiles WHERE user_id=?').get(one.id).address,'');
 const id=saveTest(one.id,'chlorine',{kit:'TEST-1'},[{stage:'free',mime:'image/png',image:new Uint8Array([1,2,3])}]);
 assert.equal(testsFor(one.id).length,1);assert.equal(testsFor(two.id).length,0);
 deleteTest(two.id,id);assert.equal(testsFor(one.id).length,1);
 deleteTest(one.id,id);assert.equal(testsFor(one.id).length,0);assert.equal(db().prepare('SELECT * FROM photos WHERE test_id=?').get(id),undefined);
});
test('measurement validation rejects invalid readings but allows omitted optional experience answers',()=>{
 const started=Date.now()-4000;
 const data={kit:'TTT-1',free:.05,total:.25,taste:2,smell:3,impact:'some',started,firstPhotoAt:started+1000,secondPhotoAt:started+2000,unusual:false,consent:true};
 assert.equal(chlorineInput(data).combined,.2);
 for(const change of [{total:.01},{free:NaN},{unusual:undefined},{secondPhotoAt:started+300001},{taste:7},{firstPhotoAt:started-1},{kit:'<script>'}]) assert.throws(()=>chlorineInput({...data,...change}));
 const minimal=chlorineInput({...data,taste:undefined,smell:undefined,impact:undefined,consent:undefined});
 assert.equal(minimal.taste,null);assert.equal(minimal.impact,null);assert.equal('consent' in minimal,false);
 assert.equal(chlorineInput({...data,unusual:true,taste:3}).taste,null);
 assert.equal(chlorineInput({...data,unusual:true,taste:null,smell:null}).unusual,true);
 assert.match(chlorineAdvice({...data,unusual:true}),/Do not taste/);
 assert.match(chlorineAdvice({...data,free:.35,total:.4}),/professional/);
});
test('routes minimise data, make photos explicit and keep records isolated',async()=>{
 const one=sessionUser(authenticate('api-one@example.test','A-long-test-password',true));
 const two=sessionUser(authenticate('api-two@example.test','A-long-test-password',true));
 let current=one;
 let storageEnabled=true;
 const currentModule={currentUser:async()=>current};
 const api=load('../app/api/personal/route.ts',{
  '../../../lib/data/current-user':currentModule,
  '../../../lib/data/availability':{personalStorageAvailable:()=>storageEnabled},
  '../../../lib/data/database':storage,
  '../../../lib/data/test-validation':{chlorineInput},
  '../../testresultaten/lead-questions':load('../app/testresultaten/lead-questions.ts'),
 });
 const photos=load('../app/api/personal/photos/[id]/[stage]/route.ts',{
  '../../../../../../lib/data/current-user':currentModule,
  '../../../../../../lib/data/availability':{personalStorageAvailable:()=>storageEnabled},
  '../../../../../../lib/data/database':storage,
 });
 const post=(action,data,withPhotos=false,origin='http://localhost:3000')=>{
  const body=new FormData();body.set('action',action);body.set('data',JSON.stringify(data));
  if(withPhotos)for(const stage of ['free','total'])body.set(stage,new File([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jBxkAAAAASUVORK5CYII=','base64')],stage+'.png',{type:'image/png'}));
  return api.POST(new Request('http://localhost:3000/api/personal',{method:'POST',headers:{origin},body}));
 };
 assert.equal((await post('profile',{},false,'https://unrelated.test')).status,403);
 assert.equal((await post('profile',{name:'QA',address:'Example street 1',postcode:'2000',city:'Antwerp',housing:'tenant'})).status,200);
 assert.equal(profileFor(one.id).name,'QA');
 assert.equal(db().prepare('SELECT address FROM profiles WHERE user_id=?').get(one.id).address,'');
 assert.equal((await post('profile',{})).status,200);
 assert.equal(profileFor(one.id).name,'');
 const started=Date.now()-4000;
 const value={kit:'QA-API',free:.05,total:.25,taste:2,smell:3,impact:'some',started,firstPhotoAt:started+1000,secondPhotoAt:started+2000,unusual:false,consent:true};
 assert.equal((await post('chlorine',value,true)).status,400);
 assert.equal((await post('chlorine',{...value,savePhotos:true},false)).status,400);
 // No profile is required, even for an account which has never saved one.
 current=two;
 const minimal=await post('chlorine',{...value,consent:undefined,taste:null,smell:null,impact:null});
 assert.equal(minimal.status,200);const minimalId=(await minimal.json()).id;
 const minimalData=testsFor(two.id)[0].data;
 assert.equal('home' in minimalData,false);assert.equal(minimalData.savePhotos,false);
 assert.equal(db().prepare('SELECT * FROM photos WHERE test_id=?').get(minimalId),undefined);
 await post('delete',{id:minimalId});current=one;
 const lead=await post('lead',{answers:{year:'before1970',replacement:'none',inspection:'unknown',housing:'skip',household:'yes'},consent:false});
 assert.equal(lead.status,200);const leadId=(await lead.json()).id;
 const savedLead=testsFor(one.id)[0].data;
 assert.equal('household' in savedLead.answers,false);
 assert.equal('urgency' in savedLead.result,false);assert.equal('extraCheck' in savedLead.result,false);
 assert.equal((await post('research',{consent:true})).status,400);
 await post('delete',{id:leadId});
 const saved=await post('chlorine',{...value,savePhotos:true,home:{address:'Do not copy'}},true);assert.equal(saved.status,200);const {id}=await saved.json();
 assert.equal((await (await api.GET()).json()).tests.length,1);
 assert.equal('home' in testsFor(one.id)[0].data,false);
 const read=()=>photos.GET(new Request('http://localhost:3000'),{params:Promise.resolve({id,stage:'free'})});
 assert.equal((await read()).status,200);
 current=two;assert.equal((await read()).status,404);assert.equal((await (await api.GET()).json()).tests.length,0);
 current=null;assert.equal((await read()).status,401);assert.equal((await post('chlorine',value,true)).status,401);
 current=one;assert.equal((await post('delete',{id})).status,200);assert.equal((await read()).status,404);
 storageEnabled=false;
 assert.equal((await api.GET()).status,503);
 assert.equal((await post('chlorine',value,true)).status,503);
 assert.equal((await read()).status,503);
});
