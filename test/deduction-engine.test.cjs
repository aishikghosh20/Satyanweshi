'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

let deduction;
test('load browser deduction module', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/deduction.js'), 'utf8');
  const encoded = Buffer.from(source).toString('base64');
  deduction = await import(`data:text/javascript;base64,${encoded}`);
  assert.equal(deduction.DEDUCTION_RULES.length, 4);
});

test('requires both discovered clues before accepting an evidence pair', () => {
  const result = deduction.evaluateEvidencePair('sitar', 'music-bookmark', {
    discoveredClues: ['sitar'],
    recordedLeads: ['sitar-enquiry', 'sitar-witness'],
    statementFlags: ['brajadas-heard-sitar']
  });
  assert.equal(result.valid, false);
  assert.match(result.reason, /not enough recorded information/i);
});

test('does not treat sitar sound as proof until both leads and Brajadas statement are recorded', () => {
  const missingStatement = deduction.evaluateEvidencePair('music-bookmark', 'sitar', {
    discoveredClues: ['sitar', 'music-bookmark'],
    recordedLeads: ['sitar-enquiry', 'sitar-witness'],
    statementFlags: []
  });
  assert.equal(missingStatement.valid, false);

  const supported = deduction.evaluateEvidencePair('music-bookmark', 'sitar', {
    discoveredClues: ['sitar', 'music-bookmark'],
    recordedLeads: ['sitar-enquiry', 'sitar-witness'],
    statementFlags: ['brajadas-heard-sitar']
  });
  assert.equal(supported.valid, true);
  assert.equal(supported.rule.id, 'sitar-alibi');
});

test('requires the next-day envelope result for the final photograph deduction', () => {
  const base = {
    discoveredClues: ['tampered-envelope', 'record-cupboard-film-still'],
    recordedLeads: ['identity-suspicion'],
    completedDeductions: []
  };
  assert.equal(deduction.evaluateEvidencePair('tampered-envelope', 'record-cupboard-film-still', base).valid, false);
  const afterTest = { ...base, envelopeTestComplete: true };
  const result = deduction.evaluateEvidencePair('tampered-envelope', 'record-cupboard-film-still', afterTest);
  assert.equal(result.valid, true);
  assert.equal(result.rule.id, 'tampered-photograph');
});

test('rejects a repeated deduction and does not mutate game state', () => {
  const state = {
    discoveredClues: ['record-cupboard-envelope', 'record-cupboard-film-still'],
    recordedLeads: ['identity-suspicion'],
    completedDeductions: ['identity-thread']
  };
  const result = deduction.evaluateEvidencePair('record-cupboard-envelope', 'record-cupboard-film-still', state);
  assert.equal(result.valid, true);
  assert.equal(result.alreadyComplete, true);
  assert.deepEqual(state.completedDeductions, ['identity-thread']);
});

test('classifies complete, partial and incorrect accusations deterministically', () => {
  const all = deduction.DEDUCTION_RULES.map((rule) => rule.id);
  const good = deduction.evaluateFinalAccusation({
    culprit: 'dr-das', accomplice: 'banalakshmi', motive: 'conceal-past'
  }, all);
  assert.equal(good.ending, 'good');

  const neutral = deduction.evaluateFinalAccusation({
    culprit: 'dr-das', accomplice: 'none', motive: 'conceal-past'
  }, ['identity-thread', 'sitar-alibi']);
  assert.equal(neutral.ending, 'neutral');

  const unsupported = deduction.evaluateFinalAccusation({
    culprit: 'dr-das', accomplice: 'banalakshmi', motive: 'conceal-past'
  }, ['identity-thread']);
  assert.equal(unsupported.ending, 'bad-accusation');

  const wrong = deduction.evaluateFinalAccusation({
    culprit: 'nepal', accomplice: 'banalakshmi', motive: 'conceal-past'
  }, all);
  assert.equal(wrong.ending, 'bad-accusation');
});

test('every deduction references evidence and leads that exist in the case data', async () => {
  const worldSource = fs.readFileSync(path.join(__dirname, '../src/world.js'), 'utf8');
  const worldEncoded = Buffer.from(worldSource).toString('base64');
  const world = await import(`data:text/javascript;base64,${worldEncoded}`);
  const clueIds = new Set();
  for (const location of Object.values(world.locations)) {
    for (const object of location.objects || []) clueIds.add(object.id);
    for (const place of location.subPlaces || []) {
      for (const object of place.objects || []) clueIds.add(object.id);
    }
  }
  for (const rule of deduction.DEDUCTION_RULES) {
    for (const clueId of rule.pair) assert.ok(clueIds.has(clueId), `Missing clue in case data: ${clueId}`);
    for (const leadId of rule.requiresLeads) assert.ok(world.investigationLeads[leadId], `Missing lead in case data: ${leadId}`);
  }
});

test('all four authored deduction pairs become valid when their exact prerequisites are present', () => {
  for (const rule of deduction.DEDUCTION_RULES) {
    const state = {
      discoveredClues: [...rule.pair],
      recordedLeads: [...rule.requiresLeads],
      statementFlags: [...rule.requiresStatements],
      completedDeductions: [],
      envelopeTestComplete: rule.requiresFlags.includes('envelopeTestComplete')
    };
    const result = deduction.evaluateEvidencePair(rule.pair[0], rule.pair[1], state);
    assert.equal(result.valid, true, `${rule.id} should become available when prerequisites are met`);
    assert.equal(result.rule.id, rule.id);
  }
});
