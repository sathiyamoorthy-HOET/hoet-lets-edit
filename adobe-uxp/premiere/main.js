const { entrypoints, host, storage } = require('uxp');

const policy = { supportedMajor: 27, supportedMinorThrough: 0 };
let plan = null;
let compatible = false;

function versionParts(value) {
  const match = String(value || '').match(/^(\d+)\.(\d+)(?:\.(\d+))?/);
  return match ? match.slice(1).map(part => Number(part || 0)) : null;
}

function comparePath(a, b) {
  const normalize = value => String(value).replace(/\\/g, '/').replace(/\/+$/g, '').toLowerCase();
  return normalize(a) === normalize(b);
}

function projectFolder(file) {
  return String(file).replace(/[\\/][^\\/]*$/, '');
}

function renderPlan(root) {
  const summary = root.querySelector('#plan-summary');
  summary.textContent = plan
    ? `${plan.brand} · ${plan.videoType} · ${plan.aspectRatio}\nPremiere MOGRTs: ${plan.premiereGraphics.length}\nAfter Effects titles: ${plan.afterEffects.titles.length}\nRun: ${plan.runId}`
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
    if (!Array.isArray(candidate.premiereGraphics) || !candidate.afterEffects?.titles || !candidate.composition) {
      throw new Error('The plan is missing its sequence or graphic instructions.');
    }
    plan = candidate;
    root.querySelector('#result').textContent = `Loaded ${file.name}.`;
    renderPlan(root);
  } catch (error) {
    root.querySelector('#result').textContent = error.message;
  }
}

async function applyPlan(root) {
  const result = root.querySelector('#result');
  try {
    if (!plan || !compatible || !root.querySelector('#confirm-apply').checked) {
      throw new Error('Choose an approved plan, confirm it, and use a supported Premiere version.');
    }
    const ppro = require('premierepro');
    const project = await ppro.Project.getActiveProject();
    if (!project?.path) throw new Error('Open and save the target Premiere project first.');
    if (!comparePath(projectFolder(project.path), plan.projectRoot)) {
      throw new Error('The active Premiere project folder does not match this plan. Open the matching project.');
    }
    const sequence = await project.getActiveSequence();
    if (!sequence) throw new Error('Open the target sequence first.');
    const version = versionParts(host.version);
    if (!version || version[0] !== policy.supportedMajor || version[1] > policy.supportedMinorThrough) {
      throw new Error('This Adobe update is beyond the supported version. Update the HOET Adobe integration before applying changes.');
    }
    const editor = ppro.SequenceEditor.getEditor(sequence);
    const added = [];
    const skipped = [];
    const tracks = await sequence.getVideoTrackCount();
    for (const [index, graphic] of plan.premiereGraphics.entries()) {
      const marker = `HOET-${plan.runId}-${index + 1}`;
      let existing = false;
      for (let trackIndex = 0; trackIndex < tracks && !existing; trackIndex++) {
        const track = await sequence.getVideoTrack(trackIndex);
        const clips = track.getTrackItems(ppro.Constants.TrackItemType.CLIP, false);
        for (const clip of clips) {
          if (await clip.getName() === marker) { existing = true; break; }
        }
      }
      if (existing) { skipped.push(marker); continue; }
      const inserted = await editor.insertMogrtFromPath(
        graphic.templatePath,
        ppro.TickTime.createWithSeconds(graphic.atSeconds),
        graphic.videoTrackIndex,
        0
      );
      const videoItem = (inserted || []).find(item => typeof item.getComponentChain === 'function');
      if (!videoItem) throw new Error(`${marker} could not be found after inserting its MOGRT. Earlier inserted items remain in the sequence.`);

      const chain = await videoItem.getComponentChain();
      const actions = [];
      for (const [controlName, value] of Object.entries(graphic.textParameters || {})) {
        let matched = false;
        for (let componentIndex = 0; componentIndex < chain.getComponentCount() && !matched; componentIndex++) {
          const component = chain.getComponentAtIndex(componentIndex);
          for (let parameterIndex = 0; parameterIndex < component.getParamCount(); parameterIndex++) {
            const parameter = component.getParam(parameterIndex);
            if (String(parameter.displayName).trim().toLowerCase() !== controlName.trim().toLowerCase()) continue;
            const text = new ppro.MogrtText();
            text.setText(value);
            if (text.isFontNameEditable()) text.setFontName(plan.design.font);
            actions.push(parameter.createSetValueAction(parameter.createKeyframe(text), true));
            matched = true;
            break;
          }
        }
        if (!matched) skipped.push(`${marker}: text control “${controlName}” was not found`);
      }
      if (actions.length) {
        const applied = project.executeTransaction(compound => actions.forEach(action => compound.addAction(action)), `HOET text ${marker}`);
        if (!applied) throw new Error(`Text controls for ${marker} were not applied. The MOGRT remains inserted.`);
      }
      const rename = videoItem.createSetNameAction(marker);
      project.executeTransaction(compound => compound.addAction(rename), `HOET mark ${marker}`);
      added.push(marker);
    }
    result.textContent = `Inserted ${added.length} MOGRT(s). Already present: ${skipped.filter(item => item.startsWith('HOET-')).length}. Review the sequence and save manually.${skipped.some(item => item.includes('not found')) ? `\nNeeds manual text entry:\n${skipped.filter(item => item.includes('not found')).join('\n')}` : ''}`;
  } catch (error) {
    result.textContent = error.message;
  }
}

function mount(root) {
  const status = root.querySelector('#host-status');
  const version = versionParts(host.version);
  compatible = Boolean(version && version[0] === policy.supportedMajor && version[1] <= policy.supportedMinorThrough);
  status.textContent = `Premiere ${host.version} · ${compatible ? 'supported by this integration source' : 'update required before edits'}`;
  root.querySelector('#load-plan').addEventListener('click', () => choosePlan(root));
  root.querySelector('#confirm-apply').addEventListener('change', () => renderPlan(root));
  root.querySelector('#apply-plan').addEventListener('click', () => applyPlan(root));
  renderPlan(root);
}

entrypoints.setup({ panels: { panel: { create: mount } } });
