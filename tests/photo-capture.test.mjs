import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../app/testresultaten/start/photo-capture.tsx', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX}}).outputText;
const flush = () => new Promise(resolve => setImmediate(resolve));

function cameraHarness(unavailable = false) {
  const slots = [];
  const effects = [];
  let cursor = 0;
  let connections = 0;
  let stops = 0;
  let draws = 0;
  const video = {videoWidth: 1200, videoHeight: 900, play: async () => {}};
  const react = {
    useRef(initial) { const i = cursor++; return slots[i] ??= {current: initial}; },
    useState(initial) { const i = cursor++; slots[i] ??= initial; return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }]; },
    useEffect(callback, deps) {
      const i = cursor++;
      const previous = slots[i];
      if (!previous || deps.some((value, index) => value !== previous.deps[index])) {
        effects.push(() => { previous?.cleanup?.(); slots[i] = {deps, cleanup: callback()}; });
      }
    },
  };
  const jsx = (type, props) => ({type, props});
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, File, Date, Promise,
    require(name) {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') return {jsx, jsxs: jsx, Fragment: 'fragment'};
      if (name === 'next/image') return {default: 'image'};
      throw new Error(name);
    },
    window: {setTimeout, clearTimeout},
    navigator: {mediaDevices: {getUserMedia: async () => {
      connections++;
      if (unavailable) throw new Error('No test camera');
      return {getTracks: () => [{stop: () => { stops++; }}]};
    }}},
    document: {createElement: () => ({getContext: () => ({drawImage: () => { draws++; }}), toBlob: callback => callback(new Blob(['test frame'])), toDataURL: () => 'data:image/jpeg;base64,dGVzdA=='})},
  });
  function nodes(tree) {
    if (!tree || typeof tree !== 'object') return [];
    return [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
  }
  return {
    render(props) {
      cursor = 0;
      const tree = exports.PhotoCapture(props);
      for (const node of nodes(tree)) if (node.type === 'video') node.props.ref.current = video;
      effects.splice(0).forEach(effect => effect());
      return nodes(tree);
    },
    cleanup() { slots.forEach(slot => slot?.cleanup?.()); },
    counts: () => ({connections, stops, draws}),
  };
}

test('capture shows a still frame, retaking restores live view, and PHOTO 2 reuses the camera', async () => {
  const env = cameraHarness();
  const props = {active: true, number: 1, photo: null, onPhoto: photo => { props.photo = photo; }};
  try {
    env.render(props); await flush();
    let ui = env.render(props);
    ui.find(node => node.props['aria-label'] === 'Take PHOTO 1').props.onClick();
    ui = env.render(props);
    assert.ok(props.photo.file instanceof File);
    assert.ok(ui.some(node => node.props.alt === 'Captured PHOTO 1'));
    ui.find(node => node.type === 'button' && String(node.props.children).includes('Retake PHOTO')).props.onClick();
    ui = env.render(props);
    assert.ok(!ui.some(node => node.props.alt === 'Captured PHOTO 1'));
    assert.equal(env.counts().stops, 0);
    props.number = 2; props.photo = null;
    ui = env.render(props); await flush();
    assert.ok(ui.some(node => node.props['aria-label'] === 'Take PHOTO 2'));
    assert.equal(env.counts().connections, 1);
    assert.equal(env.counts().draws, 1);
  } finally { env.cleanup(); }
  assert.equal(env.counts().stops, 1);
});

test('camera failure has an explicit demo confirmation without claiming a real photo', async () => {
  const env = cameraHarness(true);
  const props = {active: true, number: 1, photo: null, onPhoto: photo => { props.photo = photo; }};
  try {
    env.render(props); await flush();
    let ui = env.render(props);
    ui.find(node => node.props.children === 'Continue with a sample photo').props.onClick();
    ui = env.render(props);
    assert.equal(props.photo.file, null);
    assert.equal(props.photo.preview, null);
    assert.ok(ui.some(node => node.props.children === 'Sample PHOTO 1 selected'));
    assert.ok(!ui.some(node => node.props.alt === 'Captured PHOTO 1'));
  } finally { env.cleanup(); }
});
