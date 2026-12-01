import test from "node:test";
import assert from "node:assert/strict";
import { CAROLS, NOTE, nextCarol } from "./christmasCarols.js";

test("all seven carols have valid pitches, rhythms and moderate tempos", () => {
  assert.equal(CAROLS.length, 7);
  assert.equal(new Set(CAROLS.map(c => c.id)).size, CAROLS.length);
  for (const carol of CAROLS) {
    assert.ok(carol.bpm >= 95 && carol.bpm <= 115);
    for (const [note, beats] of carol.notes) {
      assert.ok(Number.isFinite(NOTE[note]) && NOTE[note] > 0);
      assert.ok(Number.isFinite(beats) && beats > 0);
    }
    assert.ok(carol.notes.reduce((n, [, b]) => n + b, 0) * 60 / carol.bpm < 10);
  }
});

test("rotation covers every carol and never repeats across a bag boundary", () => {
  const rotation = { remaining: [], last: -1 };
  let seed = 9;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  let last;
  for (let cycle = 0; cycle < 20; cycle++) {
    const played = new Set();
    for (let i = 0; i < CAROLS.length; i++) {
      const carol = nextCarol(rotation, random);
      assert.notEqual(carol.id, last);
      played.add(carol.id);
      last = carol.id;
    }
    assert.equal(played.size, CAROLS.length);
  }
});
