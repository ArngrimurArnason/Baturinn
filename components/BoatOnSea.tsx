'use client'
import { useEffect, useRef } from "react";

// The original wave, one 1440 x 320 tile. The CSS mask in globals.css draws this same path,
// followed by its mirror image, so one full tile is 2880 units wide.
const WAVE_D =
  "M0,192L12.6,170.7C25.3,149,51,107,76,106.7C101.1,107,126,149,152,165.3C176.8,181,202,171,227,176C252.6,181,278,203,303,213.3C328.4,224,354,224,379,224C404.2,224,429,224,455,218.7C480,213,505,203,531,208C555.8,213,581,235,606,229.3C631.6,224,657,192,682,192C707.4,192,733,224,758,202.7C783.2,181,808,107,834,80C858.9,53,884,75,909,117.3C934.7,160,960,224,985,234.7C1010.5,245,1036,203,1061,192C1086.3,181,1112,203,1137,224C1162.1,245,1187,267,1213,234.7C1237.9,203,1263,117,1288,112C1313.7,107,1339,181,1364,192C1389.5,203,1415,149,1427,122.7L1440,96";

const HALF = 1440;
const TILE = 2880;
const HEIGHT = 320;

// Surface height (0 = top of the sea, 320 = bottom) for every whole unit across one 1440 half.
function sampleSurface(): Float32Array {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", WAVE_D);
  svg.appendChild(path);
  svg.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  document.body.appendChild(svg);

  const ys = new Float32Array(HALF + 1);
  const total = path.getTotalLength();
  let lastX = 0;
  let lastY = path.getPointAtLength(0).y;
  ys[0] = lastY;
  for (let l = 0.5; l <= total; l += 0.5) {
    const p = path.getPointAtLength(l);
    for (let x = Math.ceil(lastX); x <= Math.min(HALF, Math.floor(p.x)); x++) {
      const t = p.x === lastX ? 0 : (x - lastX) / (p.x - lastX);
      ys[x] = lastY + (p.y - lastY) * t;
    }
    lastX = p.x;
    lastY = p.y;
  }
  svg.remove();
  return ys;
}

// Height at any point of the mirrored 2880 tile, interpolated between whole units.
function surfaceAt(ys: Float32Array, u: number): number {
  const x = ((u % TILE) + TILE) % TILE;
  const local = x < HALF ? x : TILE - x;
  const i = Math.floor(local);
  const f = local - i;
  return ys[i] + (ys[Math.min(i + 1, HALF)] - ys[i]) * f;
}

export default function BoatOnSea() {
  const seaRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const sea = seaRef.current;
    const front = frontRef.current;
    const link = linkRef.current;
    const img = imgRef.current;
    if (!sea || !front || !link || !img) return;

    const ys = sampleSurface();
    let angle = 0;
    let raf = 0;

    const frame = () => {
      const tilePx = front.offsetWidth / 2;
      const seaH = sea.offsetHeight;
      const boatW = img.offsetWidth;
      const boatH = img.offsetHeight;
      // How far the front layer has rolled left right now (the CSS animation drives it).
      const offset = -new DOMMatrixReadOnly(getComputedStyle(front).transform).m41 || 0;
      const toUnits = TILE / tilePx;
      const u = (link.offsetLeft + boatW / 2 + offset) * toUnits;

      const surfacePx = (surfaceAt(ys, u) / HEIGHT) * seaH;
      const ahead = surfaceAt(ys, u + 24 * toUnits);
      const behind = surfaceAt(ys, u - 24 * toUnits);
      const slope = (((ahead - behind) / HEIGHT) * seaH) / 48;
      const target = Math.max(-18, Math.min(18, (Math.atan(slope) * 180) / Math.PI));
      angle += (target - angle) * 0.12;

      // The hull's bottom is about 8% above the image edge; let it sit a little in the water.
      const lift = seaH - surfacePx - boatH * 0.14;
      img.style.transform = `translateY(${-lift}px) rotate(${angle}deg)`;
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div ref={seaRef} className="wave-container sea" aria-hidden="true">
        <div className="sea__layer sea__layer--back" />
        <div ref={frontRef} className="sea__layer" />
      </div>
      <a ref={linkRef} href="/game" className="boat-link" aria-label="Hefja leik">
        <img ref={imgRef} src="/sailing-boat.png" alt="" width={512} height={512} />
      </a>
    </>
  );
}
