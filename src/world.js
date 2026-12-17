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
  'identity-suspicion': { id: 'identity-suspicion', title: 'The name Sunayana', noteTokens: ['sunayana', 'actress', 'identity', 'another', 'name', 'past', 'woman'], minTokens: 2, unlockMessage: 'The reference to Sunayana gives you a reason to revisit the bungalow records.' },
  'nishanath-routine': { id: 'nishanath-routine', title: 'Nishanath’s household routine', noteTokens: ['routine', 'schedule', 'morning', 'evening', 'visitors', 'sokal', 'shokal', 'bikel', 'রুটিন', 'সময়', 'সকাল', 'সন্ধ্যা', 'অতিথি'], minTokens: 2, unlockMessage: 'A detail in Nishanath’s account gives you reason to look beyond the main veranda.' },
  'nursery-supplies': { id: 'nursery-supplies', title: 'The nursery’s supplies', noteTokens: ['delivery', 'supplies', 'tools', 'seedlings', 'pots', 'kaaj', 'chara', 'সরবরাহ', 'চারা', 'বীজ', 'সরঞ্জাম'], minTokens: 2, unlockMessage: 'Your note about the nursery’s supplies points to a work area behind the rose beds.' },
  'animal-warning': { id: 'animal-warning', title: 'Panugopal’s warning', noteTokens: ['gesture', 'signal', 'bell', 'yard', 'sound', 'ishara', 'ghonta', 'শব্দ', 'ইশারা', 'ঘণ্টা', 'রাত'], minTokens: 2, unlockMessage: 'You have understood enough of Panugopal’s gestures to search behind the shed.' },
  'lab-notation': { id: 'lab-notation', title: 'Nepal’s notation', noteTokens: ['notation', 'margin', 'records', 'entries', 'formula', 'khata', 'lekha', 'খাতা', 'লেখা', 'নোট', 'ফর্মুলা'], minTokens: 2, unlockMessage: 'A detail in Nepal’s explanation suggests a second place to examine in the laboratory.' },
  'medical-practice': { id: 'medical-practice', title: 'Dr. Das’s medical practice', noteTokens: ['medicine', 'prescription', 'bottle', 'cabinet', 'doctor', 'oshudh', 'ওষুধ', 'চিকিৎসা', 'বোতল'], minTokens: 2, unlockMessage: 'Dr. Das’s remarks give you a reason to look into a less visible part of his quarters.' },
  'sitar-witness': { id: 'sitar-witness', title: 'Brajadas heard the sitar', noteTokens: ['brajadas', 'sitar', 'music', 'heard', 'sound', 'bajna', 'সেতার', 'সুর', 'শুনেছে', 'শুনেছিলেন', 'গান', 'ব্রজদাস'], minTokens: 2, unlockMessage: 'Brajadas heard music that evening, but did not see who was playing. Compare his account with Dr. Das’s claim.' }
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
        { id: 'record-cupboard-envelope', title: 'An old envelope', x: 66, y: 42, description: 'The envelope has been handled often. Its contents are not immediately apparent, and the name on it is partly obscured.', note: 'An old envelope is kept among the colony papers. Its significance has not been established.' },
        { id: 'record-cupboard-film-still', title: 'An old publicity photograph', x: 36, y: 62, unlockLead: 'identity-suspicion', description: 'A small publicity still from an older Bengali film. The paper has faded, but the face remains recognisable. It is a lead for comparison, not an identification by itself.', note: 'An old publicity photograph of an actress was found among the colony papers. Any resemblance to a resident must be tested rather than assumed.' }
      ]},
      { id: 'bungalow-back-veranda', name: 'Back Veranda', unlockLead: 'nishanath-routine', subtitle: 'A quieter passage behind the household rooms', description: 'The back veranda is used by the household and deliveries. The route is easy to miss from the main entrance, and its traffic may help clarify the colony’s routine.', image: 'location-bungalow.webp', characters: [], objects: [
        { id: 'back-veranda-delivery-book', title: 'A delivery book', x: 70, y: 47, description: 'A few deliveries are marked in a narrow hand. The entries are ordinary on their face, but the times may be compared with what residents have said.', note: 'A delivery book records times and initials at the back veranda. The entries need comparison with residents’ accounts.' }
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
      ]},
      { id: 'nursery-potting-shed', name: 'Potting Shed', unlockLead: 'nursery-supplies', subtitle: 'A small work shed behind the nursery', description: 'Pots, soil and gardening supplies are kept here. The work card and Bijoy’s account make the storage arrangements worth a closer look.', image: 'location-nursery.webp', characters: ['bijoy'], objects: [
        { id: 'potting-supply-list', title: 'A supply list', x: 61, y: 43, description: 'The list records quantities and short marks beside several items. It does not identify who collected them.', note: 'A supply list is pinned inside the potting shed. It records quantities but not clearly who collected each item.' },
        { id: 'potting-key-hook', title: 'An empty hook', x: 28, y: 54, description: 'One hook on the wall is cleaner than the others, as though something was recently taken from it.', note: 'An empty hook in the potting shed is cleaner than the surrounding wall. Its former use is unknown.' }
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
      ]},
      { id: 'animal-feed-room', name: 'Feed Room', unlockLead: 'animal-warning', subtitle: 'A narrow store behind the shed', description: 'Feed and tools are kept in a small room behind the enclosure. Panugopal’s repeated gestures suggest that something near this side of the building deserves attention.', image: 'location-animal-shed.webp', characters: ['panugopal'], objects: [
        { id: 'feed-room-hook', title: 'A hanging strap', x: 66, y: 45, description: 'A leather strap hangs from a wooden peg. The end is worn smooth from repeated handling.', note: 'A worn leather strap hangs in the feed room. Its use and connection to the warning are not yet established.' },
        { id: 'feed-room-slate', title: 'A slate with marks', x: 31, y: 55, description: 'Several small strokes have been made on a slate. They may be tally marks or a record of routine work.', note: 'A slate in the feed room bears several short marks. Their meaning is uncertain.' }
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
      ]},
      { id: 'nepal-working-desk', name: 'Working Desk', unlockLead: 'lab-notation', subtitle: 'A desk crowded with calculations', description: 'Loose sheets and formula books occupy a narrow desk. Nepal’s explanation of his record-keeping gives you a reason to inspect this corner.', image: 'location-laboratory.webp', characters: ['nepal'], objects: [
        { id: 'working-desk-carbon-copy', title: 'A carbon copy', x: 68, y: 43, description: 'A faint duplicate sheet carries a few handwritten corrections. The original document is not among the papers.', note: 'A carbon copy with handwritten corrections lies on Nepal’s working desk. The original is missing.' },
        { id: 'working-desk-blotter', title: 'The desk blotter', x: 30, y: 60, description: 'The blotter has preserved impressions from a page written above it. The words are too incomplete to read as a statement.', note: 'The desk blotter carries faint impressions of writing. They are incomplete and should not be treated as a full message.' }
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
      { id: 'tampered-envelope', title: 'An envelope with a disturbed seal', x: 50, y: 72, storyFlag: 'envelopeTestComplete', description: 'The envelope has been returned with its flap disturbed. The photograph test has exposed a reaction, though the meaning must be judged alongside the rest of the case.', note: 'After the photograph test, the envelope entrusted to Dr. Das was returned with its seal disturbed. This is a significant indication, not a complete explanation by itself.' },
      { id: 'das-music-sleeve', title: 'A worn music sleeve', x: 55, y: 63, unlockLead: 'sitar-enquiry', description: 'The paper sleeve is worn where it has been handled repeatedly. A pencilled notation appears on the inside flap.', note: 'A well-used music sleeve contains a small pencilled notation. It does not establish when the instrument was played.' }
    ],
    subPlaces: [
      { id: 'dr-das-music-alcove', name: 'Music Alcove', unlockLead: 'sitar-enquiry', subtitle: 'A quiet corner adjoining the sitting room', description: 'The sitar is kept here with a few music books. The room is quiet enough that a careful listener might notice details others overlook.', image: 'study-background.png', characters: ['dr-das'], objects: [
        { id: 'music-bookmark', title: 'A marked music page', x: 65, y: 44, description: 'A page has been marked midway through a composition. It shows where someone may have stopped, but not when.', note: 'A music page is marked midway through a composition. It does not establish when the sitar was played.' },
        { id: 'music-chair', title: 'The chair by the window', x: 28, y: 55, description: 'The chair is angled towards the window. From here the garden path can be seen.', note: 'A chair in the music alcove faces the garden path. It offers a view of the grounds.' }
      ]},
      { id: 'dr-das-medicine-cupboard', name: 'Medicine Cupboard', unlockLead: 'medical-practice', subtitle: 'A locked cabinet of private supplies', description: 'A compact cupboard stands beside the desk. Dr. Das’s remarks about his former practice make it worth asking about the cabinet, though nothing here should be assumed suspicious merely because it is locked.', image: 'study-background.png', characters: ['dr-das'], objects: [
        { id: 'medicine-cupboard-labels', title: 'Bottle labels', x: 72, y: 43, description: 'Several labels have been rewritten. The names are not clear enough to identify their contents.', note: 'Some labels inside the medicine cupboard appear to have been rewritten. Their contents are not established.' },
        { id: 'medicine-cupboard-key', title: 'A small key', x: 29, y: 57, description: 'A small key lies in a dish near the cabinet. It may belong to the cupboard, but the fit has not been tested.', note: 'A small key is kept in a dish beside the medicine cupboard. Its purpose is uncertain.' }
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
    id: 'nishanath', name: 'Nishanath Sen', role: 'Owner of Golap Colony', initials: 'NS', tone: 'Measured and worried', voiceStyle: 'Educated Calcutta Bengali; measured, courteous, occasionally code-switches into Bengali', pauseMs: 880, pauseText: 'pauses, choosing his words carefully',
    greeting: 'Ah, Mr. Bakshi… I am glad you have come. For a while I wondered whether I was making too much of it. But this has gone on for weeks now, and I can no longer dismiss it.',
    topics: [
      { keys: ['car', 'motor', 'part', 'vehicle', 'thrown', 'connecting', 'gaari', 'gari', 'গাড়ি', 'গাড়ির', 'মোটর', 'যন্ত্রাংশ', 'খুচরো'], lead: 'threat-pattern', responses: [
        'One evening, a piece of a motor car came flying into the compound. Then, a few nights later, another. I have kept them, naturally. It is the pattern of it that troubles me, you see.',
        'Who is doing it? I cannot tell you, Mr. Bakshi. They come when the house is quiet. Bujhlen… whoever it is, they mean for me to notice.'
      ] },
      { keys: ['sunayana', 'actress', 'woman', 'identity', 'name', 'naam', 'সুনয়না', 'অভিনেত্রী', 'পরিচয়', 'নাম'], lead: 'identity-suspicion', responses: [
        'There is a woman here… I cannot get her face out of my mind. I may be mistaken, but I believe she was once known as Sunayana. I have nothing that I would call proof. Not yet.',
        'I would rather not name the person until I am certain. But the resemblance is difficult to put out of my mind.'
      ] },
      { keys: ['colony', 'resident', 'people', 'live', 'history', 'কলোনি', 'লোকজন', 'বাসিন্দা', 'বাগান'], responses: [
        'I wanted Golap Colony to be a refuge. Most of these people have had a hard time elsewhere. Here they work, keep to their own business… and, more or less, live in peace.',
        'It is an unusual household, I grant you. But I have never believed a man should be judged only by what has happened to him in the past.'
      ] },
      { keys: ['threat', 'blackmail', 'why', 'afraid', 'worry', 'হুমকি', 'ভয়', 'ব্ল্যাকমেল'], responses: [
        'I wish I knew what they wanted. But this is no childish prank, Mr. Bakshi. One does not keep throwing bits of machinery into a man’s garden for amusement.',
        'Perhaps they mean to frighten me into doing something. I cannot imagine what. That is precisely what makes it so unpleasant.'
      ] },
      { keys: ['bijoy'], response: 'Bijoy is my nephew. He works hard in the nursery and knows the estate better than most of us. He is a good lad, though perhaps a little too quick to take things to heart.' },
      { keys: ['routine', 'schedule', 'morning', 'evening', 'household', 'রুটিন', 'সময়', 'সকাল', 'সন্ধ্যা', 'পেছনের বারান্দা'], lead: 'nishanath-routine', responses: ['The household has its habits, Mr. Bakshi. The back veranda is used more than one might think—deliveries, errands, the ordinary movement of the day.', 'I keep a fairly regular routine. If you wish to understand the colony, you might pay attention to who comes and goes behind the house.'] }
    ],
    fallback: 'I am afraid I have no answer to that, Mr. Bakshi. I would rather tell you what I know than make a guess.'
  },
  bijoy: {
    id: 'bijoy', name: 'Bijoy', role: 'Nishanath’s relative; works in the nursery', initials: 'B', tone: 'Earnest, somewhat guarded', voiceStyle: 'Young Calcutta Bengali; informal, quick, lightly colloquial', pauseMs: 500, pauseText: 'hesitates for a moment',
    greeting: 'Oh, you’re Mr. Bakshi? Kaku has been waiting for you. I only hope you can put an end to all this… whatever it is.',
    topics: [
      { keys: ['nursery', 'rose', 'flower', 'garden', 'work', 'phool', 'kaaj', 'নার্সারি', 'গোলাপ', 'ফুল', 'কাজ', 'চারা'], responses: [
        'Most of my day goes here, among the roses. Watering, pruning, shifting pots—there’s always something. Ekhane kaaj-er shesh nei, you know? By the time I look up, half the day is gone.',
        'The nursery keeps me busy. Usually in the morning, then again later if something needs doing. I don’t keep looking at the clock, to be honest.'
      ], lead: 'colony-routine' },
      { keys: ['nishanath', 'uncle', 'sen'], response: 'Kaku hasn’t been himself. He says he’s perfectly all right, but… no, I can see he’s worried. These things have got under his skin.' },
      { keys: ['people', 'resident', 'colony', 'everyone'], response: 'Odd bunch, aren’t we? Some get along, some don’t. Ekhane shobai nijer moto thake. Best not to interfere unless you have to.' },
      { keys: ['sunayana', 'actress', 'past'], response: 'Sunayana? I am afraid I know nothing about her. If Uncle has a suspicion, you had better ask him how it began.' },
      { keys: ['delivery', 'supplies', 'tools', 'seedling', 'potting', 'nursery', 'সরবরাহ', 'নার্সারি', 'চারা', 'বীজ', 'মাটি', 'টব', 'সার'], lead: 'nursery-supplies', responses: ['The supplies come in batches. Pots, soil, seed trays… that sort of thing. We keep the main stock near the beds, but there’s a little shed behind the nursery too.', 'You noticed the work card? Hm. It only makes sense if you know where we keep the extra tools and pots. I can show you the way.'] }
    ],
    fallback: 'I am not sure I follow you, Mr. Bakshi. Do you mean something that happened in the nursery, or something else?'
  },
  mukul: {
    id: 'mukul', name: 'Mukul', role: 'A resident of the colony', initials: 'M', tone: 'Quiet and observant', voiceStyle: 'Soft-spoken Bengali; careful, understated, notices small details', pauseMs: 760, pauseText: 'thinks for a moment before answering',
    greeting: 'Good morning, Mr. Bakshi. I heard you might come by. I… well, I’ll tell you what I can. I can’t promise it’ll be much.',
    topics: [
      { keys: ['colony', 'people', 'resident', 'কলোনি', 'লোকজন', 'বাসিন্দা'], responses: [
        'When you see the same people every day, you begin to know their habits. Chhoto chhoto bodol… those are what catch your eye. Not always the big things.',
        'Everyone has their own little routine. After a while, you notice when someone isn’t where they ought to be. You do, even if you don’t mean to.'
      ] },
      { keys: ['bijoy', 'nursery', 'flower', 'বিজয়', 'নার্সারি', 'ফুল'], response: 'Bijoy is nearly always with the plants. He knows the nursery very well. I think he would rather be there than indoors.' },
      { keys: ['sound', 'noise', 'night', 'শব্দ', 'রাত'], response: 'I heard something one night. A sound from outside, I think. But I couldn’t make it out, and I don’t want to say it was something when I am not sure.' }
    ],
    fallback: 'I am sorry, I cannot think of anything useful just now. Perhaps I shall remember if you ask me again later.'
  },
  panugopal: {
    id: 'panugopal', name: 'Panugopal', role: 'A resident who communicates with difficulty', initials: 'P', tone: 'Quiet; communicates through gestures', voiceStyle: 'Primarily non-verbal; gestures and short sounds', pauseMs: 1050, pauseText: 'looks away, then gestures slowly',
    greeting: 'Panugopal looks up. Recognition passes over his face; he gives you a small nod. He waits, one hand resting near the doorframe.',
    topics: [
      { keys: ['sound', 'noise', 'night', 'heard', 'bell', 'raat', 'shobdo', 'ghonta', 'শব্দ', 'রাত', 'ঘণ্টা', 'শুনেছেন'], lead: 'panugopal-signal', responses: [
        'Panugopal’s expression changes. He turns towards the yard and taps the side of his ear. Then he points beyond the shed, as if he heard something there.',
        'He shakes his head, then repeats the gesture: ear, yard, then a quick movement of his hand. Whatever he heard, he wants you to understand that it came from outside.'
      ] },
      { keys: ['object', 'thing', 'show', 'point'], lead: 'panugopal-signal', response: 'He glances towards a shelf and raises one finger. When you look there, he gives a short, emphatic nod.' },
      { keys: ['gesture', 'signal', 'bell', 'yard', 'ঘণ্টা', 'ইশারা'], lead: 'animal-warning', responses: ['Panugopal taps the little bell, then points behind the shed. He repeats the movement, slower this time, watching to see if you follow.', 'He makes a small ringing motion with his hand… then points to the back wall. It is not a word, but it is a deliberate direction.'] }
    ],
    fallback: 'Panugopal watches you carefully. He seems to understand, but the answer will not come in words. He makes a small gesture and waits to see whether you have understood.'
  },
  brajadas: {
    id: 'brajadas', name: 'Brajadas', role: 'A worker at the colony', initials: 'BR', tone: 'Cautious and practical', voiceStyle: 'Rural Bengali inflection; respectful, plain-spoken, uses Babu', pauseMs: 820, pauseText: 'rubs his hands and thinks',
    greeting: 'Haan, Babu? Just a moment, mind. This work won’t do itself. What is it you wanted to ask?',
    topics: [
      { keys: ['work', 'colony', 'day', 'routine', 'কাজ', 'কলোনি', 'সকাল'], responses: [
        'Ki bolbo, Babu… কাজ তো লেগেই আছে. I look after the place, help where I can. A man keeps busy, then no trouble comes looking for him.',
        'I go about the grounds for work. People come, people go. I see them, naturally, but I don’t go asking everyone where they’re off to. That would not be right, Babu.'
      ] },
      { keys: ['panugopal', 'animal', 'shed', 'পানুগোপাল', 'পশু', 'শেড'], response: 'Panugopal is mostly with the animals. He notices plenty, more than people give him credit for. But making others understand… that is another matter.' },
      { keys: ['nishanath', 'babu', 'owner', 'নিশানাথ', 'বাবু'], response: 'Nishanath-babu has done a great deal for the people here. Not everyone agrees with him, but I have never known him to turn away someone in need.' },
      { keys: ['sitar', 'music', 'gaan', 'bajna', 'সেতার', 'সঙ্গীত', 'গান', 'সুর', 'শুনেছেন'], lead: 'sitar-witness', proofFlag: 'brajadas-heard-sitar', responses: [
        'The sitar? Haan, Babu… I did hear it that evening. From somewhere inside the quarters, I think. But I did not see who was playing. Ears are not eyes, after all.',
        'Yes, there was music. I remember the sound. But do not ask me to swear who held the instrument. I was outside, doing my own work.'
      ] },
      { keys: ['night', 'evening', 'heard'], response: 'At night? I am not always in the same place. You would have to be more exact about the day, Babu.' }
    ],
    fallback: 'I would not like to tell you something that is not so, Babu. Ask me about a particular day or person, and I shall try to remember.'
  },
  nepal: {
    id: 'nepal', name: 'Nepal Gupta', role: 'A resident with a laboratory', initials: 'NG', tone: 'Proud and argumentative', voiceStyle: 'Educated, formal Bengali; precise and impatient with vague questions', pauseMs: 620, pauseText: 'takes a measured breath',
    greeting: 'Mr. Bakshi. So, you have arrived. I hope we may proceed on evidence rather than gossip. There is quite enough of the latter in this colony.',
    topics: [
      { keys: ['laboratory', 'experiment', 'science', 'bottle', 'specimen', 'ল্যাবরেটরি', 'বোতল', 'নমুনা'], lead: 'laboratory-record', responses: [
        'This is my laboratory. Many years of work have gone into arranging it. Please, Mr. Bakshi—without asking, do not handle the instruments. I am rather particular about that.',
        'The bottles are labelled; the records are in order. If you have a question, ask it directly, Mr. Bakshi. I see no reason to deliver a lecture on my work.'
      ] },
      { keys: ['nishanath', 'sen', 'owner'], response: 'Nishanath Sen means well, but he has his own ideas about how the colony ought to be run. I do not always share them.' },
      { keys: ['people', 'colony', 'resident'], response: 'You will find no shortage of strong opinions here. That is not the same thing as a crime, Mr. Bakshi.' },
      { keys: ['argument', 'quarrel', 'disagree'], response: 'A disagreement is not a scandal. I have had words with people here, as anyone might. I fail to see why that should interest you.' },
      { keys: ['notation', 'margin', 'entries', 'formula', 'খাতা', 'লেখা'], lead: 'lab-notation', responses: ['Those are working notes, Mr. Bakshi. I make abbreviated entries because I understand my own system perfectly well.', 'You have been looking at the margins? Hm. The full calculations are kept separately, on the desk at the back.'] }
    ],
    fallback: 'That is far too vague, Mr. Bakshi. Be kind enough to ask something specific, and I may be able to help.'
  },
  'dr-das': {
    id: 'dr-das', name: 'Dr. Bhujangadhar Das', role: 'Physician and resident', initials: 'DD', tone: 'Cultivated and courteous', voiceStyle: 'Cultivated, western-educated Bengali; smooth, composed, faintly theatrical', pauseMs: 930, pauseText: 'lets a small silence pass',
    greeting: 'Ah, Mr. Bakshi… do come in. The colony has not bored you already, I hope? বসুন, বসুন. Now, what is it you wished to ask?',
    topics: [
      { keys: ['sitar', 'music', 'play', 'instrument', 'gaan', 'bajano', 'সেতার', 'সঙ্গীত', 'গান', 'বাজান'], lead: 'sitar-enquiry', responses: [
        'The sitar? Yes, I play a little. One must have some occupation in the quieter hours, must one not? Though I make no claim to mastery.',
        'I am fond of music. Not a great musician, I assure you. A little practice in the evening… it passes the time rather pleasantly.'
      ] },
      { keys: ['doctor', 'medical', 'profession', 'work', 'চিকিৎসা', 'ডাক্তার', 'ওষুধ'], response: 'I practised medicine for many years. One does not quite lose the habit of observing people, even after leaving the profession.' },
      { keys: ['nishanath', 'sen', 'colony'], response: 'Nishanath-babu has attempted something rather unusual here. A community of people who might not easily find a place elsewhere. It is an interesting experiment.' },
      { keys: ['sunayana', 'actress', 'identity'], response: 'Sunayana? I am afraid that name means little to me. And I would be wary of attaching a name to a face on resemblance alone.' },
      { keys: ['evening', 'night', 'where'], response: 'My evenings? Usually here in my quarters. A book, perhaps the sitar for a little while. Nothing very remarkable, really.' },
      { keys: ['medicine', 'prescription', 'bottle', 'cabinet', 'ওষুধ', 'চিকিৎসা', 'বোতল', 'ক্যাবিনেট'], lead: 'medical-practice', responses: ['There are a few remnants of my medical practice in the cupboard. Nothing of consequence, I assure you. The cabinet is quite ordinary.', 'Ah… the medicine cupboard. I keep a few things there from my old days as a physician. You may look at the cabinet, though I would prefer you not disturb the bottles.'] }
    ],
    fallback: 'My dear Mr. Bakshi, I am not quite sure what you are asking. Perhaps you could put it more plainly.'
  },
  banalakshmi: {
    id: 'banalakshmi', name: 'Banalakshmi', role: 'A resident who works with needle and thread', initials: 'Ḃ', tone: 'Reserved', voiceStyle: 'Quiet Bengali; sparse phrases, guarded, occasionally hesitant', pauseMs: 980, pauseText: 'lowers her eyes for a moment',
    greeting: 'Yes, Mr. Bakshi? I was working… is something the matter?',
    topics: [
      { keys: ['work', 'sew', 'stitch', 'tailor', 'cloth', 'সেলাই', 'কাপড়', 'কাজ', 'সুতো', 'জামা'], responses: [
        'I do the household mending. Stitching, a little alteration here and there. It keeps the hands busy… which is sometimes a good thing.',
        'There is always something to mend. I prefer quiet work. It asks no questions, and I needn’t answer any.'
      ] },
      { keys: ['past', 'name', 'sunayana', 'actress', 'অতীত', 'পরিচয়', 'সুনয়না', 'পুরনো নাম'], responses: [
        'My past? না… I do not speak of it with people I hardly know. Please, do not take offence.',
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
