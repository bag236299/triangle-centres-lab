/* build-data.js — all the words of the "Build it" tab. Change text here, not in build.js.
   task: t = title, do = what to do, check = which geometric test build.js runs (see build.js CHECK),
         ok(n) = why it is right (n = measured numbers), hint = [1 idea, 2 which tool]; hint 3 = ghost line drawn by build.js,
         input = 'ratio' (text box) or 'choice' (buttons, opts). live(L) = rows for the "Live numbers" box. */
(function () {
  const f2 = n => n.toFixed(2), f1 = n => n.toFixed(1);
  const v = s => `<i class="v">${s}</i>`;
  const b = s => `<b>${s}</b>`;

  TL.BUILD = {
    ui: {
      title: 'Build it yourself',
      lead: 'Use a ruler, compass, protractor and set square, like on paper. The board checks every step while you draw and tells you <b>why</b> it is right.',
      challenge: 'Challenge',
      chooseTri: 'Drag A, B or C to choose your triangle, then press Start.',
      chalIntro: 'A random triangle appears. Build all four centres as fast as you can. Score = correct steps − hints used.',
      presets: { acute: 'Acute', right: 'Right', obtuse: 'Obtuse' },
      start: 'Start building',
      startChal: 'Start the challenge',
      newTri: 'New triangle',
      task: 'Your task',
      steps: 'Steps',
      live: 'Live numbers',
      why: 'Why does it work?',
      hint: k => `Hint ${k} of 3`,
      noHints: 'Hints are hidden. Press Hints (H) to show them.',
      ghost: 'The dashed shape shows where it goes. Now draw it yourself with the tools.',
      check: 'Check',
      answer: 'Your answer',
      again: 'Build again',
      next: 'Next construction →',
      toLesson: 'Back to the lesson',
      stepOf: (k, n) => `Step ${k} of ${n}`,
      finished: 'Construction finished!',
      allFour: 'You have built all four constructions. The Build it tab now has a ✓.',
      notNow: t => `That stays on the board. Your task now: <b>${t}</b>`,
      reopened: 'You removed part of your construction, so this step is open again.',
      locked: 'The triangle is fixed while you build. Press <b>New triangle</b> to change it.',
      cleared: 'Board cleared. Your triangle stays.',
      time: 'Time',
      score: 'Score',
      hintsUsed: 'Hints used',
      best: n => `Best score: ${n}`,
      chalDone: (s, n, t) => `Challenge done in ${t}! Score ${s} of ${n}.`,
      newBest: 'New best score!',
      kind: { acute: 'Acute triangle', right: 'Right triangle', obtuse: 'Obtuse triangle', equilateral: 'Equilateral triangle' },
      sides: 'Sides',
      angles: 'Angles',
      read: { len: 'Length', rad: 'Radius', ang: 'Angle', parts: 'The two parts', perp: 'Angle with the side' },
      pointer: 'Move the pointer over the board to see numbers.',
      boardLabel: 'Drawing board with triangle ABC',
      toolbar: 'Drawing tools',
      keys: 'Keys: P point · R ruler · C compass · F fold · A protractor · S set square · M measure · E eraser · Ctrl+Z undo · Ctrl+Y redo · H hints · Esc cancel'
    },

    tools: [
      { id: 'point', key: 'p', name: 'Point', tip: 'Click to put a point. It snaps to vertices, sides, crossings and grid corners: look for the dashed ring.' },
      { id: 'ruler', key: 'r', name: 'Ruler', tip: 'Click two points. Choose segment, ray or line. Drag the end of a segment outward to make it longer.' },
      { id: 'compass', key: 'c', name: 'Compass', tip: 'Click the centre, then a point for the radius. Arc: a third click ends the arc. Keep opening = the same radius again.' },
      { id: 'fold', key: 'f', name: 'Fold', tip: 'Click a side. The paper folds one end onto the other, and the crease marks the midpoint.' },
      { id: 'prot', key: 'a', name: 'Protractor', tip: 'Click a vertex to measure its angle. Move round, then click to draw a ray. The dot marks half of the angle.' },
      { id: 'setsq', key: 's', name: 'Set square', tip: 'Click a side or a drawn line, then a point. You get a line through the point at 90° to it.' },
      { id: 'measure', key: 'm', name: 'Measure', tip: 'Click two points for a length. Click a third point for an angle (the middle click is the vertex). Esc ends.' },
      { id: 'eraser', key: 'e', name: 'Eraser', tip: 'Click something you drew to remove it.' }
    ],
    acts: { undo: 'Undo', redo: 'Redo', clear: 'Clear', hints: 'Hints' },
    modes: { seg: 'Segment', ray: 'Ray', line: 'Line', circle: 'Circle', arc: 'Arc', keep: 'Keep opening' },

    methods: {
      med: {
        name: 'Medians', preset: 'acute',
        tasks: [
          { t: 'Find the midpoint of BC', do: `Find the point exactly in the middle of side ${v('BC')}. Fold the paper, or measure ${v('BC')} and halve it.`,
            check: { k: 'mid', i: 0 }, ok: n => `${v('A₁')} is the midpoint because ${v('BA₁')} = ${f2(n.d1)} cm and ${v('A₁C')} = ${f2(n.d2)} cm: the two halves are equal.`,
            hint: ['The midpoint is the same distance from B and from C.', 'Use <b>Fold</b> and click side BC. Or <b>Measure</b> BC, halve it and put a <b>Point</b> there.'] },
          { t: 'Draw the median from A', do: `Join the vertex ${v('A')} to the midpoint ${v('A₁')} with the ruler.`,
            check: { k: 'line', f: 'med', is: [0] }, ok: n => `It starts at the vertex ${v('A')} and ends at ${v('A₁')}, the midpoint of the opposite side. So it is a median (${f2(n.len)} cm long).`,
            hint: ['A median uses two points: a vertex and the midpoint of the opposite side.', 'Use the <b>Ruler</b> (Segment): click A, then click A₁.'] },
          { t: 'Draw the other two medians', do: `Find ${v('B₁')}, the midpoint of ${v('CA')}, and ${v('C₁')}, the midpoint of ${v('AB')}. Join each one to the opposite vertex.`,
            check: { k: 'line', f: 'med', is: [1, 2] }, ok: () => 'All three medians are drawn. Each one joins a vertex to the midpoint of the side opposite it.',
            hint: ['Same method twice: first the midpoint, then the ruler.', '<b>Fold</b> side CA and side AB. Then use the <b>Ruler</b> from B and from C.'] },
          { t: 'Mark where the medians meet', do: 'The three medians cross at one point. Put a point exactly on the crossing.',
            check: { k: 'pt', c: 'G', f: 'med' }, ok: () => `This is the centroid ${v('G')}. All three medians pass through this one point. It is the balance point of the triangle.`,
            hint: ['Look where the three medians cross.', 'Use <b>Point</b> and move to the crossing until the dashed snap ring appears.'] },
          { t: 'Measure AG and GA₁', do: `Use ${b('Measure')}: click ${v('A')} then ${v('G')}, and ${v('G')} then ${v('A₁')}. What is the ratio ${v('AG')} : ${v('GA₁')}?`,
            input: 'ratio', check: { k: 'ratio' }, ok: n => `${v('AG')} = ${f2(n.ag)} cm and ${v('GA₁')} = ${f2(n.ga)} cm. ${f2(n.ag)} ÷ ${f2(n.ga)} = ${f2(n.ag / n.ga)}, so ${v('G')} cuts the median 2 : 1.`,
            hint: ['Measure both parts, then divide the long part by the short part.', 'Write the answer like <b>2:1</b>, <b>2/1</b> or <b>2</b>.'] }
        ],
        why: `<p>A median goes from a vertex to the <b>middle</b> of the opposite side, so it cuts the triangle into two pieces with the <b>same area</b>. Cut a cardboard triangle along a median: both pieces weigh the same.</p>
          <p>The balance point of the triangle must lie on every one of these balance lines. That is why all three medians meet in <b>one</b> point, the centroid ${v('G')}.</p>
          <p>${v('G')} is always 2 parts from the vertex and 1 part from the midpoint (2 : 1). Build it again with another triangle: the ratio does not change.</p>`,
        live: L => [[L.near ? `On side ${L.sn}: ${L.e1}P and P${L.e2}` : 'Pointer P on a side', L.near ? `${f2(L.p1)} cm · ${f2(L.p2)} cm` : 'move onto a side'],
          ...(L.Gu ? [['AG : GA₁ for your G', `${f2(L.Gu.ag)} : ${f2(L.Gu.ga)} = ${f2(L.Gu.ag / L.Gu.ga)} : 1`]] : [])]
      },

      bis: {
        name: 'Angle bisectors', preset: 'acute',
        tasks: [
          { t: 'Bisect angle A', do: `Draw a line from ${v('A')} that cuts angle ${v('A')} into two equal angles. It should reach side ${v('BC')}.`,
            check: { k: 'line', f: 'bis', is: [0] }, ok: n => `Your line makes ${f1(n.a1)}° with ${v('AB')} and ${f1(n.a2)}° with ${v('AC')}: two equal halves. That is the angle bisector of ${v('A')}.`,
            hint: ['Measure the whole angle at A, then take half of it.', 'Use the <b>Protractor</b>: click A, move until both parts are equal (the dot), then click.'] },
          { t: 'Bisect angles B and C', do: `Do the same at ${v('B')} and at ${v('C')}.`,
            check: { k: 'line', f: 'bis', is: [1, 2] }, ok: () => 'Every angle of the triangle is now cut into two equal halves.',
            hint: ['Same method: half of the angle at B, half of the angle at C.', '<b>Protractor</b>: click B, aim at the dot, click. Then the same at C.'] },
          { t: 'Mark the incentre I', do: 'The three bisectors cross at one point. Put a point exactly on the crossing.',
            check: { k: 'pt', c: 'I', f: 'bis' }, ok: () => `This is the incentre ${v('I')}. It lies on all three bisectors, so it is the same distance from all three sides.`,
            hint: ['Look where the three green lines cross.', 'Use <b>Point</b> and wait for the snap ring on the crossing.'] },
          { t: 'Find the distance from I to a side', do: `Distance to a side is measured at 90°. Draw a line through ${v('I')} at 90° to any side.`,
            check: { k: 'perpTo', c: 'I' }, ok: n => `The 90° line is the shortest way from ${v('I')} to ${v(n.s)}: ${f2(n.r)} cm. This is the radius of the incircle.`,
            hint: ['The shortest distance from a point to a line always makes 90° with the line.', 'Use the <b>Set square</b>: click a side, then click I.'] },
          { t: 'Draw the incircle', do: `Use the compass. Centre: ${v('I')}. Radius: the distance you just found. The circle should touch all three sides.`,
            check: { k: 'circle', c: 'I', f: 'bis' }, ok: n => `The circle touches all three sides, because ${v('I')} is ${f2(n.r)} cm from each of them. It is the incircle.`,
            hint: ['Centre at I. The radius goes from I to where your 90° line meets the side.', 'Use the <b>Compass</b> (Circle): click I, then click the foot of your 90° line.'] }
        ],
        why: `<p>Every point on the bisector of angle ${v('A')} is the <b>same distance</b> from ${v('AB')} and ${v('AC')}. Fold ${v('AB')} onto ${v('AC')}: the two distances land on top of each other.</p>
          <p>${v('I')} is on the bisector of ${v('A')} <b>and</b> on the bisector of ${v('B')}, so it is equally far from all three sides. That is why the third bisector must pass through ${v('I')} too.</p>
          <p>A circle with centre ${v('I')} and that distance as radius touches each side exactly once: the incircle.</p>`,
        live: L => [['Pointer to BC · CA · AB', `${f2(L.s[0])} · ${f2(L.s[1])} · ${f2(L.s[2])} cm`], ['At the incentre', 'all three are equal']]
      },

      alt: {
        name: 'Altitudes', preset: 'obtuse',
        tasks: [
          { t: 'Draw the altitude from C', do: `Draw a line from ${v('C')} that meets ${v('AB')} at 90°.`,
            check: { k: 'line', f: 'alt', is: [2] }, ok: n => `Your line goes through ${v('C')} and makes ${f1(n.ang)}° with ${v('AB')}. It is the height from ${v('C')}: ${f2(n.len)} cm.`,
            hint: ['An altitude is a height: it hits the opposite side at a right angle.', 'Use the <b>Set square</b>: click side AB, then click C.'] },
          { t: 'Extend the sides', do: 'The other two altitudes land outside the triangle. Make the sides they need longer: ruler in <b>Line</b> mode through two vertices.',
            check: { k: 'ext' }, ok: n => n.none ? 'Your triangle has no obtuse angle, so every altitude lands on a side. Nothing to extend!' : `Now the altitudes have somewhere to land: side ${n.sides} made longer.`,
            hint: ['An altitude must meet the opposite side, or that side made longer.', 'Use the <b>Ruler</b> in <b>Line</b> mode: click B, then C. Then click C, then A.'] },
          { t: 'Draw the altitudes from A and B', do: `From ${v('A')}, go at 90° to line ${v('BC')}. From ${v('B')}, go at 90° to line ${v('CA')}. You may leave the triangle.`,
            check: { k: 'line', f: 'alt', is: [0, 1] }, ok: () => 'Each line meets its side (made longer) at 90°. All three altitudes are drawn.',
            hint: ['From A, aim at 90° to the long line through B and C.', '<b>Set square</b>: click line BC, then A. Then click line CA, then B.'] },
          { t: 'Mark the orthocentre H', do: 'Where do the three altitudes (or their extensions) cross? Put a point there.',
            check: { k: 'pt', c: 'H', f: 'alt' }, ok: () => `This is the orthocentre ${v('H')}: all three altitudes pass through it.`,
            hint: ['If two lines do not cross yet, make them longer.', 'Use <b>Point</b> on the crossing. With the <b>Ruler</b> you can drag the end of a segment to extend it.'] },
          { t: 'Where is H?', do: `Look at your drawing. Where is ${v('H')}?`,
            input: 'choice', opts: ['Inside the triangle', 'Outside the triangle', 'On a vertex'], check: { k: 'where' },
            ok: n => ({ acute: 'Inside: in an acute triangle every altitude stays inside.', obtuse: 'Outside: in an obtuse triangle two altitudes fall outside, so they meet outside.', right: 'On the right-angle vertex: the two short sides are already altitudes.' })[n.k],
            hint: ['Is your triangle acute, right or obtuse?', 'Look at the point H you marked and the triangle edges.'] }
        ],
        why: `<p>An altitude is the <b>shortest path</b> from a vertex to the line of the opposite side, and the shortest path to a line always makes 90°.</p>
          <p>Why do the three altitudes meet? Draw a line through each vertex parallel to the opposite side. You get a big triangle, and the altitudes are its <b>perpendicular bisectors</b>, which always meet in one point.</p>
          <p>In an obtuse triangle the feet land on the <b>extended</b> sides, so ${v('H')} is outside.</p>`,
        live: L => L.dir ? [['Your line with BC · CA · AB', `${f1(L.ang[0])}° · ${f1(L.ang[1])}° · ${f1(L.ang[2])}°`], ['An altitude needs', '90° with its side']] : [['Angles', 'Start a line with the ruler or set square to see its angles with the sides.']]
      },

      perp: {
        name: 'Perpendicular bisectors', preset: 'acute',
        tasks: [
          { t: 'Compass arcs from B and C', do: `Open the compass to more than half of ${v('BC')}. Draw an arc (or circle) from ${v('B')} and one from ${v('C')} with the <b>same</b> opening, so they cross twice.`,
            check: { k: 'arcs', i: 0 }, ok: n => `Both arcs have radius ${f2(n.r)} cm, more than half of ${v('BC')} (${f2(n.half)} cm), so they cross at two points. Each crossing is ${f2(n.r)} cm from ${v('B')} and from ${v('C')}.`,
            hint: ['Points that are the same distance from B and C lie on the perpendicular bisector. Equal arcs find two of them.', '<b>Compass</b> with <b>Keep opening</b> on: click B, click a point for a radius bigger than half BC, then click C.'] },
          { t: 'Join the two crossing points', do: 'Draw a line through the two points where your arcs cross.',
            check: { k: 'line', f: 'perp', is: [0] }, ok: n => `Your line crosses ${v('BC')} at its midpoint (${f2(n.d1)} cm and ${f2(n.d2)} cm) and makes ${f1(n.ang)}° with it. It is the perpendicular bisector of ${v('BC')}.`,
            hint: ['Two points that are each equally far from B and C fix the whole line.', '<b>Ruler</b> (Line): click one crossing, then the other. The snap ring shows the crossings.'] },
          { t: 'Do the same for CA and AB', do: `Build the perpendicular bisectors of ${v('CA')} and ${v('AB')}.`,
            check: { k: 'line', f: 'perp', is: [1, 2] }, ok: () => 'All three perpendicular bisectors are drawn: each goes through the middle of a side at 90°.',
            hint: ['Same compass trick for each side.', 'Or: <b>Fold</b> a side to get its midpoint, then <b>Set square</b> on that side through the midpoint.'] },
          { t: 'Mark the circumcentre O', do: 'Put a point where the three lines cross.',
            check: { k: 'pt', c: 'O', f: 'perp' }, ok: () => `This is the circumcentre ${v('O')}. It is on all three perpendicular bisectors, so ${v('OA')} = ${v('OB')} = ${v('OC')}.`,
            hint: ['Look where the three magenta lines cross.', 'Use <b>Point</b> and wait for the snap ring.'] },
          { t: 'Draw the circumcircle', do: `Compass: centre ${v('O')}, radius to ${v('A')}. Does the circle go through ${v('B')} and ${v('C')} too?`,
            check: { k: 'circle', c: 'O', f: 'perp' }, ok: n => `One circle goes through all three vertices: ${v('OA')} = ${v('OB')} = ${v('OC')} = ${f2(n.r)} cm. It is the circumcircle.`,
            hint: ['The radius is the distance from O to any vertex.', '<b>Compass</b> (Circle): click O, then click A.'] }
        ],
        why: `<p>Every point on the perpendicular bisector of ${v('BC')} is the <b>same distance</b> from ${v('B')} and ${v('C')}. Fold ${v('B')} onto ${v('C')}: the crease is exactly that line.</p>
          <p>${v('O')} is on two of these lines, so ${v('OA')} = ${v('OB')} and ${v('OB')} = ${v('OC')}. Then ${v('OA')} = ${v('OC')} too, so the third line also passes through ${v('O')}.</p>
          <p>That is why one circle with centre ${v('O')} passes through ${v('A')}, ${v('B')} and ${v('C')}.</p>`,
        live: L => [['Pointer to A · B · C', `${f2(L.d[0])} · ${f2(L.d[1])} · ${f2(L.d[2])} cm`], ['At the circumcentre', 'all three are equal']]
      }
    },

    challenge: {
      name: 'Challenge',
      tasks: [
        { t: 'Two medians', do: 'Draw at least two medians (vertex → midpoint of the opposite side).', check: { k: 'line', f: 'med', is: [0, 1, 2], need: 2 }, ok: () => 'Two medians: each joins a vertex to a midpoint.', hint: ['Midpoint first, then join it to the opposite vertex.', '<b>Fold</b> a side, then <b>Ruler</b>.'] },
        { t: 'Mark the centroid G', do: 'Put a point where the medians cross.', check: { k: 'pt', c: 'G', f: 'med' }, ok: () => 'Centroid G: the balance point.', hint: ['Where the medians cross.', '<b>Point</b> with the snap ring.'] },
        { t: 'Two angle bisectors', do: 'Draw at least two angle bisectors.', check: { k: 'line', f: 'bis', is: [0, 1, 2], need: 2 }, ok: () => 'Two bisectors: each cuts an angle in half.', hint: ['Half of each angle.', '<b>Protractor</b>: click a vertex, aim at the dot.'] },
        { t: 'Mark the incentre I', do: 'Put a point where the bisectors cross.', check: { k: 'pt', c: 'I', f: 'bis' }, ok: () => 'Incentre I: the same distance from every side.', hint: ['Where the bisectors cross.', '<b>Point</b> with the snap ring.'] },
        { t: 'Two altitudes', do: 'Draw at least two altitudes (90° to the opposite side).', check: { k: 'line', f: 'alt', is: [0, 1, 2], need: 2 }, ok: () => 'Two altitudes: each meets its side at 90°.', hint: ['A height from a vertex, at 90°.', '<b>Set square</b>: click a side, then the opposite vertex.'] },
        { t: 'Mark the orthocentre H', do: 'Put a point where the altitudes cross (it may be outside).', check: { k: 'pt', c: 'H', f: 'alt' }, ok: () => 'Orthocentre H: where the altitudes meet.', hint: ['Where the altitudes, or their extensions, cross.', '<b>Point</b> with the snap ring.'] },
        { t: 'Two perpendicular bisectors', do: 'Draw at least two perpendicular bisectors.', check: { k: 'line', f: 'perp', is: [0, 1, 2], need: 2 }, ok: () => 'Two perpendicular bisectors: through a midpoint at 90°.', hint: ['Through the middle of a side, at 90°.', '<b>Fold</b> for the midpoint, then <b>Set square</b> on that side.'] },
        { t: 'Mark the circumcentre O', do: 'Put a point where the perpendicular bisectors cross.', check: { k: 'pt', c: 'O', f: 'perp' }, ok: () => 'Circumcentre O: the same distance from every vertex.', hint: ['Where the perpendicular bisectors cross.', '<b>Point</b> with the snap ring.'] }
      ],
      why: `<p>You built all four centres on one triangle. Each one comes from a different rule: midpoints (${v('G')}), half angles (${v('I')}), 90° heights (${v('H')}) and points equally far from two vertices (${v('O')}).</p>
        <p>Look closely: ${v('H')}, ${v('G')} and ${v('O')} lie on one straight line, the <b>Euler line</b>, and ${v('HG')} = 2 · ${v('GO')}.</p>`,
      live: L => [['Pointer to A · B · C', `${f2(L.d[0])} · ${f2(L.d[1])} · ${f2(L.d[2])} cm`], ['Pointer to BC · CA · AB', `${f2(L.s[0])} · ${f2(L.s[1])} · ${f2(L.s[2])} cm`]]
    },

    // messages when a step is not right yet: they say what is off, never the answer
    msg: {
      midOff: (d, s, e1, e2, d1, d2) => `Close! Your point is ${f2(d)} cm from the midpoint of ${v(s)}: ${v(e1 + 'P')} = ${f2(d1)} cm but ${v('P' + e2)} = ${f2(d2)} cm. They should be equal.`,
      notOnSide: s => `Your point is not on side ${v(s)}. The midpoint must lie on the side.`,
      startVertex: (p, d) => `This line should go through the vertex ${v(p)}. It passes ${f2(d)} cm away from ${v(p)}.`,
      medEnd: (s, d) => `Your line ends ${f2(d)} cm from the midpoint of ${v(s)}. A median must reach the midpoint exactly.`,
      bisAng: (s1, s2, a1, a2) => `Your line makes ${f1(a1)}° with ${v(s1)} and ${f1(a2)}° with ${v(s2)}. The two parts should be equal.`,
      reach: s => `Nearly! Make the line reach side ${v(s)}: drag its end with the ruler, or draw a ray.`,
      altAng: (s, a) => `Your line makes ${f1(a)}° with ${v(s)}, not 90°. An altitude must meet its side at a right angle.`,
      perpMid: (s, d) => `Your line passes ${f2(d)} cm from the midpoint of ${v(s)}. It must go through the midpoint.`,
      perpAng: (s, a) => `Your line makes ${f1(a)}° with ${v(s)}, not 90°.`,
      ptOff: d => `Your point is ${f2(d)} cm from where the lines cross. Move until the snap ring sits on the crossing.`,
      throughI: (c, d) => `Your line should pass through ${v(c)}. It is ${f2(d)} cm away.`,
      perpSide: a => `Your line is not at 90° to any side (closest: ${f1(a)}°). Use the set square.`,
      extMore: s => `Line ${v(s)} must be longer, so the altitude has somewhere to land.`,
      fullCircle: 'Use a full circle here (Compass → Circle).',
      circCentre: (c, d) => `The centre of your circle is ${f2(d)} cm from ${v(c)}. Put the compass point exactly on ${v(c)}.`,
      circBig: (c, r) => c === 'I' ? `Radius ${f2(r)} cm is too big: the circle cuts the sides instead of just touching them.` : `Radius ${f2(r)} cm is too big: the circle misses the vertices.`,
      circSmall: (c, r) => c === 'I' ? `Radius ${f2(r)} cm is too small: the circle does not reach the sides.` : `Radius ${f2(r)} cm is too small: the circle does not reach the vertices.`,
      arcCentre: (p, q) => `Put the compass point on ${v(p)} or on ${v(q)}.`,
      arcOther: p => `Good. Now draw an arc from ${v(p)} with the same opening.`,
      arcSame: (r1, r2) => `Your two radii are ${f2(r1)} cm and ${f2(r2)} cm. Use the same opening for both: turn on <b>Keep opening</b>.`,
      arcSmall: s => `The opening is too small. It must be more than half of ${v(s)}, or the arcs will not cross.`,
      arcCross: 'The arcs cross only once. Make them longer, on both sides of the side.',
      ratioFormat: 'Write the ratio like 2:1, 2/1 or 2.',
      ratioBad: x => `Not quite: ${x} is not the ratio. Measure again and divide the longer part by the shorter one.`,
      whereBad: 'Not quite. Look at your drawing: is H inside the triangle, outside it, or on a corner?',
      protVertex: 'Click a vertex (A, B or C) first.',
      foldSide: 'Click on one of the sides to fold it.',
      setsqRef: 'Click a side or a drawn line first.',
      short: 'Too short: click two different points.',
      oneMore: n => `✓ That one is right. ${n} more to go.`
    }
  };
})();
