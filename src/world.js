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

export const investigationLeads = {
  'threat-pattern': { id: 'threat-pattern', title: 'The repeated incidents', noteTokens: ['motor', 'car', 'vehicle', 'parts', 'thrown', 'compound', 'window', 'repeated'], minTokens: 2, unlockMessage: 'Your note connects Nishanath’s account to a place worth examining more closely.' },
  'colony-routine': { id: 'colony-routine', title: 'The colony’s daily routine', noteTokens: ['nursery', 'routine', 'daily', 'work', 'roses', 'garden', 'bijoy', 'mukul'], minTokens: 2, unlockMessage: 'Your note about the colony’s routine reveals a less-used part of the nursery.' },
  'panugopal-signal': { id: 'panugopal-signal', title: 'Panugopal’s attempted warning', noteTokens: ['panugopal', 'gesture', 'signal', 'sound', 'noise', 'shed', 'animal', 'night'], minTokens: 2, unlockMessage: 'You have recorded enough of Panugopal’s gestures to know where to look next.' },
  'laboratory-record': { id: 'laboratory-record', title: 'The laboratory records', noteTokens: ['nepal', 'laboratory', 'specimen', 'bottle', 'experiment', 'record', 'book'], minTokens: 2, unlockMessage: 'Your notes point towards a cabinet Nepal has not discussed.' },
  'sitar-enquiry': { id: 'sitar-enquiry', title: 'The sitar and the evening', noteTokens: ['sitar', 'music', 'dr', 'das', 'instrument', 'playing', 'evening'], minTokens: 2, unlockMessage: 'Your question and field note draw your attention to a side alcove in Dr. Das’s quarters.' },
  'identity-suspicion': { id: 'identity-suspicion', title: 'The name Sunayana', noteTokens: ['sunayana', 'actress', 'identity', 'another', 'name', 'past', 'woman'], minTokens: 2, unlockMessage: 'The reference to Sunayana gives you a reason to revisit the bungalow records.' }
};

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
      { id: 'veranda-window', title: 'The veranda window', x: 19, y: 39, description: 'The shutters look out towards the drive. Nishanath mentioned that small motor-car components have been thrown into the compound.', note: 'Nishanath says motor-car parts have repeatedly been thrown into his compound. This remains an unverified account.' },
      { id: 'bungalow-frame-mark', title: 'A fresh mark on the frame', x: 43, y: 55, unlockLead: 'threat-pattern', description: 'A thin mark has disturbed the old paint close to the lower frame. It is too slight to identify its cause, but it appears newer than the surrounding wear.', note: 'A narrow fresh-looking mark is visible on the bungalow frame. Its cause and relation to the thrown objects are uncertain.' },
      { id: 'bungalow-paper-edge', title: 'A paper caught behind the ledger', x: 82, y: 47, unlockLead: 'identity-suspicion', description: 'A corner of an old paper has slipped behind the ledger. Only a few handwritten letters are visible; the rest remains folded beneath the binding.', note: 'A folded paper is caught behind the colony ledger. Only fragments of handwriting are visible.' }
    ],
    subPlaces: [
      { id: 'bungalow-veranda-store', name: 'Veranda Store Room', unlockLead: 'threat-pattern', subtitle: 'A narrow room beside the veranda', description: 'A storage room that is usually kept shut. The repeated incidents outside the bungalow give you a reason to look around it.', image: 'location-bungalow.webp', characters: [], objects: [
        { id: 'store-room-scrape', title: 'A scrape on the sill', x: 72, y: 49, description: 'A faint fresh scrape crosses the lower wooden sill. It may be recent, but it is not enough to establish how it was made.', note: 'A fresh-looking scrape is visible on the store-room sill. Its cause and timing remain uncertain.' },
        { id: 'store-room-dust', title: 'The disturbed dust', x: 31, y: 55, description: 'A narrow track cuts through the dust near the wall. Something may have been moved, though the object is no longer here.', note: 'A narrow track disturbs the dust near the wall. No object has yet been identified.' }
      ]},
      { id: 'bungalow-record-cupboard', name: 'Record Cupboard', unlockLead: 'identity-suspicion', subtitle: 'A small cabinet of old papers', description: 'The cabinet contains routine correspondence and old estate papers. Nishanath’s mention of a former stage name makes the papers worth checking.', image: 'location-bungalow.webp', characters: [], objects: [
        { id: 'record-cupboard-envelope', title: 'An old envelope', x: 66, y: 42, description: 'The envelope has been handled often. Its contents are not immediately apparent, and the name on it is partly obscured.', note: 'An old envelope is kept among the colony papers. Its significance has not been established.' }
      ]}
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
      { id: 'garden-shears', title: 'Pruning shears', x: 34, y: 43, description: 'A pair of well-used shears lies on the worktable. They appear to be ordinary gardening tools.', note: 'Pruning shears were found on a nursery worktable; no direct connection to the case has been established.' },
      { id: 'nursery-route-card', title: 'A small work card', x: 51, y: 66, unlockLead: 'colony-routine', description: 'The card contains a few abbreviated tasks and times. It appears to describe routine nursery work, though one entry is difficult to read.', note: 'A small nursery work card records abbreviated tasks and times. One entry is difficult to read.' }
    ],
    subPlaces: [
      { id: 'nursery-propagation-house', name: 'Propagation House', unlockLead: 'colony-routine', subtitle: 'A glasshouse behind the rose beds', description: 'The smaller glasshouse is used for delicate plants and seedlings. It sits away from the main path and is easy to overlook.', image: 'location-nursery.webp', characters: ['bijoy'], objects: [
        { id: 'propagation-tags', title: 'Seedling tags', x: 67, y: 42, description: 'Several tags carry dates and initials. They record routine work rather than anything obviously suspicious.', note: 'Seedling tags show that the propagation house has its own daily work schedule.' },
        { id: 'propagation-tray', title: 'An empty tray', x: 34, y: 59, description: 'A tray has been recently cleared. There is no clear indication of what it held.', note: 'An empty propagation tray appears to have been used recently; its previous contents are unknown.' }
      ]}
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
      { id: 'shed-bell', title: 'A brass bell', x: 26, y: 35, description: 'A small bell hangs beside the doorway. It could be used to call someone from the yard.', note: 'A brass bell hangs beside the animal-shed doorway. Its purpose is not yet certain.' },
      { id: 'shed-fence-twine', title: 'Twine caught on the fence', x: 52, y: 62, unlockLead: 'panugopal-signal', description: 'A short length of twine is caught on a rough edge of the fence. It may have snagged there naturally, but its position is unusual.', note: 'A short length of twine is caught on the animal-shed fence. No connection has been established.' }
    ],
    subPlaces: [
      { id: 'animal-shed-rear-yard', name: 'Rear Enclosure', unlockLead: 'panugopal-signal', subtitle: 'Behind the animal shed', description: 'A narrow enclosure runs behind the shed. It is not visible from the main path, and the ground carries several overlapping tracks.', image: 'location-animal-shed.webp', characters: ['panugopal'], objects: [
        { id: 'rear-yard-footprints', title: 'Overlapping tracks', x: 59, y: 57, description: 'Several indistinct tracks cross the damp earth. Their direction is clearer than their owner.', note: 'Several sets of tracks cross the damp ground behind the shed. They cannot yet be attributed to a person.' },
        { id: 'rear-yard-hook', title: 'A bent hook', x: 25, y: 44, description: 'A small hook has been bent out of shape near the fence. It may be old or recently disturbed.', note: 'A bent metal hook is fixed to the rear fence. Its use is uncertain.' }
      ]}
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
      { id: 'glass-bottles', title: 'Glass bottles', x: 76, y: 43, description: 'The bottles are labelled, though some labels have faded. There is no reason yet to treat them as evidence.', note: 'Several labelled bottles are stored in Nepal Gupta’s laboratory. No suspicious substance has been identified.' },
      { id: 'lab-margin-entry', title: 'A note in the margin', x: 53, y: 65, unlockLead: 'laboratory-record', description: 'A brief annotation has been added in the margin of a working sheet. It uses abbreviations that are not immediately clear.', note: 'A brief, abbreviated annotation appears in the margin of a laboratory working sheet.' }
    ],
    subPlaces: [
      { id: 'nepal-specimen-cabinet', name: 'Specimen Cabinet', unlockLead: 'laboratory-record', subtitle: 'A cabinet of samples and notebooks', description: 'A narrow cabinet stands behind the worktable. The specimens are arranged carefully, and some entries appear to refer to earlier experiments.', image: 'location-laboratory.webp', characters: ['nepal'], objects: [
        { id: 'specimen-index', title: 'A specimen index', x: 28, y: 45, description: 'The index contains dates and abbreviated labels. It needs to be compared with other information before it can be understood.', note: 'A specimen index contains dated entries and abbreviated labels. Their meaning is not yet clear.' },
        { id: 'sealed-vial', title: 'A sealed vial', x: 76, y: 52, description: 'A small vial is sealed and labelled in a cramped hand. It should not be opened during an informal visit.', note: 'A labelled, sealed vial is stored in Nepal’s specimen cabinet. No contents have been identified.' }
      ]}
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
      { id: 'medical-books', title: 'Medical books', x: 26, y: 41, description: 'A row of medical books is kept in good condition. The room gives the impression of a learned and careful occupant.', note: 'Dr. Das keeps medical books in his quarters, consistent with his professional background.' },
      { id: 'das-music-sleeve', title: 'A worn music sleeve', x: 55, y: 63, unlockLead: 'sitar-enquiry', description: 'The paper sleeve is worn where it has been handled repeatedly. A pencilled notation appears on the inside flap.', note: 'A well-used music sleeve contains a small pencilled notation. It does not establish when the instrument was played.' }
    ],
    subPlaces: [
      { id: 'dr-das-music-alcove', name: 'Music Alcove', unlockLead: 'sitar-enquiry', subtitle: 'A quiet corner adjoining the sitting room', description: 'The sitar is kept here with a few music books. The room is quiet enough that a careful listener might notice details others overlook.', image: 'study-background.png', characters: ['dr-das'], objects: [
        { id: 'music-bookmark', title: 'A marked music page', x: 65, y: 44, description: 'A page has been marked midway through a composition. It shows where someone may have stopped, but not when.', note: 'A music page is marked midway through a composition. It does not establish when the sitar was played.' },
        { id: 'music-chair', title: 'The chair by the window', x: 28, y: 55, description: 'The chair is angled towards the window. From here the garden path can be seen.', note: 'A chair in the music alcove faces the garden path. It offers a view of the grounds.' }
      ]}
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
    unlockLead: 'identity-suspicion',
    lockReason: 'Record what Nishanath told you about Sunayana before returning to this part of the colony.',
    connections: ['dr-das-quarters', 'main-gate']
  }
};

export const characters = {
  nishanath: {
    id: 'nishanath', name: 'Nishanath Sen', role: 'Owner of Golap Colony', initials: 'NS', tone: 'Measured and worried',
    greeting: 'Mr. Bakshi. I am relieved you have come. I had almost begun to think I was making too much of the matter—but these things have gone on for weeks.',
    topics: [
      { keys: ['car', 'motor', 'part', 'vehicle', 'thrown', 'connecting'], lead: 'threat-pattern', responses: [
        'A piece of a motor car struck the compound one evening. Then another appeared a few nights later. I have kept what was thrown in, of course. It is the repetition that troubles me.',
        'I cannot say who is doing it. I only know that the things arrive when the house is quiet—and whoever throws them wants me to find them.'
      ] },
      { keys: ['sunayana', 'actress', 'woman', 'identity', 'name'], lead: 'identity-suspicion', responses: [
        'There is a woman here whose face has been troubling me. I may be wrong, but I believe she was once known as Sunayana. I have no proof yet.',
        'I would rather not name the person until I am certain. But the resemblance is difficult to put out of my mind.'
      ] },
      { keys: ['colony', 'resident', 'people', 'live', 'history'], responses: [
        'I wanted this place to be a refuge. Most of the people here have had a difficult life somewhere else. They work, keep to their duties, and—more or less—manage to live together.',
        'It is an unusual household, I grant you. But I have never believed a man should be judged only by what has happened to him in the past.'
      ] },
      { keys: ['threat', 'blackmail', 'why', 'afraid', 'worry'], responses: [
        'I do not know what they want from me. But it is no prank. A person does not keep throwing pieces of machinery into another man’s garden without a purpose.',
        'Perhaps they mean to frighten me into doing something. I cannot imagine what. That is precisely what makes it so unpleasant.'
      ] },
      { keys: ['bijoy'], response: 'Bijoy is my nephew. He works hard in the nursery and knows the estate better than most of us. He is a good lad, though perhaps a little too quick to take things to heart.' }
    ],
    fallback: 'I am afraid I have no answer to that, Mr. Bakshi. I would rather tell you what I know than make a guess.'
  },
  bijoy: {
    id: 'bijoy', name: 'Bijoy', role: 'Nishanath’s relative; works in the nursery', initials: 'B', tone: 'Earnest, somewhat guarded',
    greeting: 'You are Mr. Bakshi, then? Uncle has been waiting for you. I hope you can put an end to all this nonsense.',
    topics: [
      { keys: ['nursery', 'rose', 'flower', 'garden', 'work'], responses: [
        'I spend most of my day among the roses. There is always pruning or watering to be done. You would be surprised how quickly a garden gets away from you.',
        'The nursery keeps me busy. I am usually there in the morning, and again later if the plants need attention.'
      ], lead: 'colony-routine' },
      { keys: ['nishanath', 'uncle', 'sen'], response: 'Uncle has not been himself lately. He tries not to show it, but I can see how much these incidents have upset him.' },
      { keys: ['people', 'resident', 'colony', 'everyone'], response: 'We are an odd collection, I suppose. Some get on well; some do not. But one learns to mind one’s own business here.' },
      { keys: ['sunayana', 'actress', 'past'], response: 'Sunayana? I am afraid I know nothing about her. If Uncle has a suspicion, you had better ask him how it began.' }
    ],
    fallback: 'I am not sure I follow you, Mr. Bakshi. Do you mean something that happened in the nursery, or something else?'
  },
  mukul: {
    id: 'mukul', name: 'Mukul', role: 'A resident of the colony', initials: 'M', tone: 'Quiet and observant',
    greeting: 'Good morning, Mr. Bakshi. I was told you might come. I shall answer as best I can, though I do not know very much.',
    topics: [
      { keys: ['colony', 'people', 'resident'], responses: [
        'One gets to know the habits of people when one sees them every day. A small change is often more noticeable than a great one.',
        'Everyone has a particular way of spending the day. You begin to notice when someone is somewhere they do not usually go.'
      ] },
      { keys: ['bijoy', 'nursery', 'flower'], response: 'Bijoy is nearly always with the plants. He knows the nursery very well. I think he would rather be there than indoors.' },
      { keys: ['sound', 'noise', 'night'], response: 'I heard something on one of the nights, but I could not tell what it was. It may have been outside. I would not like to say more without being sure.' }
    ],
    fallback: 'I am sorry, I cannot think of anything useful just now. Perhaps I shall remember if you ask me again later.'
  },
  panugopal: {
    id: 'panugopal', name: 'Panugopal', role: 'A resident who communicates with difficulty', initials: 'P', tone: 'Quiet; communicates through gestures',
    greeting: 'Panugopal looks up at you. He seems to recognise that you have come to ask questions. He gives a small nod, but waits for you to continue.',
    topics: [
      { keys: ['sound', 'noise', 'night', 'heard', 'bell'], lead: 'panugopal-signal', responses: [
        'Panugopal’s expression changes. He turns towards the yard and taps the side of his ear. Then he points beyond the shed, as if he heard something there.',
        'He shakes his head, then repeats the gesture: ear, yard, then a quick movement of his hand. Whatever he heard, he wants you to understand that it came from outside.'
      ] },
      { keys: ['object', 'thing', 'show', 'point'], lead: 'panugopal-signal', response: 'He glances towards a shelf and raises one finger. When you look there, he gives a short, emphatic nod.' }
    ],
    fallback: 'Panugopal watches you carefully. He seems to understand, but the answer will not come in words. He makes a small gesture and waits to see whether you have understood.'
  },
  brajadas: {
    id: 'brajadas', name: 'Brajadas', role: 'A worker at the colony', initials: 'BR', tone: 'Cautious and practical',
    greeting: 'Yes, Babu? I have a little work to finish, but I can spare a moment.',
    topics: [
      { keys: ['work', 'colony', 'day', 'routine'], responses: [
        'There is always something to do. I look after the place and help where I am needed. It keeps a man out of trouble.',
        'My work takes me about the grounds. I see people coming and going, but I do not make a habit of asking where they are bound.'
      ] },
      { keys: ['panugopal', 'animal', 'shed'], response: 'Panugopal spends a good deal of time near the animals. He notices more than people think, though explaining it is another matter.' },
      { keys: ['nishanath', 'babu', 'owner'], response: 'Nishanath-babu has done a great deal for the people here. Not everyone agrees with him, but I have never known him to turn away someone in need.' },
      { keys: ['night', 'evening', 'heard'], response: 'At night? I am not always in the same place. You would have to be more exact about the day, Babu.' }
    ],
    fallback: 'I would not like to tell you something that is not so, Babu. Ask me about a particular day or person, and I shall try to remember.'
  },
  nepal: {
    id: 'nepal', name: 'Nepal Gupta', role: 'A resident with a laboratory', initials: 'NG', tone: 'Proud and argumentative',
    greeting: 'Mr. Bakshi. I had heard you were coming. I trust this inquiry will be conducted with some regard for evidence.',
    topics: [
      { keys: ['laboratory', 'experiment', 'science', 'bottle', 'specimen'], lead: 'laboratory-record', responses: [
        'This is my laboratory. I have spent years arranging it to suit my work. I would be obliged if visitors did not handle the instruments.',
        'The bottles are labelled and the records are kept in order. If you have a particular question, ask it; I have no wish to give a lecture on the whole business.'
      ] },
      { keys: ['nishanath', 'sen', 'owner'], response: 'Nishanath Sen means well, but he has his own ideas about how the colony ought to be run. I do not always share them.' },
      { keys: ['people', 'colony', 'resident'], response: 'You will find no shortage of strong opinions here. That is not the same thing as a crime, Mr. Bakshi.' },
      { keys: ['argument', 'quarrel', 'disagree'], response: 'A disagreement is not a scandal. I have had words with people here, as anyone might. I fail to see why that should interest you.' }
    ],
    fallback: 'That is far too vague, Mr. Bakshi. Be kind enough to ask something specific, and I may be able to help.'
  },
  'dr-das': {
    id: 'dr-das', name: 'Dr. Bhujangadhar Das', role: 'Physician and resident', initials: 'DD', tone: 'Cultivated and courteous',
    greeting: 'Ah, Mr. Bakshi. Do come in. I hope the colony has not disappointed you already. What would you like to know?',
    topics: [
      { keys: ['sitar', 'music', 'play', 'instrument'], lead: 'sitar-enquiry', responses: [
        'The sitar? Yes, I play now and then. One must have some occupation for the quieter hours, must one not?',
        'I am fond of music, though I make no claim to being a great musician. A little practice in the evening is a pleasant way to pass the time.'
      ] },
      { keys: ['doctor', 'medical', 'profession', 'work'], response: 'I practised medicine for many years. One does not quite lose the habit of observing people, even after leaving the profession.' },
      { keys: ['nishanath', 'sen', 'colony'], response: 'Nishanath-babu has attempted something rather unusual here. A community of people who might not easily find a place elsewhere. It is an interesting experiment.' },
      { keys: ['sunayana', 'actress', 'identity'], response: 'Sunayana? I am afraid that name means little to me. And I would be wary of attaching a name to a face on resemblance alone.' },
      { keys: ['evening', 'night', 'where'], response: 'My evenings are generally spent in my own quarters. I read, or play for a little while. Nothing very exciting, I assure you.' }
    ],
    fallback: 'My dear Mr. Bakshi, I am not quite sure what you are asking. Perhaps you could put it more plainly.'
  },
  banalakshmi: {
    id: 'banalakshmi', name: 'Banalakshmi', role: 'A resident who works with needle and thread', initials: 'Ḃ', tone: 'Reserved',
    greeting: 'Yes, Mr. Bakshi? I was in the middle of something. What is it?',
    topics: [
      { keys: ['work', 'sew', 'stitch', 'tailor', 'cloth'], responses: [
        'I do a little sewing for the household. It occupies the hands, and keeps the mind from wandering.',
        'There is always mending to be done. I prefer work that is quiet. It asks very little of anyone.'
      ] },
      { keys: ['past', 'name', 'sunayana', 'actress'], responses: [
        'I do not discuss my past with people I have only just met. I hope you will understand.',
        'That is not a subject I care to speak about, Mr. Bakshi. Please do not press me.'
      ] }
    ],
    fallback: 'I am afraid I cannot help you with that. There are others in the colony who may know more.'
  }
};

export const hintByLocation = {
  'main-gate': 'Begin with the people, not the objects. A remark that seems incidental may tell you where to look next.',
  'main-bungalow': 'Listen for the difference between an incident and an explanation. Record the detail that repeats, then revisit the rooms.',
  'rose-nursery': 'A routine can reveal who belongs in a place — and who does not. Ask, then write down what you learn.',
  'animal-shed': 'Panugopal may be trying to draw your attention to something. Describe his gesture in your diary before deciding what it means.',
  'nepal-laboratory': 'Ask Nepal about the way he keeps his records. A detail from the conversation may lead you to a closed cabinet.',
  'dr-das-quarters': 'Do not confuse a performance with proof. Ask about the instrument, then note precisely what he claims.'
};
