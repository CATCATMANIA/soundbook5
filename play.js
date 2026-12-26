function playGift(root, book) {
  book = book || {};
  var motion = book.motion === 'snap' ? 'snap' : 'smooth';
  var treats = (book.treats || []).slice(0, 7).map(function (item) {
    var pages = (item.pages || []).map(function (page) {
      return { time: Math.max(0, Number(page.time) || 0), text: String(page.text || '') };
    });
    if (!pages.length) pages.push({ time: 0, text: '' });
    return {
      name: item.name || '',
      image: item.image || '',
      shelf: Math.round(Number(item.shelf) || 1),
      song: item.song || '',
      vocal: item.vocal || '',
      inst: item.inst || '',
      drums: item.drums || '',
      snowSense: Math.max(0, Math.min(100, Math.round(Number(item.snowSense == null ? 50 : item.snowSense)))),
      snowPace: Math.max(0, Math.min(100, Math.round(Number(item.snowPace == null ? 40 : item.snowPace)))),
      pages: pages,
      taken: false,
      node: null,
      x: 0
    };
  });
  var trackIndex = 0;
  var hats = book.hats || [];
  var scarves = book.scarves || [];
  var hatIndex = hats.length ? 0 : -1;
  var scarfIndex = scarves.length ? 0 : -1;
  var shown = -1;
  var held = { left: false, right: false, jump: false };
  var keyHeld = { left: false, right: false, jump: false };
  var pointerHeld = { left: false, right: false, jump: false };
  var raf = 0;
  var seeking = false;
  var takeNear = function () {};

  root.innerHTML = '';
  root.dataset.phase = 'greet';
  root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  root.addEventListener('dragstart', function (e) { e.preventDefault(); });
  var doc = root.ownerDocument;
  var lastTapAt = 0;
  doc.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  doc.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  doc.addEventListener('gesturechange', function (e) { e.preventDefault(); }, { passive: false });
  doc.addEventListener('touchend', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var now = Date.now();
    if (now - lastTapAt <= 320) e.preventDefault();
    lastTapAt = now;
  }, { passive: false });
  root.classList.add(motion === 'snap' ? 'motion-snap' : 'motion-smooth');
  var fontCss = '';
  if (book.font) fontCss += '@font-face{font-family:Gift;src:url("' + book.font + '");}';
  if (fontCss) {
    var fontStyle = document.createElement('style');
    fontStyle.textContent = fontCss;
    root.ownerDocument.head.appendChild(fontStyle);
  }

  var sky = document.createElement('div');
  sky.className = 'sky';
  var canvas = document.createElement('canvas');
  canvas.className = 'snow';

  var stage = document.createElement('div');
  stage.className = 'stage';
  var greet = document.createElement('section');
  greet.className = 'greet';
  var title = document.createElement('h1');
  title.textContent = book.title || 'Тебе';
  function fitTitle() {
    var size = 68;
    title.style.fontSize = size + 'px';
    var limit = title.clientWidth;
    if (!limit) return;
    while (size > 16 && title.scrollWidth > limit + 1) {
      size -= 1;
      title.style.fontSize = size + 'px';
    }
  }
  var hello = document.createElement('p');
  hello.textContent = book.greeting || '';
  var startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'key';
  startBtn.textContent = book.playLabel || 'Играть';
  var skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'key skip';
  skipBtn.textContent = 'Плеер';
  greet.appendChild(title);
  greet.appendChild(hello);
  greet.appendChild(startBtn);
  greet.appendChild(skipBtn);

  var fit = document.createElement('div');
  fit.className = 'fit';
  var machine = document.createElement('div');
  machine.className = 'machine';
  var cabinet = document.createElement('div');
  cabinet.className = 'cabinet';
  var marquee = document.createElement('div');
  marquee.className = 'marquee';
  marquee.textContent = book.marquee || 'ЗИМА';
  var screen = document.createElement('div');
  screen.className = 'screen';

  var dress = document.createElement('div');
  dress.className = 'dress';
  var hatCol = document.createElement('div');
  hatCol.className = 'pick hats';
  var hero = document.createElement('div');
  hero.className = 'hero';
  var stack = document.createElement('div');
  stack.className = 'stack';
  var baseImg = document.createElement('img');
  var hatImg = document.createElement('img');
  var scarfImg = document.createElement('img');
  baseImg.alt = '';
  hatImg.alt = '';
  scarfImg.alt = '';
  stack.appendChild(baseImg);
  stack.appendChild(hatImg);
  stack.appendChild(scarfImg);
  hero.appendChild(stack);
  var catBox = document.createElement('div');
  catBox.className = 'cat-box';
  var catStand = document.createElement('img');
  var catSit = document.createElement('img');
  catStand.className = 'stand';
  catSit.className = 'sit';
  catStand.alt = '';
  catSit.alt = '';
  catBox.appendChild(catStand);
  catBox.appendChild(catSit);
  hero.appendChild(catBox);
  var meow = document.createElement('audio');
  meow.preload = 'auto';
  meow.volume = 0.5;
  if (book.catMeow) meow.src = book.catMeow;
  var scarfCol = document.createElement('div');
  scarfCol.className = 'pick scarves';
  dress.appendChild(hatCol);
  dress.appendChild(hero);
  dress.appendChild(scarfCol);

  var climb = document.createElement('div');
  climb.className = 'climb';
  var world = document.createElement('div');
  world.className = 'world';
  var actor = document.createElement('div');
  actor.className = 'actor';
  var actorBase = document.createElement('img');
  var actorHat = document.createElement('img');
  var actorScarf = document.createElement('img');
  actorBase.alt = '';
  actorHat.alt = '';
  actorScarf.alt = '';
  actor.appendChild(actorBase);
  actor.appendChild(actorHat);
  actor.appendChild(actorScarf);
  world.appendChild(actor);
  climb.appendChild(world);
  var tally = document.createElement('div');
  tally.className = 'tally';
  tally.textContent = '0/' + treats.length;
  var toast = document.createElement('div');
  toast.className = 'toast';
  screen.appendChild(dress);
  screen.appendChild(climb);
  screen.appendChild(tally);
  screen.appendChild(toast);

  var deck = document.createElement('div');
  deck.className = 'deck';
  var pad = document.createElement('div');
  pad.className = 'pad';
  function pixelSvg(kind) {
    if (kind === 'left') return '<svg viewBox="0 0 5 7" fill="currentColor" shape-rendering="crispEdges"><rect x="3" y="0" width="1" height="7"/><rect x="2" y="1" width="1" height="5"/><rect x="1" y="2" width="1" height="3"/><rect x="0" y="3" width="1" height="1"/></svg>';
    if (kind === 'right') return '<svg viewBox="0 0 5 7" fill="currentColor" shape-rendering="crispEdges"><rect x="1" y="0" width="1" height="7"/><rect x="2" y="1" width="1" height="5"/><rect x="3" y="2" width="1" height="3"/><rect x="4" y="3" width="1" height="1"/></svg>';
    if (kind === 'up') return '<svg viewBox="0 0 7 5" fill="currentColor" shape-rendering="crispEdges"><rect x="0" y="3" width="7" height="1"/><rect x="1" y="2" width="5" height="1"/><rect x="2" y="1" width="3" height="1"/><rect x="3" y="0" width="1" height="1"/></svg>';
    if (kind === 'play') return '<svg viewBox="0 0 5 7" fill="currentColor" shape-rendering="crispEdges"><rect x="0" y="0" width="1" height="7"/><rect x="1" y="1" width="1" height="5"/><rect x="2" y="2" width="1" height="3"/><rect x="3" y="3" width="1" height="1"/></svg>';
    return '<svg viewBox="0 0 6 6" fill="currentColor" shape-rendering="crispEdges"><rect x="0" y="0" width="6" height="6"/></svg>';
  }
  function pixelArrow(dir) {
    var mark = document.createElement('i');
    mark.className = 'px-arrow';
    mark.innerHTML = pixelSvg(dir === 'left' ? 'left' : (dir === 'right' ? 'right' : 'up'));
    mark.setAttribute('aria-hidden', 'true');
    return mark;
  }
  var upBtn = document.createElement('button');
  upBtn.type = 'button';
  upBtn.className = 'key pad-u';
  upBtn.appendChild(pixelArrow('up'));
  upBtn.setAttribute('aria-label', 'Прыжок');
  var leftBtn = document.createElement('button');
  leftBtn.type = 'button';
  leftBtn.className = 'key pad-l';
  leftBtn.appendChild(pixelArrow('left'));
  leftBtn.setAttribute('aria-label', 'Влево');
  var rightBtn = document.createElement('button');
  rightBtn.type = 'button';
  rightBtn.className = 'key pad-r';
  rightBtn.appendChild(pixelArrow('right'));
  rightBtn.setAttribute('aria-label', 'Вправо');
  pad.appendChild(upBtn);
  pad.appendChild(leftBtn);
  pad.appendChild(rightBtn);
  var sideKeys = document.createElement('div');
  sideKeys.className = 'side-keys';
  var jumpBtn = document.createElement('button');
  jumpBtn.type = 'button';
  jumpBtn.className = 'key jump-key';
  jumpBtn.textContent = 'Прыжок';
  var takeBtn = document.createElement('button');
  takeBtn.type = 'button';
  takeBtn.className = 'key take-key';
  takeBtn.textContent = 'Взять';
  var nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'key next';
  nextBtn.textContent = book.nextLabel || 'Далее';
  sideKeys.appendChild(jumpBtn);
  sideKeys.appendChild(takeBtn);
  sideKeys.appendChild(nextBtn);
  deck.appendChild(pad);
  deck.appendChild(sideKeys);
  var grill = document.createElement('div');
  grill.className = 'grill';
  var field = document.createElement('canvas');
  field.className = 'flakes';
  var glass = document.createElement('div');
  glass.className = 'glass';
  screen.appendChild(field);
  screen.appendChild(glass);
  var garland = document.createElement('div');
  garland.className = 'garland';
  for (var bulb = 0; bulb < 8; bulb++) garland.appendChild(document.createElement('b'));
  var foot = document.createElement('div');
  foot.className = 'foot';
  var toys = document.createElement('div');
  toys.className = 'toys';
  [
    { id: 'red', color: '#d6453a', name: 'Красная' },
    { id: 'green', color: '#2f8f4a', name: 'Зелёная' },
    { id: 'blue', color: '#3a6fbf', name: 'Синяя' },
    { id: 'gold', color: '#f0c14a', name: 'Жёлтая' },
    { id: 'purple', color: '#7a3db5', name: 'Фиолетовая' }
  ].forEach(function (item) {
    var toy = document.createElement('button');
    toy.type = 'button';
    toy.className = 'toy';
    toy.setAttribute('data-color', item.id);
    toy.setAttribute('aria-label', item.name);
    var lamp = document.createElement('i');
    lamp.style.background = item.color;
    toy.appendChild(lamp);
    toys.appendChild(toy);
  });
  var plate = document.createElement('div');
  plate.className = 'plate';
  for (var screw = 0; screw < 4; screw++) plate.appendChild(document.createElement('i'));
  var coin = document.createElement('div');
  coin.className = 'coin';
  plate.appendChild(coin);
  foot.appendChild(toys);
  foot.appendChild(plate);
  cabinet.appendChild(marquee);
  cabinet.appendChild(garland);
  cabinet.appendChild(screen);
  cabinet.appendChild(deck);
  cabinet.appendChild(foot);
  cabinet.appendChild(grill);

  var finale = document.createElement('section');
  finale.className = 'finale';
  var reel = document.createElement('div');
  reel.className = 'reel';
  var reelPrev = document.createElement('button');
  reelPrev.type = 'button';
  reelPrev.className = 'key';
  reelPrev.appendChild(pixelArrow('left'));
  reelPrev.setAttribute('aria-label', 'Предыдущая вкусняшка');
  var reelWindow = document.createElement('div');
  reelWindow.className = 'reel-window';
  var reelNext = document.createElement('button');
  reelNext.type = 'button';
  reelNext.className = 'key';
  reelNext.appendChild(pixelArrow('right'));
  reelNext.setAttribute('aria-label', 'Следующая вкусняшка');
  var reelCards = [];
  treats.forEach(function (item, index) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'reel-card';
    if (item.image) {
      var pic = document.createElement('img');
      pic.alt = item.name || '';
      pic.draggable = false;
      pic.src = item.image;
      card.appendChild(pic);
    }
    card.addEventListener('click', function () { if (!reelDragged) chooseTrack(index); });
    reelWindow.appendChild(card);
    reelCards.push(card);
  });
  reel.appendChild(reelPrev);
  reel.appendChild(reelWindow);
  reel.appendChild(reelNext);
  var bookEl = document.createElement('div');
  bookEl.className = 'book';
  var player = document.createElement('div');
  player.className = 'player';
  var playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'key';
  playBtn.innerHTML = '<i class="px-ico">' + pixelSvg('play') + '</i>Слушать';
  var stopBtn = document.createElement('button');
  stopBtn.type = 'button';
  stopBtn.className = 'key';
  stopBtn.innerHTML = '<i class="px-ico">' + pixelSvg('stop') + '</i>Стоп';
  var range = document.createElement('input');
  range.className = 'bar';
  range.type = 'range';
  range.min = '0';
  range.max = '1000';
  range.value = '0';
  range.disabled = !(treats[0] && treats[0].song);
  var timeEl = document.createElement('span');
  timeEl.className = 'time';
  timeEl.textContent = treats[0] && treats[0].song ? '0:00' : '';
  player.appendChild(playBtn);
  player.appendChild(stopBtn);
  player.appendChild(range);
  player.appendChild(timeEl);
  var stemRow = document.createElement('div');
  stemRow.className = 'stems';
  player.appendChild(stemRow);
  var note = document.createElement('p');
  note.className = 'note';
  note.textContent = 'У этой вкусняшки пока нет песни.';
  note.hidden = !!(treats[0] && treats[0].song);
  finale.appendChild(reel);
  finale.appendChild(bookEl);
  finale.appendChild(player);
  finale.appendChild(note);

  machine.appendChild(cabinet);
  fit.appendChild(machine);
  stage.appendChild(greet);
  stage.appendChild(fit);
  stage.appendChild(finale);
  if (book.bgGif) {
    var bg = document.createElement('img');
    bg.className = 'bg-gif';
    bg.alt = '';
    bg.src = book.bgGif;
    bg.addEventListener('error', function () { bg.remove(); });
    sky.appendChild(bg);
  }
  var moon = document.createElement('div');
  moon.className = 'moon';
  var moonAura = document.createElement('i');
  moonAura.className = 'aura';
  var moonImg = document.createElement('img');
  moonImg.src = book.moon || 'images/moon.png';
  moonImg.alt = '';
  moonImg.onerror = function () {
    if (typeof sampleArt === 'function') moonImg.src = sampleArt().moon;
  };
  moon.appendChild(moonAura);
  moon.appendChild(moonImg);
  sky.appendChild(moon);
  sky.appendChild(canvas);

  sky.appendChild(stage);
  root.appendChild(sky);

  var audio = document.createElement('audio');
  audio.preload = 'auto';
  finale.appendChild(audio);
  var lead = { id: 'song', el: audio, on: true, lead: true };
  var mates = [];
  var mixCtx = null;
  function tuneParts(item) {
    var list = [];
    if (!item) return list;
    if (item.song) list.push({ id: 'song', url: item.song });
    if (item.vocal) list.push({ id: 'vocal', url: item.vocal });
    if (item.inst) list.push({ id: 'inst', url: item.inst });
    if (item.drums) list.push({ id: 'drums', url: item.drums });
    return list;
  }
  function stemTitle(id) {
    if (id === 'vocal') return 'Вокал';
    if (id === 'inst') return 'Музыка';
    if (id === 'drums') return 'Ударные';
    return 'Трек';
  }
  function voiceList() {
    var list = [];
    if (lead.el && lead.el.getAttribute('src')) list.push(lead);
    mates.forEach(function (mate) { list.push(mate); });
    return list;
  }
  function paintStems(parts) {
    stemRow.innerHTML = '';
    var switches = parts.filter(function (part) { return part.id !== 'song'; });
    if (switches.length < 2) return;
    switches.forEach(function (part) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'stem';
      button.setAttribute('data-stem', part.id);
      button.textContent = stemTitle(part.id);
      button.addEventListener('click', function () {
        var voice = part.id === lead.id ? lead : null;
        if (!voice) {
          for (var i = 0; i < mates.length; i++) if (mates[i].id === part.id) voice = mates[i];
        }
        if (!voice) return;
        voice.on = !voice.on;
        voice.el.volume = voice.on ? 1 : 0;
        button.classList.toggle('off', !voice.on);
      });
      stemRow.appendChild(button);
    });
  }
  function mountTune(item) {
    mates.forEach(function (mate) {
      mate.el.pause();
      if (mate.el.parentNode) mate.el.parentNode.removeChild(mate.el);
    });
    mates = [];
    var parts = tuneParts(item);
    paintStems(parts);
    if (!parts.length) {
      audio.removeAttribute('src');
      try { audio.load(); } catch (error) {}
      lead.id = 'song';
      lead.on = true;
      range.disabled = true;
      note.hidden = false;
      timeEl.textContent = '';
      return;
    }
    lead.id = parts[0].id;
    lead.on = true;
    audio.src = parts[0].url;
    range.disabled = false;
    note.hidden = true;
    timeEl.textContent = '0:00';
    for (var i = 1; i < parts.length; i++) {
      var el = document.createElement('audio');
      el.preload = 'auto';
      el.src = parts[i].url;
      finale.appendChild(el);
      mates.push({ id: parts[i].id, el: el, on: true });
    }
  }
  function seekAll(time) {
    voiceList().forEach(function (voice) {
      try { voice.el.currentTime = time; } catch (error) {}
    });
  }
  function pauseAll() {
    voiceList().forEach(function (voice) { voice.el.pause(); });
  }
  function playAll() {
    armEar();
    var time = audio.currentTime || 0;
    voiceList().forEach(function (voice) {
      if (!voice.lead && Math.abs((voice.el.currentTime || 0) - time) > 0.08) {
        try { voice.el.currentTime = time; } catch (error) {}
      }
      voice.el.volume = voice.on ? 1 : 0;
      var pending = voice.el.play();
      if (pending && pending.catch) pending.catch(function () {});
    });
  }
  mountTune(treats[0]);

  function layer(img, url) {
    if (!url) {
      img.removeAttribute('src');
      img.hidden = true;
      return;
    }
    img.hidden = false;
    img.src = url;
  }
  function currentHat() { return hatIndex >= 0 ? hats[hatIndex].image : ''; }
  function currentScarf() { return scarfIndex >= 0 ? scarves[scarfIndex].image : ''; }
  function paintHero() {
    layer(baseImg, book.snowman || '');
    layer(hatImg, currentHat());
    layer(scarfImg, currentScarf());
    layer(actorBase, book.snowman || '');
    layer(actorHat, currentHat());
    layer(actorScarf, currentScarf());
    layer(catStand, book.cat || '');
    layer(catSit, book.catSit || '');
  }
  var tuneOrder = ['red', 'gold', 'green', 'blue', 'red', 'gold', 'green', 'purple'];
  var tuneNotes = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
  var tuneStep = 0;
  var tuneWon = false;
  var tuneCtx = null;
  function tuneBeep(freq, good) {
    var Ctx = root.ownerDocument.defaultView.AudioContext || root.ownerDocument.defaultView.webkitAudioContext;
    if (!Ctx) return;
    if (!tuneCtx) tuneCtx = new Ctx();
    if (tuneCtx.state === 'suspended') tuneCtx.resume();
    var now = tuneCtx.currentTime;
    var osc = tuneCtx.createOscillator();
    var gain = tuneCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = good ? freq : 98;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(good ? 0.33 : 0.035, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (good ? 0.38 : 0.07));
    osc.connect(gain);
    gain.connect(tuneCtx.destination);
    osc.start(now);
    osc.stop(now + (good ? 0.4 : 0.08));
  }
  toys.addEventListener('click', function (event) {
    var toy = event.target.closest ? event.target.closest('.toy') : null;
    if (!toy || tuneWon || root.dataset.phase !== 'dress') return;
    var color = toy.getAttribute('data-color');
    if (color === tuneOrder[tuneStep]) {
      tuneBeep(tuneNotes[tuneStep], true);
      tuneStep += 1;
      if (tuneStep === tuneOrder.length) {
        tuneWon = true;
        showCat();
      }
      return;
    }
    tuneBeep(0, false);
    tuneStep = 0;
  });
  function showCat() {
    dress.classList.add('found');
    catBox.classList.remove('show-sit', 'rise', 'squash');
    function afterDown() {
      if (catBox.dataset.step !== 'down') return;
      catBox.dataset.step = 'up';
      if (book.catSit) catBox.classList.add('show-sit');
      if (meow.getAttribute('src')) {
        try { meow.currentTime = 0; } catch (error) {}
        var pending = meow.play();
        if (pending && pending.catch) pending.catch(function () {});
      }
      catBox.classList.remove('squash');
      catBox.classList.add('rise');
      setTimeout(function () {
        if (catBox.dataset.step !== 'up') return;
        catBox.dataset.step = 'rest';
        catBox.classList.remove('show-sit', 'rise');
      }, 420);
    }
    catBox.addEventListener('transitionend', function onMove(event) {
      if (event.propertyName !== 'transform' || catBox.dataset.step !== 'down') return;
      afterDown();
    });
    catBox.dataset.step = 'down';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        catBox.classList.add('squash');
        setTimeout(afterDown, 360);
      });
    });
  }
  function fillPick(col, list, kind) {
    col.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-pick';
      empty.textContent = kind === 'hat' ? 'Шляп нет' : 'Шарфов нет';
      col.appendChild(empty);
      return;
    }
    list.forEach(function (item, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', item.name || (kind === 'hat' ? 'Шляпа' : 'Шарф'));
      var mini = document.createElement('span');
      mini.className = 'mini';
      var body = document.createElement('img');
      body.src = book.snowman || '';
      body.alt = '';
      var cloth = document.createElement('img');
      cloth.src = item.image;
      cloth.alt = '';
      mini.appendChild(body);
      mini.appendChild(cloth);
      button.appendChild(mini);
      button.classList.toggle('on', index === (kind === 'hat' ? hatIndex : scarfIndex));
      button.addEventListener('click', function () {
        if (kind === 'hat') hatIndex = index;
        else scarfIndex = index;
        col.querySelectorAll('button').forEach(function (el, i) {
          el.classList.toggle('on', i === index);
        });
        paintHero();
      });
      col.appendChild(button);
    });
  }
  function setPhase(name) {
    root.dataset.phase = name;
    root.classList.toggle('lock', name === 'dress' || name === 'climb');
    if (name !== 'climb') {
      keyHeld.left = keyHeld.right = keyHeld.jump = false;
      pointerHeld.left = pointerHeld.right = pointerHeld.jump = false;
      refreshHeld();
    }
    if (name === 'dress' || name === 'climb') requestAnimationFrame(function () {
      fitMachine();
      if (!reduced) fitField();
    });
  }
  // Корпус нарисован в одном размере и целиком уменьшается, чтобы белая рамка не уезжала за край окна.
  function fitMachine() {
    if (root.dataset.phase !== 'dress' && root.dataset.phase !== 'climb') return;
    var naturalW = cabinet.offsetWidth;
    var naturalH = cabinet.offsetHeight;
    if (!naturalW || !naturalH) return;
    var extraW = 28;
    var extraH = 36;
    var box = view.getComputedStyle(stage);
    var availW = stage.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
    var availH = stage.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom);
    var scale = Math.min(availW / (naturalW + extraW), availH / (naturalH + extraH)) * 0.98;
    if (!isFinite(scale) || scale <= 0) scale = 1;
    machine.style.top = Math.round(14 * scale) + 'px';
    machine.style.transform = 'translateX(-50%) scale(' + scale.toFixed(4) + ')';
    fit.style.width = Math.ceil((naturalW + extraW) * scale) + 'px';
    fit.style.height = Math.ceil((naturalH + extraH) * scale) + 'px';
  }
  function refreshHeld() {
    held.left = !!(keyHeld.left || pointerHeld.left);
    held.right = !!(keyHeld.right || pointerHeld.right);
    held.jump = !!(keyHeld.jump || pointerHeld.jump);
    leftBtn.classList.toggle('on', held.left);
    rightBtn.classList.toggle('on', held.right);
    upBtn.classList.toggle('on', held.jump);
    jumpBtn.classList.toggle('on', held.jump);
  }
  function bindHold(button, code) {
    function down(event) {
      event.preventDefault();
      pointerHeld[code] = true;
      refreshHeld();
    }
    function up() {
      pointerHeld[code] = false;
      refreshHeld();
    }
    button.addEventListener('pointerdown', down);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', up);
    button.addEventListener('pointerleave', up);
  }
  function buildTower() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    world.querySelectorAll('.plat').forEach(function (node) { node.remove(); });
    if (!world.contains(actor)) world.appendChild(actor);
    var width = climb.clientWidth || 340;
    var count = Math.round(Number(book.platforms) || 10);
    if (count < 3) count = 3;
    if (count > 20) count = 20;
    var gap = 142;
    var plats = [];
    var lastSide = 0;
    var streak = 0;
    var lastTally = '';
    var lastActorLeft = '';
    var lastActorBottom = '';
    var lastActorTurn = '';
    var lastStepAt = 0;
    var stepAcc = 0;
    var FIXED_MS = 1000 / 60;
    // Полки одной ширины на любом экране и примерно на треть уже, чем раньше.
    var wide = Math.round(width * 0.38);
    if (wide > 150) wide = 150;
    if (wide < 112) wide = 112;
    for (var i = 0; i < count; i++) {
      var side = 0;
      if (i > 0) {
        side = Math.random() < 0.5 ? 0 : 1;
        if (side === lastSide) {
          streak += 1;
          if (streak >= 3) { side = 1 - side; streak = 0; }
        } else streak = 0;
      }
      lastSide = side;
      plats.push({
        x: side === 0 ? 16 : Math.max(16, width - wide - 16),
        y: 36 + i * gap,
        w: wide,
        goods: [],
        sink: 0,
        sinkV: 0
      });
    }
    treats.forEach(function (item) {
      var index = item.shelf - 1;
      if (index < 0) index = 0;
      if (index > count - 1) index = count - 1;
      item.taken = false;
      item.isNear = false;
      item.platIndex = index;
      plats[index].goods.push(item);
    });
    plats.forEach(function (plat) {
      var node = document.createElement('div');
      node.className = 'plat';
      plat.goods.forEach(function (item, index) {
        var shift = (index - (plat.goods.length - 1) / 2) * 60;
        item.x = plat.x + plat.w / 2 + shift - 55;
        var shade = document.createElement('i');
        shade.className = 'treat-shadow';
        shade.style.left = (plat.w / 2 + shift) + 'px';
        var pic = document.createElement('img');
        pic.className = 'treat';
        pic.alt = item.name || '';
        pic.style.left = (plat.w / 2 + shift) + 'px';
        if (item.image) pic.src = item.image;
        item.node = pic;
        item.shade = shade;
        node.appendChild(shade);
        node.appendChild(pic);
      });
      world.insertBefore(node, actor);
    });
    var nodes = world.querySelectorAll('.plat');
    var px = plats[0].x + 20;
    var py = plats[0].y + 20;
    var vx = 0;
    var vy = 0;
    var cam = 0;
    var grounded = true;
    var jumping = false;
    var face = 1;
    var lean = 0;
    var burst = 0;
    var burstSide = 0;
    var won = false;
    var groundPlat = plats[0];
    screen.classList.remove('miss');
    function paint(now) {
      var bob = Math.sin((now || 0) / 320) * 4.5;
      var lift = (bob + 4.5) / 9;
      for (var n = 0; n < plats.length; n++) {
        var plat = plats[n];
        var left = plat.x + 'px';
        var widePx = plat.w + 'px';
        var bottom = (plat.y - cam - plat.sink) + 'px';
        if (plat.lastLeft !== left) {
          nodes[n].style.left = left;
          plat.lastLeft = left;
        }
        if (plat.lastWidth !== widePx) {
          nodes[n].style.width = widePx;
          plat.lastWidth = widePx;
        }
        if (plat.lastBottom !== bottom) {
          nodes[n].style.bottom = bottom;
          plat.lastBottom = bottom;
        }
      }
      var aim = Math.max(-1, Math.min(1, vx / 3.15)) * 12;
      lean += (aim - lean) * (burst > 0 ? 0.34 : 0.1);
      if (vx > 0.55) face = 1;
      else if (vx < -0.55) face = -1;
      var stand = grounded && groundPlat ? groundPlat.sink : 0;
      var actorLeft = Math.round(px) + 'px';
      var actorBottom = Math.round(py - cam - stand) + 'px';
      var actorTurn = 'scaleX(' + face + ') rotate(' + (lean * face).toFixed(2) + 'deg)';
      if (lastActorLeft !== actorLeft) {
        actor.style.left = actorLeft;
        lastActorLeft = actorLeft;
      }
      if (lastActorBottom !== actorBottom) {
        actor.style.bottom = actorBottom;
        lastActorBottom = actorBottom;
      }
      if (lastActorTurn !== actorTurn) {
        actor.style.transform = actorTurn;
        lastActorTurn = actorTurn;
      }
      for (var i = 0; i < treats.length; i++) {
        var item = treats[i];
        if (!item.node || item.taken) continue;
        var treatBottom = (34 + bob) + 'px';
        if (item._lastB !== treatBottom) {
          item.node.style.bottom = treatBottom;
          item._lastB = treatBottom;
        }
        if (item.shade) {
          var wideShadow = 1.15 - lift * 0.45;
          var shadeTurn = 'translateX(-50%) scaleX(' + wideShadow.toFixed(3) + ')';
          var shadeFade = String(0.22 + (1 - lift) * 0.28);
          if (item._lastShT !== shadeTurn) {
            item.shade.style.transform = shadeTurn;
            item._lastShT = shadeTurn;
          }
          if (item._lastShO !== shadeFade) {
            item.shade.style.opacity = shadeFade;
            item._lastShO = shadeFade;
          }
        }
        var feet = px + 36;
        var overlap = feet + 40 > item.x && feet < item.x + 110;
        var host = plats[item.platIndex];
        var close = host && Math.abs(py - (host.y + 20)) < 48;
        var isNear = !!(overlap && close && !item.taken);
        if (item.isNear !== isNear) {
          item.node.classList.toggle('near', isNear);
          item.isNear = isNear;
        }
      }
      var got = 0;
      for (var t = 0; t < treats.length; t++) { if (treats[t].taken) got += 1; }
      var tallyText = got + '/' + treats.length;
      if (tallyText !== lastTally) {
        tally.textContent = tallyText;
        lastTally = tallyText;
      }
      if (treats.length && got === treats.length && !won) {
        won = true;
        setTimeout(win, 700);
      }
    }
    function respawn() {
      px = plats[0].x + 20;
      py = plats[0].y + 20;
      vx = 0;
      vy = 0;
      cam = 0;
      grounded = true;
      groundPlat = plats[0];
      jumping = false;
      screen.classList.add('miss');
      setTimeout(function () { screen.classList.remove('miss'); }, 280);
    }
    function tick(now) {
      if (root.ownerDocument.hidden) {
        lastStepAt = 0;
        raf = requestAnimationFrame(tick);
        return;
      }
      if (root.dataset.phase !== 'climb' || won) return;
      var elapsed = lastStepAt ? Math.min(80, Math.max(0, now - lastStepAt)) : FIXED_MS;
      lastStepAt = now;
      stepAcc += elapsed;
      var steps = 0;
      while (stepAcc >= FIXED_MS && steps < 4) {
        var wasAir = !grounded;
        var topSpeed = 3.15;
        var side = 0;
        if (held.left && !held.right) side = -1;
        else if (held.right && !held.left) side = 1;
        if (side && side !== burstSide) {
          burstSide = side;
          burst = 9;
          vx += side * 1.55;
        }
        if (!side) {
          burstSide = 0;
          burst = 0;
          if (vx > 0) vx = Math.max(0, vx - 0.24);
          else if (vx < 0) vx = Math.min(0, vx + 0.24);
        } else if (burst > 6) {
          vx += (side * 0.9 - vx) * 0.5;
          burst -= 1;
        } else if (burst > 0) {
          vx += side * 0.22;
          burst -= 1;
        } else {
          var step = grounded ? 0.15 : 0.08;
          vx += side * step;
        }
        if (vx > topSpeed) vx = topSpeed;
        if (vx < -topSpeed) vx = -topSpeed;
        if (held.jump && grounded && !jumping) {
          vy = 11.4;
          jumping = true;
          grounded = false;
          groundPlat = null;
          gameSound('jump');
        }
        if (grounded) jumping = false;
        vy -= 0.34;
        px += vx;
        var limit = (climb.clientWidth || width) - 128;
        if (px < 0) px = 0;
        if (px > limit) px = limit;
        for (var i = 0; i < plats.length; i++) {
          var plat = plats[i];
          plat.sinkV += -0.145 * plat.sink - 0.25 * plat.sinkV;
          plat.sink += plat.sinkV;
          if (plat.sink > 7) plat.sink = 7;
          if (Math.abs(plat.sink) < 0.05 && Math.abs(plat.sinkV) < 0.05) {
            plat.sink = 0;
            plat.sinkV = 0;
          }
        }
        var next = py + vy;
        var landed = null;
        var surface = 20;
        if (vy <= 0) {
          for (var p = 0; p < plats.length; p++) {
            var plat = plats[p];
            if (py >= plat.y + surface - 2 && next <= plat.y + surface && px + 108 > plat.x && px + 20 < plat.x + plat.w) {
              if (!landed || plat.y > landed.y) {
                next = plat.y + surface;
                landed = plat;
              }
            }
          }
        }
        if (landed) {
          vy = 0;
          grounded = true;
          jumping = false;
          groundPlat = landed;
          if (wasAir) {
            landed.sinkV = 4.6;
            lean = Math.min(8, lean);
          }
        } else if (vy <= 0) {
          grounded = false;
          groundPlat = null;
        }
        py = next;
        if (py > cam + 150) cam = py - 150;
        if (py < cam + 16) respawn();
        stepAcc -= FIXED_MS;
        steps += 1;
      }
      if (steps >= 4) stepAcc = 0;
      paint(now);
      raf = requestAnimationFrame(tick);
    }
    function nearest() {
      var found = null;
      treats.forEach(function (item) {
        if (item.taken || !item.node) return;
        if (item.node.classList.contains('near')) found = item;
      });
      return found;
    }
    function gameSound(kind) {
      var Ctx = root.ownerDocument.defaultView.AudioContext || root.ownerDocument.defaultView.webkitAudioContext;
      if (!Ctx) return;
      if (!tuneCtx) tuneCtx = new Ctx();
      if (tuneCtx.state === 'suspended') tuneCtx.resume();
      var now = tuneCtx.currentTime;
      var osc = tuneCtx.createOscillator();
      var gain = tuneCtx.createGain();
      osc.type = 'square';
      if (kind === 'jump') {
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.16, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.22);
      }
      osc.connect(gain);
      gain.connect(tuneCtx.destination);
    }
    takeNear = function () {
      if (won || root.dataset.phase !== 'climb') return;
      var item = nearest();
      if (!item) {
        toast.textContent = book.missText || 'Поблизости нет вкусняшек';
        toast.classList.remove('show');
        void toast.offsetWidth;
        toast.classList.add('show');
        return;
      }
      item.taken = true;
      gameSound('take');
      item.isNear = false;
      item.node.classList.remove('near');
      item.node.classList.add('pop');
      if (item.shade) item.shade.hidden = true;
      var node = item.node;
      setTimeout(function () { node.hidden = true; }, 320);
      paint();
    };
    paint();
    raf = requestAnimationFrame(tick);
  }
  function win() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    setPhase('song');
    renderLyrics();
    shown = -1;
    function placeLyrics() { shown = -1; sync(audio.currentTime || 0); }
    requestAnimationFrame(function () { requestAnimationFrame(placeLyrics); });
    setTimeout(placeLyrics, 80);
    setTimeout(placeLyrics, 360);
    setTimeout(function () { cabinet.hidden = true; }, motion === 'snap' ? 280 : 760);
  }

  function clock(seconds) {
    seconds = Math.max(0, Number(seconds) || 0);
    var mins = Math.floor(seconds / 60);
    var rest = Math.floor(seconds % 60);
    return mins + ':' + (rest < 10 ? '0' : '') + rest;
  }
  function trackPages() {
    var item = treats[trackIndex] || { pages: [{ time: 0, text: '' }], song: '' };
    return item.pages && item.pages.length ? item.pages : [{ time: 0, text: '' }];
  }
  function lyricLines() {
    return trackPages().slice().sort(function (a, b) { return a.time - b.time; });
  }
  var lyricRowNodes = [];
  var lyricTopPad = null;
  var lyricBottomPad = null;
  function renderLyrics() {
    var pages = lyricLines();
    bookEl.innerHTML = '';
    lyricRowNodes = [];
    var topPad = document.createElement('div');
    topPad.className = 'lyric-pad';
    var bottomPad = document.createElement('div');
    bottomPad.className = 'lyric-pad';
    lyricTopPad = topPad;
    lyricBottomPad = bottomPad;
    bookEl.appendChild(topPad);
    pages.forEach(function (page) {
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'lyric';
      row.textContent = String(page.text || ' ').split('\n')[0];
      row.addEventListener('click', function () {
        var item = treats[trackIndex];
        if (!item || !tuneParts(item).length) return;
        seekAll(page.time);
        playAll();
        sync(page.time);
      });
      bookEl.appendChild(row);
      lyricRowNodes.push(row);
    });
    bookEl.appendChild(bottomPad);
    shown = -1;
  }
  function paintReel() {
    reelCards.forEach(function (card, index) {
      var delta = index - trackIndex;
      card.style.transform = 'translateX(' + (delta * 78) + '%) scale(' + (delta === 0 ? 1 : 0.68) + ')';
      card.style.opacity = delta === 0 ? '1' : (Math.abs(delta) === 1 ? '0.42' : '0');
      card.style.zIndex = String(8 - Math.abs(delta));
    });
  }
  function chooseTrack(index) {
    if (!treats.length) return;
    if (index < 0) index = 0;
    if (index >= treats.length) index = treats.length - 1;
    trackIndex = index;
    pauseAll();
    var item = treats[index];
    mountTune(item);
    try { seekAll(0); } catch (error) {}
    renderLyrics();
    sync(0);
    range.value = '0';
    timeEl.textContent = tuneParts(item).length ? '0:00' : '';
    note.hidden = !!tuneParts(item).length;
    paintReel();
  }
  function sync(time) {
    var pages = lyricLines();
    var index = 0;
    for (var i = 0; i < pages.length; i++) if (time + 0.012 >= pages[i].time) index = i;
    if (index === shown) return;
    if (!bookEl.clientHeight) return;
    var rows = lyricRowNodes;
    for (var n = 0; n < rows.length; n++) rows[n].classList.toggle('on', n === index);
    if (rows[index] && index !== shown) {
      var row = rows[index];
      var pad = Math.max(0, (bookEl.clientHeight - row.offsetHeight) / 2);
      if (lyricTopPad) lyricTopPad.style.height = pad + 'px';
      if (lyricBottomPad) lyricBottomPad.style.height = pad + 'px';
      var top = row.getBoundingClientRect().top - bookEl.getBoundingClientRect().top + bookEl.scrollTop;
      var target = top - (bookEl.clientHeight - row.offsetHeight) / 2;
      bookEl.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
    shown = index;
  }
  function paintTime() {
    if (!audio.duration || seeking) return;
    range.value = String(Math.round(audio.currentTime / audio.duration * 1000));
    timeEl.textContent = clock(audio.currentTime) + ' / ' + clock(audio.duration);
  }

  paintHero();
  fillPick(hatCol, hats, 'hat');
  fillPick(scarfCol, scarves, 'scarf');
  renderLyrics();
  paintReel();

  startBtn.addEventListener('click', function () { setPhase('dress'); });
  skipBtn.addEventListener('click', function () {
    root.classList.add('skip-machine');
    fit.hidden = true;
    cabinet.hidden = true;
    win();
  });
  nextBtn.addEventListener('click', function () {
    setPhase('climb');
    buildTower();
  });
  bindHold(leftBtn, 'left');
  bindHold(rightBtn, 'right');
  bindHold(upBtn, 'jump');
  bindHold(jumpBtn, 'jump');
  takeBtn.addEventListener('click', function () { takeNear(); });
  reelPrev.addEventListener('click', function () { chooseTrack(trackIndex - 1); });
  reelNext.addEventListener('click', function () { chooseTrack(trackIndex + 1); });
  var dragX = 0;
  var reelDragged = false;
  reel.addEventListener('dragstart', function (event) { event.preventDefault(); });
  reelWindow.addEventListener('pointerdown', function (event) { dragX = event.clientX; reelDragged = false; });
  reelWindow.addEventListener('pointerup', function (event) {
    var delta = event.clientX - dragX;
    reelDragged = Math.abs(delta) > 36;
    if (delta > 36) chooseTrack(trackIndex - 1);
    if (delta < -36) chooseTrack(trackIndex + 1);
  });
  function keyCode(event) {
    var key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A' || key === 'ф' || key === 'Ф') return 'left';
    if (key === 'ArrowRight' || key === 'd' || key === 'D' || key === 'в' || key === 'В') return 'right';
    if (key === 'ArrowUp' || key === 'w' || key === 'W' || key === 'ц' || key === 'Ц' || key === ' ') return 'jump';
    return '';
  }
  root.ownerDocument.addEventListener('keydown', function (event) {
    var code = keyCode(event);
    if (!code || root.dataset.phase !== 'climb') return;
    event.preventDefault();
    keyHeld[code] = true;
    refreshHeld();
  });
  root.ownerDocument.addEventListener('keyup', function (event) {
    var code = keyCode(event);
    if (!code) return;
    keyHeld[code] = false;
    refreshHeld();
  });
  playBtn.addEventListener('click', function () {
    var item = treats[trackIndex];
    if (!item || !tuneParts(item).length) return;
    playAll();
  });
  stopBtn.addEventListener('click', function () {
    pauseAll();
    seekAll(0);
    renderLyrics();
    sync(0);
    range.value = '0';
    var item = treats[trackIndex];
    timeEl.textContent = tuneParts(item).length ? ('0:00 / ' + clock(audio.duration)) : '';
  });
  range.addEventListener('input', function () {
    if (!audio.duration) return;
    seeking = true;
    seekAll((Number(range.value) / 1000) * (audio.duration || 0));
    sync(audio.currentTime);
    timeEl.textContent = clock(audio.currentTime) + ' / ' + clock(audio.duration);
  });
  range.addEventListener('change', function () { seeking = false; });
  audio.addEventListener('timeupdate', function () {
    paintTime();
    sync(audio.currentTime);
  });
  audio.addEventListener('loadedmetadata', function () {
    range.disabled = false;
    timeEl.textContent = '0:00 / ' + clock(audio.duration);
  });
  audio.addEventListener('ended', function () {
    sync(audio.duration || 0);
  });

  var picPrev = 0;
  var picDrive = 0;
  var tilt = 0;
  function musicPump(now) {
    var kick = 0;
    var shown = 0;
    if (audio && !audio.paused && !audio.ended) {
      var pack = bassPack(now);
      kick = pack.kick * 0.78 + pack.body * 0.22;
      var rise = kick - picPrev;
      if (rise < 0.015) rise = 0;
      picPrev = kick;
      var amp = rise * (0.78 / (rise + 0.045));
      shown = kick + amp;
      if (shown > 1) shown = 1;
      tilt += ((shown - picDrive) * 8 - tilt) * 0.16;
      if (shown > picDrive) picDrive += (shown - picDrive) * 0.5;
      else picDrive += (kick - picDrive) * 0.26;
    } else {
      picPrev += (0 - picPrev) * 0.2;
      picDrive += (0 - picDrive) * 0.16;
      tilt += (0 - tilt) * 0.16;
      shown = 0;
    }
    if (picDrive < 0) picDrive = 0;
    if (picDrive > 1) picDrive = 1;
    if (tilt > 4) tilt = 4;
    if (tilt < -4) tilt = -4;
    return picDrive;
  }
  function pulseReel(now) {
    var amount = reduced ? 0 : musicPump(now);
    for (var i = 0; i < reelCards.length; i++) {
      var img = reelCards[i].querySelector('img');
      if (!img) continue;
      var playing = audio && !audio.paused && !audio.ended && i === trackIndex;
      if (!playing) {
        img.style.transform = '';
        continue;
      }
      var wide = 1 + amount * 0.22;
      var tall = 1 - amount * 0.32;
      img.style.transform = 'scale(' + wide.toFixed(3) + ',' + tall.toFixed(3) + ') rotate(' + tilt.toFixed(2) + 'deg)';
    }
  }
  var view = root.ownerDocument.defaultView || window;
  var prevKick = 0;
  var drive = 0;
  function armEar() {
    var Ctx = view.AudioContext || view.webkitAudioContext;
    if (!Ctx) return;
    if (!mixCtx) {
      try { mixCtx = new Ctx(); } catch (error) { mixCtx = null; }
    }
    if (!mixCtx) return;
    if (mixCtx.state === 'suspended') {
      var resumed = mixCtx.resume();
      if (resumed && resumed.catch) resumed.catch(function () {});
    }
    function wire(voice) {
      if (!voice || voice.analyser || !voice.el) return;
      try {
        var source = mixCtx.createMediaElementSource(voice.el);
        var analyser = mixCtx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.55;
        analyser.minDecibels = -90;
        analyser.maxDecibels = -24;
        source.connect(analyser);
        analyser.connect(mixCtx.destination);
        voice.analyser = analyser;
        voice.data = new Uint8Array(analyser.frequencyBinCount);
      } catch (error) {}
    }
    wire(lead);
    mates.forEach(wire);
  }
  function hzLevel(voice, hz0, hz1) {
    if (!voice || !voice.analyser) return 0;
    voice.analyser.getByteFrequencyData(voice.data);
    var data = voice.data;
    var nyquist = mixCtx.sampleRate / 2;
    var i0 = Math.max(1, Math.floor(hz0 / nyquist * data.length));
    var i1 = Math.min(data.length - 1, Math.ceil(hz1 / nyquist * data.length));
    if (i1 < i0) i1 = i0;
    var sum = 0;
    for (var i = i0; i <= i1; i++) sum += data[i];
    return (sum / (i1 - i0 + 1)) / 255;
  }
  var kickFloor = 0;
  var snareFloor = 0;
  var bassFrameAt = -1;
  var bassFramePack = { kick: 0, body: 0, high: 0 };
  function bassPack(now) {
    if (now != null && bassFrameAt === now) return bassFramePack;
    var pack;
    var drums = null;
    if (lead.id === 'drums' && lead.on) drums = lead;
    for (var i = 0; i < mates.length; i++) if (mates[i].id === 'drums' && mates[i].on) drums = mates[i];
    if (drums) {
      pack = {
        kick: hzLevel(drums, 35, 160),
        body: hzLevel(drums, 140, 300),
        high: hzLevel(drums, 1800, 9000)
      };
    } else if (lead.id === 'song' && lead.on && lead.analyser) {
      // В целом треке ровный бас почти не считается: вспыхивает только удар.
      var kickBand = hzLevel(lead, 40, 110);
      var snare = hzLevel(lead, 180, 420);
      var crack = hzLevel(lead, 2000, 5200);
      kickFloor += (kickBand - kickFloor) * 0.025;
      snareFloor += (snare - snareFloor) * 0.025;
      var kickHit = Math.max(0, kickBand - kickFloor);
      var snareHit = Math.max(0, snare - snareFloor);
      var kick = Math.min(1, kickHit * 3.4 + snareHit * 1.5 + crack * 0.25);
      pack = { kick: kick, body: kickBand, high: crack };
    } else {
      pack = { kick: 0, body: 0, high: 0 };
    }
    bassFramePack = pack;
    if (now != null) bassFrameAt = now;
    return bassFramePack;
  }
  var ctx = canvas.getContext('2d');
  var flakes = [];
  var skyStars = [];
  for (var st = 0; st < 24; st++) {
    skyStars.push({
      x: 0.03 + Math.random() * 0.94,
      y: 0.02 + Math.random() * 0.32,
      s: Math.random() < 0.55 ? 1 : 2,
      phase: Math.random() * Math.PI * 2
    });
  }
  function makeFlakeSprite(kind) {
    var sprite = document.createElement('canvas');
    sprite.width = 6;
    sprite.height = 6;
    var g = sprite.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(255,255,255,.9)';
    var px = 2;
    var py = 2;
    var sz = 1;
    if (kind === 1) {
      g.fillRect(px, py, sz, sz);
      g.fillRect(px - sz, py, sz, sz);
      g.fillRect(px + sz, py, sz, sz);
      g.fillRect(px, py - sz, sz, sz);
      g.fillRect(px, py + sz, sz, sz);
    } else if (kind === 2) {
      g.fillRect(px, py, sz, sz);
      g.fillRect(px + sz, py + sz, sz, sz);
      g.fillRect(px - sz, py - sz, sz, sz);
    } else {
      g.fillRect(px, py, sz + 1, sz);
      g.fillRect(px + 1, py + sz, sz, sz);
    }
    return sprite;
  }
  var flakeSprites = [null, makeFlakeSprite(1), makeFlakeSprite(2), makeFlakeSprite(3)];
  function makeFlake(fromTop) {
    return {
      x: Math.random(),
      y: fromTop ? -Math.random() * 0.18 : Math.random(),
      s: Math.random() < 0.72 ? 1 : 2,
      v: 0.12 + Math.random() * 0.55,
      drift: Math.random() * 6,
      kind: Math.floor(Math.random() * 4)
    };
  }
  var flakeBase = view.innerWidth <= 640 ? 38 : 55;
  var flakePeak = view.innerWidth <= 640 ? 76 : 120;
  var activeFlakes = flakeBase;
  for (var f = 0; f < flakePeak; f++) flakes.push(makeFlake(false));
  var reduced = view.matchMedia && view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reelLive = false;
  var lastSnowTime = 0;
  function fitSnow() {
    var pixelScale = 2;
    canvas.width = Math.max(1, Math.ceil(view.innerWidth / pixelScale));
    canvas.height = Math.max(1, Math.ceil(view.innerHeight / pixelScale));
    canvas.style.width = view.innerWidth + 'px';
    canvas.style.height = view.innerHeight + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  function snowFrame(step, now) {
    step = step || 1;
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,252,246,.85)';
    for (var starIndex = 0; starIndex < skyStars.length; starIndex++) {
      var star = skyStars[starIndex];
      ctx.globalAlpha = 0.42 + 0.4 * (0.5 + 0.5 * Math.sin((now || 0) * 0.002 + star.phase));
      ctx.fillRect(Math.round(star.x * w), Math.round(star.y * h), star.s, star.s);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    var kick = 0;
    var high = 0;
    if (audio && !audio.paused && !audio.ended) {
      var pack = bassPack(now);
      kick = pack.kick;
      high = pack.high;
      var rise = kick - prevKick;
      if (rise < 0.015) rise = 0;
      prevKick = kick;
      if (rise > 0.04 && activeFlakes < flakePeak) {
        var burst = 4 + Math.round(rise * 16);
        var nextActive = Math.min(flakePeak, activeFlakes + burst);
        for (var born = activeFlakes; born < nextActive; born++) {
          flakes[born].x = Math.random();
          flakes[born].y = -Math.random() * 0.18;
        }
        activeFlakes = nextActive;
      }
      // Маленький шаг баса раздувается сильно, большой упирается в потолок и дальше не растёт.
      var amp = rise * (0.78 / (rise + 0.045));
      var shown = kick + amp;
      if (shown > 1) shown = 1;
      if (shown > drive) drive = shown;
      else drive += (kick - drive) * (1 - Math.pow(0.38, step));
    } else {
      prevKick += (0 - prevKick) * (1 - Math.pow(0.7, step));
      drive += (0 - drive) * (1 - Math.pow(0.55, step));
    }
    var speedMul = 1 + drive * 7;
    ctx.globalAlpha = 0.7 + Math.min(1, drive) * 0.3;
    var hasDots = false;
    ctx.beginPath();
    for (var i = 0; i < activeFlakes; i++) {
      var flake = flakes[i];
      flake.y += (flake.v * 0.0035 * speedMul + drive * 0.009) * step;
      flake.x += Math.sin(flake.y * 9 + flake.drift) * (0.0008 + drive * 0.008 + high * 0.003) * step;
      if (flake.y > 1) flake.y = -0.02;
      if (flake.x < 0) flake.x = 1;
      if (flake.x > 1) flake.x = 0;
      var px = Math.round(flake.x * w);
      var py = Math.round(flake.y * h);
      if (flake.kind === 0) {
        ctx.rect(px, py, flake.s, flake.s);
        hasDots = true;
      } else {
        ctx.drawImage(flakeSprites[flake.kind], px - 2, py - 2);
      }
    }
    if (hasDots) ctx.fill();
    ctx.globalAlpha = 1;
    if (drive < 0.08 && activeFlakes > flakeBase) activeFlakes = Math.max(flakeBase, activeFlakes - Math.max(1, Math.round(step)));
  }
  if (!reduced) {
    fitSnow();
    view.addEventListener('resize', fitSnow);
  }
  view.addEventListener('resize', fitMachine);
  view.addEventListener('resize', fitTitle);
  view.requestAnimationFrame(fitTitle);
  // Снег внутри экрана: три размера, разная скорость и покачивание, без ровной сетки.
  var bits = [];
  var fieldCtx = field.getContext('2d');
  var fieldReady = false;
  function fitField() {
    var w = screen.clientWidth;
    var h = screen.clientHeight;
    if (!w || !h) return;
    var bw = Math.max(1, Math.ceil(w / 2));
    var bh = Math.max(1, Math.ceil(h / 2));
    if (field.width !== bw || field.height !== bh) {
      field.width = bw;
      field.height = bh;
      fieldReady = false;
    }
    if (fieldReady) return;
    bits = [];
    var count = Math.max(28, Math.round(w * h / 1700));
    for (var i = 0; i < count; i++) {
      var roll = Math.random();
      var kind = roll < 0.5 ? 1 : (roll < 0.82 ? 2 : 3);
      bits.push({
        x: Math.random() * bw,
        y: Math.random() * bh,
        kind: kind,
        speed: (kind === 3 ? 0.28 + Math.random() * 0.45 : 0.65 + Math.random() * 1.35) / 2,
        sway: (7 + Math.random() * 20) / 2,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.01 + Math.random() * 0.02
      });
    }
    fieldReady = true;
  }
  function fieldFrame(step) {
    if (!field.isConnected || !fieldReady) return;
    step = step || 1;
    var w = field.width;
    var h = field.height;
    fieldCtx.clearRect(0, 0, w, h);
    var i;
    for (i = 0; i < bits.length; i++) {
      var bit = bits[i];
      bit.y += bit.speed * step;
      bit.phase += bit.wobble * step;
      if (bit.y > h + 4) {
        bit.y = -4;
        bit.x = Math.random() * w;
      }
      bit._px = Math.round(bit.x + Math.sin(bit.phase) * bit.sway);
      bit._py = Math.round(bit.y);
    }
    fieldCtx.globalAlpha = 0.95;
    fieldCtx.fillStyle = '#ffffff';
    fieldCtx.beginPath();
    for (i = 0; i < bits.length; i++) {
      if (bits[i].kind === 1) fieldCtx.rect(bits[i]._px, bits[i]._py, 1, 1);
    }
    fieldCtx.fill();
    fieldCtx.globalAlpha = 0.92;
    fieldCtx.beginPath();
    for (i = 0; i < bits.length; i++) {
      if (bits[i].kind === 2) {
        var x2 = bits[i]._px;
        var y2 = bits[i]._py;
        fieldCtx.rect(x2, y2, 2, 2);
        fieldCtx.rect(x2 - 2, y2, 2, 2);
        fieldCtx.rect(x2 + 2, y2, 2, 2);
        fieldCtx.rect(x2, y2 - 2, 2, 2);
        fieldCtx.rect(x2, y2 + 2, 2, 2);
      }
    }
    fieldCtx.fill();
    fieldCtx.globalAlpha = 0.35;
    fieldCtx.fillStyle = '#d5e6ff';
    fieldCtx.beginPath();
    for (i = 0; i < bits.length; i++) {
      if (bits[i].kind === 3) fieldCtx.rect(bits[i]._px, bits[i]._py, 3, 3);
    }
    fieldCtx.fill();
    fieldCtx.globalAlpha = 1;
  }
  root.ownerDocument.addEventListener('visibilitychange', function () {
    if (root.ownerDocument.hidden) lastSnowTime = 0;
  });
  function mainLoop(now) {
    if (!root.isConnected) return;
    if (root.ownerDocument.hidden) {
      view.requestAnimationFrame(mainLoop);
      return;
    }
    var phase = root.dataset.phase;
    var singing = phase === 'song' && audio && !audio.paused && !audio.ended;
    if (singing) {
      sync(audio.currentTime || 0);
      pulseReel(now);
      reelLive = true;
    } else if (reelLive) {
      pulseReel(now);
      reelLive = false;
    }
    if (!lastSnowTime || now - lastSnowTime >= 32) {
      var step = lastSnowTime ? Math.min(3, (now - lastSnowTime) / 16.67) : 1;
      lastSnowTime = now;
      if (phase === 'dress' || phase === 'climb') fieldFrame(step);
      snowFrame(step, now);
    }
    view.requestAnimationFrame(mainLoop);
  }
  if (!reduced) {
    view.addEventListener('resize', fitField);
    view.requestAnimationFrame(mainLoop);
  }
}
playGift(document.body, BOOK);
