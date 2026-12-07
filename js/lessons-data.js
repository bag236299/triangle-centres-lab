/* lessons-data.js — the text and steps of every lesson. Change words here, not in lesson.js.
   step: t = title, x = text (string or function of the centres), tip = small note,
         show = layers already drawn, anim = layers drawn now (in order),
         fold = paper fold {kind:'pp'|'bis'|'alt', i}, T = which preset triangle, side = side to highlight */
(function () {
  const S = TL.geo.SMALL;
  const tri3 = p => [p + 0, p + 1, p + 2];
  const cm = n => n.toFixed(2);

  TL.LESSONS = {
    med: {
      intro: 'Vertex + midpoint. Three medians, one balance point.',
      steps: [
        { t: 'Meet triangle ABC', side: 0, x: 'Every vertex has an <b>opposite side</b>: <i class="v">A</i> is opposite <i class="v">BC</i>. A <b>median</b> joins a vertex to the <b>midpoint</b> of its opposite side. Let us build all three.' },
        { t: 'Find the middle of BC by folding', fold: { kind: 'pp', i: 0 }, after: ['mid0'], x: 'Fold the paper so that <i class="v">B</i> lands exactly on <i class="v">C</i>. Press it flat, then unfold. The crease crosses <i class="v">BC</i> exactly in the middle, because <i class="v">B</i> and <i class="v">C</i> met.' },
        { t: 'Mark the midpoint A₁', anim: ['mid0'], x: 'Call the middle point <i class="v">A₁</i>. The little marks mean <i class="v">BA₁</i> = <i class="v">A₁C</i>. With a ruler: measure <i class="v">BC</i> and divide by 2.' },
        { t: 'Draw the median AA₁', show: ['mid0'], anim: ['line0'], x: 'Join <i class="v">A</i> to <i class="v">A₁</i> with a ruler. That segment is the first <b>median</b>.' },
        { t: 'Repeat for the other two sides', show: ['mid0', 'line0'], anim: ['mid1', 'line1', 'mid2', 'line2'], x: '<i class="v">B</i> goes to <i class="v">B₁</i>, the middle of <i class="v">CA</i>. <i class="v">C</i> goes to <i class="v">C₁</i>, the middle of <i class="v">AB</i>. Same method every time.' },
        { t: 'They meet at one point', show: [...tri3('mid'), ...tri3('line')], anim: ['centre'], x: 'All three medians cross at one point: the <b>centroid G</b>. In every triangle it is <b>inside</b>.' },
        { t: 'The 2 : 1 rule', show: [...tri3('mid'), ...tri3('line'), 'centre'], anim: ['ratio'], x: c => `<b>G</b> cuts every median into 2 parts and 1 part, counting from the vertex. Here <i class="v">AG</i> = ${cm(TL.geo.dist(c.T[0], c.G))} cm and <i class="v">GA₁</i> = ${cm(TL.geo.dist(c.G, TL.geo.mid(c.T[1], c.T[2])))} cm: exactly 2 : 1.` },
        { t: 'Why G is special', show: [...tri3('mid'), ...tri3('line'), 'centre'], x: '<b>G</b> is the balance point (centre of mass). Cut a triangle out of cardboard and it balances on a pencil tip at <b>G</b>. Each median also splits the triangle into two halves with equal area.', tip: 'Do not mix them up: a median uses a vertex <b>and</b> a midpoint.' }
      ],
      sum: [['What it is', 'A segment from a vertex to the midpoint of the opposite side.'], ['Build it', 'Measure the side, halve it, join the midpoint to the vertex.'], ['Fold it', 'Fold B onto C to find the midpoint, then fold through A and that point.'], ['Meeting point', 'Centroid G. Always inside. Cuts each median 2 : 1.'], ['Real life', 'G is the balance point of a flat triangle shape.']],
      check: [
        { pic: { T: S.b, show: ['mid0', 'line0'] }, q: 'The orange segment starts at A and ends…', o: ['at the midpoint of BC', 'where it makes 90° with BC', 'where it halves angle A', 'at vertex B'], a: 0, w: 'A median always ends at the midpoint of the opposite side.' },
        { pic: { T: S.a, show: [...tri3('line'), 'centre', 'ratio'] }, q: 'AG = 6 cm. How long is GA₁?', o: ['3 cm', '6 cm', '12 cm', '2 cm'], a: 0, w: 'AG : GA₁ = 2 : 1, so GA₁ is half of AG.' },
        { pic: { T: S.obt, show: [...tri3('line'), 'centre'] }, q: 'This triangle is obtuse. Where is the centroid?', o: ['Inside', 'Outside', 'On a vertex'], a: 0, w: 'The centroid is inside in every triangle.' }
      ]
    },
    bis: {
      intro: 'Split each angle in half. The meeting point fits a circle inside.',
      steps: [
        { t: 'Meet angle A', x: 'An <b>angle bisector</b> starts at a vertex and cuts that angle into <b>two equal angles</b>. We start with angle <i class="v">A</i>.' },
        { t: 'Fold AB onto AC', fold: { kind: 'bis', i: 0 }, x: 'Fold so that side <i class="v">AB</i> lies exactly on top of side <i class="v">AC</i>. The crease goes through <i class="v">A</i> and splits the angle into two equal halves.' },
        { t: 'Draw the bisector from A', anim: ['arc0', 'line0'], x: 'The arcs mark the two equal angles. The bisector stops where it hits <i class="v">BC</i>. With a protractor: measure angle <i class="v">A</i>, halve it, draw the ray.' },
        { t: 'Repeat at B and C', show: ['arc0', 'line0'], anim: ['arc1', 'line1', 'arc2', 'line2'], x: 'Do the same for angle <i class="v">B</i> and angle <i class="v">C</i>. Count the arcs: two arcs means the two angles at <i class="v">B</i> are equal, and so on.' },
        { t: 'They meet at the incentre I', show: [...tri3('arc'), ...tri3('line')], anim: ['centre'], x: 'The three bisectors cross at one point: the <b>incentre I</b>. It is always <b>inside</b> the triangle.' },
        { t: 'I is equally far from all sides', show: [...tri3('line'), 'centre'], anim: ['radii'], x: c => `Distance to a side is measured at 90°. All three dashed segments are ${cm(c.r)} cm. That is the superpower of <b>I</b>: the same distance to every <b>side</b>.` },
        { t: 'The incircle', show: [...tri3('line'), 'centre', 'radii'], anim: ['circle'], x: 'So a circle with centre <b>I</b> fits inside and touches every side exactly once. It is the <b>inscribed circle</b> (incircle).', tip: 'Memory trick: <b>In</b>centre makes the circle <b>in</b>side.' }
      ],
      sum: [['What it is', 'A line from a vertex that splits the angle into two equal angles.'], ['Build it', 'Measure the angle with a protractor, halve it, draw the ray.'], ['Fold it', 'Fold side AB onto side AC. The crease through A is the bisector.'], ['Meeting point', 'Incentre I. Always inside. Same distance to all three sides.'], ['Real life', 'The biggest round table that fits a triangular corner is centred at I.']],
      check: [
        { pic: { T: S.a, show: ['arc0', 'line0'] }, q: 'Angle A is 70°. The bisector makes each half…', o: ['35°', '70°', '140°', '90°'], a: 0, w: 'Bisect means cut into two equal parts: 70 ÷ 2 = 35°.' },
        { pic: { T: S.c, show: [...tri3('line'), 'centre', 'radii'] }, q: 'The three dashed segments from I are…', o: ['equal, and meet the sides at 90°', 'equal, and go to the vertices', 'all different'], a: 0, w: 'I is the same distance from every side.' },
        { pic: { T: S.b, show: ['centre', 'circle'] }, q: 'This circle touches each side once. Its centre is the…', o: ['incentre', 'circumcentre', 'centroid'], a: 0, w: 'The circle inside the triangle is the incircle, centred at the incentre.' }
      ]
    },
    alt: {
      intro: 'Drop straight down at 90°. The heights of the triangle.',
      steps: [
        { t: 'Meet the altitude', side: 0, x: 'An <b>altitude</b> starts at a vertex and meets the opposite side at a <b>right angle (90°)</b>. It is the <b>height</b> of the triangle.' },
        { t: 'Fold BC onto itself through A', fold: { kind: 'alt', i: 0 }, x: 'Fold so that side <i class="v">BC</i> lies on itself and the crease passes through <i class="v">A</i>. When a line folds onto itself, the crease makes 90° with it.' },
        { t: 'Draw the altitude AA₁', anim: ['line0'], x: 'The small square means 90°. With a set square: put one edge on <i class="v">BC</i> and slide it until the other edge touches <i class="v">A</i>.' },
        { t: 'Repeat from B and C', show: ['line0'], anim: ['line1', 'line2'], x: 'From <i class="v">B</i> drop a 90° line to <i class="v">CA</i>, from <i class="v">C</i> to <i class="v">AB</i>.' },
        { t: 'They meet at the orthocentre H', show: tri3('line'), anim: ['centre'], x: 'The three altitudes cross at one point: the <b>orthocentre H</b>. In an acute triangle it is inside.' },
        { t: 'Obtuse triangle: H goes outside', T: 'obtuse', show: tri3('line'), anim: ['hext', 'centre'], x: 'Two altitudes now fall <b>outside</b>, so we extend the sides and the altitudes (dashed). They still meet, but <b>H</b> is outside the triangle.' },
        { t: 'Right triangle: H is on a vertex', T: 'right', anim: ['line0', 'line1', 'line2', 'centre'], x: 'The two short sides are already altitudes of each other. So <b>H</b> sits exactly on the right-angle vertex <i class="v">A</i>.' },
        { t: 'Altitudes and area', T: 'acute', show: [...tri3('line'), 'centre'], x: c => `Area = ½ · base · height. Any side can be the base if you use its own altitude: ½·<i class="v">BC</i>·<i class="v">AA₁</i> = ½·<i class="v">CA</i>·<i class="v">BB₁</i> = ½·<i class="v">AB</i>·<i class="v">CC₁</i> = <b>${cm(c.area)} cm²</b>.`, tip: 'Altitude = 90°. Look for the little square.' }
      ],
      sum: [['What it is', 'A segment from a vertex to the opposite side (or its extension) at 90°.'], ['Build it', 'Set square on the side, slide it to the vertex, draw.'], ['Fold it', 'Fold BC onto itself so the crease passes through A.'], ['Meeting point', 'Orthocentre H. Acute: inside. Right: on the vertex. Obtuse: outside.'], ['Real life', 'It is the height in Area = ½ · base · height.']],
      check: [
        { pic: { T: S.a, show: ['line0'] }, q: 'Which angle is always 90°?', o: ['Between the altitude and side BC', 'Angle A', 'Angle B'], a: 0, w: 'An altitude meets the opposite side at a right angle.' },
        { pic: { T: S.obt, show: [...tri3('line'), 'hext', 'centre'] }, q: 'Where is H in this obtuse triangle?', o: ['Inside', 'Outside', 'On a vertex'], a: 1, w: 'In an obtuse triangle the altitudes must be extended and meet outside.' },
        { pic: { T: S.right, show: [...tri3('line'), 'centre'] }, q: 'In a right triangle, H is…', o: ['on the right-angle vertex', 'outside', 'at the middle of the hypotenuse'], a: 0, w: 'The two legs are altitudes, and they meet at the right angle.' }
      ]
    },
    perp: {
      intro: 'Through the middle at 90°. The meeting point is the same distance from every vertex.',
      steps: [
        { t: 'Meet the perpendicular bisector', side: 0, x: 'A <b>perpendicular bisector</b> cuts a side into <b>two equal halves</b> and makes <b>90°</b> with it. Careful: it does <b>not</b> have to pass through a vertex.' },
        { t: 'Fold B onto C', fold: { kind: 'pp', i: 0 }, x: 'Fold so that <i class="v">B</i> lands on <i class="v">C</i>, then unfold. This crease already <b>is</b> the perpendicular bisector of <i class="v">BC</i>: through the middle, at 90°.' },
        { t: 'Or use a compass', anim: ['compass0'], x: 'Open the compass to more than half of <i class="v">BC</i>. Draw an arc from <i class="v">B</i> and an arc from <i class="v">C</i>, above and below. They cross at two points.' },
        { t: 'Join the two crossing points', show: ['compass0'], anim: ['line0', 'mid0'], x: 'The line through both crossing points is the perpendicular bisector. It goes through the midpoint of <i class="v">BC</i> at 90°.' },
        { t: 'Repeat for the other sides', show: ['compass0', 'line0', 'mid0'], anim: ['line1', 'mid1', 'line2', 'mid2'], x: 'Do the same for <i class="v">CA</i> and <i class="v">AB</i>.' },
        { t: 'They meet at the circumcentre O', show: [...tri3('line'), ...tri3('mid')], anim: ['centre'], x: 'The three lines cross at one point: the <b>circumcentre O</b>.' },
        { t: 'O is equally far from all vertices', show: [...tri3('line'), ...tri3('mid'), 'centre'], anim: ['radii'], x: c => `Every point on a perpendicular bisector is the same distance from both ends of its side. <b>O</b> is on all three, so <i class="v">OA</i> = <i class="v">OB</i> = <i class="v">OC</i> = ${cm(c.R)} cm.` },
        { t: 'The circumcircle', show: [...tri3('line'), 'centre', 'radii'], anim: ['circle'], x: 'A circle with centre <b>O</b> passes through <i class="v">A</i>, <i class="v">B</i> and <i class="v">C</i>. It is the <b>circumscribed circle</b> (circumcircle).' },
        { t: 'Obtuse triangle: O goes outside', T: 'obtuse2', show: [...tri3('line'), 'radii', 'circle'], anim: ['centre'], x: 'In an obtuse triangle <b>O</b> is outside. In a right triangle it is exactly the middle of the longest side (the hypotenuse).', tip: '<b>Circum</b>centre: the <b>circle</b> goes around the vertices.' }
      ],
      sum: [['What it is', 'A line through the midpoint of a side, at 90° to it.'], ['Build it', 'Compass arcs from both ends, join the two crossing points.'], ['Fold it', 'Fold B onto C. The crease is the perpendicular bisector.'], ['Meeting point', 'Circumcentre O. Acute: inside. Right: middle of hypotenuse. Obtuse: outside.'], ['Real life', 'A spot equally far from three places. See the City map tab.']],
      check: [
        { pic: { T: S.a, show: ['mid0', 'line0'] }, q: 'Does a perpendicular bisector always pass through a vertex?', o: ['No, it passes through the midpoint of a side', 'Yes, always'], a: 0, w: 'Only the midpoint and the 90° angle are fixed. Usually it misses the vertex.' },
        { pic: { T: S.c, show: [...tri3('line'), 'centre', 'radii', 'circle'] }, q: 'OA = 4 cm. What is OC?', o: ['4 cm', '2 cm', '8 cm'], a: 0, w: 'O is the same distance from all three vertices.' },
        { pic: { T: S.right, show: [...tri3('line'), 'centre', 'circle'] }, q: 'In a right triangle, where is O?', o: ['In the middle of the hypotenuse', 'On the right-angle vertex', 'Outside'], a: 0, w: 'The hypotenuse is a diameter of the circumcircle.' }
      ]
    }
  };
})();
