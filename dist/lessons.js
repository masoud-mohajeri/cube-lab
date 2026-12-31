import {Cube, parse, invert} from './model.js';
import {edges, corners, at, centers} from './orientation.js';

const lesson = (id,title,subtitle,prerequisite,goal,desc,mistake,cases) => ({
  id, title, subtitle, prerequisite, goal, desc, mistake, cases,
  upper: ['whiteCross','firstLayer'].includes(goal) ? 'D' : 'U',
  lower: ['whiteCross','firstLayer'].includes(goal) ? 'U' : 'D'
});
// Action targets are measured at the end of that action. Otherwise follow
// the case target to its final destination, even through an extraction.
const action = (moves, instruction, targets) => ({moves:parse(moves), instruction, targets});
const example = (id,title,targets,...actions) => ({
  id, title, targets, actions, moves:actions.flatMap(a => a.moves)
});
const right = "U R U' R' U' F' U F";
const left = "U' L' U L U F U' F'";
const elbow = "F U R U' R' F'";
const line = "F R U R' U' F'";
const swap = "U R U R' U R U2 R'";
const cycle = "U R U' L' U R' U' L";
const twice = "R' D' R D R' D' R D";
const twist = count => action(Array(count/2).fill(twice).join(' '),
  (count === 2 ? 'Yellow faces right. Repeat twice.' : 'Yellow faces front. Repeat four times.') +
  ' Finish every D, even when yellow appears on top.', ['UFR']);
const advance = action('U','Turn only the top. Bring the back-right corner forward.', ['UFR']);
const finish = action("U'",'Realign the upper row with the centers.',edges);
const insertRight = action(right,'The top color matches the right center. Push the edge left first, then open and restore the right slot.');
const insertLeft = action(left,'The top color matches the left center. Push the edge right first, then open and restore the left slot.');
const doLine = action(line,'Hold the stripe left to right (UL and UR). Flip the remaining pair.');
const doL = action(elbow,'Looking down with F nearest you, point the two arms left and back (UL and UB).');
const exchange = action(swap,'Keep the two mismatches at front and right. This exchanges them while the back and left edges stay put.', ['UF','UR']);
const cycleThree = action(cycle,'Keep the matching triple at UFR. Cycle the other three. If only one still matches, repeat from this hold.', ['UFR']);

export const flip = example('flip','Flip the cube', ['D'],
  action('x2','Roll the entire cube half a turn around the right–left axis. White stays intact underneath so you can work from above.'));

const cross = lesson('lbl1','White cross','Match four side centers',null,'whiteCross',
  'Hold white up. Pick a white edge and use its other color to find its side center. Build one spoke at a time. Check all four side matches before moving on.',
  'A white plus can hide mismatched sides. Inspect the top middle sticker on every side.',[
    example('middleEdge','Middle edge → top',['UR'],action('R','White faces front at FR. Lift it with the right face.')),
    example('bottomEdge','White underneath',['UF'],action('F2','Line up DF with the front center using D if needed. A half turn lifts white from below.')),
    example('sideEdge','White sideways',['UR'],action("F' R F","White faces front at DF. Move it into the middle, lift it on the right and restore the front.")),
    example('flippedEdge','Flipped in place',['UF'],action("F U' R U",'Roll the edge out. Bring the vacant slot to the right, lift the edge and restore the top.')),
    example('wrongSide','Wrong side centers',['UF','UR'],action("R' U' R U R'",'White is up on both edges. Exchange front and right without losing the other spokes.'))
  ]);

const front = action("F D F'",'White faces front on DFR. Open the front, bring the corner across and close the front.');
const side = action("R' D' R",'White faces right on DFR. Open the right side, slide the corner in and restore the cross.');
const first = lesson('lbl2','White corners','Finish the first layer','whiteCross','firstLayer',
  'Find the three centers matching a white corner. Hold their intersection at upper front right (UFR). Turn D to put the corner directly below it at DFR. Choose by the direction of white.',
  'Check the full side rows. Inserting a lower corner can free a misplaced upper one.',[
    example('front','White on front',['UFR'],front),
    example('right','White on right',['UFR'],side),
    example('down','White underneath',['UFR'],action("R' D R F D2 F'",'White points down. Tip the corner sideways before inserting it from the front.')),
    example('wrongCorner','Wrong upper slot',['UFR'],
      action("F D F'",'Replace the misplaced UFR corner with the one beneath it. Find the displaced piece at DBR.', ['DBR']),
      action('y','Turn the whole cube so the back-right slot becomes front right.'),side),
    example('twisted','Twisted in place',['UFR'],action("R' D R",'The colors belong here. Drop the corner so white faces front.'),front)
  ]);

const middle = lesson('lbl3','Middle layer','Fill four side slots','flipped','twoLayers',
  'Find a top edge without yellow. Turn U until its side sticker matches the center beneath it. Face that side. Read the upper sticker to choose left or right.',
  'If every top edge contains yellow, insert a spare edge to release a trapped one. Restore the white layer after each insertion.',[
    example('rightInsert','Insert right →',['FR'],insertRight),
    example('leftInsert','← Insert left',['FL'],insertLeft),
    example('trapped','Wrong middle slot',['FL'],
      action(right,'Insert the aligned edge on the right. It pushes the trapped FR edge up to UB.'),
      action('U2','Bring the released edge to UF. Check its side against the front center.'),insertLeft),
    example('flippedMiddle','Flipped edge',['FR'],
      action(right,'Use a spare top edge to push the reversed FR edge up to UB.'),
      action('U2','Bring the released edge forward. Its upper sticker now matches the right center.'),insertRight)
  ]);

const yellow = lesson('lbl4','Yellow cross','Turn four edges upward','twoLayers','yellowCross',
  'Count only yellow edges facing up. Ignore corners and side matches. Turn U to line up the pattern before starting.',
  'One or three yellow edges with two solved layers is impossible by legal turns. Recheck the lower layers and the count.',[
    example('dot','Dot → line',edges,action(elbow,'No yellow edges face up. Start from any side and look for a stripe.'),action('U','Turn the vertical stripe horizontal.'),doLine),
    example('elbow','Back-left L',edges,doL),
    example('line','Horizontal line',edges,doLine),
    example('crossReady','Cross complete',edges)
  ]);

const permutation = lesson('lbl5','Last layer edge permutation','Match the yellow cross','yellowCross','edgesPlaced',
  'Turn U one quarter at a time. Compare each upper edge with its side center until two or four match. With four matches, skip this step.',
  'After finding a pair, turn the whole cube to set your grip. A U turn changes the matches.',[
    example('adjacent','Adjacent swap',['UF','UR'],exchange),
    example('opposite','Opposite swap',['UF','UR'],
      action(swap,'With mismatches on left and right, exchange front and right first. Now count the matches again.', ['UF','UL']),
      action('U','Only one edge matches. Turn U once to get two neighboring mismatches at right and back.', ['UR','UB']),
      action('y','Turn the whole cube to bring those two edges to front and right.', ['UF','UR']),exchange),
    example('aligned','All edges aligned',edges)
  ]);

const positions = lesson('lbl6','Last layer corner permutation','Match color triples','edgesPlaced','cornersPlaced',
  'Check whether each corner has the three colors of its surrounding centers, in any order. A twisted corner can be in the right place. Four matches means move on.',
  'Use a whole-cube y turn to bring a match to UFR. Turning U displaces the edges. Two or three matches are impossible with the previous stages complete.',[
    example('one','One correct',corners,action('y','Bring the matching back-right corner to the front right. Keep yellow up.', ['UFR']),cycleThree),
    example('none','None correct',corners,
      action(cycle,'Start from any side. Cycle three corners to create a match at the back right in this example.'),
      action('y','Bring that match to the front right.', ['UFR']),cycleThree),
    example('placed','All in place',corners)
  ]);

const orientation = lesson('lbl7','Last layer corner orientation','Finish each twist','cornersPlaced','solved',
  "Keep the same front center throughout. At UFR repeat R′ D′ R D twice for yellow on the right or four times for yellow in front. Lower layers will look scrambled temporarily.",
  'Finish each group of four moves. Use only U turns between corners, skipping upright ones. Never turn the whole cube. Align the top at the end.',[
    example('two','Right · 2 repeats',['UFR'],twist(2),advance,twist(4),finish),
    example('four','Front · 4 repeats',['UFR'],twist(4),advance,twist(2),finish)
  ]);
export const lessons = [cross,first,middle,yellow,permutation,positions,orientation];

// Build a single route backwards from solved. Each boundary doubles as a
// partially solved background for independent practice in the preceding stage.
const around = (id,title,slot,steps) => example(id,title,[slot],...steps.flatMap((step,i) => {
  const insert = {...step,targets:[slot]};
  return i ? [action('y','Rotate the entire cube. Bring the next slot forward.',[slot]),insert] : [insert];
}));
const lift = action('F2','The lower edge matches the front center. Lift it half a turn.', ['UF']);
const route = [
  around('spokes','Four aligned lifts','UF',[lift,lift,lift,lift]),
  around('row','Four white corners','UFR',[front,side,front,side]),
  around('belt','Four middle edges','FR',[insertRight,insertRight,insertRight,insertRight]),
  yellow.cases[0], permutation.cases[1], positions.cases[1], orientation.cases[0]
];
export function guidedStart() {
  const cube = new Cube();
  const entries = [];
  for (let i=route.length-1; i>=0; i--) {
    const example = route[i], lesson = lessons[i];
    const end = cube.copy();
    cube.apply(invert(example.moves));
    const start = cube.copy();
    entries.unshift({lesson,example,start,end});
    if (lesson === middle) cube.apply(invert(flip.moves));
  }
  return entries;
}

export function practice(lesson,example,realistic) {
  const end = realistic ? guidedStart()[lessons.indexOf(lesson)].end : new Cube().apply(lesson.upper === 'D' ? 'x2' : '');
  const start = end.copy().apply(invert(example.moves));
  return {lesson,example,start,end};
}

// Resolve spatial targets to permanent piece IDs at each action boundary.
export function timeline({start,example,end}) {
  const c = start.copy();
  const frames = [];
  for (const step of example.actions) {
    const slots = step.targets || example.targets;
    const targetState = step.targets ? c.copy().apply(step.moves) : end;
    const ids = slots.map(slot => at(targetState,slot).id);
    for (const move of step.moves) {
      frames.push({hold:centers(c),instruction:step.instruction,ids,slots,signature:c.signature()});
      c.turn(move);
    }
  }
  frames.push({hold:centers(c),instruction:example.moves.length ? 'Check the result against the goal.' : 'Already complete. Inspect the matches and continue.',ids:example.targets.map(slot=>at(c,slot).id),slots:example.targets,signature:c.signature()});
  return frames;
}
