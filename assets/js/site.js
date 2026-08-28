/* Work Covered — site behaviour. No frameworks. Everything degrades to plain HTML. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData === true;

  /* ---------------- Navigation ---------------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.textContent = open ? 'Menu' : 'Close';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.getAttribute('data-open') === 'true') {
        nav.setAttribute('data-open', 'false');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.getAttribute('data-open') === 'true') {
        nav.setAttribute('data-open', 'false');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        toggle.focus();
      }
    });
  }

  try {
  /* ---------------- Hero film ----------------
     The poster is in the HTML and paints first. The film is an enhancement:
     it only loads if motion and data preferences allow, it pauses off-screen,
     and if the file is missing or fails, the poster simply stays. */
  var video = document.getElementById('hero-video');
  var poster = document.getElementById('hero-poster');
  var heroToggle = document.getElementById('hero-toggle');
  if (video && !reduceMotion && !saveData) {
    var mobile = window.matchMedia('(max-width: 720px)').matches;
    var webm = video.getAttribute(mobile ? 'data-src-mobile-webm' : 'data-src-desktop-webm');
    var mp4 = video.getAttribute(mobile ? 'data-src-mobile-mp4' : 'data-src-desktop-mp4');
    if (mobile) {
      var mp = video.getAttribute('data-poster-mobile');
      if (mp) { video.setAttribute('poster', mp); if (poster) poster.src = mp; }
    }
    var canWebm = video.canPlayType && video.canPlayType('video/webm; codecs="vp9"');
    var src = (canWebm && webm) ? webm : mp4;
    var started = false;

    function start() {
      if (started || !src) return;
      started = true;
      video.src = src;
      video.load();
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay refused: poster stays */ });
    }
    video.addEventListener('playing', function () {
      video.classList.add('is-ready');
      if (heroToggle) heroToggle.hidden = false;
    });
    video.addEventListener('error', function () {
      video.classList.remove('is-ready');
      if (heroToggle) heroToggle.hidden = true;
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { start(); if (started && video.paused && !userPaused) video.play().catch(function () {}); }
          else if (!video.paused) { video.pause(); }
        });
      }, { threshold: 0.15 });
      io.observe(video);
    } else { start(); }

    var userPaused = false;
    if (heroToggle) {
      heroToggle.addEventListener('click', function () {
        if (video.paused) { userPaused = false; video.play().catch(function () {}); heroToggle.textContent = 'Pause film'; heroToggle.setAttribute('aria-pressed', 'false'); }
        else { userPaused = true; video.pause(); heroToggle.textContent = 'Play film'; heroToggle.setAttribute('aria-pressed', 'true'); }
      });
    }
  } else if (video && poster) {
    // Reduced motion or data saver: mobile poster swap only.
    if (window.matchMedia('(max-width: 720px)').matches) {
      var mp2 = video.getAttribute('data-poster-mobile');
      if (mp2) poster.src = mp2;
    }
  }

  } catch (e) { /* hero enhancement failed: the poster stays */ }

  /* ---------------- Section render: draw the amber enquiry path once ---------------- */
  var lines = Array.prototype.slice.call(document.querySelectorAll('.draw-line, .draw-glow'));
  if (lines.length && !reduceMotion && 'IntersectionObserver' in window) {
    lines.forEach(function (l) { l.classList.add('will-draw'); });
    var drawn = false;
    function drawNow() { if (!drawn) { drawn = true; lines.forEach(function (l) { l.classList.add('is-drawn'); }); } }
    var figure = lines[0].closest('.section-render') || lines[0];
    var lio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { drawNow(); lio.disconnect(); } });
    }, { threshold: 0.25 });
    lio.observe(figure);
    // Safety: never leave the path hidden if the observer does not fire.
    setTimeout(drawNow, 6000);
  }

  /* ---------------- Interactive demonstration: one enquiry ----------------
     All content is example material. Nothing is sent or stored. */
  var SCRIPT = {
    phone: [
      { s: 'The call is answered in the business’s own tone, not by a voicemail. The landlord says what they need and is asked for the property address.',
        ss: 'Nothing is read from a script the caller can hear; the questions are the ones the business agreed.',
        u: 'An enquiry record is opened with the caller’s name, number and the property address — captured once.',
        us: 'Example outcome. In a live build this would be a record in the CRM you already use.' },
      { s: 'Three qualifying questions the business agreed in advance: is the property occupied, when does the tenancy start, and how will the engineer get access.',
        ss: 'If the caller mentioned a smell of gas or a fault, the assistant would stop and give the emergency route immediately — by design.',
        u: 'The job is classified as routine — a gas safety inspection at a single property — and tagged with the tenancy deadline.',
        us: 'Example outcome. Anything outside the agreed rules is held for a person rather than booked.' },
      { s: 'The landlord is offered the next two suitable slots read from the diary and chooses Friday morning.',
        ss: 'The offer is limited to slots the business allows for this job type.',
        u: 'The chosen slot is provisionally held in the calendar against the right engineer’s availability.',
        us: 'Example outcome. The hold follows the capacity rules you set — not a guess.' },
      { s: 'Nothing more to do. The landlord is told a confirmation is on its way and what to have ready.',
        ss: 'The call ends without anyone at the business touching a keyboard.',
        u: 'Contact and job created in the CRM. Appointment written to the calendar. Confirmation sent by SMS and email. Engineer briefed with the address and access notes.',
        us: 'Example outcomes. Each connection is agreed, connected and tested with you before it goes live.' },
      { s: 'A confirmation arrives with the date, the engineer’s name and what to have ready. The landlord can reply if anything changes.',
        ss: 'From the customer’s side: one call, one clear answer.',
        u: 'The owner sees a completed booking in the morning summary instead of a missed call. If any step had failed, a person would have been alerted with the context.',
        us: 'Example outcome. Exceptions go to people; routine work goes through.' }
    ],
    web: [
      { s: 'On the website, the landlord starts an enquiry in the assistant, from a phone, at ten to six.',
        ss: 'The assistant says plainly what it is and offers a person or a call-back at any point.',
        u: 'An enquiry record is opened with the details typed once — name, contact, property address.',
        us: 'Example outcome. The same record the phone route would create.' },
      { s: 'The assistant asks the same three agreed questions a good receptionist would, in plain language, and explains what happens next.',
        ss: 'It does not give advice on the boiler or the certificate; it captures and routes.',
        u: 'Classified as routine; deadline captured; nothing outside the rules booked automatically.',
        us: 'Example outcome.' },
      { s: 'Two suitable slots are offered. The landlord picks one and is told it will be confirmed.',
        ss: 'Only slots the business allows for this job type are shown.',
        u: 'The chosen slot is provisionally held in the calendar.',
        us: 'Example outcome.' },
      { s: 'Nothing more to type. The landlord closes the tab.',
        ss: '',
        u: 'CRM contact and job created, calendar entry written, confirmation sent by email and SMS, engineer briefed.',
        us: 'Example outcomes, each agreed and tested with you first.' },
      { s: 'A confirmation arrives. The landlord can reply if anything changes.',
        ss: 'From the customer’s side: a few minutes on a phone, one clear answer.',
        u: 'The owner sees the booking in the morning summary. Exceptions — and anything the landlord replies — go to a person.',
        us: 'Example outcome.' }
    ]
  };

  var stepper = document.getElementById('panel-enquiry');
  if (stepper) {
    var channel = 'phone', step = 0;
    var tabs = document.querySelectorAll('.channels [role="tab"]');
    var stepButtons = stepper.querySelectorAll('.steps button');
    var laneS = document.getElementById('lane-surface');
    var laneSS = document.getElementById('lane-surface-sub');
    var laneU = document.getElementById('lane-under');
    var laneUS = document.getElementById('lane-under-sub');
    var count = document.getElementById('step-count');
    var prev = document.getElementById('step-prev');
    var next = document.getElementById('step-next');

    function render() {
      var d = SCRIPT[channel][step];
      laneS.textContent = d.s; laneSS.textContent = d.ss; laneSS.hidden = !d.ss;
      laneU.textContent = d.u; laneUS.textContent = d.us; laneUS.hidden = !d.us;
      count.textContent = 'Stage ' + (step + 1) + ' of 5';
      Array.prototype.forEach.call(stepButtons, function (b, i) {
        if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      prev.disabled = step === 0;
      next.textContent = step === 4 ? 'Start again' : 'Next stage';
    }
    Array.prototype.forEach.call(tabs, function (t) {
      t.addEventListener('click', function () {
        channel = t.getAttribute('data-channel');
        Array.prototype.forEach.call(tabs, function (o) { o.setAttribute('aria-selected', o === t ? 'true' : 'false'); });
        stepper.setAttribute('aria-labelledby', t.id);
        render();
      });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          var arr = Array.prototype.slice.call(tabs); var i = arr.indexOf(t);
          var n = arr[(i + (e.key === 'ArrowRight' ? 1 : arr.length - 1)) % arr.length]; n.focus(); n.click(); e.preventDefault();
        }
      });
    });
    Array.prototype.forEach.call(stepButtons, function (b) {
      b.addEventListener('click', function () { step = parseInt(b.getAttribute('data-step'), 10); render(); });
    });
    prev.addEventListener('click', function () { if (step > 0) { step--; render(); } });
    next.addEventListener('click', function () { step = step === 4 ? 0 : step + 1; render(); });
    render();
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
