const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../..');
const reportFile = path.join(root, 'shots/accept-21-report.md');
const rows = fs.readFileSync(path.join(__dirname, 'session.jsonl'), 'utf8')
  .trim().split('\n').map(JSON.parse);
const frames = rows.filter(row => row.kind === 'shot');
const count = kind => rows.filter(row => row.kind === kind).length;
assert.equal(new Set(frames.map(row => row.data.name)).size, frames.length);
const imageInfo = file => {
  const bytes = fs.readFileSync(file);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  return {
    file: path.relative(root, file),
    width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20),
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  };
};
const index = frames.map(row => {
  const info = imageInfo(path.join(__dirname, row.data.name + '.png'));
  assert.equal(info.width, 1440);
  assert.equal(info.height, 1000);
  return { ...info, day: row.data.state.days, captureMs: row.data.captureMs };
});
const links = [...fs.readFileSync(reportFile, 'utf8').matchAll(/\]\(([^)]+)\)/g)]
  .map(match => match[1]).filter(target => !target.includes('://'));
for (const target of links) {
  assert(fs.existsSync(path.resolve(path.dirname(reportFile), target)), target);
}
const festival = JSON.parse(fs.readFileSync(path.join(__dirname, 'festival-proof.json')));
assert(festival.idUnchanged && festival.participantsUnchanged);
assert.equal(festival.participantCount, 32);
const harvest = JSON.parse(fs.readFileSync(path.join(__dirname, 'harvest-proof.json')));
assert.equal(harvest.henryReports.length, 3);
const first = harvest.henryReports[0];
for (const row of harvest.henryReports) {
  for (const key of ['quantity', 'field', 'place', 'village', 'season']) {
    assert.equal(row[key], first[key]);
  }
  assert.deepEqual(row.people, first.people);
}
assert.equal(count('pageerror'), 0);
const summary = {
  focusedFrames: index.length,
  missingFrames: 0,
  reportLinks: links.length,
  pageErrors: count('pageerror'),
  consoleErrors: rows.filter(row => row.kind === 'consoleerror').map(row => row.data),
  driverErrors: rows.filter(row => row.kind === 'drivererror')
    .map(row => ({ at: row.at, message: row.data.message.split('\n')[0] })),
  observationDeadlines: count('observationDeadline'),
  restWaitDeadlines: count('restInterval'),
  festivalParticipantsPreserved: festival.participantCount,
  equivalentHenryReportsStillSeparate: harvest.henryReports.length,
};
fs.writeFileSync(path.join(__dirname, 'frames.json'), JSON.stringify(index, null, 2) + '\n');
fs.writeFileSync(path.join(__dirname, 'evidence-check.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(`PASS evidence: ${index.length} focused PNGs, ${links.length} report links, 0 missing frames, 0 page errors.`);
console.log('PASS evidence: 32 festival participants preserved; 3 equivalent Henry reports document the acceptance failure.');
