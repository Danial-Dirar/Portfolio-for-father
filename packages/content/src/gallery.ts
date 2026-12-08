import type { PagePhoto, PagePhotoSlot, Photo, PhotoStory } from './types.js';

const p = (src: string, width: number, height: number, alt: string, caption: string, place?: string): Photo => ({
  src: `/photos/${src}.jpg`, width, height, alt, caption, place,
});

export const portraits = {
  formal: p('portrait-formal', 1098, 1288, 'Portrait of Dr Md. Iquebal Hossain in a navy suit and blue tie', 'Dr Md. Iquebal Hossain'),
  field: p('portrait-field', 1800, 1796, 'Dr Hossain outdoors in a light blue shirt, glass building behind him', 'Dr Md. Iquebal Hossain'),
};

/**
 * The photo archive. Since 7 December 2026 it uses only the photographs the
 * family supplied in that batch; captions say only what the photo or its
 * banner shows.
 */
export const stories: PhotoStory[] = [
  {
    id: 'barind',
    title: 'In the Barind',
    lede: 'Thirty-one years of field offices, canals, ponds and deep tube wells across the red soils of the northwest.',
    photos: [
      p('in-the-paddy', 1600, 720, 'Dr Hossain in a pink checked shirt and a cap, standing alone in a green rice field that runs to the horizon', 'Among the rice fields'),
      p('canal-bridge', 1600, 720, 'Dr Hossain and a colleague reading papers on a concrete bridge over an irrigation channel, trees behind', 'Going through papers on a canal bridge during a site visit', 'Barind Tract'),
      p('barind-field-visit', 1800, 1013, 'Six officials standing beside a lotus-covered pond on a field visit', 'Inspecting a re-excavated pond that now stores water for irrigation and recharge', 'Barind Tract'),
      p('pond-users-meeting', 1600, 720, 'Officials seated at a long table under a Bangla banner from BMDA Dinajpur', 'A meeting with the people who use a re-excavated pond, held under BMDA’s surface water irrigation project for greater Dinajpur and Joypurhat', 'Dinajpur'),
      p('dtw-pump-house', 1280, 590, 'Officials and visitors standing beside the concrete outlet of a deep tube well pump house', 'Visitors at a deep tube well pump house', 'Barind Tract'),
      p('barind-leadership-workshop', 1280, 724, 'A large group outside a guest house holding a banner for the Leadership Workshop on Transforming Barind Agriculture', 'Leadership Workshop on Transforming Barind Agriculture, organised with the 2030 Water Resources Group, BMDA and the Rural Development Academy', 'Bogra, 2017'),
      p('bmda-video-workshop', 1280, 960, 'A full hall facing a stage and a screen showing a speaker joining by video, under a BMDA project banner', 'A BMDA project workshop, with a speaker joining by video'),
      p('bmda-farewell', 1280, 597, 'Dr Hossain receiving a crest on a flower-decked stage under a farewell banner', 'Farewell from BMDA after 31 years', 'Rajshahi'),
    ],
  },
  {
    id: 'abroad',
    title: 'India and China',
    lede: 'In June 2016 the International Water Management Institute trained him in Underground Taming of Floods for Irrigation (UTFI) in India, and the pilot sites in Rampur District made the local paper. Study tours took him to China.',
    photos: [
      p('pavelic-iwmi', 1800, 1349, 'Three men standing in a hotel lobby; Dr Hossain in the middle in a patterned shirt, Dr Paul Pavelic on the right in a red shirt', 'With Dr Paul Pavelic of IWMI (right), who led the institute’s UTFI research', 'India, 2016'),
      p('rampur-field', 820, 547, 'Eight people standing in a grassy field next to a red jeep', 'The training cohort at a field site', 'Rampur District, India, 2016'),
      p('iwmi-team-india', 756, 504, 'Four men in a lobby in front of a decorative wall', 'With the IWMI team', 'India, 2016'),
      p('hindustan-clipping', 1000, 522, 'A Hindi newspaper clipping from Hindustan dated 9 June 2016 with a photo of the visiting team', 'Hindustan (Moradabad edition) covers the team’s visit to a pond being excavated under MGNREGA', '9 June 2016'),
      p('mutianyu-group', 1280, 960, 'Five people giving thumbs up on the Great Wall with green mountains behind', 'The delegation on the Great Wall', 'Mutianyu, Beijing'),
      p('china-station', 1600, 1062, 'Five travellers standing together in a busy railway station hall with Chinese signs', 'The delegation at a railway station', 'China'),
    ],
  },
  {
    id: 'workshops',
    title: 'Workshops and conferences',
    lede: 'Working sessions, trainings and conferences on the Barind, groundwater modelling and climate-resilient water management.',
    photos: [
      p('barind-flipchart', 1280, 960, 'Dr Hossain speaking into a microphone beside a flip chart headed Barind, colleagues seated at a round table', 'Leading the session on the Barind', 'IWMI RENEW workshop, Dhaka'),
      p('renew-session', 1800, 1350, 'Dr Hossain taking notes at a round table during a workshop session', 'Working session on the Barind', 'Dhaka'),
      p('iwmi-renew', 1153, 474, 'Large group photo at an IWMI RENEW workshop', 'IWMI RENEW workshop on nature-based water solutions for food systems', 'Dhaka'),
      p('cifar-talk', 1800, 675, 'Dr Hossain speaking at a podium beside a panel, under a banner reading AI for Climate-Resilient Water Management in Bangladesh', 'Speaking at the CIFAR, University of Toronto and UCL workshop on AI for climate-resilient water management', 'University of Dhaka, November 2026'),
      p('cifar-workshop', 1800, 1355, 'Workshop participants standing in a row behind a long table', 'Workshop speakers and organisers', 'University of Dhaka, November 2026'),
      p('workshop-conversation', 800, 388, 'Dr Hossain in a cap and striped shirt talking with a foreign researcher in a suit, a workshop hall behind them', 'Between sessions at a workshop'),
      p('heat-inception-workshop', 1600, 1200, 'Dr Hossain with two colleagues in front of a banner for an inception workshop on machine-learning approaches to sustainable irrigation', 'Inception workshop of a HEAT sub-project on machine learning for sustainable irrigation'),
      p('water-hackathon', 800, 497, 'Jury members and a team holding a large Water Hackathon prize cheque in front of a BRAC, Canada and IWMI backdrop', 'The final of the Water Hackathon on the safe water crisis in the Barind, where he sat on the jury', 'BRAC, GCA and IWMI, November 2025'),
      p('hackathon-group', 1280, 960, 'A large group of participants, jury and organisers posing on a stage after the Water Hackathon', 'Participants and jury after the Water Hackathon', 'November 2025'),
      p('iom-model-training', 1280, 622, 'Dr Hossain in a cap receiving a certificate in front of a Groundwater Model User Training banner from IOM', 'Receiving his certificate at the IOM groundwater model user training', 'University of Dhaka, November 2019'),
      p('nata-iwrm-closing', 1280, 960, 'A speaker at a lectern beside a slide reading Closing Ceremony, Integrated Water Resources Management in Agriculture', 'Closing ceremony of the course on Integrated Water Resources Management in Agriculture', 'NATA, Gazipur, 20 February 2025'),
      p('iccei-2025', 800, 600, 'Four people exchanging a certificate beside a lectern decked with pink flowers and an ICCEI 2025 banner', 'Certificates at ICCEI 2025', 'RUET, Rajshahi'),
      p('workshop-colleagues', 1600, 1200, 'Dr Hossain standing with two women colleagues in a seminar room', 'With colleagues at a workshop'),
    ],
  },
  {
    id: 'teaching',
    title: 'Teaching and universities',
    lede: 'Since January 2026 he has headed the Department of Civil Engineering at Prime University in Dhaka. Before that he lectured at Sylhet Agricultural University and sat on advisory panels at RUET and BAUET.',
    photos: [
      p('prime-ai-seminar', 1204, 1600, 'Dr Hossain at a lectern in front of a screen reading Seminar on Implications of Artificial Intelligence in Civil Engineering', 'Chairing the department’s seminar on artificial intelligence in civil engineering', 'Prime University, 2 October 2026'),
      p('prime-teachers-reception', 1600, 1204, 'Students with lanyards presenting Dr Hossain with a flower; the screen behind reads Teacher’s Reception, Fall 2026, Department of Civil Engineering', 'The department’s Teacher’s Reception, Fall 2026', 'Prime University'),
      p('prime-students', 1536, 1024, 'Students in uniform and faculty members exchanging a Prime University folder in an office', 'With students and colleagues', 'Prime University'),
      p('prime-posters', 1600, 1200, 'Faculty members looking at research posters along a university corridor beside a Hall of Fame board', 'Looking at student posters', 'Prime University'),
      p('welcome-flowers', 1600, 912, 'Colleagues and students presenting Dr Hossain with flowers, a crest on the table in front of them', 'Welcomed with flowers and a crest'),
      p('ceremony-speech', 1600, 1200, 'Dr Hossain speaking into a microphone at a lectern, guests seated behind a table of flowers', 'Speaking at a university ceremony'),
      p('seminar-front-row', 1600, 901, 'A full seminar hall, faculty members seated in the front row', 'In the front row of a seminar'),
      p('sau-freshers-2026', 1600, 1200, 'Guests seated below a screen announcing the faculty freshers’ reception 2026 in Bangla', 'Special guest at the freshers’ reception of the Faculty of Agricultural Engineering and Technology', 'Sylhet Agricultural University, 26 July 2026'),
      p('sau-students', 1800, 1200, 'A large group of students and faculty on the steps of a university building', 'With students of the Faculty of Agricultural Engineering', 'Sylhet Agricultural University'),
      p('cee-colleagues', 1800, 1355, 'Twelve faculty members in front of a brick wall reading Civil and Environmental Engineering', 'With colleagues of a Civil and Environmental Engineering department', 'Bangladesh'),
      p('bauet-advisory-panel', 1280, 960, 'Faculty members in blazers standing in a meeting room under a banner for the 4th Industrial Advisory Panel Meeting', '4th Industrial Advisory Panel meeting, Department of Civil Engineering, BAUET', 'Natore, 18 December 2025'),
    ],
  },
];

const fromStories = (name: string, extra: Partial<PagePhoto> = {}): PagePhoto => {
  const found = stories.flatMap((s) => s.photos).find((ph) => ph.src === `/photos/${name}.jpg`);
  if (!found) throw new Error(`No photo named ${name} in the stories`);
  return { ...found, ...extra };
};

/** The photos placed in fixed spots on the home page. */
export const pagePhotos: Record<PagePhotoSlot, PagePhoto> = {
  hero: fromStories('prime-ai-seminar', { focus: '28% 40%' }),
  heroInset: fromStories('in-the-paddy', { focus: '66% 50%', caption: 'In the field, Barind Tract' }),
  research1: fromStories('canal-bridge', { focus: '36% 50%' }),
  research2: fromStories('barind-field-visit'),
  research3: fromStories('barind-flipchart', { focus: '80% 50%' }),
  career: fromStories('bmda-farewell', { focus: '48% 50%' }),
};
