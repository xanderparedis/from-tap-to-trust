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
 assert.equal(profileFor(two.id),null);assert.equal(profileFor(one.id).postcode,'2000');
 const id=saveTest(one.id,'chlorine',{kit:'TEST-1'},[{stage:'free',mime:'image/png',image:new Uint8Array([1,2,3])}]);
 assert.equal(testsFor(one.id).length,1);assert.equal(testsFor(two.id).length,0);
 deleteTest(two.id,id);assert.equal(testsFor(one.id).length,1);
 deleteTest(one.id,id);assert.equal(testsFor(one.id).length,0);assert.equal(db().prepare('SELECT * FROM photos WHERE test_id=?').get(id),undefined);
});
test('measurement validation rejects impossible readings, expired timing and absent consent',()=>{
 const started=Date.now()-4000;
 const data={kit:'TTT-1',free:.05,total:.25,taste:2,smell:3,impact:'some',started,firstPhotoAt:started+1000,secondPhotoAt:started+2000,unusual:false,consent:true};
 assert.equal(chlorineInput(data).combined,.2);
 for(const change of [{total:.01},{free:NaN},{consent:false},{secondPhotoAt:started+300001},{taste:7},{firstPhotoAt:started-1},{kit:'<script>'}]) assert.throws(()=>chlorineInput({...data,...change}));
 assert.equal(chlorineInput({...data,unusual:true,taste:null,smell:null}).unusual,true);
 assert.match(chlorineAdvice({...data,unusual:true}),/Do not taste/);
 assert.match(chlorineAdvice({...data,free:.35,total:.4}),/professional/);
});
test('real route handlers save both photos, validate consent and deny another account access',async()=>{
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
 const started=Date.now()-4000;
 const value={kit:'QA-API',free:.05,total:.25,taste:2,smell:3,impact:'some',started,firstPhotoAt:started+1000,secondPhotoAt:started+2000,unusual:false,consent:true};
 assert.equal((await post('chlorine',{...value,consent:false},true)).status,400);
 assert.equal((await post('chlorine',value,false)).status,400);
 const saved=await post('chlorine',value,true);assert.equal(saved.status,200);const {id}=await saved.json();
 assert.equal((await (await api.GET()).json()).tests.length,1);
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
