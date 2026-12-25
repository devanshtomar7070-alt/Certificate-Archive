import { a as React, j as jsxRuntime } from "./framer-motion-CMh_u_qu.js";

const CHIP_COLORS = ["#dcfce7", "#dbeafe", "#fef9c3", "#ffedd5", "#f3e8ff", "#ffe4e6", "#cffafe", "#fce7f3"];

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function rowsHTML(certificates, loading) {
  if (!certificates || !certificates.length) {
    return `<tr><td class="vine-empty" colspan="5">${loading ? "Loading certificates…" : "No certificates yet."}</td></tr>`;
  }
  return certificates
    .map(
      (c, i) => `
            <tr${c.pdfPath ? ` class="vine-row-link" data-pdf="${esc(c.pdfPath)}" role="link" tabindex="0"` : ""}>
              <td class="vine-num">${String(i + 1).padStart(2, "0")}</td>
              <td class="vine-cert">${esc(c.title)}</td>
              <td class="vine-issuer">${esc(c.issuer || "—")}</td>
              <td><span class="vine-chip" style="background:${CHIP_COLORS[i % CHIP_COLORS.length]}">${esc(c.category)}</span></td>
              <td class="vine-date">${esc(c.date)}</td>
            </tr>`
    )
    .join("");
}

function tableHTML(certificates, loading) {
  return `
  <div class="vine-inner">
    <div class="vine-scroll">
      <div class="vine-wrap">
        <svg class="vine-svg" aria-hidden="true" focusable="false"></svg>
        <table class="vine-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Certificate</th>
              <th>Issuer</th>
              <th>Category</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHTML(certificates, loading)}
          </tbody>
        </table>
      </div>
    </div>
  </div>
`;
}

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

function edgesFor(w, h) {
  const i = 1.5;
  return [
    { len: w - 2 * i, x: (s) => i + s, y: () => i, nx: 0, ny: -1 },
    { len: h - 2 * i, x: () => w - i, y: (s) => i + s, nx: 1, ny: 0 },
    { len: w - 2 * i, x: (s) => w - i - s, y: () => h - i, nx: 0, ny: 1 },
    { len: h - 2 * i, x: () => i, y: (s) => h - i - s, nx: -1, ny: 0 },
  ];
}

function vinePath(w, h, amp, lambda, phase) {
  const edges = edgesFor(w, h);
  const pts = [];
  let dist = 0;
  for (const e of edges) {
    const steps = Math.max(2, Math.ceil(e.len / 4));
    const step = e.len / steps;
    for (let s = 0; s < e.len; s += step) {
      const off = amp * Math.sin((dist * 2 * Math.PI) / lambda + phase);
      pts.push([e.x(s) + e.nx * off, e.y(s) + e.ny * off]);
      dist += step;
    }
  }
  if (!pts.length) return "";
  let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (let k = 1; k < pts.length; k++) d += "L" + pts[k][0].toFixed(1) + " " + pts[k][1].toFixed(1);
  return d + "Z";
}

function pointOnLoop(w, h, d, amp, lambda, phase) {
  const edges = edgesFor(w, h);
  const lens = edges.map((e) => e.len);
  const total = lens.reduce((a, b) => a + b, 0);
  let dd = ((d % total) + total) % total;
  let acc = 0;
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (dd <= e.len || i === edges.length - 1) {
      const s = Math.min(dd, e.len);
      const off = amp * Math.sin(((acc + s) * 2 * Math.PI) / lambda + phase);
      return { x: e.x(s) + e.nx * off, y: e.y(s) + e.ny * off, nx: e.nx, ny: e.ny };
    }
    acc += e.len;
    dd -= e.len;
  }
  return { x: 0, y: 0, nx: 0, ny: -1 };
}

function addLeaf(g, x, y, angDeg, len, wid, color) {
  const L = len.toFixed(1);
  const c1x = (-0.06 * len).toFixed(1);
  const c2x = (0.5 * len).toFixed(1);
  const topY = (-0.98 * wid).toFixed(1);
  const midY = (0.62 * wid).toFixed(1);
  const botY = (0.98 * wid).toFixed(1);
  const d =
    "M0 0 C " + c1x + " " + (-0.62 * wid).toFixed(1) + " " + c2x + " " + topY + " " + L + " 0 " +
    "C " + c2x + " " + botY + " " + c1x + " " + midY + " 0 0 Z";
  const t = "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + angDeg.toFixed(1) + ")";
  g.appendChild(
    svgEl("path", { d: d, fill: color, stroke: "#111", "stroke-width": "1.1", "stroke-linejoin": "round", transform: t })
  );
  g.appendChild(
    svgEl("path", {
      d: "M" + (0.12 * len).toFixed(1) + " 0 L" + (0.82 * len).toFixed(1) + " 0",
      fill: "none",
      stroke: "#111",
      "stroke-width": "0.9",
      "stroke-linecap": "round",
      opacity: "0.45",
      transform: t,
    })
  );
}

function addFlower(g, x, y, s, color, rot) {
  for (let k = 0; k < 5; k++) {
    const a = ((rot + k * 72) * Math.PI) / 180;
    g.appendChild(
      svgEl("circle", {
        cx: (x + Math.cos(a) * 4.4 * s).toFixed(1),
        cy: (y + Math.sin(a) * 4.4 * s).toFixed(1),
        r: (3.3 * s).toFixed(1),
        fill: color,
        stroke: "#111",
        "stroke-width": "1.1",
      })
    );
  }
  g.appendChild(svgEl("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (2.5 * s).toFixed(1), fill: "#111" }));
  g.appendChild(
    svgEl("circle", {
      cx: (x - 0.7 * s).toFixed(1),
      cy: (y - 0.7 * s).toFixed(1),
      r: (0.8 * s).toFixed(1),
      fill: "#fef3c7",
    })
  );
}

function drawVine(svg, w, h) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));

  const gLeaf = svgEl("g", {});
  const gFlower = svgEl("g", {});

  // Two wavy stems that run along the table border.
  svg.appendChild(
    svgEl("path", {
      d: vinePath(w, h, 3.2, 72, 0.5),
      fill: "none",
      stroke: "#166534",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    })
  );
  svg.appendChild(
    svgEl("path", {
      d: vinePath(w, h, 2, 46, 1.9),
      fill: "none",
      stroke: "#0d9488",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: "0.9",
    })
  );

  const total = 2 * (w - 3 + (h - 3));

  // Colorful leaves along the whole border, pointing outward.
  const rand = seeded(20261224);
  let d = 8;
  let i = 0;
  while (d < total - 8) {
    const p = pointOnLoop(w, h, d, 3.2, 72, 0.5);
    const len = 10.5 + rand() * 6.5;
    const wid = len * 0.56;
    const side = i % 2 === 0 ? 1 : -1;
    const tilt = side * (0.62 + rand() * 0.5);
    const ang = Math.atan2(p.ny, p.nx) + tilt;
    addLeaf(
      gLeaf,
      p.x + p.nx * 2.2,
      p.y + p.ny * 2.2,
      (ang * 180) / Math.PI,
      len,
      wid,
      LEAF_COLORS[(i * 3 + Math.floor(rand() * 3)) % LEAF_COLORS.length]
    );
    d += 15.5 + rand() * 7.5;
    i++;
  }

  // Flowers along the edges.
  [0.12, 0.32, 0.5, 0.72, 0.9].forEach((f, k) => {
    const p = pointOnLoop(w, h, f * total, 3.2, 72, 0.5);
    addFlower(gFlower, p.x + p.nx * 6.5, p.y + p.ny * 6.5, 1, FLOWER_COLORS[k % FLOWER_COLORS.length], k * 23);
  });

  // Bigger leaf fans and a flower at each corner.
  const corners = [
    [1.5, 1.5, -1, -1],
    [w - 1.5, 1.5, 1, -1],
    [w - 1.5, h - 1.5, 1, 1],
    [1.5, h - 1.5, -1, 1],
  ];
  corners.forEach((c, ci) => {
    const base = (Math.atan2(c[3], c[2]) * 180) / Math.PI;
    [-30, 4, 34].forEach((delta, k) => {
      addLeaf(
        gLeaf,
        c[0] + c[2] * 2,
        c[1] + c[3] * 2,
        base + delta,
        20 - k * 2,
        11.5 - k * 1.2,
        LEAF_COLORS[(ci * 3 + k * 2) % LEAF_COLORS.length]
      );
    });
    addFlower(gFlower, c[0] + c[2] * 12, c[1] + c[3] * 12, 1.15, FLOWER_COLORS[(ci + 2) % FLOWER_COLORS.length], ci * 17);
  });

  svg.appendChild(gLeaf);
  svg.appendChild(gFlower);
}

export function DropsVine(props) {
  const host = React.useRef(null);
  const certificates = props && props.certificates;
  const loading = !!(props && props.loading);

  React.useEffect(() => {
    const root = host.current;
    if (!root) return;
    root.innerHTML = tableHTML(certificates, loading);

    const table = root.querySelector(".vine-table");
    const svg = root.querySelector(".vine-svg");
    if (!table || !svg) return;

    // Same action as the drops list: open the certificate PDF in a new tab.
    const openRow = (ev) => {
      const row = ev.target.closest && ev.target.closest("tr[data-pdf]");
      if (!row) return;
      if (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return;
      if (ev.type === "keydown") ev.preventDefault();
      window.open(row.getAttribute("data-pdf"), "_blank");
    };
    table.addEventListener("click", openRow);
    table.addEventListener("keydown", openRow);

    let frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = Math.round(table.offsetWidth);
        const h = Math.round(table.offsetHeight);
        if (!w || !h) return;
        svg.style.left = table.offsetLeft + "px";
        svg.style.top = table.offsetTop + "px";
        drawVine(svg, w, h);
      });
    };

    draw();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(draw);
      ro.observe(table);
    }
    window.addEventListener("resize", draw);

    return () => {
      table.removeEventListener("click", openRow);
      table.removeEventListener("keydown", openRow);
      window.removeEventListener("resize", draw);
      if (ro) ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [certificates, loading]);

  return jsxRuntime.jsx("section", { ref: host, className: "vine-section", "aria-label": "Sample certificate table" });
}
