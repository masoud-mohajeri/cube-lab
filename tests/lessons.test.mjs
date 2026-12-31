import test from 'node:test';
import assert from 'node:assert/strict';
import {Cube} from '../dist/model.js';
import {lessons, practice, guidedStart, flip, timeline} from '../dist/lessons.js';
import {at, aligned, placed, centers, edges, corners, goalMet, sticker, slotOf} from '../dist/orientation.js';

test('clockwise as seen looking at each face',()=>{
  for(const [move,from,to] of [
    ['U','UF','UL'],['D','DF','DR'],['R','FR','UR'],['L','FL','DL'],
    ['F','UF','FR'],['B','UB','BL']
  ]){
    const c=new Cube(), piece=at(c,from);
    c.turn(move);
    assert.equal(slotOf(piece),to,move);
  }
});
test('center orientation follows the cube and goals require the lesson hold',()=>{
  for(const [turn,top,front] of [['x','F','D'],['y','U','R'],['z','L','F']]){
    const c=new Cube().turn(turn);
    assert.equal(centers(c).U,top);
    assert.equal(centers(c).F,front);
    assert.ok(c.isSolved());
  }
  const c=new Cube().apply('y2');
  assert.ok(!goalMet(c,'whiteCross'));
  assert.ok(goalMet(c,'solved'));
  c.apply("x2 y'");
  assert.ok(goalMet(c,'firstLayer'));
  assert.ok(!goalMet(c,'twoLayers'));
  c.turn('U');
  assert.ok(!goalMet(c,'whiteCross'));
  assert.ok(!goalMet(c,'firstLayer'));
});

const up = c => edges.filter(s=>sticker(at(c,s),'U')==='U');
const wrong = c => edges.filter(s=>!aligned(at(c,s),centers(c)));
const correct = c => corners.filter(s=>placed(at(c,s),centers(c)));
function checkPattern(id,c,frame){
  const target=c.pieces.find(p=>p.id===frame.ids[0]);
  const source=(slot,face,color='D')=>{
    assert.equal(slotOf(target),slot);
    assert.equal(sticker(target,face),color);
  };
  const match=face=>assert.equal(sticker(target,face),centers(c)[face]);
  switch(id){
    case 'middleEdge': return source('FR','F');
    case 'bottomEdge': source('DF','D');return match('F');
    case 'sideEdge': return source('DF','F');
    case 'flippedEdge': source('UF','F');return assert.ok(placed(target,centers(c)));
    case 'wrongSide':
      assert.ok(edges.every(s=>sticker(at(c,s),'U')==='D'));
      return assert.deepEqual(wrong(c),['UF','UR']);
    case 'front':return source('DFR','F');
    case 'right':return source('DFR','R');
    case 'down':return source('DFR','D');
    case 'wrongCorner':source('UFR','U');return assert.ok(!placed(target,centers(c)));
    case 'twisted':source('UFR','F');return assert.ok(placed(target,centers(c)));
    case 'rightInsert':case 'leftInsert':
      match('F');return source('UF','U',centers(c)[id==='rightInsert'?'R':'L']);
    case 'trapped':case 'flippedMiddle':
      assert.equal(slotOf(target),'FR');
      assert.equal(placed(target,centers(c)),id==='flippedMiddle');
      return assert.ok(!aligned(target,centers(c)));
    case 'dot':return assert.deepEqual(up(c),[]);
    case 'elbow':return assert.deepEqual(up(c),['UB','UL']);
    case 'line':return assert.deepEqual(up(c),['UR','UL']);
    case 'crossReady':return assert.deepEqual(up(c),edges);
    case 'adjacent':return assert.deepEqual(wrong(c),['UF','UR']);
    case 'opposite':return assert.deepEqual(wrong(c),['UR','UL']);
    case 'aligned':return assert.deepEqual(wrong(c),[]);
    case 'none':return assert.deepEqual(correct(c),[]);
    case 'one':return assert.deepEqual(correct(c),['UBR']);
    case 'placed':return assert.deepEqual(correct(c),corners);
    case 'two':return source('UFR','R','U');
    case 'four':return source('UFR','F','U');
    default:assert.fail(id);
  }
}
for(const lesson of lessons)for(const example of lesson.cases){
  test(lesson.title+' / '+example.title,()=>{
    for(const realistic of [false,true]){
      const entry=practice(lesson,example,realistic),c=entry.start.copy(),frames=timeline(entry);
      assert.equal(c.signature(),practice(lesson,example,realistic).start.signature());
      assert.equal(centers(c).U,lesson.upper);
      assert.equal(centers(c).D,lesson.lower);
      if(lesson.prerequisite)assert.ok(goalMet(c,lesson.prerequisite));
      assert.equal(goalMet(c,lesson.goal),!example.moves.length);
      checkPattern(example.id,c,frames[0]);
      let offset=0;
      for(const [i,step] of example.actions.entries()){
        c.apply(step.moves);
        offset+=step.moves.length;
        assert.equal(frames[offset].signature,c.signature());
        if(lesson.prerequisite&&lesson.goal!=='solved')assert.ok(goalMet(c,lesson.prerequisite));
        if(example.id==='dot')assert.deepEqual(up(c),[['UF','UB'],['UR','UL'],edges][i]);
        if(example.id==='opposite')assert.deepEqual(wrong(c),[['UF','UR','UL'],['UR','UB'],['UF','UR'],[]][i]);
        if(example.id==='none'&&i<2)assert.deepEqual(correct(c),[i?'UFR':'UBR']);
        if(example.id==='one'&&!i)assert.deepEqual(correct(c),['UFR']);
        if(['wrongCorner','twisted','trapped','flippedMiddle'].includes(example.id)&&offset<example.moves.length){
          const p=c.pieces.find(x=>x.id===frames[0].ids[0]);
          const slots={wrongCorner:['DBR','DFR'],twisted:['DFR'],trapped:['UB','UF'],flippedMiddle:['UB','UF']};
          assert.equal(slotOf(p),slots[example.id][i]);
        }
        if(lesson.goal==='solved'){
          assert.deepEqual(centers(c),centers(entry.start));
          if(i===0||i===2){
            assert.equal(sticker(at(c,'UFR'),'U'),'U');
            assert.equal(goalMet(c,'twoLayers'),i===2);
          }
          if(i===1)assert.equal(sticker(at(c,'UFR'),example.id==='two'?'F':'R'),'U');
        }
      }
      assert.ok(goalMet(c,lesson.goal));
      assert.equal(c.signature(),entry.end.signature());
    }
  });
}
test('continuous guided solve with an explicit flip',()=>{
  const route=guidedStart(),c=route[0].start.copy();
  assert.equal(route.length,7);
  assert.ok(!c.isSolved());
  for(const [i,entry] of route.entries()){
    if(i===2){
      const white=at(c,'U');
      c.apply(flip.moves);
      assert.equal(at(c,'D'),white);
    }
    assert.equal(c.signature(),entry.start.signature());
    if(i)assert.ok(goalMet(c,entry.lesson.prerequisite));
    assert.ok(!goalMet(c,entry.lesson.goal));
    c.apply(entry.example.moves);
    assert.ok(goalMet(c,entry.lesson.goal));
  }
  assert.ok(c.isSolved());
});
