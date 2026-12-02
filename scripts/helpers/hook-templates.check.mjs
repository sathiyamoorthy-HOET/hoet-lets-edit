// Run: node scripts/helpers/hook-templates.check.mjs
import assert from 'node:assert/strict';
import { brandProps } from './hook-templates.mjs';

const run = { palette: { proposal: { colours: ['#111111', '#22C55E', '#FFFFFF'] } }, intake: { fonts: ['Poppins', 'Montserrat'] } };
assert.deepEqual(brandProps('IntroHook', run), { accent: '#22C55E', font: '"Montserrat", Inter, Arial, sans-serif', bg: '#111111', fg: '#FFFFFF' });
// Collage/search-bar keep their own light backgrounds; only accent + font follow the run.
assert.deepEqual(brandProps('CutoutCollage', run), { accent: '#22C55E', font: '"Montserrat", Inter, Arial, sans-serif' });
assert.deepEqual(brandProps('TextHook', { intake: {} }), {});
console.log('hook-templates ok');
