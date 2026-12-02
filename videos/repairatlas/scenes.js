// RepairAtlas demo video. Motion graphics for the story, and real recordings of
// the live site (https://repairatlas.vercel.app) for the demo scenes.
const URL = 'repairatlas.vercel.app';

export default {
  hook(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    const photo = s.image('assets/toaster.jpg', { id: 'toaster', x: s.cx - u * 36, y: s.cy, w: u * 62, frame: 'card', at: -1, kenburns: true });
    s.text('Stopped working', { x: photo.x, y: photo.bottom + u * 6, size: u * 5.5, color: 'muted', at: 'working' });
    s.icon('trash-2', { id: 'bin', x: s.cx + u * 52, y: s.cy - u * 4, size: u * 22, color: 'red', label: 'The bin', labelSize: u * 5, at: '#bin' });
    s.arrow('toaster', 'bin', { bend: -0.25, dashed: true, color: 'red', at: 'throw' });
  },

  problem(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    s.text('In 2022', { y: s.safe.top + u * 6, size: u * 6, font: 'display', color: 'muted', at: '2022' });
    const n = s.number(62, { suffix: ' million tonnes', y: s.cy - u * 18, size: u * 15, font: 'display', color: 'ink', at: '#number' });
    s.text('of electronics thrown away worldwide', { y: n.bottom + u * 5, size: u * 5.5, color: 'muted', at: 'electronics' });

    // A bar of all e-waste, with the share that was properly recycled filled in.
    const barW = Math.min(w * 0.7, u * 140);
    const barH = u * 5;
    const barY = s.cy + u * 18;
    s.draw({ x: s.cx, y: barY, at: '#recycled', dur: 1.2, box: { x: 0, y: 0, w: barW, h: barH } }, (ctx, life) => {
      const r = barH / 2;
      ctx.fillStyle = s.color('surface');
      ctx.beginPath();
      ctx.roundRect(-barW / 2, -barH / 2, barW, barH, r);
      ctx.fill();
      ctx.fillStyle = s.color('green');
      ctx.beginPath();
      ctx.roundRect(-barW / 2, -barH / 2, Math.max(barH, barW * 0.223 * s.ease.out(life.p)), barH, r);
      ctx.fill();
    });
    s.text('Only *22.3%* properly recycled', { x: s.cx - barW / 2, y: barY + u * 8, align: 'left', valign: 'top', size: u * 5.5, at: 'fifth' });
    s.note('Source: Global E-waste Monitor 2024 (ITU and UNITAR)', { y: s.safe.bottom - u * 3, size: u * 3.6, at: 'fixed' });
  },

  idea(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    s.box('RepairAtlas', { id: 'hub', x: s.cx, y: s.cy - u * 4, size: u * 9, font: 'display', color: 'green', at: 0.2 });
    const parts = [
      { id: 'eyes', icon: 'eye', label: 'Gemini', note: 'the eyes', at: '#eyes', x: s.cx - w * 0.33 },
      { id: 'hands', icon: 'wrench', label: 'iFixit guides', note: 'the hands', at: '#hands', x: s.cx },
      { id: 'rules', icon: 'shield', label: 'Safety rules in code', note: 'the conscience', at: '#rules', x: s.cx + w * 0.33 },
    ];
    const rowY = s.cy + u * 26;
    for (const p of parts) {
      s.box(p.label, { id: p.id, x: p.x, y: rowY, icon: p.icon, size: u * 5.2, at: p.at });
      s.text(p.note, { x: p.x, y: rowY + u * 12.5, size: u * 4.4, color: 'muted', font: 'hand', at: p.at });
      // Dashed arrows read as stitches between the parts and the body.
      s.arrow('hub', p.id, { dashed: true, color: 'green', at: p.at });
    }
    s.text('Stitched together', { y: s.safe.top + u * 6, size: u * 6, font: 'display', color: 'muted', at: '#stitch' });
  },

  scan(s) {
    s.recording('scan', { frame: 'browser', url: URL });
  },

  questions(s) {
    s.recording('questions', { frame: 'browser', url: URL, at: -1 });
  },

  guide(s) {
    s.recording('guide', { frame: 'browser', url: URL, at: -1 });
  },

  stop(s) {
    s.recording('stop', { frame: 'browser', url: URL });
  },

  rules(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    const xs = s.row(3, { width: w * 0.72 });
    const rowY = s.cy + u * 4;
    const levels = [
      { id: 'ok', label: 'OK', color: 'green' },
      { id: 'caution', label: 'CAUTION', color: 'yellow' },
      { id: 'stop', label: 'STOP', color: 'red' },
    ];
    levels.forEach((l, i) => s.box(l.label, { id: l.id, x: xs[i], y: rowY, size: u * 10, font: 'display', color: l.color, minW: u * 42, minH: u * 18, at: 0.3 + i * 0.25 }));
    s.note('One test per rule. 118 tests pass.', { y: s.safe.bottom - u * 3, size: u * 4, at: 'test' });

    s.box('Gemini hazard flags', { id: 'ai', x: s.cx, y: s.safe.top + u * 8, icon: 'sparkles', size: u * 5.2, at: '#raise' });
    s.arrow('ai', 'stop', { label: 'can raise it', labelFont: 'body', color: 'green', at: '#raise' });
    // Right to left, so a negative bend sags below the row.
    s.arrow('stop', 'ok', { id: 'lower', bend: -0.9, dashed: true, label: 'can never lower it', labelFont: 'body', color: 'red', at: '#never' });
  },

  kiro(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    s.title('Built with *Kiro*', { y: s.safe.top + u * 8, size: u * 10, at: 0.2 });
    const xs = s.row(3, { width: w * 0.76 });
    const y = s.cy + u * 4;
    const cards = [
      { id: 'spec', icon: 'list-check', label: 'Spec', note: 'requirements, design\nand tasks', at: '#spec' },
      { id: 'steering', icon: 'compass', label: 'Steering', note: 'safety rules and\nproject rules', at: '#steering' },
      { id: 'hooks', icon: 'webhook', label: 'Hooks', note: 'tests on save,\ndanger-check guard', at: '#hooks' },
    ];
    cards.forEach((c, i) => {
      const b = s.box(c.label, { id: c.id, x: xs[i], y, icon: c.icon, size: u * 7, minW: u * 40, color: 'green', at: c.at });
      s.text(c.note, { x: xs[i], y: b.bottom + u * 4, valign: 'top', size: u * 4.4, color: 'muted', at: c.at });
    });
    s.note('Everything is in the .kiro folder of the repo', { y: s.safe.bottom - u * 3, size: u * 3.8, at: 'guard' });
  },

  close(s) {
    const { w, h } = s.safe;
    const u = Math.min(w, h) / 100;
    const icons = [
      { name: 'eye', label: 'eyes' },
      { name: 'wrench', label: 'hands' },
      { name: 'shield', label: 'conscience' },
    ];
    const xs = s.row(3, { width: w * 0.42 });
    icons.forEach((ic, i) => s.icon(ic.name, { x: xs[i], y: s.safe.top + u * 12, size: u * 9, color: 'green', label: ic.label, labelSize: u * 4, at: ic.label }));
    s.title('RepairAtlas', { y: s.cy + u * 2, size: u * 17, at: '#name' });
    s.subtitle('Bring broken things back to life.', { y: s.cy + u * 18, size: u * 5.5, at: 'bring' });
    s.box(URL, { x: s.cx, y: s.cy + u * 33, icon: 'globe', size: u * 5, color: 'green', at: '#url' });
    const urlEnd = s.cueEnd('repairatlas.vercel.app');
    s.note('Built with Kiro for Kiroween 2026', { y: s.safe.bottom - u * 1, size: u * 3.6, at: urlEnd + 0.8 });
    s.burst({ x: s.cx, y: s.cy + u * 2, at: urlEnd + 0.4, colors: ['#8cf762', '#ece8d8', '#4aab42'] });
  },
};
