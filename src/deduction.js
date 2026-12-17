// Phase 5: deterministic deduction rules. The LLM never validates evidence or selects an ending.
export const DEDUCTION_RULES = [
  {
    id: 'identity-thread',
    title: 'A name and a face',
    category: 'Hidden identity',
    pair: ['record-cupboard-envelope', 'record-cupboard-film-still'],
    requiresLeads: ['identity-suspicion'],
    requiresStatements: [],
    requiresFlags: [],
    result: 'The old publicity image and the colony record belong in the same line of inquiry. Someone may be living under a changed identity; the resemblance alone is not proof.',
    journal: 'The old photograph and the handled envelope point towards a concealed identity, but the connection still needs independent confirmation.'
  },
  {
    id: 'sitar-alibi',
    title: 'The music is not an alibi',
    category: 'Opportunity and alibi',
    pair: ['sitar', 'music-bookmark'],
    requiresLeads: ['sitar-enquiry', 'sitar-witness'],
    requiresStatements: ['brajadas-heard-sitar'],
    requiresFlags: [],
    result: 'The sitar was heard, but Brajadas did not see who played it. The sound establishes that music was heard; it does not place Dr. Das beside the instrument.',
    journal: 'The sitar cannot, by itself, prove Dr. Das was in his quarters. Brajadas heard music but did not identify the player.'
  },
  {
    id: 'witness-and-access',
    title: 'A warning and access to the cabinet',
    category: 'The silent witness',
    pair: ['rear-yard-footprints', 'medicine-cupboard-labels'],
    requiresLeads: ['animal-warning', 'medical-practice'],
    requiresStatements: [],
    requiresFlags: [],
    result: 'Panugopal’s gestures directed attention behind the shed, while the medicine cupboard shows that Dr. Das retained access to medical supplies. The two observations deserve to be considered together, though neither alone identifies a killer.',
    journal: 'Panugopal tried to direct attention to the rear of the shed. Dr. Das also retained medical supplies. These are related investigative threads, not proof by themselves.'
  },
  {
    id: 'tampered-photograph',
    title: 'The envelope that was disturbed',
    category: 'The final test',
    pair: ['tampered-envelope', 'record-cupboard-film-still'],
    requiresLeads: ['identity-suspicion'],
    requiresStatements: [],
    requiresFlags: ['envelopeTestComplete'],
    result: 'The envelope entrusted to Dr. Das has been disturbed. The photograph test does not explain every event, but it shows that he feared what the image might reveal.',
    journal: 'The photograph test produced a result: Dr. Das’s envelope was disturbed. This is a significant indication, to be judged alongside the other evidence.'
  }
];

export const FINAL_CHOICES = {
  culprits: [
    { value: 'dr-das', label: 'Dr. Bhujangadhar Das' },
    { value: 'nepal', label: 'Professor Nepal Gupta' },
    { value: 'bijoy', label: 'Bijoy' },
    { value: 'brajadas', label: 'Brajadas' },
    { value: 'nishanath', label: 'Nishanath Sen' }
  ],
  accomplices: [
    { value: 'banalakshmi', label: 'Banalakshmi' },
    { value: 'none', label: 'No accomplice' },
    { value: 'nepal', label: 'Professor Nepal Gupta' },
    { value: 'bijoy', label: 'Bijoy' },
    { value: 'brajadas', label: 'Brajadas' }
  ],
  motives: [
    { value: 'conceal-past', label: 'Conceal a criminal past and silence those who could expose it' },
    { value: 'inheritance', label: 'Gain control of the colony and its inheritance' },
    { value: 'revenge', label: 'Take revenge on Nishanath for an old dispute' },
    { value: 'blackmail', label: 'Continue extorting money from Damayanti' }
  ]
};

export function evaluateEvidencePair(leftId, rightId, gameState = {}) {
  if (!leftId || !rightId || leftId === rightId) return { valid: false, reason: 'Choose two different observations.' };
  const pair = [leftId, rightId].sort();
  const rule = DEDUCTION_RULES.find((item) => [...item.pair].sort().every((id, index) => id === pair[index]));
  if (!rule) return { valid: false, reason: 'These two observations do not yet establish a clear connection. Try comparing another detail.' };

  const discovered = new Set(gameState.discoveredClues || []);
  const leads = new Set(gameState.recordedLeads || []);
  const statements = new Set(gameState.statementFlags || []);
  const missingClues = rule.pair.filter((id) => !discovered.has(id));
  const missingLeads = rule.requiresLeads.filter((id) => !leads.has(id));
  const missingStatements = rule.requiresStatements.filter((id) => !statements.has(id));
  const missingFlags = rule.requiresFlags.filter((id) => !gameState[id]);
  if (missingClues.length || missingLeads.length || missingStatements.length || missingFlags.length) {
    return { valid: false, reason: 'There is not enough recorded information to make that connection. Revisit the relevant conversation or observation.' };
  }
  if ((gameState.completedDeductions || []).includes(rule.id)) return { valid: true, alreadyComplete: true, rule };
  return { valid: true, rule };
}

export function evaluateFinalAccusation(accusation = {}, completedDeductions = []) {
  const culpritCorrect = accusation.culprit === 'dr-das';
  const accompliceCorrect = accusation.accomplice === 'banalakshmi';
  const motiveCorrect = accusation.motive === 'conceal-past';
  const proofCount = new Set(completedDeductions).size;
  const allProof = DEDUCTION_RULES.every((rule) => completedDeductions.includes(rule.id));

  if (!culpritCorrect) {
    return { ending: 'bad-accusation', proofCount, message: 'The accusation does not fit the evidence. The real chain of events remains concealed.' };
  }
  if (culpritCorrect && accompliceCorrect && motiveCorrect && allProof) {
    return { ending: 'good', proofCount, message: 'The identity, the false alibi, the warning and the disturbed envelope now form a coherent explanation.' };
  }
  if (culpritCorrect && proofCount >= 2) {
    return { ending: 'neutral', proofCount, message: 'You have identified the principal culprit, but part of the partnership or motive remains unproved.' };
  }
  return { ending: 'bad-accusation', proofCount, message: 'A correct name without a defensible chain of evidence is not enough. The case cannot be established.' };
}
