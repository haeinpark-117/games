module.exports = function spans(str) {
  const toks = str.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(Boolean); let i = 0, w = 0; const out = [];
  (function node() { i++; const l = toks[i++], s = w; while (toks[i] !== ']') { if (toks[i] === '[') node(); else { w++; i++; } } i++; out.push(l + ':' + s + '-' + (w - 1)); })();
  return out;
};
