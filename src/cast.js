// Character portraits and daily movement schedules for the Chiriyakhana adaptation.
// Time is measured in minutes after midnight. A schedule slot is [from, to).
export const characterPortraits = {
  nishanath: 'characters/nishanath-sen.webp',
  bijoy: 'characters/bijoy.webp',
  mukul: 'characters/mukul.webp',
  panugopal: 'characters/panugopal.webp',
  brajadas: 'characters/brajadas.webp',
  nepal: 'characters/nepal-gupta.webp',
  'dr-das': 'characters/dr-bhujangadhar-das.webp',
  banalakshmi: 'characters/banalakshmi.webp'
};

const slot = (from, to, location, subPlace = null, fallbackLocation = null) => ({ from, to, location, subPlace, fallbackLocation });
const H = (hour, minute = 0) => hour * 60 + minute;

export const characterSchedules = {
  nishanath: {
    1: [slot(H(8), H(12), 'main-bungalow'), slot(H(12), H(14), 'main-gate'), slot(H(14), H(18), 'main-bungalow')],
    2: [slot(H(8), H(11), 'main-bungalow'), slot(H(11), H(14), 'rose-nursery'), slot(H(14), H(18), 'main-bungalow')],
    3: [slot(H(8), H(10, 30), 'main-bungalow'), slot(H(10, 30), H(13), 'main-gate'), slot(H(13), H(18), 'main-bungalow')]
  },
  bijoy: {
    1: [slot(H(8), H(10), 'rose-nursery'), slot(H(10), H(12), 'rose-nursery', 'nursery-propagation-house', 'rose-nursery'), slot(H(12), H(14), 'main-bungalow'), slot(H(14), H(18), 'rose-nursery')],
    2: [slot(H(8), H(11), 'rose-nursery'), slot(H(11), H(13), 'main-gate'), slot(H(13), H(15), 'main-bungalow'), slot(H(15), H(18), 'rose-nursery')],
    3: [slot(H(8), H(10), 'main-bungalow'), slot(H(10), H(13), 'rose-nursery'), slot(H(13), H(15), 'rose-nursery', 'nursery-propagation-house', 'rose-nursery'), slot(H(15), H(18), 'main-gate')]
  },
  mukul: {
    1: [slot(H(8), H(10), 'main-bungalow'), slot(H(10), H(13), 'rose-nursery'), slot(H(13), H(16), 'main-bungalow'), slot(H(16), H(18), 'rose-nursery')],
    2: [slot(H(8), H(11), 'main-bungalow'), slot(H(11), H(14), 'rose-nursery'), slot(H(14), H(18), 'main-bungalow')],
    3: [slot(H(8), H(10), 'rose-nursery'), slot(H(10), H(13), 'main-bungalow'), slot(H(13), H(16), 'rose-nursery'), slot(H(16), H(18), 'main-bungalow')]
  },
  panugopal: {
    1: [slot(H(8), H(12), 'animal-shed'), slot(H(12), H(14), 'main-gate'), slot(H(14), H(18), 'animal-shed')],
    2: [slot(H(8), H(10, 30), 'animal-shed'), slot(H(10, 30), H(13), 'main-gate'), slot(H(13), H(18), 'animal-shed')],
    3: [slot(H(8), H(11), 'main-gate'), slot(H(11), H(14), 'animal-shed'), slot(H(14), H(18), 'animal-shed')]
  },
  brajadas: {
    1: [slot(H(8), H(10), 'animal-shed'), slot(H(10), H(13), 'main-gate'), slot(H(13), H(18), 'animal-shed')],
    2: [slot(H(8), H(11), 'main-bungalow'), slot(H(11), H(14), 'animal-shed'), slot(H(14), H(18), 'main-gate')],
    3: [slot(H(8), H(10), 'animal-shed'), slot(H(10), H(14), 'main-gate'), slot(H(14), H(18), 'animal-shed')]
  },
  nepal: {
    1: [slot(H(8), H(12), 'nepal-laboratory'), slot(H(12), H(14), 'main-bungalow'), slot(H(14), H(18), 'nepal-laboratory')],
    2: [slot(H(8), H(10), 'nepal-laboratory'), slot(H(10), H(12), 'rose-nursery'), slot(H(12), H(14), 'main-bungalow'), slot(H(14), H(18), 'nepal-laboratory')],
    3: [slot(H(8), H(12), 'main-bungalow'), slot(H(12), H(15), 'nepal-laboratory'), slot(H(15), H(18), 'nepal-laboratory')]
  },
  'dr-das': {
    1: [slot(H(8), H(10), 'dr-das-quarters'), slot(H(10), H(12), 'main-bungalow'), slot(H(12), H(14), 'rose-nursery'), slot(H(14), H(18), 'dr-das-quarters')],
    2: [slot(H(8), H(11), 'dr-das-quarters'), slot(H(11), H(13), 'main-bungalow'), slot(H(13), H(15), 'rose-nursery'), slot(H(15), H(18), 'dr-das-quarters')],
    3: [slot(H(8), H(10), 'main-bungalow'), slot(H(10), H(13), 'dr-das-quarters'), slot(H(13), H(15), 'main-bungalow'), slot(H(15), H(18), 'dr-das-quarters')]
  },
  banalakshmi: {
    1: [slot(H(8), H(12), 'main-bungalow'), slot(H(12), H(14), 'rose-nursery'), slot(H(14), H(18), 'tailoring-room', null, 'rose-nursery')],
    2: [slot(H(8), H(11), 'rose-nursery'), slot(H(11), H(14), 'tailoring-room', null, 'rose-nursery'), slot(H(14), H(18), 'main-bungalow')],
    3: [slot(H(8), H(10), 'main-bungalow'), slot(H(10), H(14), 'tailoring-room', null, 'rose-nursery'), slot(H(14), H(18), 'rose-nursery')]
  }
};

function isSubPlaceUnlocked(location, subPlaceId, saveState) {
  const subPlace = (location?.subPlaces || []).find((item) => item.id === subPlaceId);
  if (!subPlace) return false;
  return !subPlace.unlockLead || (saveState.heardLeads || []).includes(subPlace.unlockLead) && (saveState.recordedLeads || []).includes(subPlace.unlockLead);
}

export function getCharacterScheduleSlot(characterId, dayNumber, timeMinutes) {
  const schedule = characterSchedules[characterId];
  if (!schedule) return null;
  const daySlots = schedule[Math.min(3, Math.max(1, dayNumber))] || schedule[1] || [];
  return daySlots.find((item) => timeMinutes >= item.from && timeMinutes < item.to) || null;
}

export function getCharacterScene(characterId, dayNumber, timeMinutes, locations, saveState) {
  const current = getCharacterScheduleSlot(characterId, dayNumber, timeMinutes);
  if (!current) return null;
  let locationId = current.location;
  let subPlaceId = current.subPlace || null;
  const location = locations[locationId];
  if (!location || (location.locked && location.unlockLead && !((saveState.heardLeads || []).includes(location.unlockLead) && (saveState.recordedLeads || []).includes(location.unlockLead)))) {
    locationId = current.fallbackLocation || null;
    subPlaceId = null;
  } else if (subPlaceId && !isSubPlaceUnlocked(location, subPlaceId, saveState)) {
    subPlaceId = null;
  }
  if (!locationId || !locations[locationId]) return null;
  return { locationId, subPlaceId };
}

export function getCharactersAtScene(locationId, subPlaceId, dayNumber, timeMinutes, locations, characterData, saveState) {
  return Object.keys(characterData).filter((characterId) => {
    const scene = getCharacterScene(characterId, dayNumber, timeMinutes, locations, saveState);
    return scene && scene.locationId === locationId && (scene.subPlaceId || null) === (subPlaceId || null);
  });
}

export function getCharactersAtLocation(locationId, dayNumber, timeMinutes, locations, characterData, saveState) {
  return getCharactersAtScene(locationId, null, dayNumber, timeMinutes, locations, characterData, saveState);
}
