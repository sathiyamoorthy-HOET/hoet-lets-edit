// Self-check for scene-plan.mjs. Run: node scripts/helpers/scene-plan.check.mjs
import assert from 'node:assert/strict';
import { beatOf, planScenes, scenesFrom } from './scene-plan.mjs';

const cues = [
  { startMs: 0, endMs: 2200, text: 'Nobody tells you this about salary.' },
  { startMs: 2200, endMs: 3000, text: 'Really.' },                        // < 1.5 s: merges into the previous scene
  { startMs: 3000, endMs: 5600, text: 'Most freshers accept a 20% lower offer.' },
  { startMs: 5600, endMs: 8200, text: 'They negotiate the hike, not the base.' },
  { startMs: 8200, endMs: 14200, text: 'First, research the band, then shortlist offers, then anchor high and stay calm.' },
  { startMs: 14200, endMs: 17000, text: 'Comment SALARY and I will send the script.' },
];
const plan = planScenes(cues, false, 30);
assert.equal(plan.scenes.length, 5);
assert.equal(plan.scenes[0].text, 'Nobody tells you this about salary. Really.');
assert.deepEqual(plan.scenes.map(s => s.beat), ['hook', 'stat', 'contrast', 'list', 'cta']);
assert.equal(plan.scenes[1].frames.in, 90);
assert.match(plan.scenes[3].camera, /rack focus/);          // 6 s scene gets the hold treatment
assert.equal(plan.totalSeconds, 17);

// word-level input groups into sentences by punctuation
const words = 'Your hike starts now. Ask with data.'.split(' ').map((w, i) => ({ startMs: i * 300, endMs: i * 300 + 280, text: w }));
assert.equal(planScenes(words, true).scenes.length, 1);     // 2 short sentences (< 1.5 s each) merge
assert.equal(scenesFrom([{ startMs: 0, endMs: 3000, text: 'a' }]).length, 1);
assert.equal(beatOf('Why does nobody ask?', 2, 5), 'question');
console.log('scene-plan: all checks passed');
