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
  (count === 2 ? 'Yellow starts on the right. Do R′ D′ R D twice.' : 'Yellow starts in front. Do R′ D′ R D four times. After two, yellow should face right.') +
  ' Finish every D, even when yellow appears on top.', ['UFR']);
const advance = action('U','Leave the lower layers alone. Turn U to bring the next twisted corner from back right to front right. Check which way yellow faces now.', ['UFR']);
const finish = action("U'",'All yellow stickers face up. Turn U′ to bring the side stickers back over their matching centers.',edges);
const insertRight = action(right,'The top sticker matches the right center. Follow the edge as U sends it left. The final three moves reunite it with the white corner on the right.');
const insertLeft = action(left,'The top sticker matches the left center. U′ sends the edge right to make space. Watch the white corner return with the edge on the left.');
const doLine = action(line,'Yellow is up at left and right. Keep the line horizontal. The opening F moves the front edge out of the top layer. Finish with F′ to restore the front.');
const doL = action(elbow,'Look down with F nearest you. The yellow arms point left and back, like 9 and 12 on a clock. Start with F, then U.');
const exchange = action(swap,'Keep the two mismatches at front and right. This exchanges them while the back and left edges stay put.', ['UF','UR']);
const cycleThree = action(cycle,'Keep the matching triple at UFR. Cycle the other three. If only one still matches, repeat from this hold.', ['UFR']);

export const flip = example('flip','Flip the cube', ['D'],
  action('x2','Roll the entire cube half a turn around the right–left axis. White stays intact underneath so you can work from above.'));

const cross = lesson('lbl1','White cross','Match four side centers',null,'whiteCross',
  "Hold white on top. Find a piece with two stickers, one white. Its other color tells you where it belongs. A white–blue edge goes between the white and blue centers, even when blue is behind the cube.\n\nStart with an easy edge. If white faces down, turn the bottom until the side sticker lines up with its center. Turn that face halfway to lift the edge. If white faces sideways, look for a way to bring it through the middle first.\n\nAfter each lift, check the edges you already placed. A move that opens a solved side often needs a return turn to close it.",
  "A white plus can hide a swap. Look at the top middle sticker on each side. If two neighbors are wrong, hold those sides at front and right for the swap example.",[
    example('middleEdge','Middle edge → top',['UR'],action('R','Look between front and right (FR). The side color already matches the right center. A clockwise R lifts white from the front to the top.')),
    example('bottomEdge','White underneath',['UF'],action('F2','Check the bottom edge of the front face (DF). Its side color already matches the center. Turn F twice to bring white all the way up.')),
    example('sideEdge','White sideways',['UR'],action("F' R F","Here F2 would leave white facing you. Use F′ to move the edge to front right, R to lift it and F to return the displaced front edge.")),
    example('flippedEdge','Flipped in place',['UF'],action("F U' R U",'The colors belong at UF but white faces you. F moves the edge out, U′ brings its slot to the right, and R lifts it. Undo the top turn with U.')),
    example('wrongSide','Wrong side centers',['UF','UR'],action("R' U' R U R'",'Compare each side sticker with the neighboring center. Front belongs on the right and right belongs in front. Watch the other two spokes return as the pair trades places.'))
  ]);

const front = action("F D F'",'White faces you at the lower front right (DFR). F moves the target slot down. D brings the corner into it, and F′ lifts it back with the cross edge.');
const side = action("R' D' R",'White faces right at the lower front right (DFR). R′ lowers the target slot. D′ slides in the corner and R restores the right side.');
const first = lesson('lbl2','White corners','Finish the first layer','whiteCross','firstLayer',
  "Keep white on top. Choose a lower corner with a white sticker. Read its two other colors and find those side centers. Turn the whole cube until they face front and right. Their shared upper corner is the destination, UFR.\n\nTurn the bottom layer until the piece is directly below that spot at DFR. Now look for white. If it faces you, begin with F. If it faces right, begin with R′. If it points down, use the longer sequence to turn it sideways first.\n\nTry the lower corners first. Filling a slot can push a misplaced white corner down where you can reach it.",
  "A corner can show white on top and still belong elsewhere. Compare both side colors with their centers. If the colors belong here but white faces sideways, use the twisted case.",[
    example('front','White on front',['UFR'],front),
    example('right','White on right',['UFR'],side),
    example('down','White underneath',['UFR'],action("R' D R F D2 F'",'White points down. Watch R′ D R turn the corner sideways. The D2 in the second half brings it across the bottom before F′ lifts it into place.')),
    example('wrongCorner','Wrong upper slot',['UFR'],
      action("F D F'",'Replace the misplaced UFR corner with the one beneath it. Find the displaced piece at DBR.', ['DBR']),
      action('y','Turn the whole cube so the back-right slot becomes front right.'),side),
    example('twisted','Twisted in place',['UFR'],action("R' D R",'The colors belong here. Drop the corner so white faces front.'),front)
  ]);

const middle = lesson('lbl3','Middle layer','Fill four side slots','flipped','twoLayers',
  "Keep yellow up and white underneath. Scan the four edges around the yellow center. Pick one without yellow. Both its colors belong on the sides, so it must go in the middle layer.\n\nTurn U until the edge’s side sticker matches the center below it. Face that center. The matching stickers form a short vertical line. Read the sticker on top to decide which way the edge goes.\n\nFor example, if green faces you and red is on top, find the red center. If it is on your right, use the right insertion. The first move takes the edge away from its destination to make room for the white corner to move out and back.",
  "If all four top edges contain yellow, inspect the middle row. Put a spare edge into an incorrect slot to release its occupant. Find the released edge on top and align it again before inserting it.",[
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
  "Look down on the yellow center with the front face nearest you. Check the four squares that touch the center along an edge. Cover the corners with your fingers if they make the pattern hard to see.\n\nNo yellow edges gives a dot. Two neighbors make an L. Turn U until its arms point left and away from you. Two opposite edges make a line. Hold it across the cube from left to right.\n\nFour yellow edges already make the cross. Leave any mismatched side colors for the next lesson. The two lower rows on every side should still be complete.",
  "Count again if you see one or three yellow edges. Check the lower two layers and exclude the corners. With those layers solved, legal turns can only leave zero, two or four edges facing up.",[
    example('dot','Dot → line',edges,action(elbow,'Ignore any yellow corners. The center stands alone. Use the L sequence once, then pause to see which way the new line runs.'),action('U','Yellow now runs from front to back. Turn U a quarter turn so the line runs left to right.'),doLine),
    example('elbow','Back-left L',edges,doL),
    example('line','Horizontal line',edges,doLine),
    example('crossReady','Cross complete',edges)
  ]);

const permutation = lesson('lbl5','Last layer edge permutation','Match the yellow cross','yellowCross','edgesPlaced',
  "Keep yellow on top and look at the side sticker of each yellow edge. Compare it with the center directly below. A match means that edge is home. Inspect the back and left sides too.\n\nIf fewer than two match, turn U a quarter turn and count again. Stop at two or four matches. Four means you can skip this stage. With two, find the two edges that still need to trade places.\n\nFor neighbors, rotate the whole cube until the wrong edges face front and right. For opposites, hold them at left and right for this example. After the first exchange, check all four sides again before deciding how to hold the next pair.",
  "U moves the edges past the centers. A whole-cube y turn carries centers and edges together. Use U to find matches and y to bring the wrong pair into view without losing those matches.",[
    example('adjacent','Adjacent swap',['UF','UR'],exchange),
    example('opposite','Opposite swap',['UF','UR'],
      action(swap,'With mismatches on left and right, exchange front and right first. Now count the matches again.', ['UF','UL']),
      action('U','Only one edge matches. Turn U once to get two neighboring mismatches at right and back.', ['UR','UB']),
      action('y','Turn the whole cube to bring those two edges to front and right.', ['UF','UR']),exchange),
    example('aligned','All edges aligned',edges)
  ]);

const positions = lesson('lbl6','Last layer corner permutation','Match color triples','edgesPlaced','cornersPlaced',
  "A corner is in the right place when its three colors match the three centers around it. For example, yellow, blue and red belong where those faces meet, even if yellow points sideways. Check all four corners this way.\n\nIf none match, run the cycle once from any side and check again. If one matches, rotate the whole cube around the vertical axis to put it at upper front right (UFR). This corner stays in place while the other three change places.\n\nCheck again after one cycle. If only that same corner matches, repeat from the same hold. Once all four triples match, leave any twists for the last step.",
  "Turning only U to bring the matching corner forward moves the solved edges too. If you count two or three correct corners, recheck those edges and compare each corner’s full set of colors.",[
    example('one','One correct',corners,action('y','Bring the matching back-right corner to the front right. Keep yellow up.', ['UFR']),cycleThree),
    example('none','None correct',corners,
      action(cycle,'Start from any side. Cycle three corners to create a match at the back right in this example.'),
      action('y','Bring that match to the front right.', ['UFR']),cycleThree),
    example('placed','All in place',corners)
  ]);

const orientation = lesson('lbl7','Last layer corner orientation','Finish each twist','cornersPlaced','solved',
  "Start with a twisted corner at upper front right (UFR). Remember the color of the front center. Keep that center facing you until the solve is finished.\n\nOne repetition is R′ D′ R D. When yellow faces right, do two repetitions. When it faces front, do four. In the front case, pause after two and look again. Yellow now faces right, so the last two repetitions are the case you already know.\n\nOnce yellow points up, turn only U, U′ or U2 to bring another twisted corner to UFR. Skip corners that already face up. When all four are upright, turn the top until the side rows line up.",
  "The lower layers can look scrambled halfway through. Leave them alone. Finish the last D of every repetition, even if yellow appears on top one move early. Turning the whole cube between corners prevents the later moves from restoring the same pieces.",[
    example('two','Right · 2 repeats',['UFR'],twist(2),advance,twist(4),finish),
    example('four','Front · 4 repeats',['UFR'],twist(4),advance,twist(2),finish)
  ]);
export const lessons = [cross,first,middle,yellow,permutation,positions,orientation];

// Build a single route backwards from solved. Each boundary doubles as a
// partially solved background for independent practice in the preceding stage.
const around = (id,title,slot,steps) => example(id,title,[slot],...steps.flatMap((step,i) => {
  const insert = {...step,targets:[slot]};
  return i ? [action('y','Turn the whole cube like a U turn. The right center becomes the new front. Check that the upper center stays the same.',[slot]),insert] : [insert];
}));
const lift = action('F2','Look below the front center. The side sticker matches it and white faces down. F2 lifts this edge without moving the other three upper edges.', ['UF']);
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

const checkpoints = {
  whiteCross: 'Trace each white edge over the rim. Each side sticker should match the center below. Leave the four corners for the next step.',
  firstLayer: 'Look for a solid white face and a matching row of three across the top of every side. Keep this layer together for the flip.',
  flipped: 'Yellow is now on top. Check the white underside and the bottom row on each side. The old back center is now in front.',
  twoLayers: 'Inspect all four sides. The middle and bottom rows should match each center, and the underside should still be white.',
  yellowCross: 'Look for yellow at the center and all four edge positions. Ignore the corners. Check that the lower two layers are intact.',
  edgesPlaced: 'Follow the yellow cross over each rim. All four side stickers should match their centers. The corners can still be out of place.',
  cornersPlaced: 'Check all four corner triples against their centers. A sideways yellow sticker is fine. Remember which corners need twisting.',
  solved: 'Check the six faces in the cube net. Each should be one solid color, including the white face underneath.'
};

// Resolve spatial targets to permanent piece IDs at each action boundary.
export function timeline({start,example,end,lesson}) {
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
  frames.push({hold:centers(c),instruction:(example.moves.length ? '' : 'No moves needed. ') + checkpoints[example===flip ? 'flipped' : lesson.goal],ids:example.targets.map(slot=>at(c,slot).id),slots:example.targets,signature:c.signature()});
  return frames;
}
