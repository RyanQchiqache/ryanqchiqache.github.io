import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../assets/js/entrance-motion.js', import.meta.url), 'utf8');
const {entranceMotion} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
function setup(reduce=false) {
 const events={},documentEvents={};
 const media={matches:reduce,addEventListener(){}};
 globalThis.matchMedia=()=>media;
 globalThis.document={hidden:false,addEventListener:(k,v)=>documentEvents[k]=v};
 let observe;
 globalThis.IntersectionObserver=class {constructor(cb){observe=cb}observe(){}};
 const cue=entranceMotion({addEventListener:(k,v)=>events[k]=v},()=>{});
 return {cue,events,documentEvents,enter:()=>observe([{intersectionRatio:1,isIntersecting:true}])};
}
test('hover on refresh does not cancel the cue',()=>{
 const {cue,events,enter}=setup();enter();cue.tick(0);
 events.pointermove?.();cue.tick(850);assert(cue.offset>.1);
});
test('click yields control and settles',()=>{
 const {cue,events,enter}=setup();enter();cue.tick(0);cue.tick(850);events.pointerdown();
 for(let i=0;i<50;i++)cue.tick(900+i*16);
 assert.equal(cue.offset,0);
});
test('refresh while hidden starts when the tab becomes visible',()=>{
 const {cue,documentEvents,enter}=setup();document.hidden=true;enter();assert.equal(cue.tick(0),false);
 document.hidden=false;documentEvents.visibilitychange();cue.tick(100);cue.tick(950);assert(cue.offset>.1);
});
test('reduced motion stays still',()=>{
 const {cue,enter}=setup(true);enter();cue.tick(0);cue.tick(850);assert.equal(cue.offset,0);
});
