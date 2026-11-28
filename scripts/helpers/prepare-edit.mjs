import path from 'node:path';
import { captionFile } from './captions.mjs';
import { existingFile, newJson, optionalJson } from './files.mjs';
import { writeGuide } from './safe-zones.mjs';

export function prepareEdit(project, workflow, options) {
  const input = options.input ? existingFile(project, options.input) : null;
  const noDialogue = options['no-dialogue'] ?? false;
  const offset = Number(options['offset-ms'] ?? 0);
  if (input && noDialogue) throw new Error('Choose a timed transcript or confirm no dialogue.');
  if (!input && offset !== 0) throw new Error('A caption offset requires a timed transcript.');
  if (!Number.isSafeInteger(offset)) throw new Error('The caption offset must be an integer in milliseconds.');

  const record = path.join(workflow.dir, 'prepared-edit.json');
  const saved = optionalJson(record);
  if (saved) {
    if ((input && (input !== saved.input || offset !== saved.offsetMs)) || (noDialogue && !saved.noDialogue)) {
      throw new Error('This run already has a handoff. Use the captions helper with a new output name for revised timing or text.');
    }
    return { ...saved, reused: true };
  }

  const guide = writeGuide(project, workflow.intake, path.join(workflow.dir, 'safe-zone-guide.png'), {}, true);
  if (!input && !noDialogue) {
    return { stage: 'awaiting-transcript', guide, next: 'Provide one timed transcript or confirm the sequence has no dialogue.' };
  }

  const captions = input ? captionFile(project, workflow, input, path.join(workflow.dir, 'captions.srt'), offset, true) : null;
  const handoff = {
    stage: 'premiere-handoff',
    input, offsetMs: offset, noDialogue, guide, captions,
    next: captions
      ? 'Import the SRT at sequence start as a native caption track, apply the approved style, and use the guide to check placement.'
      : 'Use the guide to check placement in Premiere.',
  };
  newJson(record, handoff);
  return handoff;
}
