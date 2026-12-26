import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPack } from '../src/charts.js';

const vlq = n => {
  const bytes = [n & 127];
  while ((n >>= 7)) bytes.unshift((n & 127) | 128);
  return bytes;
};
const event = (delta, ...bytes) => [...vlq(delta), ...bytes];
const tempo = (delta, us) => event(delta, 0xff, 0x51, 3, us >> 16, (us >> 8) & 255, us & 255);
const hit = delta => event(delta, 0x90, 96, 100);
const release = delta => event(delta, 0x80, 96, 0);
const end = event(0, 0xff, 0x2f, 0);

function midiFile(tracks) {
  const header = Buffer.alloc(14);
  header.write('MThd');
  header.writeUInt32BE(6, 4);
  header.writeUInt16BE(tracks.length > 1 ? 1 : 0, 8);
  header.writeUInt16BE(tracks.length, 10);
  header.writeUInt16BE(480, 12);
  const chunks = tracks.map(events => {
    const track = Buffer.from(events.flat());
    const head = Buffer.alloc(8);
    head.write('MTrk');
    head.writeUInt32BE(track.length, 4);
    return Buffer.concat([head, track]);
  });
  return new File([header, ...chunks], 'fixture.mid');
}
async function imported(tracks) {
  return readPack({ chart: midiFile(tracks) });
}
const starts = result => result.charts[3].map(note => note[0]);

test('MIDI without tempo events starts at 120 BPM', async () => {
  const result = await imported([[hit(480), release(120), hit(840), release(120), end]]);
  assert.deepEqual(starts(result), [0.5, 1.5]);
  assert.deepEqual(result.beats.slice(0, 4), [0, 0.5, 1, 1.5]);
});
test('MIDI with explicit tempo at tick zero respects it', async () => {
  const result = await imported([[tempo(0, 1000000), hit(480), release(120), hit(840), release(120), end]]);
  assert.deepEqual(starts(result), [1, 3]);
});
test('MIDI first tempo event only affects the timeline from its tick onward', async () => {
  const result = await imported([[hit(480), release(120), tempo(360, 1000000), hit(480), release(120), end]]);
  assert.deepEqual(starts(result), [0.5, 2]);
  assert.deepEqual(result.beats.slice(0, 5), [0, 0.5, 1, 2, 3]);
});
test('MIDI format 1 uses the same initial default with a separate conductor track', async () => {
  const name = Array.from(Buffer.from('PART GUITAR'));
  const result = await imported([
    [tempo(960, 1000000), tempo(480, 250000), end],
    [event(0, 0xff, 3, name.length, ...name), hit(480), release(120), hit(1320), release(120), end],
  ]);
  assert.deepEqual(starts(result), [0.5, 2.25]);
  assert.deepEqual(result.beats.slice(0, 5), [0, 0.5, 1, 2, 2.25]);
});
test('existing .chart timing behavior is unchanged', async () => {
  const chart = new File([`[Song]
{
  Resolution = 192
}
[SyncTrack]
{
  384 = B 60000
}
[ExpertSingle]
{
  192 = N 0 0
  576 = N 0 0
}
`], 'fixture.chart');
  const result = await readPack({ chart });
  assert.deepEqual(starts(result), [1, 3]);
  assert.deepEqual(result.beats.slice(0, 4), [0, 1, 2, 3]);
});
