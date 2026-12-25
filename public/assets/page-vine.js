import { a as React, j as jsxRuntime } from "./framer-motion-CMh_u_qu.js";

const NS = "http://www.w3.org/2000/svg";
const LEAF_COLORS = ["#22c55e", "#84cc16", "#14b8a6", "#0ea5e9", "#8b5cf6", "#ec4899", "#f97316", "#eab308", "#ef4444", "#f472b6"];
const FLOWER_COLORS = ["#f472b6", "#facc15", "#a78bfa", "#fb923c", "#38bdf8", "#f87171", "#4ade80"];

function svgEl(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const key in attrs) node.setAttribute(key, attrs[key]);
  return node;
}

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addLeaf(g, x, y, angDeg, len, wid, color) {
  const L = len.toFixed(1);
  const d =
    "M0 0 C " + (-0.06 * len).toFixed(1) + " " + (-0.62 * wid).toFixed(1) + " " + (0.5 * len).toFixed(1) + " " + (-0.98 * wid).toFixed(1) + " " + L + " 0 " +
    "C " + (0.5 * len).toFixed(1) + " " + (0.98 * wid).toFixed(1) + " " + (-0.06 * len).toFixed(1) + " " + (0.62 * wid).toFixed(1) + " 0 0 Z";
  const t = "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + angDeg.toFixed(1) + ")";
    g.appendChild(svgEl("path", { d: d, fill: color, transform: t }));
}

function addFlower(g, x, y, s, color, rot) {
  for (let k = 0; k < 5; k++) {
    const a = ((rot + k * 72) * Math.PI) / 180;
    g.appendChild(svgEl("circle", {
      cx: (x + Math.cos(a) * 4.4 * s).toFixed(1),
      cy: (y + Math.sin(a) * 4.4 * s).toFixed(1),
      r: (3.3 * s).toFixed(1),
      fill: color, stroke: "#111", "stroke-width": "1.1",
    }));
  }
  g.appendChild(svgEl("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (2.5 * s).toFixed(1), fill: "#111" }));
  g.appendChild(svgEl("circle", { cx: (x - 0.7 * s).toFixed(1), cy: (y - 0.7 * s).toFixed(1), r: (0.8 * s).toFixed(1), fill: "#fef3c7" }));
}

function drawPageVine(svg, w, h) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));

  const gStem = svgEl("g", {});
  const gLeaf = svgEl("g", {});
  const gFlower = svgEl("g", {});

  const stemX = (s) => 4 + 3 * Math.sin((s * 2 * Math.PI) / 90 + 0.4);
  let d1 = "", d2 = "";
  const steps = Math.max(2, Math.ceil(h / 5));
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * h;
    const x = stemX(y);
    d1 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    d2 += (i === 0 ? "M" : "L") + (x + 2.2 * Math.sin((y * 2 * Math.PI) / 58 + 1.7)).toFixed(1) + " " + y.toFixed(1);
  }
  gStem.appendChild(svgEl("path", { d: d1, fill: "none", stroke: "#166534", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  gStem.appendChild(svgEl("path", { d: d2, fill: "none", stroke: "#0d9488", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.9" }));

  const rand = seeded(20261225);
  let y = 14;
  let i = 0;
  while (y < h - 14) {
    const x = stemX(y);
    const len = 11 + rand() * 6;
    const wid = len * 0.55;
    const tilt = (i % 2 === 0 ? 1 : -1) * (0.5 + rand() * 0.5);
    const ang = tilt * 0.9; // points right into the page
    addLeaf(gLeaf, x + 2, y, (ang * 180) / Math.PI, len, wid, LEAF_COLORS[(i * 3 + Math.floor(rand() * 3)) % LEAF_COLORS.length]);
    y += 17 + rand() * 8;
    i++;
  }

  [0.12, 0.3, 0.5, 0.7, 0.88].forEach((f, k) => {
    const yy = f * h;
    const xx = stemX(yy);
    addFlower(gFlower, xx + 7, yy, 1, FLOWER_COLORS[k % FLOWER_COLORS.length], k * 29);
  });

  svg.appendChild(gStem);
  svg.appendChild(gLeaf);
  svg.appendChild(gFlower);
}

export function PageVine(props) {
  const host = React.useRef(null);
  React.useEffect(() => {
    const root = host.current;
    if (!root) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.left = "0";
    svg.style.top = "0";
    svg.style.pointerEvents = "none";
    root.appendChild(svg);

    let frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = root.clientWidth || 56;
        const h = root.clientHeight || window.innerHeight;
        if (!w || !h) return;
        drawPageVine(svg, w, h);
      });
    };
    draw();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(draw);
      ro.observe(root);
    }
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("resize", draw);
      if (ro) ro.disconnect();
      cancelAnimationFrame(frame);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
    };
  }, []);
  return jsxRuntime.jsx("div", { ref: host, className: "page-vine", "aria-hidden": "true" });
}
