// Phase 2 world data: one continuous visit to Golap Colony.
// Facts here are deliberately limited to the opening visit; later phases can add story stages.
export const locationOrder = [
  'main-gate',
  'main-bungalow',
  'rose-nursery',
  'nepal-laboratory',
  'dr-das-quarters',
  'animal-shed'
];

export const locations = {
  'main-gate': {
    id: 'main-gate',
    name: 'Main Gate',
    subtitle: 'The entrance to Golap Colony',
    description: 'The iron gates open onto a secluded horticultural estate. Paths branch towards the bungalow, nursery and outbuildings.',
    image: 'location-gate.webp',
    mapPosition: { left: 50, top: 83 },
    characters: [],
    objects: [
      { id: 'gate-sign', title: 'The colony sign', x: 50, y: 43, description: 'A modest sign marks the entrance. Beyond it, the estate appears peaceful, almost carefully removed from the city.', note: 'Golap Colony is a secluded horticultural settlement outside Calcutta.' }
    ],
    connections: ['main-bungalow', 'rose-nursery']
  },
  'main-bungalow': {
    id: 'main-bungalow',
    name: 'Main Bungalow',
    subtitle: 'Nishanath Sen’s residence',
    description: 'A broad veranda looks over the garden. The bungalow is the social centre of the colony, and its residents pass through throughout the day.',
    image: 'location-bungalow.webp',
    mapPosition: { left: 51, top: 34 },
    characters: ['nishanath'],
    objects: [
      { id: 'bungalow-ledger', title: 'Colony ledger', x: 70, y: 43, description: 'A neat ledger records purchases and routine expenses. Nothing immediately stands out, but the accounts may become useful later.', note: 'The colony keeps written records of its routine expenses. The ledger has not yet revealed anything suspicious.' },
      { id: 'veranda-window', title: 'The veranda window', x: 19, y: 39, description: 'The shutters look out towards the drive. Nishanath mentioned that small motor-car components have been thrown into the compound.', note: 'Nishanath says motor-car parts have repeatedly been thrown into his compound. This remains an unverified account.' }
    ],
    connections: ['main-gate', 'rose-nursery', 'dr-das-quarters']
  },
  'rose-nursery': {
    id: 'rose-nursery',
    name: 'Rose Nursery',
    subtitle: 'The colony’s working garden',
    description: 'Rows of roses and nursery beds fill the grounds. The paths are carefully maintained, although the place is not as tranquil as it first appears.',
    image: 'location-nursery.webp',
    mapPosition: { left: 23, top: 24 },
    characters: ['bijoy', 'mukul'],
    objects: [
      { id: 'plant-labels', title: 'Plant labels', x: 66, y: 43, description: 'The labels are written in a tidy hand. The nursery is managed with care and its daily work appears methodical.', note: 'The nursery is an actively managed part of the colony. Its labels and records may help establish who works here.' },
      { id: 'garden-shears', title: 'Pruning shears', x: 34, y: 43, description: 'A pair of well-used shears lies on the worktable. They appear to be ordinary gardening tools.', note: 'Pruning shears were found on a nursery worktable; no direct connection to the case has been established.' }
    ],
    connections: ['main-bungalow', 'animal-shed', 'nepal-laboratory']
  },
  'animal-shed': {
    id: 'animal-shed',
    name: 'Animal Shed',
    subtitle: 'The quieter end of the estate',
    description: 'A simple shed stands beneath the trees. Feed, tools and animal-care supplies are arranged along the wall.',
    image: 'location-animal-shed.webp',
    mapPosition: { left: 23, top: 61 },
    characters: ['panugopal', 'brajadas'],
    objects: [
      { id: 'feed-register', title: 'Feed register', x: 69, y: 43, description: 'A small register records the routine care of the animals. Several entries are written in a different hand.', note: 'The animal shed keeps a separate feed register. Some entries appear to have been written by different people.' },
      { id: 'shed-bell', title: 'A brass bell', x: 26, y: 35, description: 'A small bell hangs beside the doorway. It could be used to call someone from the yard.', note: 'A brass bell hangs beside the animal-shed doorway. Its purpose is not yet certain.' }
    ],
    connections: ['rose-nursery', 'main-gate', 'nepal-laboratory']
  },
  'nepal-laboratory': {
    id: 'nepal-laboratory',
    name: 'Nepal Gupta’s Laboratory',
    subtitle: 'A room of experiments and bottles',
    description: 'Shelves of glassware, notebooks and botanical specimens fill the room. Nepal Gupta is protective of his work and his privacy.',
    image: 'location-laboratory.webp',
    mapPosition: { left: 82, top: 23 },
    characters: ['nepal'],
    objects: [
      { id: 'specimen-book', title: 'Specimen book', x: 30, y: 35, description: 'Pressed leaves and short annotations are arranged between the pages. The book suggests careful observation and a scientific temperament.', note: 'Nepal Gupta’s laboratory contains botanical specimens and written observations.' },
      { id: 'glass-bottles', title: 'Glass bottles', x: 76, y: 43, description: 'The bottles are labelled, though some labels have faded. There is no reason yet to treat them as evidence.', note: 'Several labelled bottles are stored in Nepal Gupta’s laboratory. No suspicious substance has been identified.' }
    ],
    connections: ['rose-nursery', 'dr-das-quarters', 'animal-shed']
  },
  'dr-das-quarters': {
    id: 'dr-das-quarters',
    name: 'Dr. Das’s Quarters',
    subtitle: 'The doctor’s private room',
    description: 'A cultivated, orderly room with books and personal belongings. Dr. Das receives visitors with polished courtesy.',
    image: 'study-background.png',
    mapPosition: { left: 82, top: 46 },
    characters: ['dr-das'],
    objects: [
      { id: 'sitar', title: 'The sitar', x: 77, y: 43, description: 'A sitar rests near the furniture. Dr. Das is known to play it; the detail may become relevant when the events of a particular evening are reconstructed.', note: 'A sitar is kept in Dr. Das’s quarters. His musical practice may be relevant to a future alibi enquiry.' },
      { id: 'medical-books', title: 'Medical books', x: 26, y: 41, description: 'A row of medical books is kept in good condition. The room gives the impression of a learned and careful occupant.', note: 'Dr. Das keeps medical books in his quarters, consistent with his professional background.' }
    ],
    connections: ['main-bungalow', 'nepal-laboratory', 'tailoring-room']
  },
  'tailoring-room': {
    id: 'tailoring-room',
    name: 'Tailoring Room',
    subtitle: 'A workroom in the colony',
    description: 'This room is not yet open during the first visit. Byomkesh has no reason to enter it at this stage.',
    image: 'location-bungalow.webp',
    mapPosition: { left: 79, top: 66 },
    characters: ['banalakshmi'],
    objects: [],
    locked: true,
    lockReason: 'This location becomes available as the investigation develops.',
    connections: ['dr-das-quarters', 'main-gate']
  }
};

export const characters = {
  nishanath: {
    id: 'nishanath', name: 'Nishanath Sen', role: 'Owner of Golap Colony', initials: 'NS', tone: 'Measured and worried',
    greeting: 'I am glad you have come, Mr. Bakshi. The colony has its share of unusual people, but lately I have begun to feel that something is amiss.',
    topics: [
      { keys: ['car', 'motor', 'part', 'vehicle', 'thrown', 'connecting'], response: 'Small parts from motor cars have been thrown into my compound on more than one occasion. I cannot tell you who is responsible, but the repetition troubles me.' },
      { keys: ['sunayana', 'actress', 'woman', 'identity', 'name'], response: 'I have reason to believe that a woman once known as Sunayana may be living here under another identity. It is a suspicion, not a conclusion.' },
      { keys: ['colony', 'resident', 'people', 'live', 'history'], response: 'Golap Colony was intended as a place where people with difficult pasts could live quietly and work. Each resident has their own history.' },
      { keys: ['threat', 'blackmail', 'why', 'afraid', 'worry'], response: 'The incidents seem deliberate. I cannot prove the motive, but I feel someone wishes to intimidate me.' },
      { keys: ['bijoy'], response: 'Bijoy is my relative and helps with the nursery. He knows the daily affairs of this place better than most.' }
    ],
    fallback: 'I am afraid I cannot add much to that just now, Mr. Bakshi. You may learn more by speaking to the residents and observing the colony.'
  },
  bijoy: {
    id: 'bijoy', name: 'Bijoy', role: 'Nishanath’s relative; works in the nursery', initials: 'B', tone: 'Earnest, somewhat guarded',
    greeting: 'You must be Mr. Bakshi. I have heard of you. I hope you will be able to put my uncle’s mind at ease.',
    topics: [
      { keys: ['nursery', 'rose', 'flower', 'garden', 'work'], response: 'I look after much of the nursery work. There is always something to attend to, especially when the roses are in season.' },
      { keys: ['nishanath', 'uncle', 'sen'], response: 'My uncle has been troubled lately. The strange things at the bungalow have made him restless.' },
      { keys: ['people', 'resident', 'colony', 'everyone'], response: 'Everyone here has their own temperament. We manage to live together, though it is not always easy.' },
      { keys: ['sunayana', 'actress', 'past'], response: 'I cannot help you with that. You should ask Nishanath-babu what led him to suspect such a thing.' }
    ],
    fallback: 'I am not sure what you are getting at, Mr. Bakshi. Perhaps you could put the question another way.'
  },
  mukul: {
    id: 'mukul', name: 'Mukul', role: 'A resident of the colony', initials: 'M', tone: 'Quiet and observant',
    greeting: 'Good day. I do not know how much help I can be, but I shall answer what I can.',
    topics: [
      { keys: ['colony', 'people', 'resident'], response: 'There are many different people here. One learns to notice small things when living so close to others.' },
      { keys: ['bijoy', 'nursery', 'flower'], response: 'Bijoy spends much of his time with the plants. He is usually occupied with the nursery.' }
    ],
    fallback: 'I have not thought about that. I would not wish to say something without being certain.'
  },
  panugopal: {
    id: 'panugopal', name: 'Panugopal', role: 'A resident who communicates with difficulty', initials: 'P', tone: 'Quiet; communicates through gestures',
    greeting: 'Panugopal looks towards you, then makes a small gesture towards the objects in the shed. He seems willing to communicate, but words do not come easily to him.',
    topics: [
      { keys: ['sound', 'noise', 'night', 'heard', 'bell'], response: 'Panugopal pauses, then points towards the yard and raises one hand as if indicating that he heard something. He cannot make the detail clear.' },
      { keys: ['object', 'thing', 'show', 'point'], response: 'He looks at the shelf, then at you. His gesture seems deliberate, but you cannot yet be certain what he means.' }
    ],
    fallback: 'Panugopal studies your face and shakes his head slightly. He seems unable to answer in words.'
  },
  brajadas: {
    id: 'brajadas', name: 'Brajadas', role: 'A worker at the colony', initials: 'BR', tone: 'Cautious and practical',
    greeting: 'Yes, Babu? I have work to do, but I shall answer if I can.',
    topics: [
      { keys: ['work', 'colony', 'day', 'routine'], response: 'There is always work to be done here. Each person has their own duties, and I try not to interfere in matters beyond mine.' },
      { keys: ['panugopal', 'animal', 'shed'], response: 'Panugopal spends time around the animals. He notices things, though he cannot always explain them.' },
      { keys: ['nishanath', 'babu', 'owner'], response: 'Nishanath-babu has given many people a place here. The residents do not all agree with one another, but he tries to keep the peace.' }
    ],
    fallback: 'I do not know enough to answer that, Babu. You may be better off asking the person concerned.'
  },
  nepal: {
    id: 'nepal', name: 'Nepal Gupta', role: 'A resident with a laboratory', initials: 'NG', tone: 'Proud and argumentative',
    greeting: 'Ah, Mr. Bakshi. I understand you have come to look into the disturbances. I trust you will not mistake curiosity for evidence.',
    topics: [
      { keys: ['laboratory', 'experiment', 'science', 'bottle', 'specimen'], response: 'This is my laboratory. I conduct my own experiments here, and I prefer that my work not be disturbed without a reason.' },
      { keys: ['nishanath', 'sen', 'owner'], response: 'Nishanath Sen has his own way of managing the colony. I do not agree with every decision, but that is hardly unusual.' },
      { keys: ['people', 'colony', 'resident'], response: 'A collection of people with different histories is bound to produce friction. One should not confuse friction with wrongdoing.' }
    ],
    fallback: 'That is a broad question, Mr. Bakshi. Be precise, and perhaps I can give you a useful answer.'
  },
  'dr-das': {
    id: 'dr-das', name: 'Dr. Bhujangadhar Das', role: 'Physician and resident', initials: 'DD', tone: 'Cultivated and courteous',
    greeting: 'Ah, Mr. Bakshi. A pleasure. I hope you are finding our little colony agreeable. Do tell me, what interests you?',
    topics: [
      { keys: ['sitar', 'music', 'play', 'instrument'], response: 'I play the sitar from time to time. Music is a pleasant diversion from the routine of the day.' },
      { keys: ['doctor', 'medical', 'profession', 'work'], response: 'I practised medicine for many years. One does not entirely abandon the habits of a profession, even after circumstances change.' },
      { keys: ['nishanath', 'sen', 'colony'], response: 'Nishanath-babu has created an unusual refuge here. It is an interesting experiment in human society.' },
      { keys: ['sunayana', 'actress', 'identity'], response: 'I am afraid I cannot assist you with rumours about a woman’s identity. Such matters require more than speculation.' }
    ],
    fallback: 'My dear Mr. Bakshi, I am not certain I follow your question. Perhaps you might be more specific.'
  },
  banalakshmi: {
    id: 'banalakshmi', name: 'Banalakshmi', role: 'A resident who works with needle and thread', initials: 'Ḃ', tone: 'Reserved',
    greeting: 'Yes? I was occupied with my work. What is it you wish to ask?',
    topics: [
      { keys: ['work', 'sew', 'stitch', 'tailor', 'cloth'], response: 'I spend much of my time working here. It is a quiet occupation, and I prefer to keep to it.' },
      { keys: ['past', 'name', 'sunayana', 'actress'], response: 'I do not care to discuss my past with strangers.' }
    ],
    fallback: 'I have nothing more to say on that subject.'
  }
};

export const hintByLocation = {
  'main-gate': 'The map is your guide. Visit the bungalow first, then look around the working parts of the colony.',
  'main-bungalow': 'Nishanath is your client. Ask him to distinguish what he knows from what he merely suspects.',
  'rose-nursery': 'The nursery is Bijoy’s workplace. Ask about daily routines and who spends time here.',
  'animal-shed': 'Panugopal communicates differently. Watch his gestures and inspect the objects he indicates.',
  'nepal-laboratory': 'Nepal is proud of his work. Specific questions about the laboratory may get further than broad accusations.',
  'dr-das-quarters': 'Dr. Das is courteous and confident. Record his statements, but do not treat an alibi as verified merely because it is stated.'
};
