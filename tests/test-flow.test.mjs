import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(file, context = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX},
  }).outputText, {exports, ...context});
  return exports;
}
const model = load('../app/testresultaten/start/test-flow-model.ts');

function flowHarness() {
  let clock = 1_800_000_000_000;
  let cursor = 0;
  let tick = () => {};
  const slots = [], effects = [];
  const jsx = (type, props) => ({type, props});
  const mocks = {
    'react/jsx-runtime': {jsx, jsxs: jsx, Fragment: 'fragment'},
    'react': {
      useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }]; },
      useRef(initial) { const i = cursor++; return slots[i] ??= {current: initial}; },
      useId() { return 'test-id'; },
      useEffect(callback, deps) {
        const i = cursor++, previous = slots[i];
        if (!previous || deps.some((value, index) => value !== previous.deps[index])) {
          effects.push(() => { previous?.cleanup?.(); slots[i] = {deps, cleanup: callback()}; });
        }
      },
    },
    'next/link': {default: 'link'},
    './photo-capture': {PhotoCapture: 'camera'},
    './test-flow-model': model,
    '../../_components/water-surface': {WaterSurface: 'water'},
    '../../_components/chlorine-result': {ChlorineResult: 'results'},
    '../../_components/simple-water-mascot': {SimpleWaterMascot: 'mascot'},
    '../../_data/chlorine-explanation': load('../app/_data/chlorine-explanation.ts'),
    './test-flow.css': {},
  };
  const {TestFlow} = load('../app/testresultaten/start/test-flow.tsx', {
    require(name) { if (name in mocks) return mocks[name]; throw new Error(name); },
    Date: {now: () => clock},
    setInterval(callback) { tick = callback; return 1; }, clearInterval() { tick = () => {}; },
    window: {scrollTo() {}}, document: {body: {setAttribute() {}, removeAttribute() {}}},
  });
  const nodes = tree => !tree || typeof tree !== 'object' ? [] : [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
  const text = node => typeof node === 'string' || typeof node === 'number' ? String(node) : [node?.props?.children].flat(Infinity).map(text).join('');
  let ui;
  const render = () => { cursor = 0; ui = nodes(TestFlow()); effects.splice(0).forEach(effect => effect()); return ui; };
  render();
  return {
    render, text,
    click(label) { const button = ui.find(node => node.type === 'button' && text(node) === label); assert.ok(button, label); button.props.onClick(); render(); },
    begin(answer = true) {
      ui.find(node => node.type === 'input' && node.props.placeholder === 'TTT-001').props.onChange({target: {value: 'QA-001'}});
      ui.find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({target: {checked: true}});
      render(); this.click('Start with my experience →'); if (!answer) return; for (const node of ui.filter(node => typeof node.type === 'function' && node.type.name === 'ExperienceSlider')) node.props.onChange(2); render(); this.click('Continue to Get ready →'); this.click('Ready · start with step 1 →');
    },
    advance(ms) { clock += ms; tick(); render(); },
    now: () => clock,
    camera: () => ui.find(node => node.type === 'camera'),
    time: () => ui.find(node => node.type?.name === 'CompactTimer')?.props.seconds,
    heading: () => text(ui.find(node => node.type === 'h1')),
  };
}

test('sample window rejects early, late and unstarted captures', () => {
  assert.equal(model.secondsRemaining(1000, 1000), 300);
  assert.equal(model.secondsRemaining(1000, 301000), 0);
  assert.equal(model.captureInTime(1000, 1000), true);
  assert.equal(model.captureInTime(1000, 300999), true);
  for (const [start, photo] of [[0, 10], [1000, 999], [1000, 301000]]) assert.equal(model.captureInTime(start, photo), false);
});

test('numbered packaging steps repeat 4–7 without restarting the shared timer; results are inline', () => {
  const flow = flowHarness(); flow.begin();
  assert.equal(flow.heading(), model.packagingSteps[0].title);
  flow.click('Tap has run for 3 seconds →');
  assert.equal(flow.time(), undefined);
  flow.click('Start the timer →');
  assert.equal(flow.time(), 300);
  flow.click('Cuvette is in the holder →');
  const doPhoto = round => {
    flow.click('Lid pressed in →');
    flow.click('Shaken for 3 seconds →');
    flow.click('Cuvette is back · continue in the app →');
    const camera = flow.camera(); assert.ok(camera); assert.equal(camera.props.number, round);
    camera.props.onPhoto({file: new File(['image'], 'photo.jpg'), preview: 'data:image/jpeg;base64,abc', time: flow.now()});
    flow.render(); flow.camera().props.onConfirm(); flow.render();
    assert.equal(flow.camera(), undefined);
  };
  doPhoto(1); flow.advance(120000);
  flow.click('Repeat steps 4–7 for PHOTO 2 →');
  assert.equal(flow.heading(), model.packagingSteps[3].title);
  assert.equal(flow.time(), 180);
  doPhoto(2); flow.advance(10000);
  flow.click('Retake PHOTO 2 →');
  assert.ok(flow.camera()); assert.equal(flow.time(), 170);
  flow.camera().props.onPhoto({file: new File(['image'], 'retake.jpg'), preview: 'data:image/jpeg;base64,abc', time: flow.now()});
  flow.render(); flow.camera().props.onConfirm(); flow.render();
  flow.click('Complete my self-test →');
  const ui = flow.render();
  assert.ok(ui.some(node => node.props.id === 'my-test-results'));
  assert.ok(ui.some(node => node.props.href === '/veelgestelde-vragen'));
  assert.ok(ui.some(node => node.type === 'results' && node.props.variant === 'presentation' && node.props.readings === undefined));
  assert.ok(!ui.some(node => node.type === 'dialog'));
});

test('expired sample closes the camera and requires fresh water starting at step 1', () => {
  const flow = flowHarness(); flow.begin();
  for (const action of ['Tap has run for 3 seconds →', 'Start the timer →', 'Cuvette is in the holder →', 'Lid pressed in →', 'Shaken for 3 seconds →', 'Cuvette is back · continue in the app →']) flow.click(action);
  assert.ok(flow.camera()); flow.advance(300000);
  assert.equal(flow.camera(), undefined);
  flow.click('Start again with fresh water →');
  assert.equal(flow.heading(), model.packagingSteps[0].title);
  assert.equal(flow.time(), undefined);
});

test('experience requires smell and habits while untasted water can stay unanswered', () => {
 const flow = flowHarness(); flow.begin(false);
 let ui = flow.render();
 assert.equal(ui.filter(node => node.type?.name === 'ExperienceSlider').length, 3);
 assert.equal(ui.find(node => node.type === 'button' && flow.text(node) === 'Continue to Get ready →').props.disabled, true);
 flow.click('Continue to Get ready →'); assert.equal(flow.heading(), 'Your experience');
 const questions = ui.filter(node => node.type?.name === 'ExperienceSlider');
 questions[1].props.onChange(2);
 ui = flow.render();
 assert.equal(ui.find(node => node.type === 'button' && flow.text(node) === 'Continue to Get ready →').props.disabled, true);
 questions[2].props.onChange(2);
 ui = flow.render();
 assert.equal(ui.find(node => node.type?.name === 'ExperienceSlider').props.value, null);
 assert.equal(ui.find(node => node.type === 'button' && flow.text(node) === 'Continue to Get ready →').props.disabled, false);
 flow.click('Continue to Get ready →'); assert.equal(flow.heading(), 'Get ready');
});

test('clock wedge drains with the same remaining seconds as the timer',()=>{
 assert.equal(model.timerWedge(0),'');
 assert.notEqual(model.timerWedge(300),model.timerWedge(150));
 assert.notEqual(model.timerWedge(150),model.timerWedge(60));
 assert.match(model.timerWedge(150),/^M16 16L16 3A13 13 0 0 1 16.000 29.000Z$/);
});
