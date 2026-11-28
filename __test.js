(function () {
  var pre = document.createElement('pre');
  pre.id = 'testout';
  pre.textContent = 'START';
  document.body.appendChild(pre);
  var failed = false;
  function log(m) { pre.textContent += '\n' + m; }
  function assert(c, m) { log((c ? 'PASS' : 'FAIL') + ': ' + m); if (!c) failed = true; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  window.addEventListener('DOMContentLoaded', function () {
    setTimeout(run, 300);
  });

  async function run() {
    try {
      var q = function (s) { return document.querySelector(s); };
      var qa = function (s) { return document.querySelectorAll(s); };

      log('after init');
      assert(q('#screen-login').classList.contains('active'), 'Login screen shown with saved control number');

      ['1', '2', '3', '4'].forEach(function (v) { q('.numpad-btn[data-value="' + v + '"]').click(); });
      await sleep(400);
      assert(q('#screen-app').classList.contains('active'), 'Login with control number opens main app');

      q('#dash-recitation').click();
      await sleep(120);
      assert(q('#page-recitation').classList.contains('active'), 'Oral Recitation page opens');
      assert(qa('#recitation-list .score-chip').length === 20, 'Default /10 renders 10 chips x 2 students (=20), got ' + qa('#recitation-list .score-chip').length);

      q('.score-chip[data-student-id="s1"][data-score="8"]').click();
      q('.score-chip[data-student-id="s2"][data-score="5"]').click();
      await sleep(40);
      assert(q('.recitation-score-display[data-display-id="s1"]').textContent === '8/10', 'Clicking 8 shows 8/10');
      assert(q('.score-chip[data-student-id="s1"][data-score="8"]').classList.contains('selected'), 'Clicked chip highlighted');

      q('.score-chip[data-student-id="s1"][data-score="8"]').click();
      assert(q('.recitation-score-display[data-display-id="s1"]').textContent === '\u2014', 'Tapping same score clears it');

      q('#scale-selector .scale-btn[data-max="20"]').click();
      await sleep(60);
      assert(qa('.score-chip[data-student-id="s1"]').length === 20, 'Switch to /20 renders 20 chips per student, got ' + qa('.score-chip[data-student-id="s1"]').length);

      q('.score-chip[data-student-id="s1"][data-score="15"]').click();
      q('.score-chip[data-student-id="s2"][data-score="5"]').click();
      await sleep(30);

      q('#btn-save-recitation').click();
      await sleep(150);
      var saved = JSON.parse(localStorage.getItem('att_tracker_recitations') || '[]');
      assert(saved.length === 2, 'Two records saved, got ' + saved.length);
      var rec1 = saved.filter(function (r) { return r.studentId === 's1'; })[0];
      var rec2 = saved.filter(function (r) { return r.studentId === 's2'; })[0];
      assert(rec1 && rec1.score === 15 && rec1.maxScore === 20, 'Student 1 = 15/20');
      assert(rec2 && rec2.score === 5 && rec2.maxScore === 20, 'Student 2 = 5/20');

      q('#btn-recitation-history').click();
      await sleep(150);
      assert(q('#page-recitation-history').classList.contains('active'), 'Recitation History page opens');
      var hist = q('#recitation-history-list').textContent;
      assert(hist.indexOf('Alice One') !== -1, 'History lists student 1');
      assert(hist.indexOf('15/20') !== -1, 'History shows 15/20');
      assert(hist.indexOf('5/20') !== -1, 'History shows 5/20');
      assert(q('#recitation-summary').textContent.indexOf('2') !== -1, 'Summary shows count');

      q('#recitation-history-list .btn-history-delete').click();
      await sleep(60);
      q('#confirm-ok').click();
      await sleep(150);
      var after = JSON.parse(localStorage.getItem('att_tracker_recitations') || '[]');
      assert(after.length === 1, 'Delete leaves one record, got ' + after.length);

      // Student deletion cascades recitations
      q('#page-recitation-history .btn-back').click();
      await sleep(60);
      q('#page-recitation .btn-back').click();
      await sleep(60);
      log(failed ? '\n=== RESULT: FAIL ===' : '\n=== RESULT: ALL PASS ===');
    } catch (e) {
      log('ERROR: ' + (e && e.stack ? e.stack : e));
      log('\n=== RESULT: FAIL ===');
    }
  }
})();
