import fs from 'node:fs';
import path from 'node:path';
import { inside, existingFile, newOrSameFile, outputFile, readJson, textValue } from './files.mjs';
import { libraryPath } from './setup.mjs';

const ratios = { '9:16': 9 / 16, '16:9': 16 / 9, '1:1': 1, '4:5': 4 / 5 };
const number = (value, label, min = 0) => {
  if (!Number.isFinite(value) || value < min) throw new Error(label + ' must be a number of at least ' + min + '.');
  return value;
};

function validateComposition(value, intake) {
  const width = number(value?.width, 'Composition width', 1);
  const height = number(value?.height, 'Composition height', 1);
  const frameRate = number(value?.frameRate, 'Composition frame rate', 1);
  const durationSeconds = number(value?.durationSeconds, 'Composition duration', 0.01);
  const expected = ratios[intake.ratio];
  if (!expected || Math.abs(width / height - expected) / expected > 0.01) {
    throw new Error('Composition dimensions must match the approved ' + intake.ratio + ' intake ratio.');
  }
  if (durationSeconds > intake.durationSeconds + 0.001) {
    throw new Error('Composition duration exceeds the approved video duration.');
  }
  return { width, height, frameRate, durationSeconds };
}

function validateGraphics(items, library, duration) {
  if (items === undefined) return [];
  if (!Array.isArray(items)) throw new Error('premiereGraphics must be a list.');
  const root = fs.realpathSync(library);
  return items.map((item, index) => {
    const templatePath = fs.realpathSync(textValue(item?.templatePath, 'Premiere MOGRT path'));
    if (!inside(root, templatePath) || !fs.statSync(templatePath).isFile() || path.extname(templatePath).toLowerCase() !== '.mogrt') {
      throw new Error('Premiere template ' + (index + 1) + ' must be an existing .mogrt inside the configured MediaVault.');
    }
    const atSeconds = number(item.atSeconds, 'Graphic start time');
    const trackIndex = item.videoTrackIndex ?? 0;
    if (!Number.isInteger(trackIndex) || trackIndex < 0) throw new Error('Graphic videoTrackIndex must be a nonnegative integer.');
    if (atSeconds >= duration) throw new Error('Graphic start time must fall inside the composition duration.');
    const textParameters = item.textParameters ?? {};
    if (!textParameters || Array.isArray(textParameters) || typeof textParameters !== 'object') {
      throw new Error('Graphic textParameters must map template control names to strings.');
    }
    for (const [name, text] of Object.entries(textParameters)) {
      textValue(name, 'MOGRT text control name');
      textValue(text, 'MOGRT text value');
    }
    return { templatePath, atSeconds, videoTrackIndex: trackIndex, textParameters };
  });
}

function validateTitles(items, duration, colors, font) {
  if (items === undefined) return [];
  if (!Array.isArray(items)) throw new Error('afterEffects.titles must be a list.');
  return items.map((item, index) => {
    const text = textValue(item?.text, 'After Effects title ' + (index + 1));
    const atSeconds = number(item.atSeconds ?? 0, 'Title start time');
    const durationSeconds = number(item.durationSeconds ?? Math.min(4, duration - atSeconds), 'Title duration', 0.05);
    if (atSeconds + durationSeconds > duration + 0.001) throw new Error('Title timing exceeds composition duration.');
    const position = item.position ?? 'lower-third';
    if (!['top', 'center', 'lower-third'].includes(position)) throw new Error('Title position must be top, center or lower-third.');
    if (text.split(/\r?\n/u).length > 2) throw new Error('Supers and title cards must be no more than two lines.');
    const color = item.color ?? colors[0];
    if (!colors.includes(color)) throw new Error('Title color must be selected from the approved palette.');
    const fontSize = number(item.fontSize ?? 72, 'Title font size', 1);
    if (fontSize > 1296) throw new Error('Title font size exceeds After Effects limits.');
    return { text, atSeconds, durationSeconds, position, color, font: item.font ?? font, fontSize };
  });
}

export function createAdobePlan(project, workflow, options) {
  const sourcePath = existingFile(project, textValue(options.input, '--input'));
  const source = readJson(sourcePath);
  if (source.schemaVersion !== 1) throw new Error('Adobe plan source schemaVersion must be 1.');
  const composition = validateComposition(source.composition, workflow.intake);
  const library = fs.realpathSync(libraryPath());
  const premiereGraphics = validateGraphics(source.premiereGraphics, library, composition.durationSeconds);
  const font = workflow.intake.fonts[0];
  const colors = workflow.palette.proposal.colours;
  const afterEffects = {
    name: textValue(source.afterEffects?.name ?? 'HOET Motion Graphics', 'After Effects composition name'),
    titles: validateTitles(source.afterEffects?.titles, composition.durationSeconds, colors, font),
  };
  if (!premiereGraphics.length && !afterEffects.titles.length) {
    throw new Error('Add at least one Premiere MOGRT or After Effects title to the plan.');
  }
  const result = {
    schema: 'hoet.adobe-edit-plan',
    schemaVersion: 1,
    approved: true,
    projectRoot: project,
    runId: path.basename(workflow.dir),
    videoType: workflow.intake.type,
    brand: workflow.intake.brand,
    aspectRatio: workflow.intake.ratio,
    composition,
    design: { colors, font, approvedStyles: workflow.styles.proposal },
    approvals: {
      colours: workflow.palette,
      styles: workflow.styles,
    },
    premiereGraphics,
    afterEffects,
    sourceSpec: sourcePath,
  };
  const output = outputFile(project, options.out ?? path.join('.hoet', 'runs', path.basename(workflow.dir), 'adobe-plan.json'));
  if (!inside(workflow.dir, output)) throw new Error('Adobe plan output must stay in this run folder.');
  return { file: newOrSameFile(output, JSON.stringify(result, null, 2) + '\n'), plan: result };
}
