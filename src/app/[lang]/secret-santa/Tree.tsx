"use client";
import { useEffect, useRef, useState } from "react";
import type { Person } from "@/lib/santa/game";

import { lights } from "./lights";
import Ornaments from "./Ornaments";
import { Avatar } from "./Avatar";
import { fallback } from "@/lib/santa/avatars";
import { play } from "./sound";
import s from "./winter.module.css";
export default function Tree({
  en,
  people,
  celebrate = false,
}: {
  en: boolean;
  people: Person[];
  celebrate?: boolean;
}) {
  const snowUntil = useRef(0);
  const [gift, setGift] = useState(0);
  useEffect(() => {
    if (!gift) return;
    const timer = setTimeout(() => setGift(0), 2450);
    return () => clearTimeout(timer);
  }, [gift]);
  const particles = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const c = ctx,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let seed = 2468;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tau = 2 * Math.PI;
    // Each bough has a slightly different bearing. The tips hang low and catch the light.
    const dots = Array.from({ length: 4900 }, (_, i) => {
      const branch = Math.floor(rand() * 95);
      const root = (branch + 2) / 99;
      const u = Math.sqrt(rand());
      const h = root * (0.91 + 0.09 * u) + 0.033 * u + rand() * 0.017;
      let r = (root * 217 + 9) * u;
      let a = branch * 2.39996 + 0.25 * u + (rand() - 0.5) * 0.34;
      if (i < 1350) {
        a = h * 31 + rand() * 0.14;
        r = h * (243 + 11 * rand());
      }
      const phase = rand() * tau;
      return {
        h,
        r,
        cos: Math.cos(a),
        sin: Math.sin(a),
        size: 0.47 + rand() ** 5 * 1.8,
        phase,
        dx: Math.cos(phase),
        dy: Math.sin(phase),
        hot: i < 1350,
      };
    });
    const layer = particles.current!;
    const gpu = lights(layer, dots);
    layer.hidden = !gpu;
    const today = new Date();
    const christmas =
      today.getMonth() === 11 && [24, 25].includes(today.getDate());
    const snow = Array.from({ length: 205 }, () => [rand(), rand(), rand()]);
    const flurry = Array.from({ length: 360 }, () => [rand(), rand(), rand()]);
    const floor = Array.from({ length: 880 }, () => [
      rand() * 2 - 1,
      rand() + rand() - 1,
      rand(),
    ]);
    const halo = document.createElement("canvas");
    halo.width = halo.height = 128;
    const hc = halo.getContext("2d")!,
      gradient = hc.createRadialGradient(64, 64, 0, 64, 64, 64);
    ["#fffdea", "#ffc064b0", "#ff8d2835", "#ff882000"].forEach((color, i) =>
      gradient.addColorStop([0, 0.06, 0.29, 1][i], color),
    );
    hc.fillStyle = gradient;
    hc.fillRect(0, 0, 128, 128);
    function glow(x: number, y: number, r: number) {
      c.drawImage(halo, x - r, y - r, 2 * r, 2 * r);
    }
    function star(x: number, y: number, r: number) {
      glow(x, y, r * 2.1);
      c.save();
      c.translate(x, y);
      for (let i = 0; i < 8; i++) {
        const len = i % 2 ? r * 0.54 : r;
        c.beginPath();
        c.moveTo(0, -len);
        c.lineTo(r * 0.065, 0);
        c.lineTo(-r * 0.065, 0);
        c.fillStyle = i % 2 ? "#ffd88ac7" : "#fff4ca";
        c.fill();
        c.rotate(tau / 8);
      }
      c.restore();
    }
    function crown() {
      c.save();
      c.translate(0, 65);
      glow(0, 0, 92);
      const polar = (a: number, r: number) =>
        [Math.sin(a) * r, -Math.cos(a) * r] as const;
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8,
          len = i % 2 ? 33 : i % 4 ? 51 : 59;
        const tip = polar(a, len),
          left = polar(a - tau / 16, 13),
          right = polar(a + tau / 16, 13);
        c.beginPath();
        c.moveTo(...left);
        c.lineTo(...tip);
        c.lineTo(...right);
        c.lineTo(0, 0);
        c.closePath();
        c.fillStyle = "#ff992728";
        c.fill();
        c.strokeStyle = "#ffcc7a";
        c.lineWidth = 1.15;
        c.stroke();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(...tip);
        c.lineTo(...right);
        c.fillStyle = "#ffc06777";
        c.fill();
        c.beginPath();
        c.moveTo(...left);
        c.lineTo(...right);
        c.strokeStyle = "#ffe7aa99";
        c.stroke();
      }
      star(0, 0, 30);
      c.restore();
    }
    let frame = 0,
      prev = -100,
      width = 0,
      height = 0,
      offset = 0,
      target = 0;
    const start = performance.now();
    function paint(now: number) {
      if (!visible) return;
      if (!reduce.matches) frame = requestAnimationFrame(paint);
      if (now - prev < 32 || !width || !height) return;
      prev = now;
      const t = reduce.matches ? 0 : (now - start) / 1000;
      const burst =
        celebrate && !reduce.matches
          ? Math.sin(Math.PI * Math.min(1, t / 2.35)) ** 2
          : 0;
      offset += (target - offset) * 0.055;
      const turn =
        t * 0.115 +
        offset +
        (celebrate ? tau * (1 - Math.max(0, 1 - t / 2.35) ** 2) : 0);
      const cos = Math.cos(turn),
        sin = Math.sin(turn);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      const k = Math.min(el.width / 610, el.height / 602);
      c.setTransform(k, 0, 0, k, el.width / 2, (el.height - 590 * k) / 2);
      c.globalCompositeOperation = "lighter";
      c.save();
      c.translate(0, 564);
      c.scale(1, 0.09);
      glow(0, 0, 276);
      c.restore();
      for (const [x, y, z] of floor) {
        c.globalAlpha = (1 - Math.abs(x)) * (0.23 + 0.5 * z);
        c.fillStyle = "#ffc476";
        c.fillRect(x * 282, 566 + y * 21, z * 2.8, z * 1.75);
      }
      c.globalAlpha = 1;
      for (const [x, y, z] of snow) {
        c.fillStyle = "rgba(212,229,255," + (0.16 + z * 0.57) + ")";
        c.beginPath();
        c.arc(
          x * 780 - 390 + Math.sin(t * 0.5 + x * 50) * 12 + offset * z * 32,
          (y * 620 + t * (8 + z * 19)) % 620,
          z ** 4 * 1.9 + 0.55,
          0,
          tau,
        );
        c.fill();
      }
      const snowFade = Math.max(
        christmas ? 0.38 : 0,
        Math.min(1, (snowUntil.current - now) / 900),
      );
      if (snowFade > 0 && !reduce.matches) {
        c.fillStyle = "#fff4da";
        for (const [x, y, z] of flurry) {
          c.globalAlpha = snowFade * (0.28 + z * 0.64);
          c.fillRect(
            x * 850 - 425 + Math.sin(t * 2 + x * 9) * 60,
            (y * 660 + t * (96 + z * 120)) % 660,
            1 + z * 2,
            1 + z * 3,
          );
        }
        c.globalAlpha = 1;
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        for (let i = 0; i <= 400; i++) {
          const h = i / 400,
            a = turn + 31 * h + j * 0.09,
            r = h * (243 + j * 5);
          c.lineTo(r * Math.cos(a), 65 + 439 * h + Math.sin(a) * r * 0.18);
        }
        c.strokeStyle = j ? "#f7993929" : "#ffbd6380";
        c.lineWidth = 0.85;
        c.stroke();
      }
      const blinkX = Math.cos(t * 2),
        blinkY = Math.sin(t * 2);
      if (!gpu?.paint(t, turn, burst, k))
        for (const d of dots) {
          const xx = d.cos * cos - d.sin * sin,
            z = d.sin * cos + d.cos * sin;
          const radius = d.r + burst * 118 * d.dx;
          const perspective = 1 / (1 - (radius * z) / 2000);
          const x = radius * xx * perspective;
          const y =
            65 + 439 * d.h + z * radius * 0.18 + burst * (145 * d.dy - 84);
          const flicker = 0.78 + 0.22 * (d.dx * blinkX + d.dy * blinkY);
          c.globalAlpha = (0.72 + 0.27 * z) * flicker;
          const size = d.size * perspective * (d.hot ? 1.11 : 1);
          c.fillStyle = d.hot
            ? "#ffe9a7"
            : d.phase < 0.42
              ? "#ff6f39"
              : d.size > 1.4
                ? "#fff1ce"
                : "#ffaa42";
          c.fillRect(x, y, size, size);
          if (d.size > 1.68) glow(x, y, d.hot ? 12 : 8);
          if (d.size > 2.21 && z > 0.15) star(x, y, 6 + 3 * d.dx);
        }
      c.globalAlpha = 1;
      // Glass ornaments follow the same rotation as the lights.
      c.globalCompositeOperation = "source-over";
      for (let i = 0; i < 14; i++) {
        const h = 0.22 + (0.74 * i) / 14,
          a = i * 2.4 + turn,
          z = Math.sin(a);
        if (z < -0.15) continue;
        c.globalAlpha = Math.min(1, (z + 0.15) * 3);
        const x = 185 * h * Math.cos(a),
          y = 68 + 447 * h + z * 39 * h,
          r = 6 + 7 * h;
        const glass = c.createRadialGradient(
          x - r * 0.35,
          y - r * 0.5,
          0,
          x,
          y,
          r,
        );
        glass.addColorStop(0, "#fff0b1");
        glass.addColorStop(0.14, "#ed5334");
        glass.addColorStop(0.72, "#460a0c");
        glass.addColorStop(1, "#d87742");
        c.fillStyle = "#edbb72";
        c.fillRect(x - 2, y - r - 4, 4, 5);
        c.fillStyle = glass;
        c.beginPath();
        c.arc(x, y, r, 0, tau);
        c.fill();
        c.strokeStyle = "#ffa855";
        c.lineWidth = 0.75;
        c.stroke();
        c.beginPath();
        c.arc(x, y, r * 0.81, 0.1, 1.42);
        c.strokeStyle = "#f86730";
        c.stroke();
        c.fillStyle = "#fff1b9";
        c.fillRect(x + r * 0.47, y - r * 0.32, 1.6, 1.6);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "lighter";
      for (const [x, y, w, h] of [
        [-85, 566, 54, 40],
        [9, 570, 82, 70],
        [83, 562, 45, 48],
        [-43, 575, 38, 32],
      ]) {
        c.save();
        c.translate(x, y);
        c.fillStyle = "#d478251a";
        c.strokeStyle = "#ffc875cc";
        c.lineWidth = 1;
        c.fillRect(-w / 2, -h, w, h);
        c.strokeRect(-w / 2, -h, w, h);
        c.strokeRect(-w / 2 - 2, -h, w + 4, 7);
        c.strokeRect(-3, -h, 6, h);
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(0, -h);
          c.bezierCurveTo(
            side * w * 0.65,
            -h - 4,
            side * w * 0.27,
            -h - 30,
            0,
            -h,
          );
          c.stroke();
        }
        star(0, -h, 10);
        c.restore();
      }
      crown();
      for (let i = 0; i < 7; i++) {
        const h = 0.2 + 0.1 * i;
        star(
          (i % 2 ? 1 : -1) * (h * 155 + 11),
          62 + h * 458 + Math.sin(t + i) * 3,
          14,
        );
      }
      c.globalCompositeOperation = "source-over";
    }
    function resize() {
      width = el.clientWidth;
      height = el.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = width * scale;
      el.height = height * scale;
      layer.width = el.width;
      layer.height = el.height;
      cancelAnimationFrame(frame);
      prev = -100;
      paint(performance.now());
    }
    function point(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      target =
        (e.clientX / el.ownerDocument.documentElement.clientWidth - 0.35) * 2;
    }
    let lastX: number | null = null;
    const container = el.parentElement!;
    const begin = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") lastX = e.clientX;
    };
    const drag = (e: PointerEvent) => {
      if (lastX === null) return;
      target += (e.clientX - lastX) * 0.018;
      lastX = e.clientX;
    };
    const end = () => {
      lastX = null;
    };
    container.addEventListener("pointerdown", begin);
    container.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    let visible = true;
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resize();
      else cancelAnimationFrame(frame);
    });
    inView.observe(el);
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    reduce.addEventListener("change", resize);
    window.addEventListener("pointermove", point);
    return () => {
      container.removeEventListener("pointerdown", begin);
      container.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      gpu?.release();
      observer.disconnect();
      inView.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", resize);
      window.removeEventListener("pointermove", point);
    };
  }, [celebrate]);
  return (
    <div className={s.scene}>
      <canvas className={s.lights} aria-hidden ref={particles} />
      <canvas aria-hidden ref={canvas} />
      {!celebrate && (
        <div aria-hidden className={s.skyline}>
          <i />
          <svg viewBox="0 0 160 45" fill="currentColor">
            <path
              d="M6 25Q24 29 46 21L41 34H15ZM10 37H46Q55 37 53 31M18 32V37M38 32V37"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
            />
            <circle cx="21" cy="22" r="8" />
            <circle cx="34" cy="13" r="5" />
            <path d="M29 10L25 3L37 9M27 25Q30 9 38 18L44 24Z" />
            {[60, 96, 132].map((x) => (
              <g transform={`translate(${x},16)`} key={x}>
                <ellipse rx="10" ry="5" />
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M6 0L11 -8H16M11 -8L7 -15M11 -8L12 -16M-5 2L-15 10M-1 3L-5 13M6 2L16 7M-8 0L-13 -4"
                />
                <circle cx="16" cy="-8" r="2" fill="#ff7955" />
              </g>
            ))}
            <path d="M39 20Q62 28 142 11" fill="none" stroke="currentColor" />
          </svg>
        </div>
      )}
      <div className={s.frame}>
        <Ornaments people={people} en={en} celebrate={celebrate} />
        {!celebrate && (
          <>
            <button
              type="button"
              className={s.surprise + " " + s.north}
              aria-label={en ? "Let it snow" : "雪を降らせる"}
              onClick={() => {
                snowUntil.current = performance.now() + 4200;
                play("join");
              }}
            />
            <button
              type="button"
              className={s.surprise + " " + s.presents}
              aria-label={
                en ? "Peek inside the presents" : "プレゼントをのぞく"
              }
              onClick={() => {
                setGift((x) => x + 1 + Math.floor(Math.random() * 8));
                play("glass", 2);
              }}
            />
            {gift > 0 && (
              <span key={gift} className={s.peek} data-play="true">
                <Avatar id={fallback(8 + (gift % 8))} />
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
