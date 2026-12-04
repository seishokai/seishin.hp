// メニュー（スマホ）
document.addEventListener('click', function (e) {
  var b = e.target.closest('.menu-btn');
  if (b) document.querySelector('.nav').classList.toggle('open');
});

// 医療関係者の確認（一度「医療関係者です」を押したら、その端末では出さない）
(function () {
  var ok = false;
  try { ok = localStorage.getItem('seishin_pro') === '1'; } catch (e) {}
  if (ok) return;
  var g = document.getElementById('gate');
  if (!g) return;
  g.classList.add('show');
  g.querySelector('button').addEventListener('click', function () {
    try { localStorage.setItem('seishin_pro', '1'); } catch (e) {}
    g.classList.remove('show');
  });
})();
