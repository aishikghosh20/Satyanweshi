import { introSlides, storyTeaserSlides, prologueLines, clientQuestions } from './story.js';
import { locations, characters, locationOrder, hintByLocation, investigationLeads } from './world.js';
import { characterPortraits, getCharactersAtScene, getCharactersAtLocation, getCharacterScene } from './cast.js';
import { icon, locationIcon } from './icons.js';
import { DEDUCTION_RULES, FINAL_CHOICES, evaluateEvidencePair, evaluateFinalAccusation } from './deduction.js';

const STORAGE_KEY = 'satyanweshi-phase5-save-v6';
const LEGACY_STORAGE_KEYS = ['satyanweshi-phase4-save-v5', 'satyanweshi-phase3-save-v4', 'satyanweshi-phase3-save-v3', 'satyanweshi-phase2-save-v2', 'satyanweshi-phase1-save-v1'];
const DAY_START = 8 * 60;
const DAY_END = 18 * 60;
const MAX_INVESTIGATION_DAYS = 3;
// A brisker action economy gives players room to revisit places and people.
const ACTION_TIME = Object.freeze({ travel: 5, enterSidePlace: 2, question: 3, examine: 2, fieldNote: 1, hint: 1 });
const app = document.querySelector('#app');

const defaultSave = {
  notes: [],
  answeredQuestions: [],
  textScale: 1,
  reduceMotion: false,
  introCompleted: false,
  prologueCompleted: false,
  colonyArrived: false,
  visitedLocations: [],
  discoveredClues: [],
  interviews: [],
  conversationHistory: {},
  heardLeads: [],
  recordedLeads: [],
  playerNotes: [],
  dayNumber: 1,
  timeMinutes: DAY_START,
  clockStarted: false,
  ending: null,
  completedDeductions: [],
  statementFlags: [],
  envelopeTestDay: null,
  envelopeTestComplete: false,
  finalAccusation: null
};

function readSave() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    let migratedLegacySave = false;
    if (!raw) {
      const legacyRaw = LEGACY_STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
      if (legacyRaw) migratedLegacySave = true;
      raw = legacyRaw || '{}';
    }
    const saved = JSON.parse(raw);
    const dayNumber = Number.isFinite(Number(saved.dayNumber)) ? Math.min(MAX_INVESTIGATION_DAYS, Math.max(1, Number(saved.dayNumber))) : 1;
    const timeMinutes = Number.isFinite(Number(saved.timeMinutes)) ? Math.min(DAY_END, Math.max(DAY_START, Number(saved.timeMinutes))) : DAY_START;
    const clockStarted = Boolean(saved.clockStarted || saved.colonyArrived);
    const deadlineEnding = clockStarted && timeMinutes >= DAY_END && dayNumber >= MAX_INVESTIGATION_DAYS;
    return {
      ...defaultSave,
      ...saved,
      notes: Array.isArray(saved.notes) ? saved.notes : [],
      answeredQuestions: Array.isArray(saved.answeredQuestions) ? saved.answeredQuestions : [],
      // Main Gate used to be marked visited automatically on arrival in v0.3.0.
      // Clean that false-positive once during migration; preserve explicit v0.3.1 visits.
      visitedLocations: Array.isArray(saved.visitedLocations)
        ? (migratedLegacySave ? saved.visitedLocations.filter((id) => id !== 'main-gate') : saved.visitedLocations)
        : [],
      discoveredClues: Array.isArray(saved.discoveredClues) ? saved.discoveredClues : [],
      interviews: Array.isArray(saved.interviews) ? saved.interviews : [],
      conversationHistory: saved.conversationHistory && typeof saved.conversationHistory === 'object' ? saved.conversationHistory : {},
      heardLeads: Array.isArray(saved.heardLeads) ? saved.heardLeads : [],
      recordedLeads: Array.isArray(saved.recordedLeads) ? saved.recordedLeads : [],
      playerNotes: Array.isArray(saved.playerNotes) ? saved.playerNotes : [],
      completedDeductions: Array.isArray(saved.completedDeductions) ? saved.completedDeductions : [],
      statementFlags: Array.isArray(saved.statementFlags) ? saved.statementFlags : [],
      envelopeTestDay: saved.envelopeTestDay !== null && saved.envelopeTestDay !== undefined && Number.isFinite(Number(saved.envelopeTestDay)) ? Number(saved.envelopeTestDay) : null,
      envelopeTestComplete: Boolean(saved.envelopeTestComplete),
      finalAccusation: saved.finalAccusation && typeof saved.finalAccusation === 'object' ? saved.finalAccusation : null,
      dayNumber,
      timeMinutes,
      clockStarted,
      ending: saved.ending || (deadlineEnding ? 'bad-deadline' : null)
    };
  } catch {
    return { ...defaultSave };
  }
}

const save = readSave();
const state = {
  screen: save.ending === 'bad-deadline' ? 'bad-ending' : save.ending === 'good' ? 'good-ending' : save.ending === 'neutral' ? 'neutral-ending' : save.ending === 'bad-accusation' ? 'bad-accusation-ending' : (save.clockStarted && save.timeMinutes >= DAY_END ? 'day-end' : 'menu'),
  introIndex: 0,
  storyTeaserIndex: 0,
  prologueIndex: 0,
  activeQuestion: null,
  modal: null,
  toast: '',
  toastTimer: null,
  currentLocation: null,
  currentSubPlace: null,
  interviewCharacter: null,
  interviewMessages: [],
  activeInspection: null,
  returnModal: null,
  replyPending: false,
  pendingReplyTimer: null,
  replyRequestId: 0,
  aiStatus: null,
  aiFallbackToastShown: false,
  selectedDeductionEvidence: []
};

const reduceMotionClass = () => save.reduceMotion ? ' reduce-motion' : '';
const asset = (name) => `assets/${name}`;
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

function formatGameTime(minutes = save.timeMinutes) {
  const hours24 = Math.floor(minutes / 60);
  const minutesPart = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutesPart).padStart(2, '0')} ${suffix}`;
}

function formatCaseDate() {
  const date = new Date(Date.UTC(1946, 3, 17 + Math.max(0, (save.dayNumber || 1) - 1)));
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function dayProgressPercent() {
  return Math.max(0, Math.min(100, ((save.timeMinutes - DAY_START) / (DAY_END - DAY_START)) * 100));
}

function getTimePhase() {
  if (save.timeMinutes < 11 * 60) return 'morning';
  if (save.timeMinutes < 16 * 60) return 'afternoon';
  return 'evening';
}

function renderDayClock() {
  if (!save.clockStarted) return '';
  const remaining = Math.max(0, DAY_END - save.timeMinutes);
  const urgent = remaining <= 90;
  return `<div class="day-clock ${urgent ? 'is-urgent' : ''}" aria-label="Day ${save.dayNumber} of ${MAX_INVESTIGATION_DAYS}, ${formatGameTime()}, investigation ends at 6 PM">
    <div class="day-clock-top"><span class="day-clock-icon">${icon('clock', 17)}</span><strong>DAY ${save.dayNumber} / ${MAX_INVESTIGATION_DAYS} · ${getTimePhase().toUpperCase()}</strong><b>${formatGameTime()}</b></div>
    <div class="day-clock-track"><span style="width:${dayProgressPercent()}%"></span></div>
    <small>${remaining === 0 ? 'Day ended' : `${Math.floor(remaining / 60)}h ${remaining % 60}m left · Ends at 6:00 PM`}</small>
  </div>`;
}

function finishDay() {
  save.timeMinutes = DAY_END;
  if (save.dayNumber >= MAX_INVESTIGATION_DAYS) {
    save.ending = 'bad-deadline';
    state.screen = 'bad-ending';
    state.modal = null;
    state.interviewCharacter = null;
    state.currentSubPlace = null;
    addNote('The third day ended at six in the evening. The investigation deadline passed before the truth could be established.', 'Case outcome · Deadline missed');
  } else {
    state.screen = 'day-end';
    state.modal = null;
    state.interviewCharacter = null;
    state.currentSubPlace = null;
  }
  persist();
  render();
}

function spendTime(minutes, reason = 'Investigation') {
  if (!save.clockStarted || save.ending) return true;
  save.timeMinutes = Math.min(DAY_END, save.timeMinutes + minutes);
  persist();
  if (save.timeMinutes >= DAY_END) {
    addNote(`${reason} brought the day to a close at 6:00 PM.`, 'Time · Day ended');
    finishDay();
    return false;
  }
  return true;
}

function currentResidents(locationId, subPlaceId = null) {
  if (!save.clockStarted) return (locations[locationId]?.characters || []);
  return getCharactersAtScene(locationId, subPlaceId, save.dayNumber, save.timeMinutes, locations, characters, save);
}

function currentResidentsAtLocation(locationId) {
  if (!save.clockStarted) return (locations[locationId]?.characters || []);
  return getCharactersAtLocation(locationId, save.dayNumber, save.timeMinutes, locations, characters, save);
}

function showToast(message) {
  state.toast = message;
  let toast = app.querySelector('.toast');
  if (!toast) {
    app.insertAdjacentHTML('beforeend', renderToast());
    toast = app.querySelector('.toast');
  } else {
    toast.textContent = `✦ ${message}`;
  }
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toast = '';
    app.querySelector('.toast')?.remove();
  }, 2500);
}

function addNote(note, label = 'Investigator’s note') {
  if (!save.notes.some((item) => item.text === note)) {
    save.notes.push({ text: note, label, date: formatCaseDate() });
    persist();
  }
}

function getCurrentScene() {
  const parent = locations[state.currentLocation];
  if (!parent) return null;
  if (!state.currentSubPlace) return parent;
  return (parent.subPlaces || []).find((place) => place.id === state.currentSubPlace) || parent;
}

function isObjectUnlocked(object) {
  if (!object) return false;
  if (object.unlockLead && !isLeadRecorded(object.unlockLead)) return false;
  if (object.storyFlag && !save[object.storyFlag]) return false;
  return true;
}

function allEvidenceObjects() {
  return Object.values(locations).flatMap((location) => [
    ...(location.objects || []).map((object) => ({ ...object, location: location.name, sceneName: location.name })),
    ...(location.subPlaces || []).flatMap((place) => (place.objects || []).map((object) => ({ ...object, location: place.name, sceneName: place.name })))
  ]);
}

function getDiscoveredEvidence() {
  return allEvidenceObjects().filter((object) => save.discoveredClues.includes(object.id));
}

function isLeadRecorded(leadId) {
  return save.heardLeads.includes(leadId) && save.recordedLeads.includes(leadId);
}

function evaluateFieldNotes() {
  // Bengali vowel signs and other combining marks must stay attached to their word.
  // Prefix matching recognises natural inflections such as সকালের / রুটিনে / অতিথিদের.
  const noteWordSets = save.playerNotes.map((note) => new Set((String(note).toLocaleLowerCase().normalize('NFC').match(/[\p{L}\p{M}\p{N}]+/gu) || [])));
  const newlyRecorded = [];
  Object.values(investigationLeads).forEach((lead) => {
    if (!save.heardLeads.includes(lead.id) || save.recordedLeads.includes(lead.id)) return;
    const hasAReasonedNote = noteWordSets.some((words) => lead.noteTokens.filter((token) => {
      const target = token.toLocaleLowerCase().normalize('NFC');
      return [...words].some((word) => word === target || (target.length >= 3 && word.startsWith(target)) || (word.length >= 3 && target.startsWith(word)));
    }).length >= lead.minTokens);
    if (hasAReasonedNote) {
      save.recordedLeads.push(lead.id);
      newlyRecorded.push(lead);
      addNote(`Field note recognised: ${lead.title}. A new area may now be worth revisiting.`, 'Lead recorded');
    }
  });
  if (newlyRecorded.length) {
    persist();
    return newlyRecorded;
  }
  return [];
}

function isLocationLocked(location) {
  if (!location) return true;
  if (location.unlockLead) return !isLeadRecorded(location.unlockLead);
  return Boolean(location.locked);
}

function getUnlockedSubPlaces(locationId = state.currentLocation) {
  const parent = locations[locationId];
  return (parent?.subPlaces || []).filter((place) => isLeadRecorded(place.unlockLead));
}

function recordFieldNote(text) {
  const trimmed = String(text || '').trim();
  if (trimmed.length < 8) {
    showToast('Write a little more of what you understood from the conversation.');
    return;
  }
  if (!spendTime(ACTION_TIME.fieldNote, 'Writing a field note')) return;
  save.playerNotes.push(trimmed);
  addNote(trimmed, 'Your field note');
  const newLeads = evaluateFieldNotes();
  persist();
  state.modal = 'diary';
  mountCurrentModal();
  if (newLeads.length) showToast(newLeads[0].unlockMessage);
  else showToast('Field note saved. Revisit your observations as the inquiry develops.');
}

function startGame() {
  if (save.ending === 'bad-deadline') { state.screen = 'bad-ending'; render(); return; }
  if (save.colonyArrived) { state.currentSubPlace = null; state.screen = 'map'; render(); return; }
  if (save.prologueCompleted) { state.screen = 'chapter-end'; render(); return; }
  state.screen = 'intro';
  state.introIndex = 0;
  state.storyTeaserIndex = 0;
  state.modal = null;
  render();
}

function enterStoryTeaser() {
  state.screen = 'story-teaser';
  state.storyTeaserIndex = 0;
  state.activeQuestion = null;
  render();
}

function nextIntro() {
  if (state.introIndex < introSlides.length - 1) {
    state.introIndex += 1;
  } else {
    save.introCompleted = true;
    persist();
    enterStoryTeaser();
    return;
  }
  render();
}

function previousIntro() {
  state.introIndex = Math.max(0, state.introIndex - 1);
  render();
}

function skipIntro() {
  save.introCompleted = true;
  persist();
  enterStoryTeaser();
}

function nextStoryTeaser() {
  if (state.storyTeaserIndex < storyTeaserSlides.length - 1) {
    state.storyTeaserIndex += 1;
    render();
    return;
  }
  state.screen = 'prologue';
  state.prologueIndex = 0;
  state.activeQuestion = null;
  render();
}

function skipStoryTeaser() {
  state.screen = 'prologue';
  state.prologueIndex = 0;
  state.activeQuestion = null;
  render();
}

function updatePrologueDialogue() {
  const content = app.querySelector('.prologue-content');
  if (content) content.innerHTML = renderDialoguePanel();
  const line = state.activeQuestion && state.activeQuestion !== 'questions'
    ? { speaker: 'Nishanath Sen' }
    : prologueLines[state.prologueIndex];
  const label = app.querySelector('.scene-character-label');
  if (label && line) {
    label.textContent = line.speaker;
    label.classList.toggle('client-label', line.speaker === 'Nishanath Sen');
  }
  if (content) bindActions(content);
}

function nextPrologue() {
  if (state.prologueIndex < prologueLines.length - 1) {
    state.prologueIndex += 1;
  } else {
    state.activeQuestion = 'questions';
  }
  updatePrologueDialogue();
}

function chooseQuestion(questionId) {
  const question = clientQuestions.find((item) => item.id === questionId);
  if (!question) return;
  state.activeQuestion = questionId;
  if (!save.answeredQuestions.includes(questionId)) {
    save.answeredQuestions.push(questionId);
  }
  addNote(question.note, 'Client briefing');
  persist();
  updatePrologueDialogue();
}

function acceptCase() {
  addNote('Byomkesh agreed to investigate the incidents at Golap Colony and Nishanath’s suspicion concerning the identity of Sunayana.', 'Case accepted');
  save.prologueCompleted = true;
  persist();
  state.screen = 'chapter-end';
  state.activeQuestion = null;
  render();
}

function mountCurrentModal() {
  app.querySelector('.interview-backdrop')?.remove();
  app.querySelector('.modal-backdrop')?.remove();
  if (!state.modal) return;
  const markup = state.modal === 'interview' ? renderInterviewModal() : renderModal();
  if (!markup) return;
  app.insertAdjacentHTML('beforeend', markup);
  const overlay = app.querySelector('.interview-backdrop, .modal-backdrop');
  if (overlay) bindActions(overlay);
  if (state.aiStatus) applyAIStatusToUI();
}

function openModal(type) {
  state.returnModal = null;
  state.modal = type;
  mountCurrentModal();
  if (type === 'settings' && !state.aiStatus) loadAIStatus();
}

function closeModal() {
  state.replyRequestId += 1;
  if (state.pendingReplyTimer) clearTimeout(state.pendingReplyTimer);
  state.pendingReplyTimer = null;
  state.replyPending = false;
  const destination = state.returnModal;
  state.returnModal = null;
  if (destination) {
    state.modal = destination;
    mountCurrentModal();
    refreshVisibleClock();
    return;
  }
  state.modal = null;
  app.querySelector('.interview-backdrop, .modal-backdrop')?.remove();
  refreshVisibleClock();
}
function openDiary() {
  openModal('diary');
}

function openDiaryFromInterview() {
  if (state.replyPending) { showToast('Let them finish speaking first.'); return; }
  state.returnModal = 'interview';
  state.modal = 'diary';
  mountCurrentModal();
}

function updateTextScale(value) {
  save.textScale = Number(value);
  persist();
  document.documentElement.style.setProperty('--reading-scale', String(save.textScale));
}

function toggleMotion(value) {
  save.reduceMotion = Boolean(value);
  persist();
  app.querySelectorAll('main').forEach((main) => main.classList.toggle('reduce-motion', save.reduceMotion));
}

function resetProgress() {
  [STORAGE_KEY, ...LEGACY_STORAGE_KEYS].forEach((key) => localStorage.removeItem(key));
  Object.assign(save, {
    ...defaultSave,
    notes: [], answeredQuestions: [], visitedLocations: [], discoveredClues: [], interviews: [], conversationHistory: {},
    heardLeads: [], recordedLeads: [], playerNotes: [], completedDeductions: [], statementFlags: [],
    envelopeTestDay: null, envelopeTestComplete: false, finalAccusation: null, dayNumber: 1, timeMinutes: DAY_START,
    clockStarted: false, ending: null
  });
  state.screen = 'menu';
  state.introIndex = 0;
  state.storyTeaserIndex = 0;
  state.prologueIndex = 0;
  state.currentLocation = null;
  state.currentSubPlace = null;
  state.activeQuestion = null;
  state.activeInspection = null;
  state.interviewCharacter = null;
  state.interviewMessages = [];
  state.modal = null;
  state.returnModal = null;
  state.toast = '';
  state.selectedDeductionEvidence = [];
  persist();
  render();
}

function renderMenu() {
  return `
    <main class="menu-screen${reduceMotionClass()}" aria-label="Satyanweshi main menu">
      <div class="menu-art-wrap">
        <img class="menu-art" src="${asset('title-screen.png')}" alt="Hand-painted title illustration showing Byomkesh and Ajit in a vintage Calcutta study." />
        <button class="menu-hotspot start-hotspot" data-action="start" aria-label="Start game" title="Start game"></button>
        <button class="menu-hotspot diary-hotspot" data-action="diary" aria-label="Open diary" title="Diary"></button>
        <button class="menu-hotspot settings-hotspot" data-action="settings" aria-label="Open settings" title="Settings"></button>
        <button class="menu-hotspot exit-hotspot" data-action="exit" aria-label="Exit game" title="Exit"></button>
        <div class="menu-credit">A hand-illustrated detective adventure <span>·</span> Calcutta, 1946</div>
      </div>
      <div class="mobile-menu">
        <div class="mobile-menu-art" role="img" aria-label="Byomkesh and Ajit in a vintage study"></div>
        <div class="mobile-menu-copy">
          <div class="bengali-mark">সত্যন্বেষী</div>
          <p class="eyebrow">BYOMKESH BAKSHI</p>
          <h1>Satyanweshi</h1>
          <p class="case-subtitle">The Chiriyakhana Case</p>
          <button class="primary-button" data-action="start">Start Investigation <span>→</span></button>
          <button class="secondary-button" data-action="diary">Diary</button>
          <button class="secondary-button" data-action="settings">Settings</button>
          <p class="mobile-footnote">A hand-illustrated detective adventure · Calcutta, 1946</p>
        </div>
      </div>
    </main>`;
}

function renderIntro() {
  const slide = introSlides[state.introIndex];
  const progress = ((state.introIndex + 1) / introSlides.length) * 100;
  const isPortrait = slide.image.includes('portrait');
  return `
    <main class="cinematic-screen${reduceMotionClass()}">
      <div class="cinematic-wash"></div>
      <div class="cinematic-topline">
        <span class="mini-brand"><span class="brand-symbol">✦</span> SATYANWESHI</span>
        <button class="text-button" data-action="skip-intro">Skip character introduction <span>↗</span></button>
      </div>
      <section class="intro-layout" key="${state.introIndex}">
        <div class="intro-copy">
          <p class="eyebrow">${escapeHtml(slide.eyebrow)}</p>
          <h1>${escapeHtml(slide.title)}</h1>
          <div class="ornament-line"><span></span><i>❖</i><span></span></div>
          <p class="intro-body">${escapeHtml(slide.body)}</p>
          <p class="intro-note">— ${escapeHtml(slide.note)}</p>
        </div>
        <div class="intro-art ${isPortrait ? 'portrait-art' : ''}">
          <img src="${asset(slide.image.replace('assets/', ''))}" alt="${escapeHtml(slide.imageAlt)}" />
          <div class="art-caption">CALCUTTA · 1946</div>
        </div>
      </section>
      <div class="cinematic-bottom">
        <div class="progress-area">
          <div class="progress-track"><span style="width:${progress}%"></span></div>
          <div class="progress-label">0${state.introIndex + 1} <span>/</span> 0${introSlides.length}</div>
        </div>
        <div class="intro-controls">
          <button class="icon-button" data-action="intro-prev" ${state.introIndex === 0 ? 'disabled' : ''} aria-label="Previous slide">←</button>
          <button class="primary-button next-button" data-action="intro-next">${state.introIndex === introSlides.length - 1 ? 'Continue to the mystery' : 'Continue'} <span>→</span></button>
        </div>
      </div>
    </main>`;
}

function renderStoryTeaser() {
  const slide = storyTeaserSlides[state.storyTeaserIndex];
  const progress = ((state.storyTeaserIndex + 1) / storyTeaserSlides.length) * 100;
  return `
    <main class="story-teaser-screen${reduceMotionClass()}">
      <div class="teaser-art" role="img" aria-label="${escapeHtml(slide.imageAlt)}"></div>
      <div class="teaser-rain"></div>
      <div class="teaser-vignette"></div>
      <div class="teaser-letter-shadow"></div>
      <header class="teaser-topline">
        <span class="mini-brand"><span class="brand-symbol">✦</span> SATYANWESHI <i>·</i> THE CHIRIYAKHANA CASE</span>
        <button class="text-button" data-action="skip-story-teaser">Skip story opening ↗</button>
      </header>
      <section class="teaser-copy" key="${state.storyTeaserIndex}">
        <p class="eyebrow">${escapeHtml(slide.eyebrow)}</p>
        <h1>${escapeHtml(slide.title)}</h1>
        <div class="ornament-line"><span></span><i>❖</i><span></span></div>
        <p>${escapeHtml(slide.body)}</p>
        <div class="teaser-emphasis">${escapeHtml(slide.emphasis)}</div>
        <small>— ${escapeHtml(slide.note)}</small>
      </section>
      <div class="teaser-bottom">
        <div class="teaser-progress"><span style="width:${progress}%"></span></div>
        <div class="teaser-bottom-row"><span>0${state.storyTeaserIndex + 1} / 0${storyTeaserSlides.length} <i>·</i> A CASE IN FOUR FRAGMENTS</span>
          <button class="primary-button" data-action="story-teaser-next">${state.storyTeaserIndex === storyTeaserSlides.length - 1 ? 'Meet Nishanath Sen' : 'Follow the thread'} <span>→</span></button>
        </div>
      </div>
    </main>`;
}

function renderDialoguePanel() {
  if (state.activeQuestion === 'questions') {
    return `
      <div class="question-panel">
        <div class="panel-heading"><span class="tiny-seal">✦</span><div><p class="eyebrow">THE CLIENT BRIEFING</p><h2>What would you like to ask?</h2></div></div>
        <div class="question-grid">
          ${clientQuestions.map((q) => `<button class="question-choice" data-action="question" data-id="${q.id}"><span>${escapeHtml(q.label)}</span><b>↗</b></button>`).join('')}
        </div>
        <div class="panel-footer"><span>Choose a question to hear Nishanath’s answer.</span><button class="text-button" data-action="accept-case">Accept the case →</button></div>
      </div>`;
  }

  if (state.activeQuestion) {
    const question = clientQuestions.find((item) => item.id === state.activeQuestion);
    return `
      <div class="question-panel answer-panel">
        <p class="eyebrow">NISHANATH SEN · RESPONSE</p>
        <p class="answer-text">“${escapeHtml(question.response)}”</p>
        <div class="panel-footer"><span class="saved-indicator">✦ Added to Ajit’s notes</span><div class="answer-actions"><button class="text-button" data-action="back-questions">Ask another question</button><button class="primary-button compact-button" data-action="accept-case">Accept the case →</button></div></div>
      </div>`;
  }

  const line = prologueLines[state.prologueIndex];
  const isLast = state.prologueIndex === prologueLines.length - 1;
  return `
    <div class="dialogue-panel">
      <div class="speaker-tab"><span class="speaker-dot"></span><div><strong>${escapeHtml(line.speaker)}</strong><small>${escapeHtml(line.role)}</small></div></div>
      <p class="dialogue-text">${escapeHtml(line.text)}</p>
      <div class="dialogue-footer"><span>${isLast ? 'The case awaits your decision.' : 'Click anywhere in the panel or continue.'}</span><button class="next-dialogue" data-action="prologue-next">${isLast ? 'Ask Nishanath →' : 'Continue →'}</button></div>
    </div>`;
}

function renderPrologue() {
  const line = state.activeQuestion && state.activeQuestion !== 'questions'
    ? { speaker: 'Nishanath Sen', role: 'The client' }
    : prologueLines[state.prologueIndex];
  return `
    <main class="prologue-screen${reduceMotionClass()}">
      <div class="prologue-bg"></div>
      <header class="game-hud">
        <div class="hud-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
        <div class="hud-actions">
          <button class="hud-button" data-action="diary">${icon('diary',21)}<small>Diary</small></button>
          <button class="hud-button" data-action="settings">${icon('settings',21)}<small>Settings</small></button>
        </div>
      </header>
      <div class="scene-location"><span class="location-line"></span><span>BYOMKESH’S RESIDENCE</span><span class="location-line"></span></div>
      <div class="scene-character-label ${line.speaker === 'Nishanath Sen' ? 'client-label' : ''}">${escapeHtml(line.speaker)}</div>
      <div class="prologue-content">
        ${renderDialoguePanel()}
      </div>
    </main>`;
}

function renderChapterEnd() {
  return `
    <main class="chapter-end-screen${reduceMotionClass()}">
      <div class="chapter-end-art"></div>
      <div class="chapter-end-copy">
        <p class="eyebrow">THE FIRST THREAD</p>
        <div class="bengali-mark small-mark">গোলাপ কলোনি</div>
        <h1>The road to<br/><em>Golap Colony</em></h1>
        <div class="ornament-line"><span></span><i>❖</i><span></span></div>
        <p>Nishanath Sen’s request has been heard. Byomkesh has agreed to look into the strange incidents and the mystery surrounding the woman once known as Sunayana.</p>
        <p class="chapter-end-note">The investigation will take us beyond the city, to a colony where every resident has a past.</p>
        <div class="chapter-end-stamp">THE INVESTIGATION BEGINS · 1946</div>
        <button class="primary-button" data-action="arrive-colony">Travel to Golap Colony <span>→</span></button>
      </div>
    </main>`;
}


function arriveAtColony() {
  save.colonyArrived = true;
  persist();
  state.screen = 'arrival';
  state.modal = null;
  render();
}

function enterColonyMap() {
  state.screen = 'map';
  state.currentLocation = null;
  state.currentSubPlace = null;
  if (!save.clockStarted) {
    save.clockStarted = true;
    save.dayNumber = 1;
    save.timeMinutes = DAY_START;
    addNote('The investigation clock begins at 8:00 AM. Each day ends at 6:00 PM; the inquiry has three days.', 'Investigation rules');
  }
  addNote('We have arrived at Golap Colony. The estate map records the bungalow, nursery and several outbuildings.', 'Arrival · Golap Colony');
  persist();
  render();
}


function openLocation(locationId) {
  const location = locations[locationId];
  if (!location) return;
  if (isLocationLocked(location)) {
    showToast(location.lockReason || 'This place is not yet accessible.');
    return;
  }
  // The first place selected from the map is an arrival, not a paid journey.
  // Travel time is charged only when moving from an already-entered scene.
  const isTravelling = Boolean(state.currentLocation) && (state.currentLocation !== locationId || state.currentSubPlace);
  if (isTravelling && !spendTime(ACTION_TIME.travel, `Travelling to ${location.name}`)) return;
  state.currentLocation = locationId;
  state.currentSubPlace = null;
  state.returnModal = null;
  state.screen = 'location';
  state.modal = null;
  if (!save.visitedLocations.includes(locationId)) {
    save.visitedLocations.push(locationId);
    addNote(`Visited ${location.name}. ${location.description}`, 'Location observation');
  }
  persist();
  render();
}

function openSubPlace(subPlaceId) {
  const parent = locations[state.currentLocation];
  const place = (parent?.subPlaces || []).find((item) => item.id === subPlaceId);
  if (!place) return;
  if (!isLeadRecorded(place.unlockLead)) {
    showToast('A conversation and a written field note are needed before this area becomes clear.');
    return;
  }
  if (!spendTime(ACTION_TIME.enterSidePlace, `Entering ${place.name}`)) return;
  state.currentSubPlace = subPlaceId;
  state.modal = null;
  render();
}

function returnToParentPlace() {
  state.currentSubPlace = null;
  state.modal = null;
  render();
}

function moveLocation(direction) {
  const current = locations[state.currentLocation];
  if (!current) return;
  const available = (current.connections || []).filter((id) => locations[id] && !isLocationLocked(locations[id]));
  if (!available.length) return;
  const currentIndex = locationOrder.indexOf(state.currentLocation);
  const candidates = direction === 'next'
    ? locationOrder.slice(currentIndex + 1).concat(locationOrder.slice(0, currentIndex + 1))
    : locationOrder.slice(0, currentIndex).reverse().concat(locationOrder.slice(currentIndex).reverse());
  const nextId = candidates.find((id) => available.includes(id)) || available[0];
  openLocation(nextId);
}

function openInterview(characterId) {
  state.replyRequestId += 1;
  if (state.pendingReplyTimer) clearTimeout(state.pendingReplyTimer);
  state.pendingReplyTimer = null;
  state.replyPending = false;
  const character = characters[characterId];
  const scene = getCurrentScene();
  if (!character || !scene || !currentResidents(state.currentLocation, state.currentSubPlace).includes(characterId)) {
    showToast('This resident is no longer here. Check the time and visit their usual places.');
    return;
  }
  state.interviewCharacter = characterId;
  const savedHistory = Array.isArray(save.conversationHistory?.[characterId]) ? save.conversationHistory[characterId] : [];
  state.interviewMessages = savedHistory.length
    ? savedHistory.slice(-24)
    : [{ speaker: character.name, text: character.greeting }];
  state.modal = 'interview';
  refreshVisibleClock();
  app.querySelector('.interview-backdrop')?.remove();
  app.insertAdjacentHTML('beforeend', renderInterviewModal());
  const overlay = app.querySelector('.interview-backdrop');
  if (overlay) bindActions(overlay);
  if (!state.aiStatus) loadAIStatus();
}

function matchConversationTopic(character, question) {
  const normalised = String(question || '').toLocaleLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ');
  const tokens = new Set();
  normalised.split(/\s+/).filter(Boolean).forEach((token) => {
    tokens.add(token);
    if (token.length > 4 && token.endsWith('ies')) tokens.add(token.slice(0, -3) + 'y');
    if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) tokens.add(token.slice(0, -1));
  });
  let best = null;
  let bestScore = 0;
  for (const topic of character.topics || []) {
    let score = 0;
    for (const key of topic.keys || []) {
      const needle = key.toLocaleLowerCase();
      if (needle.includes(' ')) {
        if (normalised.includes(needle)) score += Math.max(2, needle.split(' ').length);
      } else if ([...tokens].some((token) => token === needle || (needle.length >= 3 && token.length >= 3 && token.startsWith(needle)) || (token.length >= 3 && needle.length >= 3 && needle.startsWith(token)))) {
        score += needle.length <= 3 ? 1 : 2;
      }
    }
    if (score > bestScore || (score > 0 && score === bestScore && topic.lead && !best?.lead)) { best = topic; bestScore = score; }
  }
  return best;
}

function generateLocalResponse(character, question) {
  const topic = matchConversationTopic(character, question);
  if (!topic) return character.fallback;
  const priorReplies = state.interviewMessages.filter((message) => message.speaker === character.name).length;
  const responses = Array.isArray(topic.responses) ? topic.responses : [topic.response].filter(Boolean);
  if (!responses.length) return character.fallback;
  // Cycle through authored variants rather than repeating the same canned answer.
  return responses[(Math.max(0, priorReplies - 1)) % responses.length];
}

function appendInterviewMessage(speaker, text, meta = {}) {
  const history = app.querySelector('.interview-history');
  if (!history) return null;
  const article = document.createElement('article');
  article.className = `chat-message ${speaker === 'Byomkesh' ? 'is-player' : 'is-resident'}${meta.emotion ? ` is-${meta.emotion}` : ''}`;
  const name = document.createElement('span');
  name.textContent = speaker;
  article.append(name);
  if (meta.stageDirection) {
    const cue = document.createElement('em');
    cue.className = 'dialogue-stage-direction';
    cue.textContent = meta.stageDirection;
    article.append(cue);
  }
  const body = document.createElement('p');
  body.textContent = text;
  article.append(body);
  history.append(article);
  history.scrollTop = history.scrollHeight;
  return article;
}

function persistConversation(characterId) {
  if (!characterId) return;
  if (!save.conversationHistory || typeof save.conversationHistory !== 'object') save.conversationHistory = {};
  save.conversationHistory[characterId] = state.interviewMessages.slice(-24);
  persist();
}

function applyAIStatusToUI() {
  if (!state.aiStatus) return;
  const label = state.aiStatus.enabled ? `AI dialogue · ${state.aiStatus.model}` : 'Built-in dialogue';
  app.querySelectorAll('.ai-mode-label').forEach((element) => { element.textContent = label; element.classList.toggle('is-ai-active', state.aiStatus.enabled); });
  const statusName = app.querySelector('.ai-provider-name');
  const statusMessage = app.querySelector('.ai-provider-message');
  const statusDot = app.querySelector('.ai-provider-dot');
  if (statusName) statusName.textContent = state.aiStatus.enabled ? `Connected · ${state.aiStatus.model}` : 'Offline story dialogue';
  if (statusMessage) statusMessage.textContent = state.aiStatus.message || 'Built-in character responses are available.';
  if (statusDot) statusDot.classList.toggle('is-connected', state.aiStatus.enabled);
}

async function loadAIStatus() {
  try {
    const response = await fetch('/api/status', { headers: { 'Accept': 'application/json' } });
    if (!response.ok) throw new Error('Status unavailable');
    state.aiStatus = await response.json();
  } catch {
    state.aiStatus = { enabled: false, provider: 'Local story fallback', model: null, message: 'The local dialogue service is unavailable. Built-in dialogue will be used.' };
  }
  applyAIStatusToUI();
  return state.aiStatus;
}

async function requestAIReply(characterId, question, scene, previousHistory) {
  if (!state.aiStatus) await loadAIStatus();
  if (!state.aiStatus?.enabled) return null;
  const response = await fetch('/api/dialogue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      characterId,
      question,
      location: locations[state.currentLocation]?.name || 'Golap Colony',
      subLocation: scene?.name || '',
      day: save.dayNumber,
      gameTime: formatGameTime(),
      history: previousHistory.slice(-10),
      gameState: {
        discoveredClues: save.discoveredClues.slice(-50),
        heardLeads: save.heardLeads.slice(-30),
        recordedLeads: save.recordedLeads.slice(-30),
        playerNotes: save.playerNotes.slice(-6)
      }
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.mode !== 'ai' || !data.reply) throw new Error(data.error || 'AI reply unavailable');
  return data;
}

function appendThinkingPause(character) {
  const history = app.querySelector('.interview-history');
  if (!history) return null;
  const article = document.createElement('article');
  article.className = 'chat-message is-resident is-thinking';
  article.innerHTML = `<span>${escapeHtml(character.name)}</span><p><em>${escapeHtml(character.pauseText || 'takes a moment to consider')}</em><span class="thinking-dots" aria-label="Thinking"><i></i><i></i><i></i></span></p>`;
  history.append(article);
  history.scrollTop = history.scrollHeight;
  return article;
}

function refreshVisibleClock() {
  const existingClock = app.querySelector('.day-clock');
  if (existingClock) existingClock.outerHTML = renderDayClock();
}

async function sendInterviewQuestion(question) {
  const characterId = state.interviewCharacter;
  const character = characters[characterId];
  const trimmed = String(question || '').trim();
  if (!character || !trimmed || state.replyPending) return;
  if (!spendTime(ACTION_TIME.question, `Questioning ${character.name}`)) return;

  const requestId = ++state.replyRequestId;
  const matchedTopic = matchConversationTopic(character, trimmed);
  const activeScene = getCurrentScene();
  const previousHistory = state.interviewMessages.slice(-10);
  state.interviewMessages.push({ speaker: 'Byomkesh', text: trimmed });
  appendInterviewMessage('Byomkesh', trimmed);
  const thinking = appendThinkingPause(character);
  state.replyPending = true;
  refreshVisibleClock();
  const input = app.querySelector('#npc-question');
  const sendButton = app.querySelector('.send-question');
  if (input) { input.value = ''; input.disabled = true; input.placeholder = 'Let them finish…'; }
  if (sendButton) sendButton.disabled = true;
  app.querySelectorAll('.suggestion-chip').forEach((button) => { button.disabled = true; });

  const pauseMs = Math.max(420, Math.min(1250, Number(character.pauseMs) || 680));
  const pause = new Promise((resolve) => setTimeout(resolve, pauseMs));
  let aiResult = null;
  let aiError = null;
  try {
    [aiResult] = await Promise.all([requestAIReply(characterId, trimmed, activeScene, previousHistory), pause]);
  } catch (error) {
    aiError = error;
    await pause;
  }

  if (requestId !== state.replyRequestId || state.interviewCharacter !== characterId || state.modal !== 'interview') return;
  thinking?.remove();
  const response = aiResult?.reply || generateLocalResponse(character, trimmed);
  const stageDirection = aiResult?.stageDirection || aiResult?.stage_direction || '';
  const emotion = aiResult?.emotion || '';
  state.interviewMessages.push({ speaker: character.name, text: response, stageDirection, emotion });
  appendInterviewMessage(character.name, response, { stageDirection, emotion });

  // The game engine, not the language model, controls lead discovery.
  if (matchedTopic?.lead && !save.heardLeads.includes(matchedTopic.lead)) save.heardLeads.push(matchedTopic.lead);
  if (matchedTopic?.proofFlag && !save.statementFlags.includes(matchedTopic.proofFlag)) save.statementFlags.push(matchedTopic.proofFlag);
  (matchedTopic?.extraLeads || []).forEach((leadId) => {
    if (!save.heardLeads.includes(leadId)) save.heardLeads.push(leadId);
  });
  save.interviews.push({ character: character.name, question: trimmed, response, location: activeScene?.name || locations[state.currentLocation].name, date: formatCaseDate(), mode: aiResult ? 'ai' : 'offline' });
  addNote(`${character.name}: “${response}”`, `Statement · ${activeScene?.name || locations[state.currentLocation].name}`);
  const newLeads = evaluateFieldNotes();
  persistConversation(characterId);
  persist();
  state.replyPending = false;
  const currentInput = app.querySelector('#npc-question');
  const currentSend = app.querySelector('.send-question');
  if (currentInput) { currentInput.disabled = false; currentInput.placeholder = 'Ask in English or বাংলা…'; currentInput.focus(); }
  if (currentSend) currentSend.disabled = false;
  app.querySelectorAll('.suggestion-chip').forEach((button) => { button.disabled = false; });
  if (newLeads.length) showToast(newLeads[0].unlockMessage);
  else if (aiError && state.aiStatus?.enabled && !state.aiFallbackToastShown) {
    state.aiFallbackToastShown = true;
    showToast('The AI service did not answer this time. The case continues with built-in dialogue.');
  }
  refreshVisibleClock();
  if (!currentResidents(state.currentLocation, state.currentSubPlace).includes(characterId)) {
    state.modal = null;
    state.interviewCharacter = null;
    app.querySelector('.interview-backdrop')?.remove();
    showToast(`${character.name} has excused themselves and moved on. Check the residents list for their next stop.`);
  }
}

function inspectObject(objectId) {
  const scene = getCurrentScene();
  const object = scene?.objects?.find((item) => item.id === objectId);
  if (!object || !isObjectUnlocked(object)) return;
  state.activeInspection = { ...object, sceneName: scene.name };
  state.returnModal = null;
  state.modal = 'inspection';
  const isNewObservation = !save.discoveredClues.includes(object.id);
  if (isNewObservation) {
    save.discoveredClues.push(object.id);
    addNote(object.note, 'Observation · ' + scene.name);
    persist();
    if (!spendTime(ACTION_TIME.examine, `Examining ${object.title}`)) return;
  }
  mountCurrentModal();
}


function openEvidence() { state.returnModal = null; state.modal = 'evidence'; mountCurrentModal(); }
function findEvidenceItem(objectId) {
  for (const location of Object.values(locations)) {
    const base = (location.objects || []).find((item) => item.id === objectId);
    if (base) return { ...base, sceneName: location.name };
    for (const place of (location.subPlaces || [])) {
      const nested = (place.objects || []).find((item) => item.id === objectId);
      if (nested) return { ...nested, sceneName: place.name };
    }
  }
  return null;
}
function openEvidenceDetail(objectId) {
  const item = findEvidenceItem(objectId);
  if (!item || !save.discoveredClues.includes(objectId)) return;
  state.activeInspection = item;
  state.returnModal = 'evidence';
  state.modal = 'inspection';
  mountCurrentModal();
}
function openHint() {
  if (!spendTime(ACTION_TIME.hint, 'Considering Ajit’s hint')) return;
  state.modal = 'hint';
  mountCurrentModal();
}

function openDeductionBoard() {
  if (!save.clockStarted) { showToast('The deduction board becomes available after arriving at Golap Colony.'); return; }
  state.deductionReturnScreen = state.screen === 'location' ? 'location' : 'map';
  state.modal = null;
  state.returnModal = null;
  state.selectedDeductionEvidence = [];
  state.screen = 'deduction';
  render();
}

function selectDeductionEvidence(evidenceId) {
  if (!save.discoveredClues.includes(evidenceId)) return;
  const selected = state.selectedDeductionEvidence;
  if (selected.includes(evidenceId)) {
    state.selectedDeductionEvidence = selected.filter((id) => id !== evidenceId);
  } else if (selected.length >= 2) {
    state.selectedDeductionEvidence = [selected[1], evidenceId];
  } else {
    state.selectedDeductionEvidence = [...selected, evidenceId];
  }
  render();
}

function linkSelectedEvidence() {
  const [leftId, rightId] = state.selectedDeductionEvidence;
  if (!leftId || !rightId) { showToast('Choose two observations from the satchel first.'); return; }
  const result = evaluateEvidencePair(leftId, rightId, save);
  if (!result.valid) { showToast(result.reason); return; }
  if (result.alreadyComplete) { showToast('You have already recorded this deduction.'); return; }
  save.completedDeductions.push(result.rule.id);
  addNote(result.rule.journal, `Deduction · ${result.rule.title}`);
  persist();
  state.selectedDeductionEvidence = [];
  render();
  showToast(`Deduction recorded: ${result.rule.title}.`);
}

function canStartEnvelopeTest() {
  return save.dayNumber < MAX_INVESTIGATION_DAYS
    && save.completedDeductions.includes('identity-thread')
    && save.completedDeductions.includes('sitar-alibi')
    && !save.envelopeTestDay
    && !save.envelopeTestComplete;
}

function startEnvelopeTest() {
  if (!canStartEnvelopeTest()) {
    if (save.envelopeTestComplete) showToast('The photograph test has already yielded its result.');
    else if (save.envelopeTestDay) showToast('The envelopes are with the residents. Return tomorrow for the result.');
    else if (save.dayNumber >= MAX_INVESTIGATION_DAYS) showToast('There is not enough time left to set a test and wait for its result.');
    else showToast('First connect the identity trail and the sitar alibi.');
    return;
  }
  if (!spendTime(8, 'Preparing the photograph test')) return;
  save.envelopeTestDay = save.dayNumber;
  addNote('Byomkesh has placed matching photographs in sealed envelopes and entrusted them to the two residents whose reactions matter. The result will only be clear after they are returned.', 'Deduction · A quiet test');
  persist();
  render();
  showToast('The photograph test is in motion. Return after the next morning.');
}

function openFinalAccusation() {
  state.screen = 'accusation';
  state.modal = null;
  render();
}

function submitFinalAccusation(accusation) {
  if (!accusation.culprit || !accusation.accomplice || !accusation.motive) {
    showToast('Choose a culprit, an accomplice and a motive before presenting your theory.');
    return;
  }
  save.finalAccusation = accusation;
  const result = evaluateFinalAccusation(accusation, save.completedDeductions);
  save.ending = result.ending;
  addNote(`Final accusation: ${FINAL_CHOICES.culprits.find((item) => item.value === accusation.culprit)?.label || accusation.culprit}; accomplice: ${FINAL_CHOICES.accomplices.find((item) => item.value === accusation.accomplice)?.label || accusation.accomplice}; motive: ${FINAL_CHOICES.motives.find((item) => item.value === accusation.motive)?.label || accusation.motive}.`, 'Final accusation');
  if (result.ending === 'good') {
    addNote('The evidence has been connected into a complete chain. The old identity, the sitar alibi, the witness’s warning and the disturbed envelope point to the same conspiracy.', 'Case resolution');
    state.screen = 'good-ending';
  } else if (result.ending === 'neutral') {
    addNote('The principal culprit has been identified, but one or more parts of the conspiracy remain unproved.', 'Case resolution · Incomplete');
    state.screen = 'neutral-ending';
  } else {
    addNote('The final accusation failed to establish the case. A suspicion was treated as certainty, or the evidence did not support the conclusion.', 'Case resolution · Incorrect');
    state.screen = 'bad-accusation-ending';
  }
  state.modal = null;
  persist();
  render();
}

function returnToInvestigation() {
  state.screen = state.deductionReturnScreen || (state.currentLocation ? 'location' : 'map');
  state.modal = null;
  state.selectedDeductionEvidence = [];
  render();
}

function beginNextDay() {
  if (save.dayNumber >= MAX_INVESTIGATION_DAYS) return;
  save.dayNumber += 1;
  save.timeMinutes = DAY_START;
  if (save.envelopeTestDay && !save.envelopeTestComplete && save.dayNumber > save.envelopeTestDay) {
    save.envelopeTestComplete = true;
    if (!save.discoveredClues.includes('tampered-envelope')) save.discoveredClues.push('tampered-envelope');
    addNote('The photograph test has yielded a result. The envelope entrusted to Dr. Das has been returned with its seal disturbed.', 'Deduction · Photograph test');
  }
  state.currentLocation = null;
  state.currentSubPlace = null;
  state.screen = 'map';
  state.modal = null;
  addNote(`Day ${save.dayNumber} begins at 8:00 AM. Residents have returned to their routines.`, `Day ${save.dayNumber} · Morning`);
  persist();
  render();
}

function restartInvestigation() {
  resetProgress();
}

function renderDayEnd() {
  return `<main class="day-transition-screen${reduceMotionClass()}">
    <div class="day-transition-art"></div><div class="day-transition-vignette"></div>
    <div class="day-transition-copy"><p class="eyebrow">GOLAP COLONY · ${formatGameTime()}</p>
      <div class="day-stamp">DAY ${save.dayNumber} COMPLETE</div>
      <h1>The lamps are being lit.<br/><em>For today, the colony falls quiet.</em></h1>
      <div class="ornament-line"><span></span><i>❖</i><span></span></div>
      <p>Byomkesh closes his notebook. The residents retire to their quarters, and the paths grow dark. Tomorrow, their routines will begin again — but the time to discover the truth is running short.</p>
      <div class="day-summary"><span>${icon('clock', 18)} Day ${save.dayNumber} ended at 6:00 PM</span><span>${MAX_INVESTIGATION_DAYS - save.dayNumber} day(s) remain after tonight</span></div>
      <button class="primary-button" data-action="next-day">Rest and begin Day ${save.dayNumber + 1} <span>→</span></button>
    </div></main>`;
}

function renderBadEnding() {
  return `<main class="deadline-ending-screen${reduceMotionClass()}">
    <div class="day-transition-art deadline-art"></div><div class="day-transition-vignette"></div>
    <div class="day-transition-copy"><p class="eyebrow">GOLAP COLONY · THIRD EVENING</p>
      <div class="day-stamp failed-stamp">THE DEADLINE HAS PASSED</div>
      <h1>Three days have gone by.<br/><em>The truth remains buried.</em></h1>
      <div class="ornament-line"><span></span><i>❖</i><span></span></div>
      <p>At six o’clock, the last day of the inquiry comes to an end. The colony closes its doors to further questions. Byomkesh has pieces of the puzzle, but not enough to establish the truth before the trail grows cold.</p>
      <p class="deadline-note">This is the bad ending for a missed investigation deadline. Your diary and discoveries remain available for review.</p>
      <div class="ending-actions"><button class="secondary-button" data-action="diary">Review Ajit’s Diary</button><button class="primary-button" data-action="restart-investigation">Restart investigation <span>↻</span></button></div>
    </div></main>`;
}

function renderResolutionEnding(kind) {
  const config = {
    good: {
      eyebrow: 'THE TRUTH ESTABLISHED', stamp: 'THE CASE IS SOLVED',
      heading: 'The pieces fall<br/><em>into place.</em>',
      body: 'The old photograph, the uncertain sitar alibi, Panugopal’s warning and the disturbed envelope form a single chain. Dr. Bhujangadhar Das is exposed as the murderer, with Banalakshmi as his accomplice. Inspector Barat is called; the colony can no longer hide behind half-truths.',
      note: 'A complete deduction: culprit, accomplice and motive supported by all four proof links.'
    },
    neutral: {
      eyebrow: 'THE PRINCIPAL CULPRIT IDENTIFIED', stamp: 'AN INCOMPLETE TRUTH',
      heading: 'One answer is clear.<br/><em>Others remain uncertain.</em>',
      body: 'Byomkesh has identified the principal culprit, but not every part of the partnership or motive has been established. The evidence is enough to raise the alarm, not enough to explain the entire history of Golap Colony.',
      note: 'The case reaches a partial resolution. Replay to connect the missing evidence before making the accusation.'
    },
    bad: {
      eyebrow: 'THE FINAL ACCUSATION', stamp: 'THE THEORY COLLAPSES',
      heading: 'A conclusion<br/><em>without proof.</em>',
      body: 'The accusation does not fit the evidence. A misleading statement or an untested assumption has been allowed to outweigh the facts. The real chain of events remains concealed, and the residents return to their guarded silence.',
      note: 'The investigation can be restarted. Ajit’s diary will be cleared for a fresh attempt.'
    }
  }[kind];
  const proofCount = save.completedDeductions.length;
  return `<main class="resolution-screen ${kind}-resolution${reduceMotionClass()}">
    <div class="resolution-art"></div><div class="resolution-vignette"></div>
    <div class="resolution-copy"><p class="eyebrow">${config.eyebrow} · GOLAP COLONY</p>
      <div class="day-stamp ${kind === 'bad' ? 'failed-stamp' : ''}">${config.stamp}</div>
      <h1>${config.heading}</h1><div class="ornament-line"><span></span><i>❖</i><span></span></div>
      <p>${config.body}</p><p class="resolution-note">${config.note}</p>
      <div class="resolution-score"><span>${icon('deduction',18)} ${proofCount} of ${DEDUCTION_RULES.length} deductions completed</span><span>Day ${save.dayNumber} · ${formatGameTime()}</span></div>
      <div class="ending-actions"><button class="secondary-button" data-action="diary">Review Ajit’s Diary</button><button class="primary-button" data-action="restart-investigation">Begin again <span>↻</span></button></div>
    </div></main>`;
}

function renderGoodEnding() { return renderResolutionEnding('good'); }
function renderNeutralEnding() { return renderResolutionEnding('neutral'); }
function renderBadAccusationEnding() { return renderResolutionEnding('bad'); }

function renderDeductionBoard() {
  const evidence = getDiscoveredEvidence();
  const selected = state.selectedDeductionEvidence;
  const evidenceHtml = evidence.map((item) => {
    const isSelected = selected.includes(item.id);
    return `<button class="deduction-evidence-card ${isSelected ? 'is-selected' : ''}" data-action="select-deduction-evidence" data-id="${item.id}" aria-pressed="${isSelected}">
      <span class="deduction-card-seal">${icon('evidence', 18)}</span><span class="deduction-card-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.location)}</small></span><span class="deduction-select-mark">${isSelected ? '✓' : '+'}</span>
    </button>`;
  }).join('');
  const deductionHtml = DEDUCTION_RULES.map((rule) => {
    const complete = save.completedDeductions.includes(rule.id);
    return `<article class="deduction-result-card ${complete ? 'is-complete' : ''}">
      <div class="deduction-result-top"><span class="deduction-result-state">${complete ? '✓ ESTABLISHED' : '· OPEN QUESTION'}</span><small>${escapeHtml(rule.category)}</small></div>
      <h3>${escapeHtml(rule.title)}</h3>
      <p>${complete ? escapeHtml(rule.result) : 'This line of reasoning has not yet been established. Compare what you have observed with what the residents have said.'}</p>
    </article>`;
  }).join('');
  const statementHtml = save.statementFlags.includes('brajadas-heard-sitar')
    ? `<div class="deduction-statement"><span>✓</span><p><strong>Brajadas’s statement recorded</strong><small>He heard the sitar, but did not see who was playing.</small></p></div>`
    : `<div class="deduction-statement is-pending"><span>…</span><p><strong>Witness statement not yet recorded</strong><small>Ask Brajadas about the music heard that evening, then write down what his answer establishes.</small></p></div>`;
  let testHtml = '';
  if (save.envelopeTestComplete) {
    testHtml = `<div class="envelope-test-status is-complete"><strong>${icon('note',17)} Photograph test returned</strong><p>The envelope has been returned with a disturbed seal. Examine the new observation in Dr. Das’s quarters, then connect it on this board.</p></div>`;
  } else if (save.envelopeTestDay) {
    testHtml = `<div class="envelope-test-status"><strong>${icon('clock',17)} The test is underway</strong><p>Matching photographs have been placed in sealed envelopes. Rest and begin the next day to see whether either envelope has been disturbed.</p></div>`;
  } else if (canStartEnvelopeTest()) {
    testHtml = `<div class="envelope-test-status"><strong>${icon('info',17)} A controlled test is possible</strong><p>With the identity trail and sitar alibi connected, Byomkesh can place matching photographs in sealed envelopes. The result will take until the next morning.</p><button class="secondary-button" data-action="start-envelope-test">Prepare the photograph test · 8 min</button></div>`;
  } else {
    testHtml = `<div class="envelope-test-status is-pending"><strong>${icon('lock',17)} Photograph test not ready</strong><p>First connect the identity trail and the sitar alibi. The test must be started before the third day ends.</p></div>`;
  }
  const completedCount = save.completedDeductions.length;
  return `<main class="deduction-screen${reduceMotionClass()}">
    <header class="deduction-header"><div class="world-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
      <div class="deduction-header-status"><span>DAY ${save.dayNumber} / ${MAX_INVESTIGATION_DAYS}</span><strong>${formatGameTime()}</strong><small>${completedCount} of ${DEDUCTION_RULES.length} deductions established</small></div>
      <button class="secondary-button" data-action="return-investigation">← Return to investigation</button>
    </header>
    <section class="deduction-intro"><p class="eyebrow">BYOMKESH’S REASONING DESK</p><h1>The Deduction Board</h1><p>A clue is not an answer. Select two observations to test a possible connection. A sound, a statement or a resemblance must be weighed against what has actually been established.</p></section>
    <section class="deduction-layout">
      <div class="deduction-evidence-panel"><div class="deduction-panel-heading"><div><p class="eyebrow">THE EVIDENCE SATCHEL</p><h2>Recorded observations</h2></div><span class="deduction-count">${evidence.length} collected</span></div>
        <p class="deduction-help">Select two cards, then ask whether the facts support a connection. You may revisit the Evidence Satchel at any time.</p>
        <div class="deduction-evidence-grid">${evidenceHtml || `<div class="empty-diary"><h3>No evidence collected</h3><p>Return to the estate and examine the places you have opened.</p></div>`}</div>
        <div class="deduction-selection-bar"><span>${selected.length}/2 selected</span><div><button class="text-button" data-action="clear-deduction-selection">Clear</button><button class="primary-button compact-button" data-action="link-deduction" ${selected.length !== 2 ? 'disabled' : ''}>Connect evidence <span>↗</span></button></div></div>
      </div>
      <aside class="deduction-notes-panel"><div class="deduction-panel-heading"><div><p class="eyebrow">WHAT BYOMKESH HAS ESTABLISHED</p><h2>Lines of reasoning</h2></div><span class="deduction-count">${completedCount}/${DEDUCTION_RULES.length}</span></div>
        <div class="deduction-progress-track"><span style="width:${(completedCount / DEDUCTION_RULES.length) * 100}%"></span></div>
        <div class="deduction-result-list">${deductionHtml}</div>
        <div class="deduction-witness-panel"><p class="eyebrow">RECORDED TESTIMONY</p>${statementHtml}</div>
        ${testHtml}
        <div class="deduction-final-action"><div><strong>Ready to present a theory?</strong><small>A partial case can lead to an incomplete ending. The full chain supports the strongest conclusion.</small></div><button class="primary-button" data-action="final-accusation">Make final accusation <span>→</span></button></div>
      </aside>
    </section>
  </main>`;
}

function renderAccusationScreen() {
  const optionHtml = (items) => items.map((item) => `<option value="${item.value}">${escapeHtml(item.label)}</option>`).join('');
  const completed = save.completedDeductions.length;
  return `<main class="accusation-screen${reduceMotionClass()}">
    <div class="accusation-paper">
      <header class="accusation-header"><p class="eyebrow">GOLAP COLONY · THE FINAL GATHERING</p><div class="bengali-mark small-mark">সত্যের মুখোমুখি</div><h1>Present your<br/><em>deduction.</em></h1><p>Inspector Barat and the residents are waiting. Byomkesh must explain not only whom he suspects, but why the evidence points in that direction.</p></header>
      <div class="accusation-proof-summary"><span>${icon('deduction',18)} ${completed} of ${DEDUCTION_RULES.length} reasoning links established</span><span>Day ${save.dayNumber} · ${formatGameTime()}</span></div>
      <form id="final-accusation-form" class="final-accusation-form">
        <label><span>1 · Who committed the murders?</span><select name="culprit" required><option value="">Select the principal culprit…</option>${optionHtml(FINAL_CHOICES.culprits)}</select></label>
        <label><span>2 · Who was the accomplice?</span><select name="accomplice" required><option value="">Select an accomplice…</option>${optionHtml(FINAL_CHOICES.accomplices)}</select></label>
        <label><span>3 · What was the central motive?</span><select name="motive" required><option value="">Select the motive…</option>${optionHtml(FINAL_CHOICES.motives)}</select></label>
        <p class="accusation-warning">Your conclusion will be judged against the deductions you established. A guess may identify a name, but it cannot replace proof.</p>
        <div class="accusation-actions"><button type="button" class="secondary-button" data-action="back-to-deduction">Review deduction board</button><button type="submit" class="primary-button">Present the accusation <span>→</span></button></div>
      </form>
    </div>
  </main>`;
}

function renderArrival() {
  return `
    <main class="arrival-screen${reduceMotionClass()}">
      <div class="arrival-art"></div>
      <div class="arrival-copy">
        <p class="eyebrow">THE JOURNEY OUTSIDE CALCUTTA</p>
        <div class="bengali-mark small-mark">গোলাপ কলোনি</div>
        <h1>Beyond the city,<br/><em>the colony awaits.</em></h1>
        <div class="ornament-line"><span></span><i>❖</i><span></span></div>
        <p>After a short journey from Calcutta, Byomkesh and Ajit arrive at Nishanath Sen’s horticultural estate. The place is quiet, carefully kept, and home to a collection of people whose lives have taken unusual turns.</p>
        <p class="chapter-end-note">The map marks the places open to investigation. Residents may be found in different parts of the estate.</p>
        <div class="chapter-end-stamp">GOLAP COLONY · FIRST VISIT</div>
        <button class="primary-button" data-action="enter-colony-map">Explore the estate <span>→</span></button>
      </div>
    </main>`;
}

function renderMap() {
  const majorLocations = Object.values(locations);
  const markerHtml = majorLocations.map((location) => {
    const locked = isLocationLocked(location);
    const visited = save.visitedLocations.includes(location.id);
    const residents = currentResidentsAtLocation(location.id);
    const residentHint = residents.length ? `${residents.length} resident(s) here now` : 'No resident currently here';
    return `<button class="map-marker ${locked ? 'is-locked' : ''} ${visited ? 'is-visited' : ''}" style="left:${location.mapPosition.left}%;top:${location.mapPosition.top}%" data-action="${locked ? 'locked-location' : 'location'}" data-id="${location.id}" aria-label="${escapeHtml(location.name)}${locked ? ', not yet accessible' : ', open location'}. ${residentHint}." title="${escapeHtml(location.name)} · ${residentHint}">
      <span class="marker-pin" aria-hidden="true">${locked ? icon('lock', 14) : locationIcon(location.id)}</span><span class="marker-label">${escapeHtml(location.name)}</span><span class="marker-resident-count">${locked ? 'Locked' : residents.length ? `${residents.length} here now` : 'Visit'}</span>
    </button>`;
  }).join('');
  const listHtml = majorLocations.map((location) => {
    const locked = isLocationLocked(location);
    const residents = currentResidentsAtLocation(location.id);
    const names = residents.map((id) => characters[id]?.name).filter(Boolean).join(' · ');
    return `<button class="map-list-item ${locked ? 'is-locked' : ''}" data-action="${locked ? 'locked-location' : 'location'}" data-id="${location.id}" ${locked ? 'aria-disabled="true"' : ''} title="${escapeHtml(location.name)}">
      <span class="map-list-icon" aria-hidden="true">${locked ? icon('lock', 18) : locationIcon(location.id)}</span><span class="map-list-copy"><strong>${escapeHtml(location.name)}</strong><small>${escapeHtml(names || (locked ? 'Not yet accessible' : 'No resident here at this hour'))}</small></span><span class="map-list-arrow">${locked ? 'Locked' : 'Enter ' + icon('arrow', 14)}</span>
    </button>`;
  }).join('');
  const residentScheduleHtml = Object.keys(characters).map((characterId) => {
    const person = characters[characterId];
    const place = getCharacterScene(characterId, save.dayNumber, save.timeMinutes, locations, save);
    const parentPlace = place ? locations[place.locationId] : null;
    const nestedPlace = place?.subPlaceId ? (parentPlace?.subPlaces || []).find((item) => item.id === place.subPlaceId) : null;
    const placeName = nestedPlace?.name || parentPlace?.name || 'Not currently available';
    const portrait = characterPortraits[characterId];
    return `<div class="schedule-person"><span class="schedule-portrait">${portrait ? `<img src="${asset(portrait)}" alt=""/>` : icon('people',15)}</span><span class="schedule-person-name">${escapeHtml(person.name)}</span><span class="schedule-person-place">${escapeHtml(placeName)}</span></div>`;
  }).join('');
  return `
    <main class="estate-map-screen time-${getTimePhase()}${reduceMotionClass()}">
      <header class="world-header">
        <div class="world-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
        <div class="world-actions">${renderDayClock()}
          <button class="world-action" data-action="diary" aria-label="Open diary" title="Ajit’s Diary">${icon('diary', 21)}<small>Diary</small></button>
          <button class="world-action" data-action="evidence" aria-label="Open evidence satchel" title="Evidence Satchel">${icon('evidence', 21)}<small>Evidence</small></button>
          <button class="world-action" data-action="deduction" aria-label="Open deduction board" title="Deduction Board">${icon('deduction', 21)}<small>Deduce</small></button>
          <button class="world-action" data-action="settings" aria-label="Open settings" title="Settings">${icon('settings', 21)}<small>Settings</small></button>
          <button class="world-action" data-action="return-menu" aria-label="Return to title menu" title="Title Menu">${icon('home', 21)}<small>Menu</small></button>
        </div>
      </header>
      <section class="map-heading"><p class="eyebrow">THE ESTATE · ${formatCaseDate().toUpperCase()} · DAY ${save.dayNumber} OF ${MAX_INVESTIGATION_DAYS}</p><h1>Golap Colony</h1><p>Residents follow their daily routines. Check the clock before travelling: the investigation pauses at six in the evening.</p></section>
      <section class="estate-map-layout">
        <div class="estate-map-frame">
          <img src="${asset('estate-map.webp')}" alt="Hand-painted map of Golap Colony with bungalow, nursery, laboratory, animal shed, pond and entrance." />
          ${markerHtml}
          <div class="map-compass"><span>N</span><b>✦</b></div>
          <div class="map-caption">NISHANATH SEN’S HORTICULTURAL ESTATE</div>
        </div>
        <aside class="map-places-panel">
          <div class="places-heading"><span class="tiny-seal">${icon('map',18)}</span><div><p class="eyebrow">FIELD DIRECTORY</p><h2>Places to visit</h2></div></div>
          <div class="map-list">${listHtml}</div>
          <div class="resident-schedule-panel"><div class="schedule-panel-heading">${icon('people',16)} Residents · ${formatGameTime()}</div>${residentScheduleHtml}</div>
          <div class="map-legend"><span><i class="legend-dot visited"></i> Visited</span><span><i class="legend-dot"></i> Open to visit</span><span><i class="legend-dot locked"></i> Not yet open</span></div>
          <p class="map-key-explain"><strong>Map key:</strong> Green means visited; cream means available; faded with a lock means not yet open. Resident counts update with the time of day.</p>
          <div class="schedule-explainer"><strong>${icon('clock',16)} Daily routine</strong><p>Most residents change places during the day. Travel takes 5 minutes; a question takes 3 minutes; a first examination takes 2 minutes; entering a new room takes 2 minutes; writing a field note takes 1 minute.</p></div>
        </aside>
      </section>
      <footer class="world-footer"><span>AJIT’S FIELD NOTE</span><p>“A place may be empty now and occupied an hour later. We should pay attention to the clock.”</p><button class="text-button" data-action="hint">${icon('hint',15)} Need a hint?</button></footer>
    </main>`;
}

function renderLocation() {
  const parent = locations[state.currentLocation];
  const location = getCurrentScene();
  if (!parent || !location) return '';
  const isSubPlace = Boolean(state.currentSubPlace);
  const residentsHere = currentResidents(state.currentLocation, state.currentSubPlace);
  const npcCards = residentsHere.map((characterId) => {
    const person = characters[characterId];
    if (!person) return '';
    const portrait = characterPortraits[characterId];
    return `<button class="npc-card" data-action="npc" data-id="${characterId}" title="Speak with ${escapeHtml(person.name)}">
      <span class="npc-avatar has-portrait">${portrait ? `<img src="${asset(portrait)}" alt="Portrait of ${escapeHtml(person.name)}"/>` : escapeHtml(person.initials)}</span>
      <span class="npc-card-copy"><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.role)}</small><small class="resident-time-label">Here now · ${formatGameTime()}</small></span><span class="npc-chat-mark">Talk ${icon('arrow',13)}</span>
    </button>`;
  }).join('');
  const visibleObjects = (location.objects || []).filter(isObjectUnlocked);
  const hotspots = visibleObjects.map((object) => {
    const found = save.discoveredClues.includes(object.id);
    return `<button class="scene-hotspot ${found ? 'is-found' : ''}" style="left:${object.x}%;top:${object.y}%" data-action="inspect" data-id="${object.id}" aria-label="Examine an object: ${escapeHtml(object.title)}"><span aria-hidden="true">${found ? icon('evidence',16) : icon('search',16)}</span><small>${found ? 'Recorded' : 'Examine · 2m'}</small></button>`;
  }).join('');
  const connectedCount = (parent.connections || []).filter((id) => locations[id] && !isLocationLocked(locations[id])).length;
  const unlockedSubPlaces = getUnlockedSubPlaces(parent.id);
  const subPlaceHtml = unlockedSubPlaces.map((place) => `
    <button class="subplace-card" data-action="subplace" data-id="${place.id}" title="Enter ${escapeHtml(place.name)}">
      <span class="subplace-mark">↳</span><span><strong>${escapeHtml(place.name)}</strong><small>${escapeHtml(place.subtitle)}</small></span><b>Explore →</b>
    </button>`).join('');
  return `
    <main class="location-screen time-${getTimePhase()}${reduceMotionClass()}">
      <div class="location-art" style="background-image:url('${asset(location.image)}')"></div>
      <div class="location-vignette"></div>
      <header class="world-header location-header">
        <div class="world-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
        <div class="world-actions">
          ${renderDayClock()}
          <button class="world-action" data-action="map" aria-label="Open colony map" title="Colony Map">${icon('map',21)}<small>Map</small></button>
          <button class="world-action" data-action="diary" aria-label="Open diary" title="Ajit’s Diary">${icon('diary',21)}<small>Diary</small></button>
          <button class="world-action" data-action="evidence" aria-label="Open evidence satchel" title="Evidence Satchel">${icon('evidence',21)}<small>Evidence</small></button>
          <button class="world-action" data-action="deduction" aria-label="Open deduction board" title="Deduction Board">${icon('deduction',21)}<small>Deduce</small></button>
          <button class="world-action" data-action="hint" aria-label="Ask Ajit for a hint" title="Ajit’s Hint">${icon('hint',21)}<small>Hint</small></button>
        </div>
      </header>
      <div class="location-title"><span class="title-rule"></span><div><p class="eyebrow">${isSubPlace ? escapeHtml(parent.name.toUpperCase()) + ' · SIDE AREA' : 'GOLAP COLONY'}</p><h1>${escapeHtml(location.name)}</h1><p>${escapeHtml(location.subtitle || parent.subtitle)}</p></div><span class="title-rule"></span></div>
      ${hotspots}
      ${isSubPlace
        ? `<button class="scene-arrow scene-arrow-left subplace-return" data-action="return-parent" aria-label="Return to ${escapeHtml(parent.name)}" title="Return to ${escapeHtml(parent.name)}">↩</button>`
        : `<button class="scene-arrow scene-arrow-left" data-action="move-location" data-direction="prev" aria-label="Previous connected location" title="Previous connected place">‹</button><button class="scene-arrow scene-arrow-right" data-action="move-location" data-direction="next" aria-label="Next connected location" title="Next connected place">›</button>`}
      <section class="location-bottom">
        <div class="location-description"><span class="tiny-seal">✦</span><p>${escapeHtml(location.description)}</p></div>
        <div class="exploration-key"><span><b>${icon('evidence',14)}</b> Examine · 2 min</span><span><b>✓</b> Recorded</span><span><b>${icon('people',14)}</b> Talk · 3 min / question</span><span><b>${icon('map',14)}</b> Travel · 5 min</span><span><b>${icon('home',14)}</b> New room · 2 min</span><span><b>${icon('note',14)}</b> Field note · 1 min</span></div>
        ${subPlaceHtml ? `<div class="subplace-dock"><div class="dock-heading"><span>FURTHER ROOMS & CORNERS REVEALED</span><small>${unlockedSubPlaces.length} open to explore</small></div><div class="subplace-list">${subPlaceHtml}</div></div>` : ''}
        <div class="people-dock"><div class="dock-heading"><span>PEOPLE HERE</span><small>${residentsHere.length} present at ${formatGameTime()}</small></div><div class="npc-list">${npcCards || '<p class="no-people">No one is present at this hour. Check the estate map and return when their routine brings them here.</p>'}</div></div>
        <div class="location-bottom-actions"><span>${connectedCount} connected places · ${isSubPlace ? 'inside a newly opened area' : 'use the arrows to travel'}</span><button class="text-button" data-action="${isSubPlace ? 'return-parent' : 'map'}">${isSubPlace ? 'Return to main location ↗' : 'Open estate map ↗'}</button></div>
      </section>
    </main>`;
}

function renderInterviewModal() {
  const person = characters[state.interviewCharacter];
  if (!person) return '';
  const scene = getCurrentScene();
  const messages = state.interviewMessages.map((message) => `<article class="chat-message ${message.speaker === 'Byomkesh' ? 'is-player' : 'is-resident'}${message.emotion ? ` is-${escapeHtml(message.emotion)}` : ''}"><span>${escapeHtml(message.speaker === 'Byomkesh' ? 'Byomkesh asks' : person.name)}</span>${message.stageDirection ? `<em class="dialogue-stage-direction">${escapeHtml(message.stageDirection)}</em>` : ''}<p>${escapeHtml(message.text)}</p></article>`).join('');
  const suggestionSets = {
    nishanath: ['What exactly was thrown into the compound?', 'When did it first happen?', 'You mentioned Sunayana. Why do you suspect her?'],
    bijoy: ['How does a usual morning in the nursery go?', 'Has your uncle been worried for long?', 'Do the residents get along?'],
    mukul: ['Who do you see most often during the day?', 'Have you noticed anyone behaving differently?', 'Did you hear anything unusual at night?'],
    panugopal: ['Can you show me where you heard it?', 'Was it during the day or at night?', 'Was anyone else nearby?'],
    brajadas: ['What work takes you around the estate?', 'When do you usually visit the animal shed?', 'Have you seen anyone near the bungalow at night?'],
    nepal: ['What sort of work do you do in the laboratory?', 'How are your records arranged?', 'Have you disagreed with Nishanath recently?'],
    'dr-das': ['When do you usually play the sitar?', 'Do you practise every evening?', 'How long have you lived in the colony?'],
    banalakshmi: ['What work are you doing today?', 'How long have you been at the colony?', 'Did you know Sunayana?']
  };
  const suggestions = suggestionSets[state.interviewCharacter] || ['How long have you lived here?', 'What do you usually do during the day?', 'Have you noticed anything unusual?'];
  return `<div class="modal-backdrop interview-backdrop" data-action="modal-backdrop"><section class="interview-card" role="dialog" aria-modal="true" aria-label="Speak with ${escapeHtml(person.name)}">
    <div class="interview-top"><div class="interview-avatar character-model">${characterPortraits[state.interviewCharacter] ? `<img src="${asset(characterPortraits[state.interviewCharacter])}" alt="Portrait of ${escapeHtml(person.name)}"/>` : escapeHtml(person.initials)}</div><div><p class="eyebrow">${escapeHtml(scene?.name || 'GOLAP COLONY').toUpperCase()} · A PRIVATE WORD</p><h2>${escapeHtml(person.name)}</h2><small>${escapeHtml(person.role)}</small><small class="interview-time-cost">Opening a conversation is free. Each question uses 3 minutes of the day.</small><span class="ai-mode-label">${state.aiStatus ? (state.aiStatus.enabled ? `AI dialogue · ${escapeHtml(state.aiStatus.model)}` : 'Built-in dialogue') : 'Checking dialogue mode…'}</span></div><button class="modal-close" data-action="close-modal" aria-label="Close conversation">×</button></div>
    <div class="interview-history" aria-live="polite">${messages}</div>
    <div class="suggestion-row"><span class="suggestion-label">You might ask</span>${suggestions.map((text) => `<button class="suggestion-chip" data-action="interview-suggestion" data-question="${escapeHtml(text)}">${escapeHtml(text)}</button>`).join('')}</div>
    <form class="interview-form" id="npc-question-form"><input id="npc-question" name="question" autocomplete="off" placeholder="Ask in English or বাংলা…" aria-label="Type your question in English or Bengali"/><button class="send-question" type="submit" aria-label="Ask question">↗</button></form>
    <div class="interview-bottom-help"><p class="interview-footnote">Ajit is keeping the important details. Add your own thought to the diary when something catches your attention.</p><button class="secondary-button note-from-interview" data-action="note-interview">Write in Ajit’s Diary ↗</button></div>
  </section></div>`;
}

function renderModal() {
  if (!state.modal) return '';
  let title = '';
  let content = '';

  if (state.modal === 'diary') {
    title = 'Ajit’s Diary';
    const notesHtml = save.notes.length
      ? `<div class="diary-list">${save.notes.map((note, index) => `<article class="diary-entry"><div class="diary-entry-top"><span>NOTE ${String(index + 1).padStart(2, '0')}</span><time>${escapeHtml(note.date)}</time></div><h3>${escapeHtml(note.label)}</h3><p>${escapeHtml(note.text)}</p></article>`).join('')}</div>`
      : `<div class="empty-diary"><div class="empty-diary-icon">${icon('diary',26)}</div><h3>The notebook is still empty.</h3><p>As the investigation begins, important observations and statements will be recorded here.</p></div>`;
    const leadStatus = save.heardLeads.length
      ? `<div class="lead-status-list">${save.heardLeads.map((leadId) => { const lead = investigationLeads[leadId]; const recorded = save.recordedLeads.includes(leadId); return lead ? `<div class="lead-status ${recorded ? 'is-recorded' : ''}"><span>${recorded ? '✓' : '…'}</span><div><strong>${recorded ? 'Field insight recorded' : 'Conversation detail to consider'}</strong><small>${recorded ? escapeHtml(lead.title) : 'You heard something worth thinking about. Write your own note to preserve it.'}</small></div></div>` : ''; }).join('')}</div>`
      : `<p class="diary-prompt-note">As you question residents, note what their answers suggest. A conversation alone will not open every part of the estate.</p>`;
    const deductionSummary = save.completedDeductions.length
      ? `<section class="diary-deduction-summary"><div><p class="eyebrow">REASONING PROGRESS</p><strong>${save.completedDeductions.length} of ${DEDUCTION_RULES.length} deductions established</strong></div><button class="secondary-button" data-action="deduction">Open Deduction Board ↗</button></section>`
      : `<section class="diary-deduction-summary"><div><p class="eyebrow">REASONING DESK</p><strong>Connect observations when you are ready.</strong></div><button class="secondary-button" data-action="deduction">Open Deduction Board ↗</button></section>`;
    content = `<div class="diary-composition"><section class="field-note-form"><p class="eyebrow">YOUR OWN FIELD NOTES</p><h3>What did you make of the conversation?</h3><p>Write what you think the conversation suggests. You may use English, বাংলা or both. The notebook compares your note with what Byomkesh has heard; a careful observation may open a new corner of this place.</p><form id="field-note-form"><textarea id="field-note-input" rows="3" placeholder="Write in English, বাংলা or a mix…" aria-label="Write your own field note in English or Bengali"></textarea><button class="primary-button compact-button" type="submit">Record field note <span>↗</span></button></form></section>${leadStatus}${deductionSummary}<div class="diary-section-label">RECORDED NOTES & STATEMENTS</div>${notesHtml}</div>`;
  } else if (state.modal === 'settings') {
    title = 'Settings';
    content = `
      <div class="settings-list">
        <label class="setting-row"><span><strong>Reading size</strong><small>Adjust the size of story text.</small></span><select id="text-size"><option value="0.94" ${save.textScale === 0.94 ? 'selected' : ''}>Small</option><option value="1" ${save.textScale === 1 ? 'selected' : ''}>Standard</option><option value="1.08" ${save.textScale === 1.08 ? 'selected' : ''}>Large</option><option value="1.16" ${save.textScale === 1.16 ? 'selected' : ''}>Extra large</option></select></label>
        <label class="setting-row"><span><strong>Reduce motion</strong><small>Reduce animated transitions and movement.</small></span><input id="reduce-motion" type="checkbox" ${save.reduceMotion ? 'checked' : ''}/></label>
        <section class="ai-provider-card"><div class="ai-provider-dot"></div><div><strong class="ai-provider-name">Checking dialogue service…</strong><small class="ai-provider-message">The API key is stored locally on the Node server, never in browser code.</small></div></section>
        <p class="ai-setup-note">To enable live character conversations, copy <code>.env.example</code> to <code>.env</code> and add your Gemini API key as <code>GEMINI_API_KEY</code>. Restart the local server afterwards. No key is required for offline play.</p>
        <div class="setting-row"><span><strong>Progress</strong><small>Reset the introduction and diary notes.</small></span><button class="danger-button" data-action="reset-progress">Reset</button></div>
      </div>`;
  } else if (state.modal === 'evidence') {
    title = 'Evidence Satchel';
    const collected = getDiscoveredEvidence();
    content = collected.length ? `<p class="modal-intro-note">Select an observation to reopen its field record. A symbol alone is never the whole clue.</p><div class="evidence-grid">${collected.map((item) => `<button class="evidence-card" data-action="inspect-evidence" data-id="${item.id}" aria-label="Open evidence record: ${escapeHtml(item.title)}"><span class="evidence-seal" aria-hidden="true">${icon('evidence',20)}</span><div><h3>${escapeHtml(item.title)}</h3><small>${escapeHtml(item.location)} · Recorded observation</small><p>${escapeHtml(item.description)}</p><strong class="evidence-open-label">Open field record →</strong></div></button>`).join('')}</div><button class="secondary-button" data-action="deduction">Open Deduction Board ↗</button>` : `<div class="empty-diary"><div class="empty-diary-icon">${icon('evidence',26)}</div><h3>No observations recorded yet.</h3><p>Visit a place and use the small “Examine” markers to inspect details. Your findings will be listed here.</p></div>`;
  } else if (state.modal === 'hint') {
    title = 'A Thought from Ajit';
    const hint = hintByLocation[state.currentLocation] || 'Look around carefully and speak to the people who are available.';
    content = `<div class="hint-content"><span class="hint-seal">✦</span><p>${escapeHtml(hint)}</p><small>Hints suggest a line of inquiry; they do not reveal the solution.</small></div>`;
  } else if (state.modal === 'inspection') {
    title = state.activeInspection?.title || 'Observation';
    content = `<div class="inspection-content"><div class="inspection-type">OBJECT EXAMINATION · ${escapeHtml(state.activeInspection?.sceneName || locations[state.currentLocation]?.name || 'FIELD NOTE')}</div><span class="inspection-icon" aria-hidden="true">${icon('search',22)}</span><p>${escapeHtml(state.activeInspection?.description || '')}</p><div class="saved-note">✓ Observation recorded in Ajit’s Diary and Evidence Satchel.</div><p class="inspection-guidance">This is an observation, not a conclusion. Compare it with what people have told you.</p></div>`;
  } else if (state.modal === 'interview') {
    return renderInterviewModal();
  } else if (state.modal === 'exit') {
    title = 'Leave the investigation?';
    content = `<div class="empty-diary"><div class="empty-diary-icon">☙</div><h3>The case will wait.</h3><p>Browsers do not allow a webpage to close its own tab reliably. You can close this tab when you are ready.</p></div>`;
  }

  return `
    <div class="modal-backdrop" data-action="modal-backdrop">
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-top"><div><p class="eyebrow">SATYANWESHI · THE CHIRIYAKHANA CASE</p><h2 id="modal-title">${title}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div>
        <div class="modal-content">${content}</div>
        <div class="modal-bottom"><span class="modal-flourish">✦</span><button class="secondary-button modal-done" data-action="close-modal">Close</button></div>
      </section>
    </div>`;
}

function renderToast() {
  return state.toast ? `<div class="toast" role="status">✦ ${escapeHtml(state.toast)}</div>` : '';
}

function render() {
  document.documentElement.style.setProperty('--reading-scale', String(save.textScale));
  const views = {
    menu: renderMenu,
    intro: renderIntro,
    'story-teaser': renderStoryTeaser,
    prologue: renderPrologue,
    'chapter-end': renderChapterEnd,
    arrival: renderArrival,
    map: renderMap,
    location: renderLocation,
    'day-end': renderDayEnd,
    'bad-ending': renderBadEnding,
    deduction: renderDeductionBoard,
    accusation: renderAccusationScreen,
    'good-ending': renderGoodEnding,
    'neutral-ending': renderNeutralEnding,
    'bad-accusation-ending': renderBadAccusationEnding
  };
  app.innerHTML = `${(views[state.screen] || renderMenu)()}${renderModal()}${renderToast()}`;
  bindActions();
}

function bindActions(root = app) {
  const actionElements = [];
  if (root.matches?.('[data-action]')) actionElements.push(root);
  actionElements.push(...root.querySelectorAll('[data-action]'));
  actionElements.forEach((element) => {
    element.addEventListener('click', (event) => {
      const action = element.dataset.action;
      const id = element.dataset.id;
      if (action === 'start') startGame();
      if (action === 'diary') openDiary();
      if (action === 'note-interview') openDiaryFromInterview();
      if (action === 'settings') openModal('settings');
      if (action === 'exit') openModal('exit');
      if (action === 'close-modal') closeModal();
      if (action === 'modal-backdrop' && event.target === element) closeModal();
      if (action === 'intro-next') nextIntro();
      if (action === 'intro-prev') previousIntro();
      if (action === 'skip-intro') skipIntro();
      if (action === 'story-teaser-next') nextStoryTeaser();
      if (action === 'skip-story-teaser') skipStoryTeaser();
      if (action === 'prologue-next') nextPrologue();
      if (action === 'question') chooseQuestion(id);
      if (action === 'back-questions') { state.activeQuestion = 'questions'; updatePrologueDialogue(); }
      if (action === 'accept-case') acceptCase();
      if (action === 'return-menu') { state.screen = 'menu'; render(); }
      if (action === 'reset-progress') resetProgress();
      if (action === 'next-day') beginNextDay();
      if (action === 'restart-investigation') restartInvestigation();
      if (action === 'arrive-colony') arriveAtColony();
      if (action === 'enter-colony-map') enterColonyMap();
      if (action === 'location') openLocation(id);
      if (action === 'subplace') openSubPlace(id);
      if (action === 'return-parent') returnToParentPlace();
      if (action === 'inspect-evidence') openEvidenceDetail(id);
      if (action === 'locked-location') showToast(locations[id]?.lockReason || 'This location is not available yet.');
      if (action === 'map') { state.modal = null; state.currentSubPlace = null; state.screen = 'map'; render(); }
      if (action === 'move-location') moveLocation(element.dataset.direction);
      if (action === 'npc') openInterview(id);
      if (action === 'inspect') inspectObject(id);
      if (action === 'evidence') openEvidence();
      if (action === 'hint') openHint();
      if (action === 'interview-suggestion') sendInterviewQuestion(element.dataset.question);
      if (action === 'deduction') openDeductionBoard();
      if (action === 'return-investigation') returnToInvestigation();
      if (action === 'select-deduction-evidence') selectDeductionEvidence(id);
      if (action === 'link-deduction') linkSelectedEvidence();
      if (action === 'clear-deduction-selection') { state.selectedDeductionEvidence = []; render(); }
      if (action === 'start-envelope-test') startEnvelopeTest();
      if (action === 'final-accusation') openFinalAccusation();
      if (action === 'back-to-deduction') { state.screen = 'deduction'; render(); }

    });
  });

  const interviewForm = root.querySelector('#npc-question-form');
  if (interviewForm) interviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = root.querySelector('#npc-question');
    const question = input?.value || '';
    if (question.trim()) sendInterviewQuestion(question);
  });

  const fieldNoteForm = root.querySelector('#field-note-form');
  if (fieldNoteForm) fieldNoteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    recordFieldNote(root.querySelector('#field-note-input')?.value || '');
  });

  const accusationForm = root.querySelector('#final-accusation-form');
  if (accusationForm) accusationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(accusationForm);
    submitFinalAccusation({ culprit: formData.get('culprit'), accomplice: formData.get('accomplice'), motive: formData.get('motive') });
  });

  const textSize = root.querySelector('#text-size');
  if (textSize) textSize.addEventListener('change', (event) => updateTextScale(event.target.value));
  const reduceMotion = root.querySelector('#reduce-motion');
  if (reduceMotion) reduceMotion.addEventListener('change', (event) => toggleMotion(event.target.checked));
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modal) {
    closeModal();
    return;
  }
  if (state.modal) return;
  if (state.screen === 'intro') {
    if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      nextIntro();
    } else if (event.key === 'ArrowLeft') {
      previousIntro();
    }
  } else if (state.screen === 'location' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    event.preventDefault();
    moveLocation(event.key === 'ArrowRight' ? 'next' : 'prev');
  } else if (state.screen === 'story-teaser' && (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'Enter')) {
    const active = document.activeElement;
    if (active && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) return;
    event.preventDefault();
    nextStoryTeaser();
  } else if (state.screen === 'prologue' && (event.key === ' ' || event.key === 'Enter')) {
    const active = document.activeElement;
    if (active && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) return;
    if (state.activeQuestion === null || state.activeQuestion === 'questions') nextPrologue();
  }
});

loadAIStatus();
render();
