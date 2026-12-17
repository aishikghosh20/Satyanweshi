import { introSlides, prologueLines, clientQuestions } from './story.js';
import { locations, characters, locationOrder, hintByLocation } from './world.js';

const STORAGE_KEY = 'satyanweshi-phase1-save-v1';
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
  interviews: []
};

function readSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...defaultSave,
      ...saved,
      notes: Array.isArray(saved.notes) ? saved.notes : [],
      answeredQuestions: Array.isArray(saved.answeredQuestions) ? saved.answeredQuestions : [],
      visitedLocations: Array.isArray(saved.visitedLocations) ? saved.visitedLocations : [],
      discoveredClues: Array.isArray(saved.discoveredClues) ? saved.discoveredClues : [],
      interviews: Array.isArray(saved.interviews) ? saved.interviews : []
    };
  } catch {
    return { ...defaultSave };
  }
}

const save = readSave();
const state = {
  screen: 'menu',
  introIndex: 0,
  prologueIndex: 0,
  activeQuestion: null,
  modal: null,
  toast: '',
  toastTimer: null,
  currentLocation: 'main-gate',
  interviewCharacter: null,
  interviewMessages: [],
  activeInspection: null
};

const reduceMotionClass = () => save.reduceMotion ? ' reduce-motion' : '';
const asset = (name) => `assets/${name}`;
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

function showToast(message) {
  state.toast = message;
  render();
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toast = '';
    render();
  }, 2500);
}

function addNote(note, label = 'Investigator’s note') {
  if (!save.notes.some((item) => item.text === note)) {
    save.notes.push({ text: note, label, date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
    persist();
  }
}

function startGame() {
  if (save.colonyArrived) { state.screen = 'map'; render(); return; }
  if (save.prologueCompleted) { state.screen = 'chapter-end'; render(); return; }
  state.screen = 'intro';
  state.introIndex = 0;
  state.modal = null;
  render();
}

function nextIntro() {
  if (state.introIndex < introSlides.length - 1) {
    state.introIndex += 1;
  } else {
    save.introCompleted = true;
    persist();
    state.screen = 'prologue';
    state.prologueIndex = 0;
    state.activeQuestion = null;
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
  state.screen = 'prologue';
  state.prologueIndex = 0;
  state.activeQuestion = null;
  render();
}

function nextPrologue() {
  if (state.prologueIndex < prologueLines.length - 1) {
    state.prologueIndex += 1;
  } else {
    state.activeQuestion = 'questions';
  }
  render();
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
  render();
}

function acceptCase() {
  addNote('Byomkesh agreed to investigate the incidents at Golap Colony and Nishanath’s suspicion concerning the identity of Sunayana.', 'Case accepted');
  save.prologueCompleted = true;
  persist();
  state.screen = 'chapter-end';
  state.activeQuestion = null;
  render();
}

function openModal(type) {
  state.modal = type;
  render();
}

function closeModal() {
  state.modal = null;
  render();
}

function openDiary() {
  openModal('diary');
}

function updateTextScale(value) {
  save.textScale = Number(value);
  persist();
  document.documentElement.style.setProperty('--reading-scale', String(save.textScale));
  render();
}

function toggleMotion(value) {
  save.reduceMotion = Boolean(value);
  persist();
  render();
}

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  Object.assign(save, { ...defaultSave, notes: [], answeredQuestions: [], visitedLocations: [], discoveredClues: [], interviews: [] });
  state.screen = 'menu';
  state.introIndex = 0;
  state.prologueIndex = 0;
  state.activeQuestion = null;
  state.modal = null;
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
        <div class="menu-credit">A hand-illustrated detective adventure <span>·</span> Phase 02</div>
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
          <p class="mobile-footnote">A hand-illustrated detective adventure · Phase 02</p>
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
        <button class="text-button" data-action="skip-intro">Skip introduction <span>↗</span></button>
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
          <button class="primary-button next-button" data-action="intro-next">${state.introIndex === introSlides.length - 1 ? 'Meet the visitor' : 'Continue'} <span>→</span></button>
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
          <button class="hud-button" data-action="diary"><span>▤</span><small>Diary</small></button>
          <button class="hud-button" data-action="settings"><span>⚙</span><small>Settings</small></button>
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
  state.currentLocation = 'main-gate';
  if (!save.visitedLocations.includes('main-gate')) save.visitedLocations.push('main-gate');
  addNote('We have arrived at Golap Colony. The estate map records the bungalow, nursery and several outbuildings.', 'Arrival · Golap Colony');
  persist();
  render();
}

function openLocation(locationId) {
  const location = locations[locationId];
  if (!location) return;
  if (location.locked) {
    showToast(location.lockReason || 'This place is not yet accessible.');
    return;
  }
  state.currentLocation = locationId;
  state.screen = 'location';
  state.modal = null;
  if (!save.visitedLocations.includes(locationId)) {
    save.visitedLocations.push(locationId);
    addNote(`Visited ${location.name}. ${location.description}`, 'Location observation');
  }
  persist();
  render();
}

function moveLocation(direction) {
  const current = locations[state.currentLocation];
  if (!current) return;
  const available = (current.connections || []).filter((id) => locations[id] && !locations[id].locked);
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
  const location = locations[state.currentLocation];
  if (!character || !location || !location.characters.includes(characterId)) return;
  state.interviewCharacter = characterId;
  state.interviewMessages = [{ speaker: character.name, text: character.greeting }];
  state.modal = 'interview';
  render();
}

function generateLocalResponse(character, question) {
  const normalised = question.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ');
  const match = character.topics.find((topic) => topic.keys.some((key) => normalised.includes(key)));
  return match ? match.response : character.fallback;
}

function sendInterviewQuestion(question) {
  const character = characters[state.interviewCharacter];
  const trimmed = String(question || '').trim();
  if (!character || !trimmed) return;
  const response = generateLocalResponse(character, trimmed);
  state.interviewMessages.push({ speaker: 'Byomkesh', text: trimmed });
  state.interviewMessages.push({ speaker: character.name, text: response });
  save.interviews.push({ character: character.name, question: trimmed, response, location: locations[state.currentLocation].name, date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
  addNote(`${character.name}: “${response}”`, `Statement · ${locations[state.currentLocation].name}`);
  persist();
  render();
  const history = app.querySelector('.interview-history');
  if (history) history.scrollTop = history.scrollHeight;
}

function inspectObject(objectId) {
  const location = locations[state.currentLocation];
  const object = location?.objects?.find((item) => item.id === objectId);
  if (!object) return;
  state.activeInspection = object;
  state.modal = 'inspection';
  if (!save.discoveredClues.includes(object.id)) {
    save.discoveredClues.push(object.id);
    addNote(object.note, 'Observation · ' + location.name);
    persist();
  }
  render();
}

function openEvidence() { state.modal = 'evidence'; render(); }
function openHint() { state.modal = 'hint'; render(); }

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
  const markerHtml = Object.values(locations).map((location) => {
    const locked = Boolean(location.locked);
    const visited = save.visitedLocations.includes(location.id);
    return `<button class="map-marker ${locked ? 'is-locked' : ''} ${visited ? 'is-visited' : ''}" style="left:${location.mapPosition.left}%;top:${location.mapPosition.top}%" data-action="${locked ? 'locked-location' : 'location'}" data-id="${location.id}" aria-label="${escapeHtml(location.name)}${locked ? ', locked' : ''}">
      <span class="marker-pin">${locked ? '×' : (visited ? '✓' : '✦')}</span><span class="marker-label">${escapeHtml(location.name)}</span>
    </button>`;
  }).join('');
  const listHtml = Object.values(locations).map((location) => {
    const locked = Boolean(location.locked);
    const names = location.characters.map((id) => characters[id]?.name).filter(Boolean).join(' · ');
    return `<button class="map-list-item ${locked ? 'is-locked' : ''}" data-action="${locked ? 'locked-location' : 'location'}" data-id="${location.id}" ${locked ? 'aria-disabled="true"' : ''}>
      <span class="map-list-icon">${locked ? '⌑' : '✧'}</span><span class="map-list-copy"><strong>${escapeHtml(location.name)}</strong><small>${escapeHtml(names || location.subtitle)}</small></span><span class="map-list-arrow">${locked ? 'Locked' : '→'}</span>
    </button>`;
  }).join('');
  return `
    <main class="estate-map-screen${reduceMotionClass()}">
      <header class="world-header">
        <div class="world-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
        <div class="world-actions">
          <button class="world-action" data-action="diary"><span>▤</span><small>Diary</small></button>
          <button class="world-action" data-action="evidence"><span>⌕</span><small>Evidence</small></button>
          <button class="world-action" data-action="settings"><span>⚙</span><small>Settings</small></button>
          <button class="world-action" data-action="return-menu"><span>⌂</span><small>Menu</small></button>
        </div>
      </header>
      <section class="map-heading"><p class="eyebrow">THE ESTATE · 17 APRIL 1946</p><h1>Golap Colony</h1><p>Select a place to explore. Residents are shown where they are currently available.</p></section>
      <section class="estate-map-layout">
        <div class="estate-map-frame">
          <img src="${asset('estate-map.webp')}" alt="Illustrated map of Golap Colony with bungalow, nursery, laboratory, animal shed, pond and entrance." />
          ${markerHtml}
          <div class="map-compass"><span>N</span><b>✦</b></div>
          <div class="map-caption">NISHANATH SEN’S HORTICULTURAL ESTATE</div>
        </div>
        <aside class="map-places-panel">
          <div class="places-heading"><span class="tiny-seal">✦</span><div><p class="eyebrow">FIELD DIRECTORY</p><h2>Places to visit</h2></div></div>
          <div class="map-list">${listHtml}</div>
          <div class="map-legend"><span><i class="legend-dot visited"></i> Visited</span><span><i class="legend-dot"></i> Available</span><span><i class="legend-dot locked"></i> Locked</span></div>
        </aside>
      </section>
      <footer class="world-footer"><span>AJIT’S FIELD NOTE</span><p>“The colony appears peaceful. Yet every path seems to lead to someone with a story.”</p><button class="text-button" data-action="hint">Need a hint?</button></footer>
    </main>`;
}

function renderLocation() {
  const location = locations[state.currentLocation];
  if (!location) return '';
  const npcCards = location.characters.map((characterId) => {
    const person = characters[characterId];
    if (!person) return '';
    const hasPortrait = characterId === 'nishanath';
    return `<button class="npc-card" data-action="npc" data-id="${characterId}">
      <span class="npc-avatar ${hasPortrait ? 'has-portrait' : ''}">${hasPortrait ? `<img src="${asset('nishanath-portrait.webp')}" alt=""/>` : escapeHtml(person.initials)}</span>
      <span class="npc-card-copy"><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.role)}</small></span><span class="npc-chat-mark">↗</span>
    </button>`;
  }).join('');
  const hotspots = location.objects.map((object) => {
    const found = save.discoveredClues.includes(object.id);
    return `<button class="scene-hotspot ${found ? 'is-found' : ''}" style="left:${object.x}%;top:${object.y}%" data-action="inspect" data-id="${object.id}" aria-label="Inspect ${escapeHtml(object.title)}"><span>${found ? '✓' : '⌕'}</span><small>${escapeHtml(object.title)}</small></button>`;
  }).join('');
  const connections = location.connections.filter((id) => locations[id] && !locations[id].locked);
  return `
    <main class="location-screen${reduceMotionClass()}">
      <div class="location-art" style="background-image:url('${asset(location.image)}')"></div>
      <div class="location-vignette"></div>
      <header class="world-header location-header">
        <div class="world-brand"><span class="brand-symbol">✦</span><div><strong>Satyanweshi</strong><small>The Chiriyakhana Case</small></div></div>
        <div class="world-actions">
          <button class="world-action" data-action="map"><span>⌖</span><small>Map</small></button>
          <button class="world-action" data-action="diary"><span>▤</span><small>Diary</small></button>
          <button class="world-action" data-action="evidence"><span>⌕</span><small>Evidence</small></button>
          <button class="world-action" data-action="hint"><span>✧</span><small>Hint</small></button>
        </div>
      </header>
      <div class="location-title"><span class="title-rule"></span><div><p class="eyebrow">GOLAP COLONY</p><h1>${escapeHtml(location.name)}</h1><p>${escapeHtml(location.subtitle)}</p></div><span class="title-rule"></span></div>
      ${hotspots}
      <button class="scene-arrow scene-arrow-left" data-action="move-location" data-direction="prev" aria-label="Previous connected location">‹</button>
      <button class="scene-arrow scene-arrow-right" data-action="move-location" data-direction="next" aria-label="Next connected location">›</button>
      <section class="location-bottom">
        <div class="location-description"><span class="tiny-seal">✦</span><p>${escapeHtml(location.description)}</p></div>
        <div class="people-dock"><div class="dock-heading"><span>PEOPLE HERE</span><small>${location.characters.length} available</small></div><div class="npc-list">${npcCards || '<p class="no-people">No one is visible here at the moment.</p>'}</div></div>
        <div class="location-bottom-actions"><span>${connections.length} connected places</span><button class="text-button" data-action="map">Open estate map ↗</button></div>
      </section>
    </main>`;
}

function renderInterviewModal() {
  const person = characters[state.interviewCharacter];
  if (!person) return '';
  const messages = state.interviewMessages.map((message) => `<article class="chat-message ${message.speaker === 'Byomkesh' ? 'is-player' : ''}"><span>${escapeHtml(message.speaker)}</span><p>${escapeHtml(message.text)}</p></article>`).join('');
  const suggestions = ['Tell me about the colony.', 'What do you know about Nishanath?', 'What were you doing today?'];
  return `<div class="modal-backdrop interview-backdrop" data-action="modal-backdrop"><section class="interview-card" role="dialog" aria-modal="true" aria-label="Interview ${escapeHtml(person.name)}">
    <div class="interview-top"><div class="interview-avatar">${escapeHtml(person.initials)}</div><div><p class="eyebrow">CONVERSATION · ${escapeHtml(person.tone.toUpperCase())}</p><h2>${escapeHtml(person.name)}</h2><small>${escapeHtml(person.role)}</small></div><button class="modal-close" data-action="close-modal" aria-label="Close interview">×</button></div>
    <div class="interview-history">${messages}</div>
    <div class="suggestion-row">${suggestions.map((text) => `<button class="suggestion-chip" data-action="interview-suggestion" data-question="${escapeHtml(text)}">${escapeHtml(text)}</button>`).join('')}</div>
    <form class="interview-form" id="npc-question-form"><input id="npc-question" name="question" autocomplete="off" placeholder="Ask your own question…" aria-label="Type a question"/><button class="send-question" type="submit" aria-label="Send question">↗</button></form>
    <p class="interview-footnote">Local prototype dialogue · AI-powered conversations will be integrated in a later phase.</p>
  </section></div>`;
}

function renderModal() {
  if (!state.modal) return '';
  let title = '';
  let content = '';

  if (state.modal === 'diary') {
    title = 'Ajit’s Diary';
    content = save.notes.length
      ? `<div class="diary-list">${save.notes.map((note, index) => `<article class="diary-entry"><div class="diary-entry-top"><span>NOTE ${String(index + 1).padStart(2, '0')}</span><time>${escapeHtml(note.date)}</time></div><h3>${escapeHtml(note.label)}</h3><p>${escapeHtml(note.text)}</p></article>`).join('')}</div>`
      : `<div class="empty-diary"><div class="empty-diary-icon">✧</div><h3>The notebook is still empty.</h3><p>As the investigation begins, important observations and statements will be recorded here.</p></div>`;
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
    const collected = Object.values(locations).flatMap((location) => (location.objects || []).filter((object) => save.discoveredClues.includes(object.id)).map((object) => ({ ...object, location: location.name })));
    content = collected.length ? `<div class="evidence-grid">${collected.map((item) => `<article class="evidence-card"><span class="evidence-seal">⌕</span><div><h3>${escapeHtml(item.title)}</h3><small>${escapeHtml(item.location)}</small><p>${escapeHtml(item.description)}</p></div></article>`).join('')}</div>` : `<div class="empty-diary"><div class="empty-diary-icon">⌕</div><h3>No evidence collected yet.</h3><p>Inspect objects in the locations you visit. Important observations will be gathered here.</p></div>`;
  } else if (state.modal === 'hint') {
    title = 'A Thought from Ajit';
    const hint = hintByLocation[state.currentLocation] || 'Look around carefully and speak to the people who are available.';
    content = `<div class="hint-content"><span class="hint-seal">✦</span><p>${escapeHtml(hint)}</p><small>Hints suggest a line of inquiry; they do not reveal the solution.</small></div>`;
  } else if (state.modal === 'inspection') {
    title = state.activeInspection?.title || 'Observation';
    content = `<div class="inspection-content"><span class="inspection-icon">⌕</span><p>${escapeHtml(state.activeInspection?.description || '')}</p><div class="saved-note">✦ Observation added to Ajit’s diary.</div></div>`;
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
    prologue: renderPrologue,
    'chapter-end': renderChapterEnd,
    arrival: renderArrival,
    map: renderMap,
    location: renderLocation
  };
  app.innerHTML = `${(views[state.screen] || renderMenu)()}${renderModal()}${renderToast()}`;
  bindActions();
}

function bindActions() {
  app.querySelectorAll('[data-action]').forEach((element) => {
    element.addEventListener('click', (event) => {
      const action = element.dataset.action;
      const id = element.dataset.id;
      if (action === 'start') startGame();
      if (action === 'diary') openDiary();
      if (action === 'settings') openModal('settings');
      if (action === 'exit') openModal('exit');
      if (action === 'close-modal') closeModal();
      if (action === 'modal-backdrop' && event.target === element) closeModal();
      if (action === 'intro-next') nextIntro();
      if (action === 'intro-prev') previousIntro();
      if (action === 'skip-intro') skipIntro();
      if (action === 'prologue-next') nextPrologue();
      if (action === 'question') chooseQuestion(id);
      if (action === 'back-questions') { state.activeQuestion = 'questions'; render(); }
      if (action === 'accept-case') acceptCase();
      if (action === 'return-menu') { state.screen = 'menu'; render(); }
      if (action === 'reset-progress') resetProgress();
      if (action === 'arrive-colony') arriveAtColony();
      if (action === 'enter-colony-map') enterColonyMap();
      if (action === 'location') openLocation(id);
      if (action === 'locked-location') showToast(locations[id]?.lockReason || 'This location is not available yet.');
      if (action === 'map') { state.modal = null; state.screen = 'map'; render(); }
      if (action === 'move-location') moveLocation(element.dataset.direction);
      if (action === 'npc') openInterview(id);
      if (action === 'inspect') inspectObject(id);
      if (action === 'evidence') openEvidence();
      if (action === 'hint') openHint();
      if (action === 'interview-suggestion') sendInterviewQuestion(element.dataset.question);

    });
  });

  const interviewForm = app.querySelector('#npc-question-form');
  if (interviewForm) interviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = app.querySelector('#npc-question');
    const question = input?.value || '';
    if (question.trim()) sendInterviewQuestion(question);
  });

  const textSize = app.querySelector('#text-size');
  if (textSize) textSize.addEventListener('change', (event) => updateTextScale(event.target.value));
  const reduceMotion = app.querySelector('#reduce-motion');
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
  } else if (state.screen === 'prologue' && (event.key === ' ' || event.key === 'Enter')) {
    const active = document.activeElement;
    if (active && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) return;
    if (state.activeQuestion === null || state.activeQuestion === 'questions') nextPrologue();
  }
});

render();
