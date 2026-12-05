(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, P, S, R = [], dates, pair = ["XLK", "XLF"], N = 30, endI;
  function returns() { R = {}; S.forEach(function (s) { R[s] = P[s].map(function (v, i) { return i ? v / P[s][i - 1] - 1 : null; }); }); }
  function corr(a, b, e, n) { /* last n returns ending at index e (inclusive), same as pandas rolling(n).corr */
    var s = e - n + 1; if (s < 1) return NaN; var ma = 0, mb = 0, i; for (i = s; i <= e; i++) { ma += R[a][i]; mb += R[b][i]; } ma /= n; mb /= n;
    var sab = 0, saa = 0, sbb = 0; for (i = s; i <= e; i++) { var x = R[a][i] - ma, y = R[b][i] - mb; sab += x * y; saa += x * x; sbb += y * y; } return sab / Math.sqrt(saa * sbb); }
  /* fixed scale -1..+1: blue, near-white, red */
  function color(v) { var t = (Math.max(-1, Math.min(1, v)) + 1) / 2, a = [63, 108, 255], m = [232, 237, 255], b = [255, 90, 67], c;
    if (t < .5) { var u = t * 2; c = a.map(function (x, i) { return Math.round(x + (m[i] - x) * u); }); } else { var w = (t - .5) * 2; c = m.map(function (x, i) { return Math.round(x + (b[i] - x) * w); }); }
    return "rgb(" + c.join(",") + ")"; }
  function grid() {
    var n = S.length, h = "<div class='h'></div>" + S.map(function (s) { return "<div class='h'>" + s + "</div>"; }).join("");
    S.forEach(function (a) { h += "<div class='h row'>" + a + "</div>"; S.forEach(function (b) { var v = a === b ? 1 : corr(a, b, endI, N); h += "<button class='c" + (a === b ? " d" : "") + (a === pair[0] && b === pair[1] ? " sel" : "") + "' data-a='" + a + "' data-b='" + b + "' style='background:" + color(v) + ";color:" + (Math.abs(v) < .45 ? "#10152b;text-shadow:none" : "#fff") + "' " + (a === b ? "tabindex='-1'" : "") + ">" + v.toFixed(2) + "</button>"; }); });
    var g = $("#grid"); g.style.gridTemplateColumns = "56px repeat(" + n + ",1fr)"; g.innerHTML = h;
    $("#stamp").textContent = "Window: " + N + " returns ending " + dates[endI] + " (first return " + dates[endI - N + 1] + "). Colour scale fixed at -1 to +1.";
    var off = []; S.forEach(function (a, i) { S.forEach(function (b, j) { if (j > i) off.push([corr(a, b, endI, N), a, b]); }); }); off.sort(function (x, y) { return y[0] - x[0]; });
    var avg = off.reduce(function (t, x) { return t + x[0]; }, 0) / off.length;
    $("#lede").textContent = "On " + dates[endI] + " over the last " + N + " returns, the average pair of sectors correlates at " + avg.toFixed(2) + ". Closest: " + off[0][1] + " and " + off[0][2] + " (" + off[0][0].toFixed(2) + "). Furthest apart: " + off[off.length - 1][1] + " and " + off[off.length - 1][2] + " (" + off[off.length - 1][0].toFixed(2) + ").";
    roll();
  }
  function roll() {
    var a = pair[0], b = pair[1], pts = [], i; for (i = N; i < dates.length; i++) pts.push([i, corr(a, b, i, N)]);
    $("#ph").textContent = a + " vs " + b; var v = corr(a, b, endI, N); $("#pv").textContent = "Correlation " + v.toFixed(2) + " on " + dates[endI] + " (" + N + " returns).";
    var W = 900, H = 260, L = 34, B = 22, T = 10, X = function (k) { return L + (k - N) / (dates.length - 1 - N) * (W - L - 8); }, Y = function (c) { return T + (1 - (c + 1) / 2) * (H - T - B); }, o = "";
    [-1, -.5, 0, .5, 1].forEach(function (c) { o += "<line class='g' x1='" + L + "' x2='" + W + "' y1='" + Y(c) + "' y2='" + Y(c) + "'/><text x='2' y='" + (Y(c) + 3) + "'>" + c.toFixed(1) + "</text>"; });
    o += "<path d='" + pts.map(function (p, k) { return (k ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("") + "' fill='none' stroke='#7aa2ff' stroke-width='2'/>";
    o += "<line x1='" + X(endI) + "' x2='" + X(endI) + "' y1='" + T + "' y2='" + (H - B) + "' stroke='#ffd36b' stroke-dasharray='4 4'/><circle cx='" + X(endI) + "' cy='" + Y(v) + "' r='5' fill='#ffd36b'/>";
    for (i = N; i < dates.length; i += Math.floor((dates.length - N) / 6)) o += "<text x='" + X(i) + "' y='" + (H - 6) + "'>" + dates[i].slice(0, 7) + "</text>";
    $("#roll").innerHTML = o;
  }
  var timer;
  function play() {
    if (window.FX && FX.reduced()) { endI = Math.max(N + 1, dates.length - 126); sync(); return; }
    clearTimeout(timer); var i = Math.max(N + 1, dates.length - 126); (function step() { endI = i; sync(); if (i < dates.length - 1) { i += 3; timer = setTimeout(step, 90); } else { endI = dates.length - 1; sync(); } })();
  }
  function sync() { $("#end").value = dates[endI]; grid(); }
  fetch("data/prices.json").then(function (r) { return r.json(); }).then(function (d) {
    P = d; dates = d.dates; S = Object.keys(d).filter(function (k) { return !/^(dates|source|fetched)$/.test(k); }); returns(); endI = dates.length - 1;
    $("#end").min = dates[N]; $("#end").max = dates[endI];
    $("#end").onchange = function () { var i = dates.indexOf(this.value); if (i < 0) { for (i = dates.length - 1; i > 0 && dates[i] > this.value; i--); } endI = Math.max(N + 1, i); sync(); };
    $("#n").oninput = function () { N = +this.value; $("#nv").textContent = N; endI = Math.max(endI, N + 1); grid(); };
    $("#play").onclick = function () { clearTimeout(timer); play(); };
    $("#grid").onclick = function (e) { var c = e.target.closest(".c"); if (!c || c.dataset.a === c.dataset.b) return; pair = [c.dataset.a, c.dataset.b]; grid(); FX.ripple($("#pair"), e.clientX, e.clientY, "#7aa2ff"); };
    sync();
    window.__test = { corr: corr, S: S, endI: function () { return endI; } };
  });
})();
