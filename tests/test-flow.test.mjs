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
    '../../_components/results-next-steps': {ResultsNextSteps: 'next-steps'},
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
  const text = node => node == null || typeof node === 'boolean' ? '' : typeof node === 'string' || typeof node === 'number' ? String(node) : [node?.props?.children].flat(Infinity).map(text).join('');
  let ui;
  const render = () => { cursor = 0; ui = nodes(TestFlow()); effects.splice(0).forEach(effect => effect()); return ui; };
  render();
  return {
    render, text,
    click(label) { const button = ui.find(node => node.type === 'button' && (text(node) === label || node.props['aria-label'] === label)); assert.ok(button, label); button.props.onClick(); render(); },
    begin(answer = true) {
      ui.find(node => node.type === 'input' && node.props.placeholder === 'TTT-001').props.onChange({target: {value: 'QA-001'}});
      ui.find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({target: {checked: true}});
      render(); this.click('Start with my experience →'); if (!answer) return; for (const node of ui.filter(node => typeof node.type === 'function' && node.type.name === 'ExperienceSlider')) node.props.onChange(2); render(); this.click('Continue to Get ready →'); this.click('Ready · go to my test →');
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

function confirmPhoto(flow, number, preview = 'data:image/jpeg;base64,abc') {
 flow.click('PHOTO ' + number);
 const camera = flow.camera(); assert.ok(camera); assert.equal(camera.props.number, number);
 camera.props.onPhoto({file: preview ? new File(['image'], 'photo.jpg') : null, preview, time: flow.now()});
 flow.render(); flow.camera().props.onConfirm(); flow.render(); assert.equal(flow.camera(), undefined);
}

test('timer unlocks photo 1, confirmation unlocks photo 2, both share one window', () => {
 const flow=flowHarness();flow.begin();
 assert.equal(flow.heading(),'Follow your kit.');assert.equal(flow.time(),undefined);
 let ui=flow.render();assert.equal(ui.find(n=>n.type==='button'&&flow.text(n)==='PHOTO 1').props.disabled,true);
 assert.ok(!ui.some(n=>n.type==='button'&&flow.text(n)==='PHOTO 2'));
 flow.click('PHOTO 1');assert.equal(flow.camera(),undefined);
 flow.click('Start 5-minute timer');assert.equal(flow.time(),300);
 flow.advance(120000);confirmPhoto(flow,1);assert.equal(flow.time(),180);
 flow.advance(60000);confirmPhoto(flow,2);assert.equal(flow.time(),120);
 flow.advance(10000);assert.equal(flow.time(),120);
 flow.click('Retake PHOTO 2 →');assert.equal(flow.time(),110);
 flow.camera().props.onPhoto({file:new File(['image'],'retake.jpg'),preview:'data:image/jpeg;base64,new',time:flow.now()});
 flow.render();flow.camera().props.onConfirm();flow.render();
 flow.click('Complete my self-test →');ui=flow.render();
 assert.ok(ui.some(n=>n.props.id==='my-test-results'));
 assert.ok(ui.some(n=>n.type==='results'&&n.props.variant==='presentation'&&n.props.experience.smell===2));
 assert.ok(ui.some(n=>n.type==='next-steps'));
});

test('an unconfirmed frame does not unlock photo 2; cancelling a retake preserves completed photos',()=>{
 const flow=flowHarness();flow.begin();flow.click('Start 5-minute timer');flow.click('PHOTO 1');
 flow.camera().props.onPhoto({file:new File(['image'],'draft.jpg'),preview:'draft',time:flow.now()});
 let ui=flow.render();assert.ok(!ui.some(n=>n.type==='button'&&flow.text(n)==='PHOTO 2'));
 flow.camera().props.onClose();flow.render();assert.ok(!flow.render().some(n=>n.props.role==='status'));
 confirmPhoto(flow,1);confirmPhoto(flow,2);flow.click('Retake PHOTO 1 →');flow.camera().props.onClose();
 flow.render();flow.click('Complete my self-test →');assert.equal(flow.heading(),'Thank you');
});

test('confirming a replacement first photo invalidates the second without resetting the timer',()=>{
 const flow=flowHarness();flow.begin();flow.click('Start 5-minute timer');confirmPhoto(flow,1);confirmPhoto(flow,2);flow.advance(30000);
 flow.click('Retake PHOTO 1 →');flow.camera().props.onPhoto({file:new File(['new'],'new.jpg'),preview:'new',time:flow.now()});
 flow.render();flow.camera().props.onConfirm();const ui=flow.render();
 assert.equal(flow.time(),270);assert.ok(ui.some(n=>n.type==='button'&&flow.text(n)==='PHOTO 2'));
 assert.ok(!ui.some(n=>n.type==='button'&&flow.text(n)==='Complete my self-test →'));
});

test('expiry closes an incomplete camera and restart requires a new timer action',()=>{
 const flow=flowHarness();flow.begin();flow.click('Start 5-minute timer');flow.click('PHOTO 1');flow.advance(300000);
 assert.equal(flow.camera(),undefined);assert.ok(flow.render().some(n=>n.props.role==='alert'));
 flow.click('Start again with fresh water →');assert.equal(flow.time(),undefined);assert.equal(flow.heading(),'Follow your kit.');
 flow.click('PHOTO 1');assert.equal(flow.camera(),undefined);flow.click('Start 5-minute timer');assert.equal(flow.time(),300);
});

test('a second frame captured in time may be reviewed after expiry; late frames are rejected',()=>{
 const flow=flowHarness();flow.begin();flow.click('Start 5-minute timer');confirmPhoto(flow,1);flow.advance(299000);flow.click('PHOTO 2');
 flow.camera().props.onPhoto({file:new File(['image'],'second.jpg'),preview:'valid',time:flow.now()});flow.render();flow.advance(3000);
 assert.ok(flow.camera());flow.camera().props.onConfirm();flow.render();assert.equal(flow.time(),1);
 flow.click('Complete my self-test →');assert.equal(flow.heading(),'Thank you');
 const late=flowHarness();late.begin();late.click('Start 5-minute timer');confirmPhoto(late,1);late.click('PHOTO 2');
 const camera=late.camera();late.advance(300000);camera.props.onPhoto({file:new File(['image'],'late.jpg'),preview:'late',time:late.now()});late.render();
 assert.equal(late.camera(),undefined);assert.ok(!late.render().some(n=>n.type==='button'&&late.text(n)==='Complete my self-test →'));
});

test('a camera skip is explicit and never presented as a completed photograph',()=>{
 const flow=flowHarness();flow.begin();flow.click('Start 5-minute timer');flow.click('PHOTO 1');
 const camera=flow.camera(),skipped={file:null,preview:null,time:flow.now()};camera.props.onPhoto(skipped);camera.props.onConfirm(skipped);
 const ui=flow.render();assert.ok(ui.some(n=>n.props.role==='status'&&flow.text(n)==='PHOTO 1Skipped'));
 assert.ok(ui.some(n=>n.type==='button'&&flow.text(n)==='PHOTO 2'));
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
