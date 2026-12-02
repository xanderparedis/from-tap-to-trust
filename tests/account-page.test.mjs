import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../app/account/page.tsx', import.meta.url), 'utf8');
async function page(client) {
  const exports = {};
  const jsx = (type, props) => ({type, props});
  const mocks = {
    'react/jsx-runtime': {jsx, jsxs:jsx, Fragment:'fragment'},
    '../../lib/auth/server': {createAuthClient:async () => client},
    './auth-form': {AuthForm:'auth-form'},
    './account-centre': {AccountCentre:'account-centre'},
    './actions': {signOut:async () => {}},
    './personal-data': {ProfileEditor:'profile-editor'},
    '../../lib/data/database': {profileFor:() => null},
    '../../lib/auth/config': {authConfig:() => client ? {url:'configured'} : null},
    '../../lib/data/availability': {personalStorageAvailable:() => false},
  };
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require(name){ if (!(name in mocks)) throw Error(name); return mocks[name]; }});
  return exports.default({searchParams:Promise.resolve({})});
}
function find(tree, type) {
  if (!tree || typeof tree !== 'object') return undefined;
  if (tree.type === type) return tree;
  return [tree.props?.children].flat(Infinity).map(child => find(child,type)).find(Boolean);
}
test('published prototype keeps registration and sign-in available without a server account provider', async () => {
  const tree = await page(null);
  assert.equal(tree.props.demo,true);
  assert.equal(tree.props.storageAvailable,false);
  assert.equal(find(tree.props.profile,'auth-form').props.demo,true);
});
test('a configured provider failure does not silently replace server authentication with demo authentication', async () => {
  const tree = await page({auth:{getUser:async () => { throw Error('Temporary service issue'); }}});
  assert.equal(tree.props.demo,false);
  assert.equal(find(tree.props.profile,'auth-form').props.demo,false);
  assert.ok(tree.props.notice);
});
