// A chart in a bottle. Times are local game hours. Both tides happen
// within one game day and no entry ever expires. Only six bits to keep.
const Tides = (() => {
  const note = { x: 9.76, z: -19 }, pier = { x: 9.22, z: -18.47 }, moor = [8.54, -21.48],
    glass = '#33b8c8', cream = '#fff0c3', teal = '#177d9d', ink = '#37283e', coral = '#f26b5c';
  const chart = [
    'The blue boat knows the way to the sea caves.',
    'Look for ears among the rocks at low tide.',
    'The tide leaves tiny stars behind on the rocks.',
    'At high tide, watch for two little flippers.',
    'Try waving back at the crab.',
    'Some of the lights in the cave can swim.',
    'The smoothest stones in the cave are pink.',
    'The tide turns every six hours.'
  ];
  const pages = [
    ['Sea bunny', 'Its ears turn first. The rest follows.'],
    ['Sun star', 'Five arms and a freckle on each one.'],
    ['Pebble crab', 'It waves both claws when you wave back.'],
    ['Moon jelly', 'A little lantern with ribbons for legs.'],
    ['Puddle turtle', 'One paddle, then a long, long glide.'],
    ['Velvet ray', 'It flies just below the waves.']
  ];
  const hour = t => t < .5 ? 7 + t * 20 : t < CLOSE ? 17 + (t - .5) / (CLOSE - .5) * 4 : 21 + (t - CLOSE) / (1 - CLOSE) * 2.9,
    cycle = (day, h) => (h + 12 - (day % 24) / 2) % 12,
    high = (s, h) => cycle(s.total, h) < 6,
    label = h => (h ? 'High' : 'Low') + ' tide',
    time = h => ((Math.floor(h) + 11) % 12 + 1) + (h % 1 ? ':30' : '') + (h < 12 ? ' am' : ' pm'),
    known = s => s.tidebook?.letters > 0, waiting = s => s.tidebook?.last !== s.total;
  function state(s) {
    let b = s.tidebook;
    if (!b || typeof b !== 'object' || Array.isArray(b)) b = s.tidebook = {};
    if (!Number.isInteger(b.letters) || b.letters < 0 || b.letters > chart.length) b.letters = 0;
    b.seen = (b.seen | 0) & 63;
    return b;
  }
  function forecast(s,h) {
    const p = cycle(s.total, h), end = Math.round((h + 6 - p % 6)*2)/2;
    return label(p < 6) + ' until ' + (end >= 24 ? 'bedtime' : time(end));
  }
  function calendar(s,h) {
    if (!known(s)) return '<p class="coast-hint">A bottle washed up just left of the quay.</p>';
    const b = state(s), count = pages.filter((p,j) => b.seen & (1 << j)).length;
    return '<details class="coast-notes"><summary>' + forecast(s,h) + '<small>Sea caves · ' + count + ' of 6 seen</small></summary>' +
      '<p>Take the blue boat from the beach. Different neighbours come with each tide.</p>' +
      (count===6 ? '<div class="star-prize"><i data-i="decor:seastar:54"></i>All six! Your sun star is in Decor under Trinkets.</div>' :
        '<p>Meet all six for a little café ornament.</p>') +
      pages.map(([name,line],j) => (j%3 ? '' : '<b>'+label(j===3)+'</b>') +
        (b.seen & (1<<j) ? '<p><strong>'+name+'</strong> · '+line+'</p>' : '<span>?</span>')).join('') +
      '<b>Notes in bottles</b>' + chart.slice(0,b.letters).map(x => '<p>'+x+'</p>').join('') + '</details>';
  }
  function bottle(s, h) {
    const b = state(s);
    if (!waiting(s)) return '';
    b.last = s.total;
    const first = !b.letters, i = b.letters < chart.length ? b.letters++ : 1 + s.total % (chart.length-1);
    return '<div class="post"><i data-i="gift:letter:92"></i><h2>' + (first ? 'A note in a bottle' : 'A note from the sea') +
      '</h2><p>' + chart[i] + '</p><em>' + forecast(s,h) +
      '</em><small>' + (first ? 'Tap the blue boat here on the beach.' : 'Saved in your calendar.') +
      '</small></div><button class="go" id="stroll">Keep the note</button>';
  }

  // All the scenery packs into a handful of static meshes. Make the tiny
  // beach props when they unlock and the grotto only on a first voyage.
  function part(build, mat = 'lit', shadows = true) {
    const k = new Kit();
    build(k);
    return k.mesh(mat, shadows);
  }
  function beach() {
    const g = part(k => {
      k.push(0,.28,0,.08,1.17,.11,-.68);
      k.lathe(glass,[[0,-.37],[.15,-.37],[.2,-.32],[.2,.09],[.16,.18],[.09,.21],[.09,.35],[.115,.35],[.115,.4],[0,.4]],[0,0,0]);
      k.c('#a66548',[0,.435,0],.089,.11,1.1);
      k.c(cream,[0,-.09,0],.206,.22);
      k.c(coral,[0,.28,0],.1,.075);
      k.e(coral,[0,-.09,.21],[.062,.062,.024]);
      k.e('#bcfffc',[.12,.1,.143],[.03,.085,.025]);
      k.e('#ccfffd',[.074,.22,.07],[.02,.064,.018]);
      k.pop();
    });
    const gleam = part(k => {
      k.e('#fffacd',[0,0,0],[.035,.16,.035]);
      k.e('#fffacd',[0,0,0],[.12,.04,.03]);
    },'glow',false);
    gleam.position.set(.31,.982,0);
    g.add(gleam);
    g.position.set(note.x,World.y(note.x,note.z),note.z);
    World.scene.add(g);
    return {g,gleam};
  }
  function skiff() {
    const g = part(k => {
      k.lathe(teal,[[0,-.15],[.43,-.15],[.68,.16],[.795,.53],[.7,.53],[.53,.15],[0,.15]],[0,0,0],[1,1,1.69]);
      for (const [y,r,c] of [[.39,.755,glass],[.52,.751,cream],[.29,.724,'#ffa459']])
        k.t(c,[0,y,0],[r,1.69*r,1],y===.52?.07:.041,TAU,[Math.PI/2,0,0]);
      for (const z of [-.63,0,.69]) k.lo('#c68455',[0,.416,z],z?1.26:1.48,.105,z?.3:.42,.038);
      // A brass lantern in the bow, a coiled rope behind the seat.
      k.c('#916148',[0,.71,-1.06],.045,.63);
      k.c('#c9944e',[0,1.13,-1.06],.177,.17,.22);
      k.c(ink,[0,.864,-1.06],.14,.065);
      k.c(cream,[0,.973,-1.06],.118,.165,1.12,undefined,'glow');
      for (let i=0;i<3;i++) k.t('#e8b67a',[.22,.51+i*.054,.69],.175,.171,TAU,[Math.PI/2,0,0]);
      for (const d of [-1,1]) {
        k.e('#e6b865',[d*.765,.545,.05],[.065,.074,.072]);
        k.t(coral,[d*.706,.382,.5],.189,.32,TAU,[0,d*Math.PI*.43,0]);
        for (const dy of [-1,1]) k.e(cream,[d*.706,.382+dy*.19,.5],[.066,.063,.075]);
      }
    });
    const oars = [-1,1].map(d => {
      const o = part(k => {
        k.lo('#ad643e',[d*.225,0,0],1.53,.062,.065,.025);
        k.lo('#eea85b',[d*1.016,0,0],.54,.082,.194,.04);
        k.lo(teal,[d*1.143,0,0],.053,.084,.198,.02);
      });
      o.position.set(d*.758,.599,.05);
      g.add(o);
      return o;
    });
    World.scene.add(g);
    return {g,oars};
  }
  const cx = 12, cz = -49.3, endZ = -45.95;
  function arch() {
    const rand = rng(6149), rock = ['#596087','#706889','#776c8e','#5b6986','#53768d'],
      moss = ['#83bc68','#64a77f','#a5c966','#73ae61'];
    const g = part(k => {
      const stone = (x,y,z,r,h,c) => k.e(c,[x,y,z],[r,h,r*(.74+rand()*.4)],[rand()*.3,rand()*3,rand()*.43-.21]),
        sprig = (x,y,z,s) => {
          for (let j=-1;j<=1;j++) k.e(moss[j+1],[x+j*.19*s,y+.15*s,z],[.17*s,(j?.3:.45)*s,.14*s],[0,.22,-j*.75]);
        },
        cluster = (x,y,z,s) => {
          for (const j of [-1,0,1]) {
            k.push(x+j*.18*s,y,z,rand(),s*(j?.65:1),0,-j*.45);
            k.add(GEO.cyl(.7,5),j?'#80ced8':'#9287e7',[0,.25,0],[.15,.74,.15]);
            k.add(GEO.cyl(.02,5),j?'#c9fff7':'#e9c8ff',[0,.738,0],[.105,.24,.105],undefined,'glow');
            k.pop();
          }
        };
      // A curved passage goes dark behind the sunlit rim.
      for (let j=-3;j<=3;j++) {
        stone(j*1.64,1.5,-6.95+.28*j*j,1.98,5+rand(),'#334568');
        for (let h=0;h<3;h++) {
          const x=j*1.64+rand()-.5, z=-5.7+.29*j*j+rand()*.24;
          stone(x,h*1.64,z,1+rand()*.3,1.6+rand(),h?'#485077':'#326c87');
          if (h===0) cluster(x,1.19,z+1,(1+rand())*.72);
        }
      }
      for (const d of [-1,1]) {
        for (let i=0;i<4;i++) {
          const x=d*(3.93+i*.98), z=.35+rand()*1.76, y=3.8+rand()*1.6;
          stone(x,.5,z,1.45,y,rock[i]);
          stone(x,y-.35,z,1.61,1.14,rock[i+1]);
          for (let j=0;j<5;j++) stone(x+d*(rand()*2-1),y+.42,z+rand(),.49+rand()*.54,.41+rand()*.57,moss[j%4]);
          for (let j=0;j<3;j++) {
            const u=x+rand()-.5;
            stone(u,.09,z+1.2,1+rand()*.33,.61+rand()*.64,j?'#ac8794':'#547490');
            sprig(u,.72,z+1.5,.87);
          }
          cluster(x,.75,z+1.62,i%2?.95:1.37);
        }
        for (let j=0;j<3;j++) {
          const x=d*(2.92+rand()*.41), z=-.33+j*.75;
          stone(x,0,z,1.18,.49+rand()*.25,'#d69295');
          cluster(x,.53,z+.45,j===1?1.64:.68);
        }
      }
      for (let i=0;i<9;i++) {
        const a=Math.PI*i/8, x=3.75*Math.cos(a), y=2.57+2.94*Math.sin(a), z=.24+rand()*.57;
        stone(x,y,z,1.29,1.53+rand(),rock[i%5]);
        stone(x+.19,y+.36,z+.57,1.13,1.29,rock[(i+1)%5]);
        for (let j=-1;j<=1;j++) {
          const u=x+j*.54, v=y+1.41+rand()*.25;
          stone(u,v,z+.72,.74,.51+rand()*.41,moss[(i+j+1)%4]);
          if (!j) sprig(u,v+.55,z+1.06,.78);
          // Hanging vines with tiny warm flowers.
          if (j) continue;
          const n = 2 + (rand()*6|0);
          for (let m=0;m<n;m++) {
            const xx=u+.074*Math.sin(m*1.5+i);
            k.e(m%2?'#53a895':'#75c7a0',[xx,v-.22*m,z+1.45],[.146,.236,.101],[0,0,Math.sin(m)*.6]);
            if (m===n-1) k.e('#ffc88a',[xx,v-.22*m-.17,z+1.5],[.103,.155,.104],undefined,'glow');
          }
        }
      }
      // Above the salt water, the rock glitters like the night sky.
      for (let i=0;i<72;i++) {
        const x=rand()*5.95-2.975, y=.62+rand()*3.89, r=.012+rand()*.04;
        k.e(i%3?'#adf9f2':'#ffddb2',[x,y,-2.8+rand()*2.18],[r,r*1.43,r],undefined,'glow');
      }
    });
    g.position.set(cx,0,cz);
    World.scene.add(g);
    return g;
  }
  const spots = [[-1.65,1.62],[0,-.42],[1.65,1.62]];
  function ledge() {
    const g = part(k => {
      for (const [x,z] of spots) {
        k.e('#c48081',[x,-.04,z],[.894,.49,.76]);
        k.e('#f0b795',[x,.273,z],[.676,.184,.55]);
        for (const d of [-1,1]) {
          k.e('#ef9e91',[x+.65*d,.04,z+.22],[.334,.25,.34]);
          for (let i=0;i<3;i++) k.e(i?'#59a992':'#91c55b',[x+.648*d+.097*(i-1),.304,z+.094],[.076,.21,.11],[0,.21,(1-i)*.73]);
        }
      }
    });
    g.position.set(cx,0,cz);
    World.scene.add(g);
    return g;
  }
  function cheeks(k,y,z,w) {
    for (const d of [-1,1]) {
      k.e(ink,[d*w,y,z],[.04,.058,.032]);
      k.e('#ffffff',[d*w-.008,y+.023,z+.027],.013);
      k.e('#ef888b',[d*(w+.05),y-.072,z-.025],[.052,.028,.028]);
    }
    k.t(ink,[0,y-.056,z+.036],.042,.27,Math.PI,[0,0,Math.PI]);
  }
  function sunStar(k) {
    for (let j=0;j<5;j++) {
      k.push(0,.417,0,0,1,0,j*TAU/5);
      k.e('#ff9855',[0,.259,0],[.169,.31,.163]);
      k.e(cream,[0,.405,.142],.037);
      k.pop();
    }
    k.e('#ffad54',[0,.417,0],[.352,.346,.239]);
    cheeks(k,.441,.219,.127);
  }
  function keepsake(k) {
    k.lo(teal,[0,.025,0],.394,.05,.2,.026);
    k.lo(cream,[0,.053,0],.355,.018,.177,.009);
    k.push(0,.068,0,0,.341);
    sunStar(k);
    k.pop();
  }
  function little(id) {
    const g = new THREE.Group(), bits = [];
    const build = (fn,x=0,y=0,z=0) => {
      const child=part(fn,'folk');
      child.position.set(x,y,z);
      g.add(child);
      return child;
    };
    build(k => {
      if (id===0) { // a sea bunny, black ear tips and a spotted train
        k.e('#efe5ff',[0,.16,-.074],[.36,.181,.5]);
        k.e('#fff7ed',[0,.31,.11],[.363,.287,.329]);
        for (const d of [-1,1]) {
          k.e('#b59cc7',[d*.293,.41,.221],[.042,.049,.051]);
          for (let j=0;j<3;j++) k.e(j%2?ink:'#a07eac',[d*.302,.24,-.15*j],[.068,.064,.075]);
        }
        cheeks(k,.352,.413,.129);
      } else if (id===1) {
        sunStar(k);
      } else if (id===2) {
        k.e('#e35156',[0,.27,0],[.398,.297,.343]);
        k.e('#ffad76',[0,.201,.163],[.32,.19,.189]);
        for (const d of [-1,1]) {
          for (let j=0;j<3;j++) k.e(coral,[d*.33,.134,.197-j*.21],[.18,.065,.076],[0,0,d*-.59]);
          k.e(coral,[d*.16,.465,.104],.144);
        }
        cheeks(k,.424,.274,.156);
      } else if (id===3) {
        k.e('#9f89e9',[0,.422,0],[.441,.379,.421]);
        for (let j=0;j<8;j++) k.e('#eeadff',[Math.sin(j*TAU/8)*.353,.273,Math.cos(j*TAU/8)*.342],[.116,.092,.106]);
        for (const d of [-1,1]) k.e('#fff6c5',[d*.197,.66,.214],[.057,.074,.067],undefined,'glow');
        cheeks(k,.486,.388,.154);
      } else if (id===4) {
        k.e('#377f78',[0,.196,-.067],[.433,.269,.487]);
        k.e('#ffe5ae',[0,.089,-.062],[.427,.122,.51]);
        for (let j=0;j<6;j++) k.e('#7ec672',[Math.sin(j*TAU/6)*.251,.363,Math.cos(j*TAU/6)*.28-.078],[.112,.069,.121]);
        k.e('#99d682',[0,.424,-.069],[.171,.068,.17]);
        k.e('#8fd6a2',[0,.308,.39],[.305,.246,.297]);
        cheeks(k,.34,.657,.121);
      } else {
        k.e('#756ab4',[0,.196,0],[.429,.189,.486]);
        k.e('#dbc9e9',[0,.13,.057],[.397,.153,.469]);
        k.e('#5a5495',[0,.22,-.61],[.05,.036,.51],[.21,0,0]);
        for (const d of [-1,1]) k.e('#ebbeff',[d*.196,.341,-.028],.048);
        cheeks(k,.21,.454,.158);
      }
    });
    for (const d of [-1,1]) {
      if (id===0) bits.push(build(k=>{
        k.e('#fffaf3',[0,.117,0],[.079,.179,.077]);
        k.e(ink,[0,.211,0],[.083,.126,.081]);
      },d*.153,.501,.103));
      if (id===2) bits.push(build(k=>{
        k.e('#cf484d',[d*.11,.104,0],[.059,.197,.068],[0,0,-d*.75]);
        k.e(coral,[d*.226,.22,0],[.178,.159,.141]);
        for (const f of [-1,1]) k.e(coral,[d*.226+f*.082,.314,0],[.079,.151,.092],[0,0,-f*.43]);
      },d*.312,.267,.1));
      if (id===4 || id===5) bits.push(build(k=>{
        const wing=id===5;
        k.e(wing?'#8c77cf':'#71c0a4',[d*.217,0,0],[wing?.316:.279,.069,wing?.285:.11],[0,d*(wing?-.37:.72),0]);
        if (wing) k.e('#bbabed',[d*.21,.064,0],[.082,.015,.073]);
      },d*.291,id===5?.177:.139,0));
    }
    if (id===3) for (let j=-2;j<=2;j++) bits.push(build(k=>{
      k.e(j%2?'#cbb9ff':'#fbc4fa',[0,-.137,0],[.049,.236,.047]);
    },.125*j,.299,0));
    World.scene.add(g);
    return {g,bits,id,t:-4};
  }
  let bottleProp, hull, rocks, reef, course, trip, lamp;
  const animals = [], ride=7.8, panel=()=>document.getElementById('sea-trip');
  const count = () => trip.group.filter(a => trip.book.seen & (1<<a.id)).length;
  function heads() {
    trip.score.textContent = label(trip.high) + ' · ' + count() + '/3';
    for (const a of trip.group) a.button.setAttribute('aria-pressed',String(!!(trip.book.seen & (1<<a.id))));
  }
  const nextTide = p => p.book.seen === 63 ? 'All six found! Your sun star is in Decor.' :
    'All three! Come back at ' + (p.high ? 'low' : 'high') + ' tide to meet the others.';
  function spot(a) {
    const p=trip;
    if (!p || p.leaving || !p.landed) return;
    const first = !(p.book.seen & (1<<a.id)), shell = p.book.picked !== p.day;
    p.book.seen |= 1<<a.id;
    if (shell) p.book.picked=p.day;
    const keepsake=first && p.book.seen===63;
    if (first || shell) p.keep(shell,keepsake);
    a.t=p.t;
    p.look=a;
    if (p.calm) p.watch=Math.atan2(-spots[a.id%3][0],endZ-cz-spots[a.id%3][1]);
    for (const other of p.group) other.button.classList.toggle('seen-now',a===other);
    const [name,line]=pages[a.id];
    heads();
    const title=name + (shell ? ' · Found 1 shell' : first && !keepsake ? ' · In your calendar' : '');
    p.line.innerHTML='<strong>'+title+'</strong>'+(first && count() === 3 ? nextTide(p) : line);
    Sound.play(first?'find':'tap');
  }
  function land() {
    const p=trip;
    if (!p || p.leaving || p.landed) return;
    p.t=ride;
    p.landed=true;
    p.skip.hidden=true;
    p.score.hidden=p.line.hidden=false;
    for (const a of p.group) a.button.hidden=false;
    heads();
    p.line.innerHTML='<strong>The sea caves</strong>' + (count()===3 ? nextTide(p) : 'Tap a little face to say hello.');
  }
  function leave() {
    const p=trip;
    if (!p || p.leaving) return;
    p.leaving=true;
    Sound.play('tap');
    p.veil(()=>{
      panel().close();
      panel().replaceChildren();
      for (const a of p.group) {
        a.g.visible=false;
        a.button=null;
      }
      rocks.visible=reef.visible=false;
      trip=null;
      p.back();
    });
  }
  function start(s,h,calm,keep,back,veil) {
    if (trip) return;
    hull ||= skiff();
    rocks ||= arch();
    reef ||= ledge();
    course ||= new THREE.CatmullRomCurve3([
      moor,[7.91,-23.15],[7.41,-25.75],[7.43,-30.51],[10.31,-37.65],[cx,-42.79],[cx,endZ]
    ].map(([x,z])=>new THREE.Vector3(x,0,z)));
    const deep=high(s,h), group=[0,1,2].map(j=>{
      const id=j+(deep?3:0), a=animals[id] ||= little(id);
      a.g.visible=true;
      a.t=-4;
      return a;
    });
    rocks.visible=true;
    reef.visible=!deep;
    const root=panel();
    root.innerHTML='<div class="trip-top"><button type="button" class="land">‹ To shore</button><button type="button" class="skip">Skip ride</button><span hidden></span></div><div class="trip-note" aria-live="polite" hidden></div>';
    const top=root.firstChild;
    trip={group,calm,keep,back,veil,book:state(s),day:s.total,t:0,watch:0,high:deep,score:top.lastChild,skip:top.children[1],line:root.lastChild};
    top.firstChild.onclick=leave;
    trip.skip.onclick=land;
    for (const a of group) {
      const b=a.button=document.createElement('button');
      b.className='sea-pal';
      b.hidden=true;
      b.setAttribute('aria-label','Greet '+pages[a.id][0].toLowerCase());
      b.onclick=()=>spot(a);
      root.append(b);
    }
    root.oncancel=e=>{e.preventDefault();leave()};
    if (calm) land();
    position();
    root.showModal();
  }
  function position() {
    const p=trip, u=smooth(0,ride,p.t), f=course.getPointAt(u), tangent=course.getTangentAt(u);
    p.x=f.x;
    p.z=f.z;
    p.turn=Math.atan2(-tangent.x,-tangent.z);
    p.row=p.landed ? 0 : smooth(0,1.1,p.t)*(1-smooth(ride-1.34,ride,p.t));
  }
  function tick(dt) {
    trip.t+=dt;
    if (trip.look && !trip.calm) {
      const q=trip.look.g.position;
      const target=Math.atan2(trip.x-q.x,trip.z-q.z);
      trip.watch+=(target-trip.watch)*(1-Math.exp(-7*dt));
    }
    if (trip.t>=ride && !trip.landed) land();
    position();
  }
  function view(a) {
    const p=trip, v=smooth(.1,ride,p.t), far=smooth(ride-3,ride,p.t),
      d=Math.max(10.2,6.65/a), rise=.55+.027*far,
      len=lerp(Math.max(7.8,4.43/a),d,far),
      x=p.x+.09*(1-v), z=p.z-1.06-2.27*far, y=1.06-.25*far;
    return [[x+1.36*(1-v),y+len*rise,z+len*Math.sqrt(1-rise*rise)],[x,y,z],[x,.51,z]];
  }
  function visit(p,t,you,bob) {
    const {g,oars}=hull;
    g.position.set(p.x,bob,p.z);
    g.rotation.set(0,p.turn,0);
    const rowing=p.calm?0:Math.sin(p.t*4.86);
    const {uSkiff,uRow,uGrotto,uNook}=World.su;
    uSkiff.value.set(p.x,p.z,Math.sin(p.turn),Math.cos(p.turn));
    uRow.value=p.row;
    uGrotto.value=p.high?1:-1;
    // Borrow the warm pool of light that follows the player on land.
    lamp=World.near.intensity;
    World.near.position.set(p.x,3.1,p.z-1.48);
    World.near.intensity=2.2+4.85*World.night;
    oars.forEach((o,j)=>{
      const d=j?1:-1;
      o.rotation.order='YXZ';
      o.rotation.set(0,d*lerp(-1.43,.51*rowing,p.row),d*lerp(-.062,-.34+.27*Math.cos(p.t*4.86),p.row));
    });
    const u=you.R.g;
    u.position.set(p.x,bob-.145,p.z);
    const b=you.R.b;
    if (p.row>0) {
      for (const d of [0,1]) {
        const arm=b['arm'+d], elbow=b['el'+d];
        arm.rotation.x=lerp(arm.rotation.x,-.34-rowing*.53,p.row);
        arm.rotation.z=lerp(arm.rotation.z,(d?1:-1)*.42,p.row);
        elbow.rotation.x=lerp(elbow.rotation.x,-.47+.23*rowing,p.row);
      }
      b.body.rotation.x+=p.row*(.093+.109*rowing);
    }
    if (p.look && !p.calm) {
      const elapsed=p.t-p.look.t;
      const wave=smooth(0,.24,elapsed)*(1-smooth(.98,1.39,elapsed));
      b.arm1.rotation.z+=1.17*wave;
      b.arm1.rotation.x-=.74*wave;
      b.el1.rotation.x-=(1.19+.37*Math.sin(14.8*elapsed))*wave;
      b.head.rotation.y+=.32*p.watch;
      b.head.rotation.x+=.16*wave;
    }
    u.rotation.set(0,Math.PI+p.turn+.72*p.watch+(p.calm?0:.074*rowing*p.row),0);
    if (p.calm) t=0;
    p.group.forEach(({g,bits,id,t:from},j)=>{
      const [x,z]=spots[j], w=t*2.6+j*2, age=p.t-from, k=p.calm?0:Math.sin(Math.PI*clamp(age/1.42,0,1)),
        hop=k*k, swim=p.high&&!p.calm, lift=id===3?.29:id===5?.06:0;
      g.position.set(cx+x+(swim?.181*Math.sin(w*.57):0), (p.high?lift+.055:.398) + (swim?.058*Math.sin(w):0) + (id===1||id===3?.55:.24)*hop,
        cz+z+(swim?.174*Math.sin(w):0)+hop*.23);
      uNook.value[j].set(g.position.x,g.position.z,p.high?.37:.785,hop);
      g.rotation.set(-.155-.094*hop, -x*.136+(p.calm?0:.15*Math.sin(w*.4)) + (id===1?TAU*smooth(.08,1.27,age)*(p.calm?0:1):0),
        p.calm?0:(.056+.162*hop)*Math.cos(w));
      g.scale.y=1+(p.calm?0:(id===3?.117:.036)*Math.sin(w));
      const quick=Math.sin(age*15);
      bits.forEach((b,i)=>{
        const d=i?1:-1;
        if (p.calm) return b.rotation.set(0,0,0);
        if (id===0) b.rotation.z=-d*(.29+.13*Math.sin(w)+hop*.4*quick);
        if (id===2) b.rotation.z=d*(.14*Math.sin(w)+hop*(.33+.39*quick));
        if (id===3) b.rotation.z=.31*Math.sin(w+i*.5) + (i-2)*.19;
        if (id===4||id===5) b.rotation.z=d*(.36*(id===4?Math.max(-.42,Math.sin(w)):Math.sin(w)) + .61*hop*quick);
      });
    });
  }
  function draw(t,s,h,available,out,calm,you) {
    const can=available && out;
    World.su.uSkiff.value.x=200;
    World.su.uGrotto.value=World.su.uRow.value=0;
    World.su.uLevel.value=can ? Math.sin(cycle(s.total,h)*Math.PI/6)*.305 : 0;
    const letter=can && !trip && waiting(s);
    if (letter && !bottleProp) bottleProp=beach();
    if (bottleProp) {
      bottleProp.g.visible=letter;
      if (letter) bottleProp.gleam.scale.setScalar(calm ? .72 : .34+.66*Math.pow(.5+.5*Math.sin(3.4*t),3));
    }
    const sailing=can && known(s);
    if (sailing && !hull) hull=skiff();
    if (!hull) return;
    hull.g.visible=sailing || !!trip;
    if (!hull.g.visible) return;
    const bob=calm ? .017 : .028+.043*Math.sin(2.4*t);
    if (trip) return visit(trip,t,you,bob);
    hull.g.position.set(moor[0],bob,moor[1]);
    hull.g.rotation.set(0,.13,calm?0:.03*Math.sin(t*1.3));
    World.su.uSkiff.value.set(...moor,Math.sin(.13),Math.cos(.13));
    hull.oars.forEach((o,j)=>o.rotation.set(0,j?-1.43:1.43,0));
  }
  function place() {
    World.near.intensity=lamp;
    if (!trip?.landed) return;
    for (const a of trip.group) {
      const v=a.g.position,[x,y]=World.project(v.x,v.y+.34,v.z);
      a.button.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
    }
  }
  return { note,pier,moor,known,waiting,hour,bottle,calendar,keepsake,start,tick,draw,place,view,leave,get on(){return !!trip} };
})();
