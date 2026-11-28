const { entrypoints, host, storage } = require('uxp');

const policy = { supportedMajor: 27, supportedMinorThrough: 0 };
let plan = null;
let compatible = false;

function versionParts(value) {
  const match = String(value || '').match(/^(\d+)\.(\d+)(?:\.(\d+))?/);
  return match ? match.slice(1).map(part => Number(part || 0)) : null;
}

function sameFolder(a, b) {
  const normalize = value => String(value).replace(/\\/g, '/').replace(/\/+$/g, '').toLowerCase();
  return normalize(a) === normalize(b);
}

function renderPlan(root) {
  root.querySelector('#plan-summary').textContent = plan
    ? `${plan.brand} · ${plan.videoType} · ${plan.aspectRatio}\nComposition: ${plan.composition.width} × ${plan.composition.height} @ ${plan.composition.frameRate} fps\nTitles: ${plan.afterEffects.titles.length}\nRun: ${plan.runId}`
    : 'No plan selected.';
  root.querySelector('#apply-plan').disabled = !plan || !compatible || !root.querySelector('#confirm-apply').checked;
}

async function choosePlan(root) {
  try {
    const file = await storage.localFileSystem.getFileForOpening({ types: ['json'] });
    if (!file) return;
    const candidate = JSON.parse(await file.read());
    if (candidate.schema !== 'hoet.adobe-edit-plan' || candidate.schemaVersion !== 1 || candidate.approved !== true) {
      throw new Error('This file is not an approved HOET Adobe edit plan.');
    }
    if (!candidate.composition || !candidate.afterEffects || !Array.isArray(candidate.afterEffects.titles)) {
      throw new Error('This plan is missing After Effects composition instructions.');
    }
    plan = candidate;
    root.querySelector('#result').textContent = `Loaded ${file.name}.`;
    renderPlan(root);
  } catch (error) {
    root.querySelector('#result').textContent = error.message;
  }
}

function rgb(hex) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16) / 255);
}

function approvedFont(app, family, content) {
  const matches = app.fonts.getFontsByFamilyNameAndStyleName(family, 'Regular');
  const font = matches.find(item => !item.isSubstitute && item.hasGlyphsFor(content));
  if (!font) throw new Error(`The approved font “${family}” is missing or lacks a glyph in this title. Install a matching Google Font, restart After Effects, and try again.`);
  return font;
}

function safePosition(position, width, height, ratio) {
  const yFraction = position === 'top' ? 0.20 : position === 'center' ? 0.44 : ratio === '9:16' ? 0.58 : 0.72;
  return [Math.round(width * 0.07), Math.round(height * yFraction)];
}

function compExists(project, name) {
  for (let index = 1; index <= project.numItems; index++) {
    if (project.item(index)?.name === name) return true;
  }
  return false;
}

function addTitle(comp, app, title, plan) {
  const layer = comp.layers.addText(title.text);
  layer.name = title.text.slice(0, 48);
  layer.inPoint = title.atSeconds;
  layer.outPoint = title.atSeconds + title.durationSeconds;
  const sourceText = layer.property('Source Text');
  const document = sourceText.value;
  document.text = title.text;
  document.fontObject = approvedFont(app, title.font, title.text);
  document.fontSize = title.fontSize;
  document.applyFill = true;
  document.fillColor = rgb(title.color);
  sourceText.setValue(document);

  const [x, y] = safePosition(title.position, comp.width, comp.height, plan.aspectRatio);
  const position = layer.property('Position');
  const opacity = layer.property('Opacity');
  const settleAt = Math.min(title.atSeconds + 0.35, title.atSeconds + title.durationSeconds / 2);
  position.setValueAtTime(title.atSeconds, [x, y + Math.round(comp.height * 0.025)]);
  position.setValueAtTime(settleAt, [x, y]);
  opacity.setValueAtTime(title.atSeconds, 0);
  opacity.setValueAtTime(settleAt, 100);
  return layer;
}

function applyPlan(root) {
  const result = root.querySelector('#result');
  try {
    if (!plan || !compatible || !root.querySelector('#confirm-apply').checked) {
      throw new Error('Choose an approved plan, confirm it, and use a supported After Effects version.');
    }
    const app = require('aftereffects');
    const project = app.project;
    if (!project?.file) throw new Error('Open and save the target After Effects project first.');
    const activeFolder = String(project.file).replace(/[\\/][^\\/]*$/, '');
    if (!sameFolder(activeFolder, plan.projectRoot)) {
      throw new Error('The active After Effects project folder does not match this plan. Open the matching project.');
    }
    const version = versionParts(host.version);
    if (!version || version[0] !== policy.supportedMajor || version[1] > policy.supportedMinorThrough) {
      throw new Error('This Adobe update is beyond the supported version. Update the HOET Adobe integration before applying changes.');
    }
    if (!plan.afterEffects.titles.length) throw new Error('This plan has no After Effects titles.');
    const compName = `HOET ${plan.runId} ${plan.afterEffects.name}`;
    if (compExists(project, compName)) {
      result.textContent = `This run already has a composition named “${compName}”. No duplicate was created.`;
      return;
    }

    app.beginUndoGroup('Create HOET motion graphic');
    try {
      const { width, height, frameRate, durationSeconds } = plan.composition;
      const comp = project.items.addComp(compName, width, height, 1, durationSeconds, frameRate);
      const created = [];
      for (const title of plan.afterEffects.titles) created.push(addTitle(comp, app, title, plan).name);
      result.textContent = `Created ${compName} with ${created.length} animated title layer(s). Review font rendering, safe zones and timing in After Effects, then save the project manually.`;
    } finally {
      app.endUndoGroup();
    }
  } catch (error) {
    result.textContent = error.message;
  }
}

function mount(root) {
  const version = versionParts(host.version);
  compatible = Boolean(version && version[0] === policy.supportedMajor && version[1] <= policy.supportedMinorThrough);
  root.querySelector('#host-status').textContent = `After Effects ${host.version} · ${compatible ? 'implementation preview' : 'update required before edits'}`;
  root.querySelector('#load-plan').addEventListener('click', () => choosePlan(root));
  root.querySelector('#confirm-apply').addEventListener('change', () => renderPlan(root));
  root.querySelector('#apply-plan').addEventListener('click', () => applyPlan(root));
  renderPlan(root);
}

entrypoints.setup({ panels: { panel: { create: mount } } });
