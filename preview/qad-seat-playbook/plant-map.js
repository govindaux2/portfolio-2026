(function () {
  var root = typeof __INLINE_ROOT__ !== 'undefined' && __INLINE_ROOT__ ? __INLINE_ROOT__ : document;
  var stage = root.querySelector('[data-flow-stage]') || document.querySelector('[data-flow-stage]');
  if (!stage) return;

  var svg = stage.querySelector('.flow-line');
  var aura = stage.querySelector('.flow-line .aura');
  var glow = stage.querySelector('.flow-line .glow');
  var core = stage.querySelector('.flow-line .core');
  var sheen = stage.querySelector('.flow-line .sheen');
  if (!svg || !aura) return;

  var edges = [
    ['supply-steel', 'receiving'],
    ['supply-foam', 'receiving'],
    ['supply-fabric', 'receiving'],
    ['receiving', 'purchasing'],
    ['purchasing', 'planning'],
    ['planning', 'metal'],
    ['metal', 'foam'],
    ['foam', 'cut-sew'],
    ['cut-sew', 'assembly'],
    ['assembly', 'quality'],
    ['quality', 'shipping'],
    ['shipping', 'customer'],
  ];

  function boxOf(el) {
    var origin = stage.getBoundingClientRect();
    var target = el.querySelector('img') || el;
    var r = target.getBoundingClientRect();
    // Hex art sits low in the PNG (opaque black padding above).
    var cx = r.left - origin.left + r.width / 2;
    var cy = r.top - origin.top + r.height * 0.62;
    return {
      left: r.left - origin.left,
      top: r.top - origin.top,
      right: r.right - origin.left,
      bottom: r.bottom - origin.top,
      cx: cx,
      cy: cy,
      w: r.width,
      h: r.height,
    };
  }

  function shortestAnchors(a, b) {
    var A = boxOf(a);
    var B = boxOf(b);
    return {
      from: { x: A.cx, y: A.cy },
      to: { x: B.cx, y: B.cy },
      dx: B.cx - A.cx,
      dy: B.cy - A.cy,
    };
  }

  function segment(pair) {
    var from = pair.from;
    var to = pair.to;
    var mx = (from.x + to.x) / 2;
    var my = (from.y + to.y) / 2;
    // Same-row: horizontal elbow. Cross-row: vertical-first (no gutter drop).
    if (Math.abs(pair.dy) < 48) {
      return (
        'M ' +
        from.x.toFixed(1) +
        ' ' +
        from.y.toFixed(1) +
        ' C ' +
        mx.toFixed(1) +
        ' ' +
        from.y.toFixed(1) +
        ', ' +
        mx.toFixed(1) +
        ' ' +
        to.y.toFixed(1) +
        ', ' +
        to.x.toFixed(1) +
        ' ' +
        to.y.toFixed(1)
      );
    }
    return (
      'M ' +
      from.x.toFixed(1) +
      ' ' +
      from.y.toFixed(1) +
      ' C ' +
      from.x.toFixed(1) +
      ' ' +
      my.toFixed(1) +
      ', ' +
      to.x.toFixed(1) +
      ' ' +
      my.toFixed(1) +
      ', ' +
      to.x.toFixed(1) +
      ' ' +
      to.y.toFixed(1)
    );
  }

  function draw() {
    var rect = stage.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.style.width = w + 'px';
    svg.style.height = h + 'px';

    var parts = [];
    var supplyIds = ['supply-steel', 'supply-foam', 'supply-fabric'];
    var supplyNodes = supplyIds
      .map(function (id) {
        return stage.querySelector('[data-id="' + id + '"]');
      })
      .filter(Boolean);
    var startCap = stage.querySelector('[data-callout="start"] .flow-band-cap');
    var receiving = stage.querySelector('[data-id="receiving"]');
    var skipSupply = false;
    if (supplyNodes.length === 3 && startCap && receiving) {
      var origin = stage.getBoundingClientRect();
      var capTop = startCap.getBoundingClientRect().top - origin.top;
      var pillBottoms = supplyNodes.map(function (node) {
        var pill = node.querySelector('.pill') || node;
        return pill.getBoundingClientRect().bottom - origin.top;
      });
      var belowPills = Math.max.apply(null, pillBottoms);
      var joinY = belowPills + 36;
      if (capTop - joinY < 56) joinY = capTop - 56;
      var anchors = supplyNodes.map(function (node) {
        var box = boxOf(node);
        return { x: box.cx, y: box.cy };
      });
      var joinX = (anchors[0].x + anchors[1].x + anchors[2].x) / 3;
      anchors.forEach(function (from) {
        var midY = from.y + (joinY - from.y) * 0.55;
        parts.push(
          'M ' +
            from.x.toFixed(1) +
            ' ' +
            from.y.toFixed(1) +
            ' C ' +
            from.x.toFixed(1) +
            ' ' +
            midY.toFixed(1) +
            ', ' +
            joinX.toFixed(1) +
            ' ' +
            midY.toFixed(1) +
            ', ' +
            joinX.toFixed(1) +
            ' ' +
            joinY.toFixed(1)
        );
      });
      var toBox = boxOf(receiving);
      var trunkMid = joinY + (toBox.cy - joinY) * 0.45;
      parts.push(
        'M ' +
          joinX.toFixed(1) +
          ' ' +
          joinY.toFixed(1) +
          ' C ' +
          joinX.toFixed(1) +
          ' ' +
          trunkMid.toFixed(1) +
          ', ' +
          toBox.cx.toFixed(1) +
          ' ' +
          trunkMid.toFixed(1) +
          ', ' +
          toBox.cx.toFixed(1) +
          ' ' +
          toBox.cy.toFixed(1)
      );
      skipSupply = true;
    }
    edges.forEach(function (pair) {
      if (skipSupply && supplyIds.indexOf(pair[0]) !== -1 && pair[1] === 'receiving') return;
      var fromEl = stage.querySelector('[data-id="' + pair[0] + '"]');
      var toEl = stage.querySelector('[data-id="' + pair[1] + '"]');
      if (!fromEl || !toEl) return;
      parts.push(segment(shortestAnchors(fromEl, toEl)));
    });
    var d = parts.join(' ');
    aura.setAttribute('d', d);
    glow.setAttribute('d', d);
    core.setAttribute('d', d);
    sheen.setAttribute('d', d);
  }

  var nodes = stage.querySelectorAll('.node');
  nodes.forEach(function (node) {
    function on() {
      stage.classList.add('is-hot');
      node.classList.add('is-on');
    }
    function off() {
      node.classList.remove('is-on');
      if (!stage.querySelector('.node.is-on')) stage.classList.remove('is-hot');
    }
    node.addEventListener('pointerenter', on);
    node.addEventListener('pointerleave', off);
    node.addEventListener('focus', on);
    node.addEventListener('blur', off);
  });

  var imgs = stage.querySelectorAll('img');
  var left = imgs.length;
  function maybe() {
    left -= 1;
    if (left <= 0) draw();
  }
  imgs.forEach(function (img) {
    if (img.complete) maybe();
    else {
      img.addEventListener('load', maybe);
      img.addEventListener('error', maybe);
    }
  });
  if (!imgs.length) draw();

  window.addEventListener('resize', draw);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(function () {
      draw();
    }).observe(stage);
  }
  requestAnimationFrame(function () {
    draw();
    requestAnimationFrame(draw);
  });
  setTimeout(draw, 100);
  setTimeout(draw, 350);
  setTimeout(draw, 800);
})();
