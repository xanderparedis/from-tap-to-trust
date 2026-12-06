import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

async function gate(client){
 const exports={},jsx=(type,props)=>({type,props});
 const mocks={'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:'fragment'},'../../lib/auth/server':{createAuthClient:async()=>client},'./browser-test-access':{BrowserTestAccess:'browser-gate',TestSignIn:'sign-in'}};
 vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../app/_components/test-access.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require(name){if(name in mocks)return mocks[name];throw new Error(name);}});
 return exports.TestAccess({children:'protected-test',returnTo:'/testresultaten/start'});
}
test('only a verified server account receives the test',async()=>{
 const verified=await gate({auth:{getUser:async()=>({data:{user:{email_confirmed_at:'confirmed'}}})}});
 assert.equal(verified.props.children,'protected-test');
 for(const client of [{auth:{getUser:async()=>({data:{user:null}})}},{auth:{getUser:async()=>({data:{user:{email_confirmed_at:null}}})}},{auth:{getUser:async()=>({data:{user:{email_confirmed_at:'confirmed'}},error:{message:'unavailable'}})}},{auth:{getUser:async()=>{throw new Error('offline');}}}]){
  const result=await gate(client);assert.equal(result.type,'sign-in');assert.equal(result.props.children,undefined);
 }
});
test('browser account mode always delegates to its session gate',async()=>{
 const result=await gate(null);assert.equal(result.type,'browser-gate');assert.equal(result.props.returnTo,'/testresultaten/start');
});
