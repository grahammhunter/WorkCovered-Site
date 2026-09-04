/* Work Covered — site behaviour. No frameworks. Everything degrades to plain HTML.
   Hero: a synchronised sequence. The professional footage is video (or stills on small screens);
   every telephone state, waveform, label and outcome is real DOM, so it stays sharp and editable. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData === true;

  /* ---------------- Navigation ---------------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var closeNav = function () { nav.setAttribute('data-open', 'false'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menu'; };
    toggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      if (open) closeNav(); else { nav.setAttribute('data-open', 'true'); toggle.setAttribute('aria-expanded', 'true'); toggle.textContent = 'Close'; }
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A' && nav.getAttribute('data-open') === 'true') closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.getAttribute('data-open') === 'true') { closeNav(); toggle.focus(); } });
  }

  /* ---------------- Hero sequence ---------------- */
  var SCENES = [
    { id: 'dental', label: 'Dental practice', status: 'Incoming call',
      call: 'Incoming patient call', answered: 'Answered in the practice’s own tone',
      details: ['Patient identified', 'Existing patient · hygiene visit'],
      action: 'Checking the hygienist’s diary',
      outcomes: ['Hygiene appointment booked — Wednesday, 4:30pm', 'Patient confirmation sent'],
      record: 'Hygiene appointment booked · Wed 4:30pm' },
    { id: 'garage', label: 'Independent garage', status: 'Incoming call',
      call: 'Incoming garage enquiry', answered: 'Answered while the workshop is busy',
      details: ['Vehicle registration confirmed', 'Service due · MOT expiry noted'],
      action: 'Checking the DVSA record',
      outcomes: ['DVSA record checked', 'Service and MOT booked'],
      record: 'Service and MOT booked · vehicle confirmed' },
    { id: 'plumbing', label: 'Plumbing and heating', status: 'After hours',
      call: 'Emergency enquiry received', answered: 'Answered after hours',
      details: ['Location confirmed', 'Urgency confirmed · water isolated'],
      action: 'Applying the emergency rule',
      outcomes: ['Emergency leak qualified', 'Engineer callback requested'],
      record: 'Emergency leak qualified · engineer callback' },
    { id: 'electrical', label: 'Electrical contractor', status: 'Website enquiry',
      call: 'Website enquiry received', answered: 'Handled from the enquiry form',
      details: ['Enquiry details captured', 'Availability checked'],
      action: 'Offering the next suitable visit',
      outcomes: ['Site visit arranged — Friday, 10:00am', 'Confirmation sent'],
      record: 'Site visit arranged · Fri 10:00am' }
  ];
  var SCENE_MS = 3600;     // each professional scene
  var FINAL_MS = 3600;     // the outcomes settle into the owner's view, the promise is revealed and held, then loop
  var BEATS = { answered: 550, preload: 900, d1: 1250, d2: 1950, action: 2600, o1: 3050, o2: 3450 };
  var TOTAL = SCENES.length * SCENE_MS + FINAL_MS;

  var stage = document.getElementById('stage');
  if (stage) {
    try {
      var stills = { a: stage.querySelector('.stage__still[data-slot="a"]'), b: stage.querySelector('.stage__still[data-slot="b"]') };
      var videos = { a: stage.querySelector('.stage__video[data-slot="a"]'), b: stage.querySelector('.stage__video[data-slot="b"]') };
      var sceneLabel = document.getElementById('stage-scene');
      var statusEl = document.getElementById('ops-status');
      var callEl = document.getElementById('ops-call');
      var callText = document.getElementById('ops-call-text');
      var trail = document.getElementById('ops-trail');
      var body = document.getElementById('ops-body');
      var owner = document.getElementById('ops-owner');
      var records = document.getElementById('ops-records');
      var finalEl = document.getElementById('stage-final');
      var toggleBtn = document.getElementById('stage-toggle');

      var small = window.matchMedia('(max-width: 720px)').matches;
      var useVideo = !small && !reduceMotion && !saveData;
      var useStills = small && !reduceMotion && !saveData;
      var canWebm = !!(videos.a && videos.a.canPlayType && videos.a.canPlayType('video/webm; codecs="vp9"'));

      var posterSrc = function (s, w) { return 'assets/media/hero/' + s.id + '-poster-' + w + '.jpg'; };
      var clipSrc = function (s) { return 'assets/media/hero/' + s.id + (canWebm ? '.webm' : '.mp4'); };
      var setStatus = function (state, text) { statusEl.setAttribute('data-state', state); statusEl.lastElementChild.textContent = text; };
      var li = function (cls, text) { var el = document.createElement('li'); el.className = 'trail__' + cls; el.textContent = text; return el; };
      var addTrail = function (cls, text) { var el = li(cls, text); trail.appendChild(el); void el.offsetWidth; el.classList.add('is-in'); };
      var clearTrail = function () { trail.innerHTML = ''; };

      /* Static rendering: reduced motion, data saver, or a failed first clip. Shows the completed state. */
      var renderComplete = function () {
        stage.setAttribute('data-mode', 'complete');
        setStatus('done', 'All handled');
        body.hidden = true;
        owner.hidden = false;
        records.innerHTML = '';
        SCENES.forEach(function (s) { var el = li('record', s.record); el.classList.add('is-in'); records.appendChild(el); });
        finalEl.classList.add('is-on');
        sceneLabel.textContent = SCENES[0].label;
        if (toggleBtn) toggleBtn.hidden = true;
      };

      if (!useVideo && !useStills) { renderComplete(); }
      else {
        var playing = false, userPaused = false, inView = false, started = false;
        var startAt = 0, elapsed = 0, nextEvent = 0, raf = 0;
        var current = 'b';   // slot showing now; the first scene goes to 'a'
        var slotFor = function (from) { return from === 'a' ? 'b' : 'a'; };

        var preload = function (i) {
          if (i >= SCENES.length) return;
          var slot = slotFor(current);
          var s = SCENES[i];
          if (useVideo) {
            var v = videos[slot];
            if (v.getAttribute('data-id') !== s.id) { v.setAttribute('data-id', s.id); v.src = clipSrc(s); v.preload = 'auto'; v.load(); }
          } else {
            var im = stills[slot];
            if (im.getAttribute('data-id') !== s.id) { im.setAttribute('data-id', s.id); im.src = posterSrc(s, 1280); }
          }
        };

        var startScene = function (i) {
          var s = SCENES[i];
          var slot = slotFor(current);
          var outgoing = current;
          current = slot;
          stage.setAttribute('data-mode', 'scene');
          finalEl.classList.remove('is-on');
          owner.hidden = true; body.hidden = false;
          sceneLabel.textContent = s.label;
          clearTrail();
          callText.textContent = s.call;
          callEl.setAttribute('data-state', 'ringing');
          setStatus('ring', s.status);
          if (useVideo) {
            var v = videos[slot];
            if (v.getAttribute('data-id') !== s.id) { v.setAttribute('data-id', s.id); v.src = clipSrc(s); v.load(); }
            try { v.currentTime = 0; } catch (e) {}
            var p = v.play(); if (p && p.catch) p.catch(function () {});
            v.classList.add('is-on');
            var out = videos[outgoing];
            if (out) { out.classList.remove('is-on'); setTimeout(function () { if (!out.classList.contains('is-on')) out.pause(); }, 800); }
          } else {
            var im = stills[slot];
            if (im.getAttribute('data-id') !== s.id) { im.setAttribute('data-id', s.id); im.src = posterSrc(s, 1280); }
            im.classList.add('is-on');
            if (stills[outgoing]) stills[outgoing].classList.remove('is-on');
          }
        };

        var showOwner = function () {
          stage.setAttribute('data-mode', 'owner');
          callEl.setAttribute('data-state', 'idle');
          setStatus('done', 'All handled');
          body.hidden = true;
          owner.hidden = false;
          records.innerHTML = '';
          SCENES.forEach(function (s, i) {
            var el = li('record', s.record);
            records.appendChild(el);
            setTimeout(function () { el.classList.add('is-in'); }, 120 * i + 60);
          });
        };

        /* ---- Timeline: absolute times, idempotent steps, so pause and resume are trivial ---- */
        var events = [];
        SCENES.forEach(function (s, i) {
          var base = i * SCENE_MS;
          events.push({ t: base, fn: function () { startScene(i); } });
          events.push({ t: base + BEATS.answered, fn: function () { callEl.setAttribute('data-state', 'talking'); setStatus('live', 'Answering'); addTrail('answered', s.answered); } });
          events.push({ t: base + BEATS.preload, fn: function () { preload(i + 1); } });
          events.push({ t: base + BEATS.d1, fn: function () { addTrail('detail', s.details[0]); } });
          events.push({ t: base + BEATS.d2, fn: function () { addTrail('detail', s.details[1]); } });
          events.push({ t: base + BEATS.action, fn: function () { callEl.setAttribute('data-state', 'working'); setStatus('work', 'Working'); addTrail('action', s.action); } });
          events.push({ t: base + BEATS.o1, fn: function () { addTrail('outcome', s.outcomes[0]); } });
          events.push({ t: base + BEATS.o2, fn: function () { setStatus('done', 'Done'); addTrail('outcome', s.outcomes[1]); } });
        });
        var fbase = SCENES.length * SCENE_MS;
        events.push({ t: fbase, fn: showOwner });
        events.push({ t: fbase + 1500, fn: function () { finalEl.classList.add('is-on'); } });

        var frame = function (now) {
          if (!playing) return;
          elapsed = now - startAt;
          while (nextEvent < events.length && events[nextEvent].t <= elapsed) { events[nextEvent].fn(); nextEvent++; }
          if (elapsed >= TOTAL) { startAt = now; elapsed = 0; nextEvent = 0; }
          raf = requestAnimationFrame(frame);
        };
        var play = function () {
          if (playing) return;
          playing = true;
          startAt = performance.now() - elapsed;
          if (useVideo) { var v = videos[current]; if (v && v.classList.contains('is-on')) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
          raf = requestAnimationFrame(frame);
        };
        var pause = function () {
          if (!playing) return;
          playing = false;
          cancelAnimationFrame(raf);
          if (useVideo) { Object.keys(videos).forEach(function (k) { if (videos[k] && !videos[k].paused) videos[k].pause(); }); }
        };
        var begin = function () {
          if (started) return;
          started = true;
          if (toggleBtn) toggleBtn.hidden = false;
          play();
        };

        if (toggleBtn) {
          toggleBtn.addEventListener('click', function () {
            if (playing) { userPaused = true; pause(); toggleBtn.textContent = 'Play sequence'; toggleBtn.setAttribute('aria-pressed', 'true'); }
            else { userPaused = false; play(); toggleBtn.textContent = 'Pause sequence'; toggleBtn.setAttribute('aria-pressed', 'false'); }
          });
        }
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              inView = en.isIntersecting;
              if (inView) { if (!started) begin(); else if (!userPaused) play(); }
              else pause();
            });
          }, { threshold: 0.25 }).observe(stage);
        } else { begin(); }
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) pause(); else if (started && inView && !userPaused) play();
        });
        if (useVideo) {
          // If the first clip cannot load, fall back to the completed still state rather than a blank frame.
          videos.a.addEventListener('error', function () { if (!videos.a.classList.contains('is-on')) return; pause(); renderComplete(); });
        }
      }
    } catch (e) { /* If anything in the enhancement fails, the poster and the copy still stand. */ }
  }

  /* ---------------- Journey rail: mark progress as each stage scrolls into view ---------------- */
  var journey = document.getElementById('journey-track');
  if (journey && 'IntersectionObserver' in window) {
    var cards = journey.querySelectorAll('.stage-card');
    var railItems = journey.querySelectorAll('.journey__rail li');
    var active = 0;
    var setActive = function (n) {
      if (n === active) return;
      active = n;
      journey.style.setProperty('--progress', ((n - 1) / (cards.length - 1) * 100) + '%');
      Array.prototype.forEach.call(railItems, function (item) {
        var k = parseInt(item.getAttribute('data-stage'), 10);
        item.classList.toggle('is-active', k === n);
        item.classList.toggle('is-done', k < n);
      });
      Array.prototype.forEach.call(cards, function (c) {
        c.classList.toggle('is-active', parseInt(c.getAttribute('data-stage'), 10) === n);
      });
    };
    var jio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(parseInt(en.target.getAttribute('data-stage'), 10)); });
    }, { rootMargin: '-40% 0px -45% 0px', threshold: 0 });
    Array.prototype.forEach.call(cards, function (c) { jio.observe(c); });
    setActive(1);
  }

  /* ---------------- Contact form (preview: not connected) ---------------- */
  var form = document.getElementById('enquiry-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = document.getElementById('form-status');
      if (status) {
        status.innerHTML = '<strong>This preview is not yet connected.</strong> Nothing has been sent. When the booking link or enquiry endpoint is connected before launch, this form will submit and confirm properly.';
        status.focus();
      }
    });
  }
})();
