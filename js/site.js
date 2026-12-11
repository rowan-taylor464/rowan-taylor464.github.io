// 1) SlickNav responsive menu
$(function () {
  $('#menu').slicknav({ prependTo: '.header-inner', label: 'Menu' });
});

// 2) Site-wide background music
//    - tries to autoplay on every page and resumes where the last page left off
//    - browsers block sound until the visitor interacts, so if autoplay is refused, it starts on the first click, tap, or key press
//    - pauses while any video plays and resumes afterward
//    - the Music button still can turn it off
(function () {
  var audio = document.getElementById('bg-audio');
  var btn = document.getElementById('audio-toggle');
  if (!audio || !btn) { return; }

  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var userOff = get('bgOff') === '1';
  var videoPlaying = false;
  audio.volume = 0.5;

  // pick up where the previous page stopped
  var saved = parseFloat(get('bgTime'));
  function restoreTime() {
    if (!isNaN(saved) && saved > 0 && saved < audio.duration) { audio.currentTime = saved; }
  }
  if (audio.readyState >= 1) { restoreTime(); } else { audio.addEventListener('loadedmetadata', restoreTime, { once: true }); }

  var lastSave = 0;
  audio.addEventListener('timeupdate', function () {
    var now = Date.now();
    if (now - lastSave > 1000) { set('bgTime', audio.currentTime); lastSave = now; }
  });
  window.addEventListener('pagehide', function () { set('bgTime', audio.currentTime); });

  function label() { btn.textContent = audio.paused ? 'Music: off' : 'Music: on'; }
  audio.addEventListener('play', label);
  audio.addEventListener('pause', label);

  var gestureEvents = ['pointerdown', 'keydown', 'touchstart'];
  function onGesture(e) {
    if (btn.contains(e.target)) { return; }   
    removeGestureListeners();
    tryPlay();
  }
  function removeGestureListeners() {
    gestureEvents.forEach(function (ev) { document.removeEventListener(ev, onGesture, true); });
  }
  function waitForGesture() {
    removeGestureListeners();
    gestureEvents.forEach(function (ev) { document.addEventListener(ev, onGesture, true); });
  }
  function tryPlay() {
    if (userOff || videoPlaying) { return; }
    var p = audio.play();
    if (p && p.catch) { p.catch(waitForGesture); }
  }

  btn.addEventListener('click', function () {
    if (audio.paused) {
      userOff = false; set('bgOff', '0');
      audio.play().catch(function () {});
    } else {
      userOff = true; set('bgOff', '1');
      audio.pause();
    }
  });

  // pause the music while a video plays
  Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
    v.addEventListener('play', function () { videoPlaying = true; audio.pause(); });
    ['pause', 'ended'].forEach(function (ev) {
      v.addEventListener(ev, function () { videoPlaying = false; tryPlay(); });
    });
  });

  label();
  tryPlay();
})();
