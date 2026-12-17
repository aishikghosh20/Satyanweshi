import { introSlides, storyTeaserSlides, prologueLines, clientQuestions } from './story.js';
import { locations, characters, locationOrder, hintByLocation, investigationLeads } from './world.js';
import { characterPortraits, getCharactersAtScene, getCharactersAtLocation, getCharacterScene } from './cast.js';
import { icon, locationIcon } from './icons.js';

const STORAGE_KEY = 'satyanweshi-phase3-save-v4';
const LEGACY_STORAGE_KEYS = ['satyanweshi-phase3-save-v3', 'satyanweshi-phase2-save-v2', 'satyanweshi-phase1-save-v1'];
const DAY_START = 8 * 60;
const DAY_END = 18 * 60;
const MAX_INVESTIGATION_DAYS = 3;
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
  heardLeads: [],
  recordedLeads: [],
  playerNotes: [],
  dayNumber: 1,
  timeMinutes: DAY_START,
  clockStarted: false,
  ending: null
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
      heardLeads: Array.isArray(saved.heardLeads) ? saved.heardLeads : [],
      recordedLeads: Array.isArray(saved.recordedLeads) ? saved.recordedLeads : [],
      playerNotes: Array.isArray(saved.playerNotes) ? saved.playerNotes : [],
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
  screen: save.ending === 'bad-deadline' ? 'bad-ending' : (save.clockStarted && save.timeMinutes >= DAY_END ? 'day-end' : 'menu'),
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
  returnModal: null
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

function isLeadRecorded(leadId) {
  return save.heardLeads.includes(leadId) && save.recordedLeads.includes(leadId);
}

function evaluateFieldNotes() {
  const noteWordSets = save.playerNotes.map((note) => new Set(note.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean)));
  const newlyRecorded = [];
  Object.values(investigationLeads).forEach((lead) => {
    if (!save.heardLeads.includes(lead.id) || save.recordedLeads.includes(lead.id)) return;
    const hasAReasonedNote = noteWordSets.some((words) => lead.noteTokens.filter((token) => words.has(token.toLowerCase())).length >= lead.minTokens);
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
  save.playerNotes.push(trimmed);
  addNote(trimmed, 'Your field note');
  const newLeads = evaluateFieldNotes();
  persist();
  if (!spendTime(10, 'Writing a field note')) return;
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
}

function openModal(type) {
  state.returnModal = null;
  state.modal = type;
  mountCurrentModal();
}

function closeModal() {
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
    notes: [], answeredQuestions: [], visitedLocations: [], discoveredClues: [], interviews: [],
    heardLeads: [], recordedLeads: [], playerNotes: [], dayNumber: 1, timeMinutes: DAY_START,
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
        <div class="menu-credit">A hand-illustrated detective adventure <span>·</span> Phase 03</div>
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
          <p class="mobile-footnote">A hand-illustrated detective adventure · Phase 03</p>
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
  if (isTravelling && !spendTime(20, `Travelling to ${location.name}`)) return;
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
  if (!spendTime(15, `Entering ${place.name}`)) return;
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
  const character = characters[characterId];
  const scene = getCurrentScene();
  if (!character || !scene || !currentResidents(state.currentLocation, state.currentSubPlace).includes(characterId)) {
    showToast('This resident is no longer here. Check the time and visit their usual places.');
    return;
  }
  if (!spendTime(5, `Beginning a conversation with ${character.name}`)) return;
  if (!currentResidents(state.currentLocation, state.currentSubPlace).includes(characterId)) {
    showToast(`${character.name} has just left. Check the map for their next stop.`);
    return;
  }
  state.interviewCharacter = characterId;
  state.interviewMessages = [{ speaker: character.name, text: character.greeting }];
  state.modal = 'interview';
  refreshVisibleClock();
  app.querySelector('.interview-backdrop')?.remove();
  app.insertAdjacentHTML('beforeend', renderInterviewModal());
  const overlay = app.querySelector('.interview-backdrop');
  if (overlay) bindActions(overlay);
}

function matchConversationTopic(character, question) {
  const normalised = String(question || '').toLocaleLowerCase().replace(/[^a-z0-9\s-]/g, ' ');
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
      } else if (tokens.has(needle)) {
        score += needle.length <= 3 ? 1 : 2;
      }
    }
    if (score > bestScore) { best = topic; bestScore = score; }
  }
  return best;
}

function generateLocalResponse(character, question) {
  const topic = matchConversationTopic(character, question);
  if (!topic) return character.fallback;
  const priorReplies = state.interviewMessages.filter((message) => message.speaker === character.name).length;
  const responses = Array.isArray(topic.responses) ? topic.responses : [topic.response].filter(Boolean);
  if (!responses.length) return character.fallback;
  return responses[Math.min(Math.max(0, priorReplies - 1), responses.length - 1)];
}

function appendInterviewMessage(speaker, text) {
  const history = app.querySelector('.interview-history');
  if (!history) return;
  const article = document.createElement('article');
  article.className = `chat-message ${speaker === 'Byomkesh' ? 'is-player' : ''}`;
  const name = document.createElement('span');
  name.textContent = speaker;
  const body = document.createElement('p');
  body.textContent = text;
  article.append(name, body);
  history.append(article);
  history.scrollTop = history.scrollHeight;
}

function refreshVisibleClock() {
  const existingClock = app.querySelector('.day-clock');
  if (existingClock) existingClock.outerHTML = renderDayClock();
}

function sendInterviewQuestion(question) {
  const character = characters[state.interviewCharacter];
  const trimmed = String(question || '').trim();
  if (!character || !trimmed) return;
  const matchedTopic = matchConversationTopic(character, trimmed);
  const response = generateLocalResponse(character, trimmed);
  const activeScene = getCurrentScene();
  state.interviewMessages.push({ speaker: 'Byomkesh', text: trimmed });
  state.interviewMessages.push({ speaker: character.name, text: response });
  appendInterviewMessage('Byomkesh', trimmed);
  appendInterviewMessage(character.name, response);
  if (matchedTopic?.lead && !save.heardLeads.includes(matchedTopic.lead)) {
    save.heardLeads.push(matchedTopic.lead);
  }
  save.interviews.push({ character: character.name, question: trimmed, response, location: activeScene?.name || locations[state.currentLocation].name, date: formatCaseDate() });
  addNote(`${character.name}: “${response}”`, `Statement · ${activeScene?.name || locations[state.currentLocation].name}`);
  const newLeads = evaluateFieldNotes();
  persist();
  if (!spendTime(15, `Questioning ${character.name}`)) return;
  refreshVisibleClock();
  if (!currentResidents(state.currentLocation, state.currentSubPlace).includes(state.interviewCharacter)) {
    state.modal = null;
    state.interviewCharacter = null;
    app.querySelector('.interview-backdrop')?.remove();
    showToast(`${character.name} has moved on. Check the map to find where they went.`);
    return;
  }
  const input = app.querySelector('#npc-question');
  if (input) { input.value = ''; input.focus(); }
  if (newLeads.length) showToast(newLeads[0].unlockMessage);
}

function inspectObject(objectId) {
  const scene = getCurrentScene();
  const object = scene?.objects?.find((item) => item.id === objectId);
  if (!object || (object.unlockLead && !isLeadRecorded(object.unlockLead))) return;
  state.activeInspection = { ...object, sceneName: scene.name };
  state.returnModal = null;
  state.modal = 'inspection';
  const isNewObservation = !save.discoveredClues.includes(object.id);
  if (isNewObservation) {
    save.discoveredClues.push(object.id);
    addNote(object.note, 'Observation · ' + scene.name);
    persist();
    if (!spendTime(10, `Examining ${object.title}`)) return;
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
  if (!spendTime(5, 'Considering Ajit’s hint')) return;
  state.modal = 'hint';
  mountCurrentModal();
}

function beginNextDay() {
  if (save.dayNumber >= MAX_INVESTIGATION_DAYS) return;
  save.dayNumber += 1;
  save.timeMinutes = DAY_START;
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
          <div class="schedule-explainer"><strong>${icon('clock',16)} Daily routine</strong><p>Most residents change places during the day. Travel takes 20 minutes; questioning takes 15 minutes; a first examination takes 10 minutes.</p></div>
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
  const visibleObjects = (location.objects || []).filter((object) => !object.unlockLead || isLeadRecorded(object.unlockLead));
  const hotspots = visibleObjects.map((object) => {
    const found = save.discoveredClues.includes(object.id);
    return `<button class="scene-hotspot ${found ? 'is-found' : ''}" style="left:${object.x}%;top:${object.y}%" data-action="inspect" data-id="${object.id}" aria-label="Examine an object: ${escapeHtml(object.title)}"><span aria-hidden="true">${found ? icon('evidence',16) : icon('search',16)}</span><small>${found ? 'Recorded' : 'Examine · 10m'}</small></button>`;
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
        <div class="exploration-key"><span><b>${icon('evidence',14)}</b> Examine · 10 min</span><span><b>✓</b> Recorded</span><span><b>${icon('people',14)}</b> Talk · 15 min / question</span><span><b>${icon('map',14)}</b> Travel · 20 min</span></div>
        ${subPlaceHtml ? `<div class="subplace-dock"><div class="dock-heading"><span>FURTHER PLACES REVEALED</span><small>${unlockedSubPlaces.length} newly accessible</small></div><div class="subplace-list">${subPlaceHtml}</div></div>` : ''}
        <div class="people-dock"><div class="dock-heading"><span>PEOPLE HERE</span><small>${residentsHere.length} present at ${formatGameTime()}</small></div><div class="npc-list">${npcCards || '<p class="no-people">No one is present at this hour. Check the estate map and return when their routine brings them here.</p>'}</div></div>
        <div class="location-bottom-actions"><span>${connectedCount} connected places · ${isSubPlace ? 'inside a newly opened area' : 'use the arrows to travel'}</span><button class="text-button" data-action="${isSubPlace ? 'return-parent' : 'map'}">${isSubPlace ? 'Return to main location ↗' : 'Open estate map ↗'}</button></div>
      </section>
    </main>`;
}

function renderInterviewModal() {
  const person = characters[state.interviewCharacter];
  if (!person) return '';
  const scene = getCurrentScene();
  const messages = state.interviewMessages.map((message) => `<article class="chat-message ${message.speaker === 'Byomkesh' ? 'is-player' : 'is-resident'}"><span>${escapeHtml(message.speaker === 'Byomkesh' ? 'Byomkesh asks' : person.name)}</span><p>${escapeHtml(message.text)}</p></article>`).join('');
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
    <div class="interview-top"><div class="interview-avatar character-model">${characterPortraits[state.interviewCharacter] ? `<img src="${asset(characterPortraits[state.interviewCharacter])}" alt="Portrait of ${escapeHtml(person.name)}"/>` : escapeHtml(person.initials)}</div><div><p class="eyebrow">${escapeHtml(scene?.name || 'GOLAP COLONY').toUpperCase()} · A PRIVATE WORD</p><h2>${escapeHtml(person.name)}</h2><small>${escapeHtml(person.role)}</small><small class="interview-time-cost">A few minutes pass as you talk. Each question takes 15 minutes.</small></div><button class="modal-close" data-action="close-modal" aria-label="Close conversation">×</button></div>
    <div class="interview-history" aria-live="polite">${messages}</div>
    <div class="suggestion-row"><span class="suggestion-label">You might ask</span>${suggestions.map((text) => `<button class="suggestion-chip" data-action="interview-suggestion" data-question="${escapeHtml(text)}">${escapeHtml(text)}</button>`).join('')}</div>
    <form class="interview-form" id="npc-question-form"><input id="npc-question" name="question" autocomplete="off" placeholder="Ask ${escapeHtml(person.name.split(' ')[0])} something…" aria-label="Type your question"/><button class="send-question" type="submit" aria-label="Ask question">↗</button></form>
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
    content = `<div class="diary-composition"><section class="field-note-form"><p class="eyebrow">YOUR OWN FIELD NOTES</p><h3>What did you make of the conversation?</h3><p>Write the point in your own words. The notebook will compare it with things Byomkesh has heard, and may reveal somewhere new to investigate.</p><form id="field-note-form"><textarea id="field-note-input" rows="3" placeholder="I think the repeated incidents may be connected to…" aria-label="Write your own field note"></textarea><button class="primary-button compact-button" type="submit">Record field note <span>↗</span></button></form></section>${leadStatus}<div class="diary-section-label">RECORDED NOTES & STATEMENTS</div>${notesHtml}</div>`;
  } else if (state.modal === 'settings') {
    title = 'Settings';
    content = `
      <div class="settings-list">
        <label class="setting-row"><span><strong>Reading size</strong><small>Adjust the size of story text.</small></span><select id="text-size"><option value="0.94" ${save.textScale === 0.94 ? 'selected' : ''}>Small</option><option value="1" ${save.textScale === 1 ? 'selected' : ''}>Standard</option><option value="1.08" ${save.textScale === 1.08 ? 'selected' : ''}>Large</option><option value="1.16" ${save.textScale === 1.16 ? 'selected' : ''}>Extra large</option></select></label>
        <label class="setting-row"><span><strong>Reduce motion</strong><small>Reduce animated transitions and movement.</small></span><input id="reduce-motion" type="checkbox" ${save.reduceMotion ? 'checked' : ''}/></label>
        <div class="setting-row"><span><strong>Progress</strong><small>Reset the introduction and diary notes.</small></span><button class="danger-button" data-action="reset-progress">Reset</button></div>
      </div>`;
  } else if (state.modal === 'evidence') {
    title = 'Evidence Satchel';
    const allItems = Object.values(locations).flatMap((location) => [
      ...(location.objects || []).map((object) => ({ ...object, location: location.name })),
      ...(location.subPlaces || []).flatMap((place) => (place.objects || []).map((object) => ({ ...object, location: place.name })))
    ]);
    const collected = allItems.filter((object) => save.discoveredClues.includes(object.id));
    content = collected.length ? `<p class="modal-intro-note">Select an observation to reopen its field record. A symbol alone is never the whole clue.</p><div class="evidence-grid">${collected.map((item) => `<button class="evidence-card" data-action="inspect-evidence" data-id="${item.id}" aria-label="Open evidence record: ${escapeHtml(item.title)}"><span class="evidence-seal" aria-hidden="true">${icon('evidence',20)}</span><div><h3>${escapeHtml(item.title)}</h3><small>${escapeHtml(item.location)} · Recorded observation</small><p>${escapeHtml(item.description)}</p><strong class="evidence-open-label">Open field record →</strong></div></button>`).join('')}</div>` : `<div class="empty-diary"><div class="empty-diary-icon">${icon('evidence',26)}</div><h3>No observations recorded yet.</h3><p>Visit a place and use the small “Examine” markers to inspect details. Your findings will be listed here.</p></div>`;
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
    'bad-ending': renderBadEnding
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

render();
