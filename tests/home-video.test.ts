import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeHero } from "../components/home-hero";
import { HomeVideo } from "../components/home-video";
import { homeVideo, shouldAutoplayHomeVideo } from "../lib/home-video";

type MediaFile = { path: string; sha256: string; bytes: number; width: number; height: number };
const media: {
  source: { fileName: string; bytes: number; duration: number };
  video: MediaFile & { duration: number; videoCodec: string; audioCodec: string; fps: number };
  poster: MediaFile & { sourceTime: number };
} = JSON.parse(readFileSync("tests/fixtures/home-video.json", "utf8"));

test("homepage video and poster are locally hosted and match the verified media files", () => {
  assert.equal(homeVideo.src, media.video.path);
  assert.equal(homeVideo.poster, media.poster.path);
  for (const file of [media.video, media.poster]) {
    assert.match(file.path, /^\/media\/maivida-oem-odm(?:-poster)?\.(mp4|webp)$/);
    const bytes = readFileSync(`public${file.path}`);
    assert.equal(bytes.byteLength, file.bytes);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), file.sha256);
    assert.equal(file.width, homeVideo.width);
    assert.equal(file.height, homeVideo.height);
  }
  assert.ok(media.video.bytes < 25_000_000);
  assert.ok(media.video.bytes < media.source.bytes / 4);
  assert.ok(media.poster.bytes < 100_000);
  assert.equal(media.video.videoCodec, "h264");
  assert.equal(media.video.audioCodec, "aac");
  assert.equal(media.video.fps, 30);
  assert.ok(Math.abs(media.video.duration - media.source.duration) < 0.1);
});

test("MP4 metadata is before the media payload for progressive playback", () => {
  const bytes = readFileSync(`public${homeVideo.src}`);
  const atoms: string[] = [];
  let offset = 0;
  while (offset < bytes.length) {
    assert.ok(offset + 8 <= bytes.length);
    let size = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    if (size === 1) size = Number(bytes.readBigUInt64BE(offset + 8));
    else if (size === 0) size = bytes.length - offset;
    assert.ok(size >= 8 && offset + size <= bytes.length, type);
    atoms.push(type);
    offset += size;
  }
  assert.equal(atoms[0], "ftyp");
  assert.ok(atoms.includes("moov") && atoms.includes("mdat"));
  assert.ok(atoms.indexOf("moov") < atoms.indexOf("mdat"));
});

test("video reserves its full frame and exposes accessible native playback controls", () => {
  const html = renderToStaticMarkup(createElement(HomeVideo));
  const video = html.match(/<video\b[^>]*>/)?.[0];
  assert.ok(video);
  for (const attr of ["controls", "muted", "loop", "playsInline"])
    assert.match(video, new RegExp(` ${attr}=""`, "i"));
  assert.ok(video.includes(`src="${homeVideo.src}"`));
  assert.ok(video.includes(`poster="${homeVideo.poster}"`));
  assert.match(video, /preload="metadata"/);
  assert.match(video, /width="1280" height="664"/);
  assert.match(video, /object-contain/);
  assert.match(video, /aria-label="MAIVIDA tooling and partner-workshop video"/);
  assert.match(video, /aria-describedby="home-video-caption"/);
  assert.match(html, /<figcaption id="home-video-caption"/);
  assert.match(html, /<img[^>]+alt="Cutting tool preview/);
  assert.doesNotMatch(video, /object-cover|autoplay|preload="auto"/i);
  assert.doesNotMatch(html, /<iframe|youtube|vimeo|_next\/image/);
});

test("autoplay is muted and optional, respecting motion, data-saving and very slow connections", () => {
  assert.equal(shouldAutoplayHomeVideo({ reducedMotion: false }), true);
  assert.equal(shouldAutoplayHomeVideo({ reducedMotion: true }), false);
  assert.equal(shouldAutoplayHomeVideo({ reducedMotion: false, saveData: true }), false);
  for (const effectiveType of ["2g", "slow-2g"])
    assert.equal(shouldAutoplayHomeVideo({ reducedMotion: false, effectiveType }), false);
  for (const effectiveType of ["3g", "4g"])
    assert.equal(shouldAutoplayHomeVideo({ reducedMotion: false, effectiveType }), true);
  const code = readFileSync("components/home-video.tsx", "utf8");
  assert.match(code, /video\.muted = true/);
  assert.match(code, /video\.play\(\)\.catch/);
  assert.match(code, /prefers-reduced-motion: reduce/);
  assert.match(code, /onError=\{\(\) => setFailed\(true\)\}/);
  assert.match(code, /failed \? <Image/);
});

test("hero copy connects the product range to drawing-based support without a factory-ownership claim", () => {
  const html = renderToStaticMarkup(createElement(HomeHero));
  assert.match(html, /Solid carbide end mills, drills and indexable tooling/);
  assert.match(html, /drawing-based OEM \/ ODM requirements with our partner workshops/);
  assert.match(html, /Cutting tools, matched to your application/);
  assert.match(html, /href="\/contact\/?"/);
  assert.match(html, /Send Enquiry/);
  assert.doesNotMatch(html, /our factory|own factory|our manufacturing facility|ISO certified|guaranteed/i);
});
