import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { existingFile, newFile, outputFile, readJson, textValue } from './files.mjs';
import { addTerm, correctText } from './glossary.mjs';
import { checkFonts, installFonts, inspectSetup, libraryPath, saveSetup } from './setup.mjs';
import { approve, approvedRun, beginWorkflow, projectPath, resume, status } from './workflow.mjs';
import { captionFile, parseSrt, probeClip, timedEntries, transcribe } from './captions.mjs';
import { planMarkdown, planScenes } from './scene-plan.mjs';
import { checkSafeZones, writeGuide } from './safe-zones.mjs';
import { prepareEdit } from './prepare-edit.mjs';
import { createAdobePlan } from './adobe-plan.mjs';
import { writeSamples } from './samples.mjs';
import { finishStock, moveAi, pickLibrary, receiveStock, savePrompt } from './media-vault.mjs';
import { renderHook, templates as hookTemplates } from './hook-templates.mjs';
import { runInAfterEffects } from './ae.mjs';
import { buildCaptions, buildSupers } from './ae-supers.mjs';
import { installPremiereMcp } from './premiere-mcp.mjs';

const commands = new Map([
  ['setup-check', [[], () => inspectSetup()]],
  ['probe-clip', [['input'], values => probeClip(required(values, 'input'))]],
  ['setup-save', [['library', 'font*', 'whisper-model', 'premiere-2027?', 'auto-transcribe?', 'south-asian-text?'], saveSetup]],
  ['check-fonts', [['font*'], values => checkFonts(values.font ?? [])]],
  ['install-fonts', [['font*'], values => installFonts(values.font ?? [])]],
  ['style-samples', [['project', 'kind', 'text', 'key', 'items', 'clip', 'ratio', 'refresh-fonts?', 'heading*', 'body*'], values => writeSamples(projectPath(values.project), values)]],
  ['scene-plan', [['project', 'input', 'fps', 'out'], values => {
    // Scenes sized to the voice-over, with beat, camera move, layer setup and 3D type (skills/scene-direction).
    const project = projectPath(values.project);
    const file = existingFile(project, required(values, 'input'));
    const raw = fs.readFileSync(file, 'utf8');
    const { entries, precise } = /\.srt$/iu.test(file) ? { entries: parseSrt(raw), precise: false } : timedEntries(JSON.parse(raw));
    const plan = planScenes(entries, precise, Number(values.fps ?? 30));
    return values.out ? { ...plan, file: newFile(outputFile(project, values.out), planMarkdown(plan)) } : plan;
  }]],
  ['begin', [['project', 'intake', 'new?'], values => beginWorkflow(projectPath(values.project), required(values, 'intake'), values.new)]],
  ['resume', [['project', 'run'], values => resume(projectPath(values.project), values.run)]],
  ['status', [['project', 'run'], values => status(projectPath(values.project), values.run)]],
  ['approve', [['project', 'run', 'stage', 'proposal', 'reply'], values =>
    approve(projectPath(values.project), values.run, values.stage, required(values, 'proposal'), values.reply)]],
  ['prepare-edit', [['project', 'run', 'input', 'offset-ms', 'no-dialogue?'], withRun(prepareEdit)]],
  ['adobe-plan', [['project', 'run', 'input', 'out'], withRun(createAdobePlan)]],
  ['glossary-fix', [['project', 'input', 'out'], values => {
    const project = projectPath(values.project);
    const input = existingFile(project, required(values, 'input'));
    const contents = correctText(fs.readFileSync(input, 'utf8'));
    return values.out ? { file: newFile(outputFile(project, values.out), contents) } : { text: contents };
  }]],
  ['add-term', [['correct', 'wrong', 'owner-copy?'], values => addTerm(values.correct, values.wrong, values['owner-copy'])]],
  ['captions', [['project', 'run', 'input', 'out', 'offset-ms'], withRun((project, workflow, values) =>
    captionFile(project, workflow, required(values, 'input'), required(values, 'out'), Number(values['offset-ms'] ?? 0)))]],
  ['transcribe', [['project', 'run', 'input', 'model'], withRun((project, workflow, values) =>
    transcribe(project, workflow, required(values, 'input'), values.model))]],
  ['safe-zone-guide', [['project', 'run', 'out', 'width', 'height'], withRun((project, workflow, values) =>
    writeGuide(project, workflow.intake, required(values, 'out'), {
      width: values.width === undefined ? undefined : Number(values.width),
      height: values.height === undefined ? undefined : Number(values.height),
    }))]],
  ['safe-zone-check', [['project', 'run', 'input', 'captions'], withRun((project, workflow, values) => {
    const manifest = readJson(existingFile(project, required(values, 'input')));
    const captions = values.captions
      ? parseSrt(fs.readFileSync(existingFile(project, values.captions), 'utf8'))
      : undefined;
    const result = checkSafeZones(workflow.intake, manifest, captions);
    if (!result.pass) process.exitCode = 2;
    return result;
  })]],
  ['media-pick', [['project', 'run', 'broll*', 'music*', 'sfx*', 'templates*', 'limit'], withRun((project, workflow, values) => {
    const queries = ['broll', 'music', 'sfx', 'templates'].flatMap(category =>
      (values[category] ?? []).map(query => ({ category, query })));
    return pickLibrary(libraryPath(), queries, Number(values.limit ?? 8));
  })]],
  ['stock-receive', [['project', 'run', 'input', 'tag*'], withRun((project, workflow, values) =>
    receiveStock(libraryPath(), workflow, required(values, 'input'), values.tag ?? []))]],
  ['stock-finish', [['project', 'run', 'receipt'], withRun((project, workflow, values) =>
    finishStock(libraryPath(), workflow, required(values, 'receipt')))]],
  ['ai-move', [['project', 'run', 'input', 'kind'], withRun((project, workflow, values) =>
    moveAi(project, libraryPath(), workflow, required(values, 'input'), required(values, 'kind')))]],
  ['install-premiere-mcp', [['root'], values => installPremiereMcp(values.root)]],
  ['ae-run', [['script', 'timeout'], values => runInAfterEffects(required(values, 'script'), Number(values.timeout ?? 600))]],
  ['ae-supers', [['project', 'run', 'input'], withRun((project, workflow, values) => buildSupers(project, workflow, required(values, 'input')))]],
  ['ae-captions', [['project', 'run', 'input'], withRun((project, workflow, values) => buildCaptions(project, workflow, required(values, 'input')))]],
  ['hook-list', [[], () => hookTemplates]],
  ['hook-render', [['project', 'run', 'template', 'input', 'ratio', 'still'], withRun((project, workflow, values) =>
    renderHook(project, workflow, { ...values, template: required(values, 'template') }))]],
  ['ai-prompt',[['project', 'run', 'clip', 'input'], withRun((project, workflow, values) =>
    savePrompt(project, workflow, required(values, 'clip'), required(values, 'input')))]],
]);

function required(values, option) {
  return textValue(values[option], '--' + option);
}

function withRun(action) {
  return values => {
    const project = projectPath(values.project);
    return action(project, approvedRun(project, values.run), values);
  };
}

try {
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Install Node.js 22 or newer.');
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === '--help') {
    console.log('HOET helpers\n' + Array.from(commands, ([name, [flags]]) =>
      '  ' + [name, ...flags.map(flag => '--' + flag)].join(' ')).join('\n'));
  } else {
    if (!commands.has(command)) throw new Error('Unknown helper: ' + command);
    const [flags, run] = commands.get(command);
    const options = Object.fromEntries(flags.map(flag => [
      flag.replace(/[?*]$/u, ''),
      { type: flag.endsWith('?') ? 'boolean' : 'string', ...(flag.endsWith('*') && { multiple: true }) },
    ]));
    const { values } = parseArgs({ args, options, strict: true });
    console.log(JSON.stringify(await run(values), null, 2));
  }
} catch (error) {
  console.error('HOET: ' + error.message);
  process.exitCode = 1;
}
