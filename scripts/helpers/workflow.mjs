import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { childDirectory, directory, existingFile, inside, newJson, optionalJson, readJson, textValue } from './files.mjs';
import { config } from './setup.mjs';

const types = new Set(['ad-new', 'ad-re-edit', 'ad-motion-graphic', 'ad-hook-change', 'short-reel', 'long-form', 'podcast', 'testimonial', 'teaser', 'other']);
const languages = new Set(['English', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Tamil', 'Hinglish', 'Tanglish', 'Kanglish', 'Tenglish']);
const mixed = new Set(['English', 'Hinglish', 'Tanglish', 'Kanglish', 'Tenglish']);
const ratios = new Set(['9:16', '16:9', '1:1', '4:5']);
const platforms = new Set(['premiere-pro', 'after-effects', 'final-cut-pro', 'davinci-resolve']);
const styles = ['super', 'caption', 'motionGraphics'];
const runId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;

function options(value, allowed, label) {
  if (!allowed.has(value)) throw new Error('Choose a supported ' + label + ': ' + [...allowed].join(', '));
}

export function projectPath(value) {
  const project = directory(value, 'Project folder');
  const saved = config().mediaVault;
  if (saved && (inside(path.resolve(saved), project) ||
      (fs.existsSync(saved) && inside(fs.realpathSync(saved), project)))) {
    throw new Error('Choose a project folder outside MediaVault.');
  }
  return project;
}

function savedRuns(project) {
  let entries;
  try {
    const root = path.join(project, '.hoet', 'runs');
    if (!inside(project, fs.realpathSync(root))) throw new Error('Run history must stay inside the project folder.');
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return entries.filter(entry => entry.isDirectory() && runId.test(entry.name) &&
    fs.existsSync(path.join(project, '.hoet', 'runs', entry.name, 'intake.json')))
    .map(entry => entry.name);
}

export function resume(project, id) {
  if (id) return describeRun(project, id);
  const ids = savedRuns(project);
  if (!ids.length) return { stage: 'new', project };
  if (ids.length === 1) return describeRun(project, ids[0]);
  return { stage: 'choose-run', project, runs: ids.map(run => {
    const { stage, handoff, intake } = describeRun(project, run);
    return { id: run, stage, handoff: Boolean(handoff), type: intake.type, brand: intake.brand, ratio: intake.ratio };
  }) };
}

export function beginWorkflow(project, intakeFile, fresh = false) {
  const intake = readJson(existingFile(project, intakeFile));
  options(intake.type, types, 'video type');
  options(intake.ratio, ratios, 'aspect ratio');
  intake.platform ??= 'premiere-pro';
  options(intake.platform, platforms, 'editing platform');
  options(intake.language, languages, 'language');
  // Not asked any more (editor decision, 1 Dec 2026): English (Roman) fonts only, one editor per
  // project, brand guidelines not ready yet, colours from the clip, CTA and disclaimer added manually,
  // no target duration (durationSeconds = measured clip length), caption case/highlight/emoji are house defaults.
  intake.script ??= 'Roman';
  intake.brand ??= 'none';
  intake.cta ??= 'none - editor adds manually';
  intake.colours ??= 'from-clip';
  intake.captions = { case: 'as-spoken', highlight: 'auto', emoji: 'none - use icons', ...intake.captions };
  options(intake.script, mixed.has(intake.language) ? new Set(['Roman']) : new Set(['Native', 'Roman']), 'script');
  options(intake.footage, new Set(['already-trimmed', 'trimmed-and-reviewed']), 'footage status');
  for (const field of ['brand', 'cta', 'colours']) textValue(intake[field], field);
  if (!Number.isFinite(intake.durationSeconds) || intake.durationSeconds <= 0) throw new Error('Enter the duration in seconds.');
  for (const field of ['sources', 'fonts']) {
    if (!Array.isArray(intake[field]) || !intake[field].length) throw new Error('Provide ' + field + '.');
    intake[field].forEach(value => textValue(value, field));
  }
  intake.sources = intake.sources.map(source => existingFile(project, source));
  for (const field of ['style', 'highlight', 'emoji']) textValue(intake.captions?.[field], 'caption ' + field);
  options(intake.captions?.case, new Set(['as-spoken', 'sentence', 'upper', 'lower']), 'caption case');
  if (intake.captions.protectedPhrases !== undefined &&
      (!Array.isArray(intake.captions.protectedPhrases) ||
       !intake.captions.protectedPhrases.every(phrase => typeof phrase === 'string' && phrase.trim()))) {
    throw new Error('Protected phrases must be a list of nonempty strings.');
  }
  if (intake.disclaimer !== undefined && typeof intake.disclaimer !== 'boolean') {
    throw new Error('Record the disclaimer choice as true or false.');
  }
  if (!fresh) {
    const current = resume(project);
    if (current.stage === 'choose-run') {
      throw new Error('This project has multiple runs. Resume a run by ID or use --new for a fresh edit.');
    }
    if (current.stage !== 'new') {
      if (isDeepStrictEqual(current.intake, intake)) return { ...current, reused: true };
      throw new Error('This project already has a run. Resume ' + current.id + ' or use --new to keep a separate revision.');
    }
  }
  const id = randomUUID();
  const runDir = childDirectory(project, '.hoet', 'runs', id);
  newJson(path.join(runDir, 'intake.json'), intake);
  return { id, runDir, stage: 'colour-theme' };
}

function loadRun(project, id) {
  if (typeof id !== 'string' || !runId.test(id)) {
    throw new Error('Pass the workflow run ID from begin.');
  }
  const intakePath = existingFile(project, path.join('.hoet', 'runs', id, 'intake.json'));
  const dir = path.dirname(intakePath);
  return {
    dir,
    intake: readJson(intakePath),
    palette: optionalJson(path.join(dir, 'approved-colours.json')),
    styles: optionalJson(path.join(dir, 'approved-styles.json')),
  };
}

function describeRun(project, id) {
  const run = loadRun(project, id);
  const state = stageOf(id, run);
  const handoff = run.palette && run.styles ? optionalJson(path.join(run.dir, 'prepared-edit.json')) : null;
  const pendingProposal = state.stage === 'build' ? null : latestProposal(run.dir, state.stage);
  return { ...state, runDir: run.dir, intake: run.intake, ...(handoff && { handoff }), ...(pendingProposal && { pendingProposal }) };
}

function latestProposal(dir, stage) {
  const prefix = stage === 'styles' ? 'styles-proposal-' : 'colour-proposal-';
  const file = fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.startsWith(prefix) && /^\d+\.json$/u.test(entry.name.slice(prefix.length)))
    .sort((a, b) => b.name.localeCompare(a.name, 'en', { numeric: true }))[0];
  if (!file) return null;
  const proposalPath = path.join(dir, file.name);
  return { file: proposalPath, proposal: readJson(proposalPath) };
}

function stageOf(id, { palette, styles: approved }) {
  return { id, stage: !palette ? 'colour-theme' : approved ? 'build' : 'styles', palette, styles: approved };
}

export function status(project, id) {
  return stageOf(id, loadRun(project, id));
}

export function approvedRun(project, id) {
  const result = loadRun(project, id);
  if (!result.palette || !result.styles) throw new Error('Build blocked. Approve the colour theme and all three style samples first.');
  return result;
}

export function approve(project, id, stage, proposalFile, reply) {
  const run = loadRun(project, id);
  const proposal = readJson(existingFile(project, proposalFile));
  const accepted = { editorReply: reply, at: new Date().toISOString(), proposal };
  if (stage === 'colours') {
    if (reply !== 'Approve colour theme') throw new Error('Record the editor’s explicit “Approve colour theme” response.');
    if (run.palette) {
      if (isDeepStrictEqual(run.palette.proposal, proposal)) return stageOf(id, run);
      throw new Error('This run already has an approved palette. Use begin --new for a separate revision.');
    }
    if (!Array.isArray(proposal.colours) || !proposal.colours.length ||
        proposal.colours.some(colour => typeof colour !== 'string' || !/^#[0-9a-f]{6}$/iu.test(colour))) {
      throw new Error('Supply the proposed theme as a nonempty list of #RRGGBB colours.');
    }
    textValue(proposal.sample, 'shown colour theme sample');
    newJson(path.join(run.dir, 'approved-colours.json'), accepted);
  } else if (stage === 'styles') {
    if (!run.palette) throw new Error('Get colour theme approval first.');
    if (reply !== 'Approve all three styles') throw new Error('Record the editor’s explicit “Approve all three styles” response.');
    if (run.styles) {
      if (isDeepStrictEqual(run.styles.proposal, proposal)) return stageOf(id, run);
      throw new Error('This run already has approved styles. Use begin --new for a separate revision.');
    }
    for (const style of styles) {
      textValue(proposal[style]?.description, style + ' description');
      textValue(proposal[style]?.sample, style + ' shown sample or reference');
    }
    newJson(path.join(run.dir, 'approved-styles.json'), { ...accepted, palette: run.palette.proposal.colours });
  } else throw new Error('Approval stage must be colours or styles.');
  return status(project, id);
}
