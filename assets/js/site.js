/* Work Covered — site behaviour. No frameworks. Everything degrades to plain HTML.
   Hero: a revolving ring of five businesses at work, beside floating pieces of the customer
   journey Work Covered handles for each. Text and interface are real DOM; only the footage is video. */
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

  /* ---------------- Hero ring ----------------
     Five scenes in a deliberate order: a solo owner, two trades, a workshop, a practice. */
  var SCENES = [
    { id: 'cleaning', label: 'North Star Cleaning, owner-operated', handling: 'North Star Cleaning enquiry', channel: 'web',
      call: 'Website quote enquiry received', answered: 'Answered from the enquiry form',
      details: ['Property and service details captured', 'Availability checked'],
      action: 'Offering the next suitable visit',
      outcomes: ['Quote visit arranged — Tuesday, 9:30am'],
      record: 'Quote visit arranged' },
    { id: 'plumbing', label: 'Cairn and Copper, after-hours plumbing', handling: 'Cairn & Copper emergency call', channel: 'phone',
      call: 'Emergency call received', answered: 'Answered after hours',
      details: ['Location and urgency confirmed'],
      action: 'Applying the emergency rule',
      outcomes: ['Emergency leak qualified', 'Engineer callback arranged'],
      record: 'Engineer callback arranged' },
    { id: 'electrical', label: 'Electrical contractor, small commercial', handling: 'electrical contractor enquiry', channel: 'phone',
      call: 'Electrical enquiry received', answered: 'Answered while on site',
      details: ['Fault and location captured', 'Availability checked'],
      action: 'Offering the next suitable visit',
      outcomes: ['Site visit booked — Friday, 10:00am'],
      record: 'Site visit booked' },
    { id: 'garage', label: 'Riverside Auto Centre, independent garage', handling: 'Riverside Auto Centre call', channel: 'phone',
      call: 'Garage enquiry answered', answered: 'Answered while the workshop is busy',
      details: ['Vehicle registration confirmed'],
      action: 'Checking the DVSA record',
      outcomes: ['DVSA record checked', 'Service and MOT booked'],
      record: 'Service and MOT booked' },
    { id: 'dental', label: 'New Life Teeth, dental practice', handling: 'New Life Teeth patient call', channel: 'phone',
      call: 'Patient call answered', answered: 'Answered in the practice’s own tone',
      details: ['Patient identified'],
      action: 'Checking hygienist availability',
      outcomes: ['Hygiene appointment scheduled — Wednesday, 4:30pm', 'Confirmation sent'],
      record: 'Hygiene appointment scheduled' }
  ];
  var N = SCENES.length;
  var SCENE_MS = 4200;                   // 5 × 4.2 s = 21 s of rotation
  var FINAL_MS = 3400;                   // outcomes collect, the promise is revealed and held
  var BEATS = { answered: 500, preload: 900, d1: 1200, d2: 1850, action: 2450, o1: 3150, o2: 3650 };

  var ring = document.getElementById('ring');
  if (ring) {
    try {
      var panels = Array.prototype.slice.call(ring.querySelectorAll('.panel'));
      var videos = panels.map(function (p) { return p.querySelector('.panel__video'); });
      var finalEl = document.getElementById('ring-final');
      var flow = document.getElementById('flow');
      var dots = document.getElementById('ring-dots').children;
      var prevBtn = document.getElementById('ring-prev');
      var nextBtn = document.getElementById('ring-next');
      var toggleBtn = document.getElementById('ring-toggle');
      var live = document.getElementById('ring-live');
      var anchor = document.getElementById('flow-anchor');
      var setAnchor = function (text) { if (anchor) anchor.lastElementChild.textContent = text; };

      var small = window.matchMedia('(max-width: 720px)').matches;
      var useVideo = !small && !reduceMotion && !saveData;
      var canWebm = !!(videos[0] && videos[0].canPlayType && videos[0].canPlayType('video/webm; codecs="vp9"'));
      var clipSrc = function (s) { return 'assets/media/hero/' + s.id + (canWebm ? '.webm' : '.mp4'); };

      var active = 0;
      var setPositions = function (i) {
        panels.forEach(function (p, k) {
          var pos = ((k - i) % N + N) % N;   // 0..4
          if (pos > 2) pos -= N;             // -2..2
          p.setAttribute('data-pos', String(pos));
        });
        Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('is-active', k === i); });
      };

      /* ---- Bubbles: floating pieces of the journey ---- */
      var bubble = function (kind, text, s) {
        var el = document.createElement('div');
        el.className = 'bubble bubble--' + kind;
        el.style.setProperty('--k', String(flow.children.length));
        if (kind === 'call') {
          var ico = document.createElement('span'); ico.className = 'bubble__icon';
          ico.innerHTML = s.channel === 'web'
            ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/></svg>'
            : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.5h3l1.6 4-2 1.2a11 11 0 0 0 6.2 6.2l1.2-2 4 1.6v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.5 5.6a2 2 0 0 1 2-2.1z"/></svg>';
          el.appendChild(ico);
          var t = document.createElement('span'); t.className = 'bubble__text'; t.textContent = text; el.appendChild(t);
          var w = document.createElement('span'); w.className = 'wave'; for (var i = 0; i < 11; i++) w.appendChild(document.createElement('i')); el.appendChild(w);
        } else {
          var tx = document.createElement('span'); tx.className = 'bubble__text'; tx.textContent = text; el.appendChild(tx);
        }
        flow.appendChild(el);
        void el.offsetWidth;
        el.classList.add('is-in');
        return el;
      };
      var callBubble = null;
      var clearFlow = function () { flow.innerHTML = ''; flow.classList.remove('is-collect'); callBubble = null; };
      var settle = function (el) { if (el) el.classList.add('is-settled'); };

      /* ---- Scene beats (idempotent, driven by elapsed time within the scene) ---- */
      var beatsFor = function (i) {
        var s = SCENES[i];
        var list = [
          { t: 0, fn: function () { ring.setAttribute('data-state', 'ring'); clearFlow(); setAnchor('Work Covered handling · ' + s.handling); callBubble = bubble('call', s.call, s); callBubble.setAttribute('data-state', 'ringing'); } },
          { t: BEATS.answered, fn: function () { ring.setAttribute('data-state', 'live'); if (callBubble) { callBubble.setAttribute('data-state', 'talking'); callBubble.querySelector('.bubble__text').textContent = s.answered; } } },
          { t: BEATS.preload, fn: function () { preload((i + 1) % N); } },
          { t: BEATS.d1, fn: function () { bubble('detail', s.details[0], s); } }
        ];
        if (s.details[1]) list.push({ t: BEATS.d2, fn: function () { bubble('detail', s.details[1], s); } });
        list.push({ t: BEATS.action, fn: function () { if (callBubble) callBubble.setAttribute('data-state', 'working'); bubble('action', s.action, s); } });
        list.push({ t: BEATS.o1, fn: function () { ring.setAttribute('data-state', 'done'); if (callBubble) callBubble.setAttribute('data-state', 'done'); settle(bubble('outcome', s.outcomes[0], s)); } });
        if (s.outcomes[1]) list.push({ t: BEATS.o2, fn: function () { settle(bubble('outcome', s.outcomes[1], s)); } });
        return list;
      };
      var finalBeats = function () {
        return [
          { t: 0, fn: function () { ring.setAttribute('data-state', 'done'); clearFlow(); setAnchor('Work Covered · five journeys handled'); flow.classList.add('is-collect');
              SCENES.forEach(function (s, k) { var el = bubble('record', s.record, s); el.style.transitionDelay = (k * 110) + 'ms'; }); } },
          { t: 1300, fn: function () { finalEl.classList.add('is-on'); } }
        ];
      };

      /* ---- Video: only the front panel plays; the others rest on their poster frames ---- */
      var preload = function (i) {
        if (!useVideo) return;
        var v = videos[i], s = SCENES[i];
        if (v.getAttribute('data-id') !== s.id) { v.setAttribute('data-id', s.id); v.src = clipSrc(s); v.preload = 'auto'; v.load(); }
      };
      var playPanel = function (i) {
        if (!useVideo) return;
        videos.forEach(function (v, k) {
          if (k === i) {
            var s = SCENES[k];
            if (v.getAttribute('data-id') !== s.id) { v.setAttribute('data-id', s.id); v.src = clipSrc(s); v.load(); }
            try { v.currentTime = 0; } catch (e) {}
            var p = v.play(); if (p && p.catch) p.catch(function () {});
            v.classList.add('is-on');
          } else { v.classList.remove('is-on'); if (!v.paused) v.pause(); }
        });
      };
      var pauseVideos = function () { videos.forEach(function (v) { if (!v.paused) v.pause(); }); };
      var resumeVideo = function () { if (!useVideo) return; var v = videos[active]; if (v.classList.contains('is-on') && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };

      /* ---- Static mode: reduced motion or data saver. A still active panel, manual controls. ---- */
      var renderStatic = function (i) {
        active = i;
        setPositions(i);
        finalEl.classList.remove('is-on');
        ring.setAttribute('data-state', 'done');
        var s = SCENES[i];
        clearFlow();
        setAnchor('Work Covered handling · ' + s.handling);
        var c = bubble('call', s.call, s); c.setAttribute('data-state', 'done');
        s.details.forEach(function (d) { bubble('detail', d, s); });
        s.outcomes.forEach(function (o) { settle(bubble('outcome', o, s)); });
        live.textContent = s.label + '. ' + s.outcomes.join('. ') + '.';
      };

      if (!useVideo && (reduceMotion || saveData)) {
        ring.setAttribute('data-mode', 'static');
        toggleBtn.hidden = true;
        renderStatic(0);
        prevBtn.addEventListener('click', function () { renderStatic((active - 1 + N) % N); });
        nextBtn.addEventListener('click', function () { renderStatic((active + 1) % N); });
      } else {
        /* ---- The clock: one scene (or the finale) at a time ---- */
        var running = false, auto = true, userPaused = false, inView = false, started = false;
        var phase = 'scene', beats = [], next = 0, t0 = 0, elapsed = 0, raf = 0;
        var phaseLen = SCENE_MS;

        var startScene = function (i) {
          active = i; phase = 'scene'; phaseLen = SCENE_MS;
          finalEl.classList.remove('is-on');
          setPositions(i);
          playPanel(i);
          beats = beatsFor(i); next = 0; t0 = performance.now(); elapsed = 0;
          live.textContent = '';
        };
        var startFinal = function () {
          phase = 'final'; phaseLen = FINAL_MS;
          beats = finalBeats(); next = 0; t0 = performance.now(); elapsed = 0;
          pauseVideos();
        };
        var frame = function (now) {
          if (!running) return;
          elapsed = now - t0;
          while (next < beats.length && beats[next].t <= elapsed) { beats[next].fn(); next++; }
          if (elapsed >= phaseLen) {
            if (!auto) { running = false; return; }      // manual mode: hold the finished scene
            if (phase === 'scene') { if (active === N - 1) startFinal(); else startScene(active + 1); }
            else startScene(0);
          }
          raf = requestAnimationFrame(frame);
        };
        var run = function () { if (running) return; running = true; t0 = performance.now() - elapsed; resumeVideo(); raf = requestAnimationFrame(frame); };
        var halt = function () { if (!running) return; running = false; cancelAnimationFrame(raf); pauseVideos(); };
        var begin = function () { if (started) return; started = true; ring.setAttribute('data-mode', 'auto'); startScene(0); run(); };

        var goManual = function (i) {
          auto = false; userPaused = false;
          toggleBtn.textContent = 'Play'; toggleBtn.setAttribute('aria-pressed', 'true');
          halt();
          startScene(i);
          live.textContent = SCENES[i].label;
          if (!started) { started = true; ring.setAttribute('data-mode', 'auto'); }
          run();
        };
        prevBtn.addEventListener('click', function () { goManual((active - 1 + N) % N); });
        nextBtn.addEventListener('click', function () { goManual((active + 1) % N); });
        toggleBtn.addEventListener('click', function () {
          if (running && auto) { userPaused = true; halt(); toggleBtn.textContent = 'Play'; toggleBtn.setAttribute('aria-pressed', 'true'); }
          else { userPaused = false; auto = true; toggleBtn.textContent = 'Pause'; toggleBtn.setAttribute('aria-pressed', 'false'); if (!started) begin(); else run(); }
        });
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              inView = en.isIntersecting;
              if (inView) { if (!started) begin(); else if (!userPaused && auto) run(); }
              else halt();
            });
          }, { threshold: 0.3 }).observe(ring);
        } else { begin(); }
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) halt(); else if (started && inView && !userPaused && auto) run();
        });
      }
    } catch (e) { /* If the enhancement fails, the posters, the copy and the controls still stand. */ }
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
