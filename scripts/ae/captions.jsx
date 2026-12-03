// Built by ae-supers.mjs buildCaptions: `S` (settings) is prepended. One comp for the whole video, one text layer
// per caption cue (one line, centred) inside S.band at the bottom of the safe zone, typed on character by character.
// Exported as a single editable .mogrt (each cue is a text field). Returns the widest cue's bounds as JSON.
(function () {
  var Z = S.zone, f = 1 / S.fps, widest = 0, maxScale = 1;
  app.beginUndoGroup('HOET captions');
  var comp = app.project.items.addComp(S.comp, S.width, S.height, 1, S.duration, S.fps);
  var cx = (Z.x1 + Z.x2) / 2, cy = (S.band[0] + S.band[1]) / 2, maxW = Z.x2 - Z.x1 - 2 * S.pad, maxH = S.band[1] - S.band[0];
  var layers = [];
  for (var i = S.cues.length - 1; i >= 0; i--) {
    var c = S.cues[i];
    var L = comp.layers.addText(c.text);
    L.name = 'Cue ' + (i + 1);
    var tp = L.property('ADBE Text Properties').property('ADBE Text Document'), doc = tp.value;
    doc.resetCharStyle();
    doc.font = S.font; doc.fontSize = S.size; doc.fillColor = S.text;
    doc.applyFill = true; doc.applyStroke = true; doc.strokeColor = S.stroke; doc.strokeWidth = Math.round(S.size * 0.08);
    doc.strokeOverFill = false;
    doc.justification = ParagraphJustification.CENTER_JUSTIFY;
    tp.setValue(doc);
    L.inPoint = c['in']; L.outPoint = c.out;
    if (S.typewriter) {
      var an = L.property('ADBE Text Properties').property('ADBE Text Animators').addProperty('ADBE Text Animator');
      an.property('ADBE Text Animator Properties').addProperty('ADBE Text Opacity').setValue(0);
      var pct = an.property('ADBE Text Selectors').addProperty('ADBE Text Selector').property('ADBE Text Percent Start');
      pct.setValueAtTime(c['in'], 0); pct.setValueAtTime(c['in'] + Math.min(0.35, (c.out - c['in']) / 2), 100);
    }
    var b = L.sourceRectAtTime(c.out - f, false);
    var sc = Math.min(1, maxW / b.width, maxH / b.height);
    var T = L.property('ADBE Transform Group');
    T.property('ADBE Anchor Point').setValue([b.left + b.width / 2, b.top + b.height / 2]);
    T.property('ADBE Scale').setValue([sc * 100, sc * 100]);
    T.property('ADBE Position').setValue([cx, cy]);
    if (b.width * sc > widest) widest = b.width * sc;
    if (sc < maxScale) maxScale = sc;
    layers.push(L);
  }
  comp.saveFrameToPng(S.checkAt, new File(S.checks + '/captions.png'));
  var cname = comp.name;
  comp.motionGraphicsTemplateName = cname;
  comp.openInEssentialGraphics();
  for (var k = layers.length - 1; k >= 0; k--) {
    layers[k].property('ADBE Text Properties').property('ADBE Text Document').addToMotionGraphicsTemplateAs(comp, layers[k].name);
  }
  // Close the undo group before exporting (export inside it gives "Undo group mismatch"), save the project
  // ourselves (export otherwise asks "needs to be saved first"), and suppress export dialogs such as
  // "fonts were not synced from Adobe" so the build stays hands-off.
  app.endUndoGroup();
  if (app.project.file) app.project.save();
  else app.project.save(new File(new Folder(S.mogrts).parent.parent.fsName + "/AE Project.aep"));
  app.beginSuppressDialogs();
  try { comp.exportAsMotionGraphicsTemplate(true, S.mogrts); } finally { app.endSuppressDialogs(false); }
  return '{"mogrt":"' + (S.mogrts + '/' + cname + '.mogrt').replace(/\\/g, '\\\\').replace(/"/g, '\\"') +
    '","left":' + Math.round(cx - widest / 2) + ',"right":' + Math.round(cx + widest / 2) +
    ',"top":' + Math.round(S.band[0]) + ',"bottom":' + Math.round(S.band[1]) + ',"minScale":' + Math.round(maxScale * 100) + '}';
})();
