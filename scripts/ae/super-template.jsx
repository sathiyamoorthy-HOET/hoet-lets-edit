// Built by ae-supers.mjs: `S` (settings) is prepended. Builds ONE reusable super template and exports it as a .mogrt.
// Premiere fields: Line 1, Key, Line 2 (text; " " = unused) and options Centre Y, Max height, Scale %, Key size %,
// Seconds per word, Text colour, Key colour. Expressions stack the lines, fit the block inside the safe-zone width and
// the Max height band, and reveal words in spoken order. Intro/outro are protected so any clip length works.
(function () {
  var Z = S.zone, cx = (Z.x1 + Z.x2) / 2, maxW = Z.x2 - Z.x1 - 2 * S.pad, DUR = 5;
  app.beginUndoGroup('HOET super template');
  var comp = app.project.items.addComp(S.name, S.width, S.height, 1, DUR, S.fps);

  var ctrl = comp.layers.addNull(DUR);
  ctrl.name = 'Controls';
  ctrl.enabled = false;
  function slider(name, value) {
    var e = ctrl.property('ADBE Effect Parade').addProperty('ADBE Slider Control');
    e.name = name; e.property(1).setValue(value); return e.property(1);
  }
  function colour(name, value) {
    var e = ctrl.property('ADBE Effect Parade').addProperty('ADBE Color Control');
    e.name = name; e.property(1).setValue(value); return e.property(1);
  }
  var options = [
    ['Centre Y', slider('Centre Y', (Z.y1 + Z.y2) / 2)],
    ['Max height', slider('Max height', Z.y2 - Z.y1 - 2 * S.pad)],
    ['Scale %', slider('Scale %', 100)],
    ['Key size %', slider('Key size %', Math.round(S.keyScale * 100))],
    ['Seconds per word', slider('Seconds per word', 0.18)],
    ['Text colour', colour('Text colour', S.text)],
    ['Key colour', colour('Key colour', S.accent)]
  ];
  slider('Gap', Math.round(S.size * 0.2));

  // Shared expression helpers (whitespace-only text = unused line).
  var H = 'var C=thisComp.layer("Controls"), N=["Line 1","Key","Line 2"];' +
    'function used(n){return thisComp.layer(n).text.sourceText.value.toString().replace(/\\s/g,"")!="";}' +
    'function size(n){if(!used(n))return [0,0];var l=thisComp.layer(n),r=l.sourceRectAtTime(time,false);return [r.width*l.transform.scale[0]/100,r.height*l.transform.scale[1]/100];}' +
    'function words(n){return used(n)?thisComp.layer(n).text.sourceText.value.toString().replace(/^\\s+|\\s+$/g,"").split(/\\s+/).length:0;}' +
    'function block(){var w=0,h=0,c=0,g=C.effect("Gap")(1);for(var i=0;i<3;i++){var s=size(N[i]);if(s[1]>0){w=Math.max(w,s[0]);h+=s[1];c++;}}return [w,h+g*Math.max(0,c-1)];}';

  var block = comp.layers.addNull(DUR);
  block.name = 'Block';
  block.property('ADBE Transform Group').property('ADBE Anchor Point').setValue([50, 50]);
  block.property('ADBE Transform Group').property('ADBE Position').expression =
    'var C=thisComp.layer("Controls");[' + cx + ',C.effect("Centre Y")(1)]';
  block.property('ADBE Transform Group').property('ADBE Scale').expression = H +
    'var b=block(),f=Math.min(1,' + maxW + '/Math.max(1,b[0]),C.effect("Max height")(1)/Math.max(1,b[1]))*C.effect("Scale %")(1);[f,f]';

  var names = ['Line 2', 'Key', 'Line 1'], defaults = { 'Line 1': S.sample[0], 'Key': S.sample[1], 'Line 2': S.sample[2] };
  var textLayers = {};
  for (var i = 0; i < names.length; i++) {
    var name = names[i], isKey = name === 'Key';
    var L = comp.layers.addText(defaults[name]);
    L.name = name;
    var tp = L.property('ADBE Text Properties').property('ADBE Text Document'), doc = tp.value;
    doc.resetCharStyle();
    doc.font = isKey ? S.keyFont : S.bodyFont; doc.fontSize = S.size;
    doc.fillColor = [1, 1, 1]; doc.applyFill = true; doc.applyStroke = false;
    doc.justification = ParagraphJustification.CENTER_JUSTIFY;
    tp.setValue(doc);
    L.parent = block;
    textLayers[name] = L;
  }
  for (i = 0; i < names.length; i++) {
    name = names[i]; isKey = name === 'Key'; L = textLayers[name];
    var T = L.property('ADBE Transform Group');
    T.property('ADBE Anchor Point').expression = 'var r=sourceRectAtTime(time,false);[r.left+r.width/2,r.top+r.height/2]';
    T.property('ADBE Position').expression = H +
      'var me=N.indexOf(thisLayer.name),g=C.effect("Gap")(1),t=block()[1],y=-t/2;' +
      'for(var i=0;i<me;i++){var s=size(N[i]);if(s[1]>0)y+=s[1]+g;}[50,50+y+size(N[me])[1]/2]';
    if (isKey) T.property('ADBE Scale').expression = 'var k=thisComp.layer("Controls").effect("Key size %")(1);[k,k]';
    T.property('ADBE Opacity').expression = 'Math.max(0,Math.min(1,time/0.2,(thisComp.duration-time)/0.13))*100';

    var fill = L.property('ADBE Effect Parade').addProperty('ADBE Fill');
    fill.property('ADBE Fill-0002').expression = 'thisComp.layer("Controls").effect("' + (isKey ? 'Key colour' : 'Text colour') + '")(1)';
    if (S.glow) {
      var g = L.property('ADBE Effect Parade').addProperty('ADBE Glo2');
      g.property('ADBE Glo2-0002').setValue(60); g.property('ADBE Glo2-0003').setValue(25); g.property('ADBE Glo2-0004').setValue(0.8);
    }
    // Words appear in spoken order across Line 1 → Key → Line 2.
    var an = L.property('ADBE Text Properties').property('ADBE Text Animators').addProperty('ADBE Text Animator');
    an.name = 'Word reveal';
    an.property('ADBE Text Animator Properties').addProperty('ADBE Text Opacity').setValue(0);
    var sel = an.property('ADBE Text Selectors').addProperty('ADBE Text Selector');
    sel.property('ADBE Text Range Advanced').property('ADBE Text Range Type2').setValue(3);
    sel.property('ADBE Text Percent Start').expression = H +
      'var me=N.indexOf(thisLayer.name),b=0;for(var i=0;i<me;i++)b+=words(N[i]);' +
      'var p=C.effect("Seconds per word")(1);linear(time,b*p,(b+Math.max(1,words(N[me])))*p,0,100)';
  }

  // Responsive time: protect the reveal and the fade-out so Premiere stretches only the hold.
  var intro = new MarkerValue('Intro'); intro.duration = 1.6; intro.protectedRegion = true;
  var outro = new MarkerValue('Outro'); outro.duration = 0.2; outro.protectedRegion = true;
  comp.markerProperty.setValueAtTime(0, intro);
  comp.markerProperty.setValueAtTime(DUR - 0.2, outro);

  comp.saveFrameToPng(2.5, new File(S.checks + '/template.png'));
  var cname = comp.name;
  comp.motionGraphicsTemplateName = cname;
  comp.openInEssentialGraphics();
  var order = ['Line 1', 'Key', 'Line 2'];
  for (i = 0; i < order.length; i++) {
    textLayers[order[i]].property('ADBE Text Properties').property('ADBE Text Document').addToMotionGraphicsTemplateAs(comp, order[i]);
  }
  // Re-fetch by name: adding effects invalidates earlier property references.
  for (i = 0; i < options.length; i++) {
    comp.layer('Controls').property('ADBE Effect Parade').property(options[i][0]).property(1).addToMotionGraphicsTemplateAs(comp, options[i][0]);
  }
  // Close the undo group before exporting (export inside it gives "Undo group mismatch"), save the project
  // ourselves (export otherwise asks "needs to be saved first"), and suppress export dialogs such as
  // "fonts were not synced from Adobe" so the build stays hands-off.
  app.endUndoGroup();
  if (app.project.file) app.project.save();
  else app.project.save(new File(new Folder(S.mogrts).parent.parent.fsName + "/AE Project.aep"));
  app.beginSuppressDialogs();
  try { comp.exportAsMotionGraphicsTemplate(true, S.mogrts); } finally { app.endSuppressDialogs(false); }
  return S.mogrts + '/' + cname + '.mogrt';
})();
