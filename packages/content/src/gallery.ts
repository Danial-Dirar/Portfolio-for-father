import type { Photo, PhotoStory } from './types.js';

const p = (src: string, width: number, height: number, alt: string, caption: string, place?: string): Photo => ({
  src: `/photos/${src}.jpg`, width, height, alt, caption, place,
});

export const portraits = {
  formal: p('portrait-formal', 1098, 1288, 'Portrait of Dr Md. Iquebal Hossain in a navy suit and blue tie', 'Dr Md. Iquebal Hossain'),
  field: p('portrait-field', 1800, 1796, 'Dr Hossain outdoors in a light blue shirt, glass building behind him', 'Dr Md. Iquebal Hossain'),
};

export const landscapes = {
  canal: p('barind-canal', 1800, 810, 'An irrigation canal running straight between bright green rice fields under a blue sky', 'A re-excavated canal holding monsoon water between Aman paddies', 'Barind Tract'),
  horizon: p('paddy-horizon', 1800, 810, 'Flat green paddy stretching to a hazy horizon', 'Paddy to the horizon', 'Northwest Bangladesh'),
  farmer: p('farmer-paddy', 1800, 1012, 'A farmer in a straw hat checking ripening rice', 'Ripening rice, the reason every drop is counted', 'Barind Tract'),
};

export const stories: PhotoStory[] = [
  {
    id: 'iwmi-india',
    title: 'Learning to bank floodwater, with IWMI in India',
    lede: 'In June 2016 the International Water Management Institute trained him in Underground Taming of Floods for Irrigation (UTFI): capturing monsoon floods in village ponds and sending them down recharge wells. The pilot sites in Rampur District made the local paper.',
    photos: [
      p('pavelic-iwmi', 1800, 1349, 'Three men standing in a hotel lobby; Dr Hossain in the middle in a patterned shirt, Dr Paul Pavelic on the right in a red shirt', 'With Dr Paul Pavelic of IWMI (right), who led the institute’s UTFI research', 'India, 2016'),
      p('utfi-recharge-site', 756, 504, 'A group standing on the concrete ring of a recharge well inside a dry excavated pond', 'On the ring of a UTFI recharge well, dug into a village pond', 'Rampur District, India, 2016'),
      p('rampur-field', 820, 547, 'Eight people standing in a grassy field next to a red jeep', 'The training cohort at a field site', 'Rampur District, India, 2016'),
      p('iwmi-team-india', 756, 504, 'Four men in a lobby in front of a decorative wall', 'With the IWMI team', 'India, 2016'),
      p('hindustan-clipping', 1000, 522, 'A Hindi newspaper clipping from Hindustan dated 9 June 2016 with a photo of the visiting team', 'Hindustan (Moradabad edition) covers the team’s visit to a pond being excavated under MGNREGA', '9 June 2016'),
    ],
  },
  {
    id: 'china',
    title: 'Study tours in China',
    lede: 'Two visits years apart: an early exchange that took in Beijing and Shanxi, and a later tour of the companies building the solar pumps and panels now used in Barind irrigation.',
    photos: [
      p('lorentz-solar', 1280, 960, 'Five visitors in front of a LORENTZ wall display about solar water pumping', 'At LORENTZ, makers of solar pumps for irrigation and drinking water', 'China'),
      p('jinko-factory', 1280, 960, 'Five visitors in front of a large screen at the JinKO Solar smart factory', 'Inside the JinKO Solar smart factory', 'China'),
      p('mutianyu-group', 1280, 960, 'Five people giving thumbs up on the Great Wall with green mountains behind', 'The delegation on the Great Wall', 'Mutianyu, Beijing'),
      p('shanghai-bund', 1280, 960, 'A group on the Bund at night with the lit Shanghai skyline behind', 'The Bund at night', 'Shanghai'),
      p('great-wall-early', 1800, 1195, 'Dr Hossain standing beside an inscribed stone on the Great Wall', 'An earlier visit to the Great Wall', 'Beijing'),
      p('china-calligraphy', 1800, 1195, 'Four men holding up a Chinese ink painting of bamboo on a terrace', 'Receiving a bamboo ink painting from a Chinese host', 'Beijing'),
      p('qiao-compound', 1800, 1195, 'Four men posing in front of a large carved stone with red Chinese characters', 'At the Qiao Family Compound', 'Shanxi'),
    ],
  },
  {
    id: 'barind',
    title: 'In the Barind',
    lede: 'Thirty-one years of field offices, canals, ponds and deep tube wells across the red soils of the northwest.',
    photos: [
      p('in-the-paddy', 1600, 720, 'Dr Hossain in a pink checked shirt and a cap, standing alone in a green rice field that runs to the horizon', 'Among the rice fields'),
      p('canal-bridge', 1600, 720, 'Dr Hossain and a colleague reading papers on a concrete bridge over an irrigation channel, trees behind', 'Going through papers on a canal bridge during a site visit', 'Barind Tract'),
      p('pond-users-meeting', 1600, 720, 'Officials seated at a long table under a Bangla banner from BMDA Dinajpur', 'A meeting with the people who use a re-excavated pond, held under BMDA’s surface water irrigation project for greater Dinajpur and Joypurhat', 'Dinajpur'),
      p('dtw-pump-house', 1280, 590, 'Officials and visitors standing beside the concrete outlet of a deep tube well pump house', 'Visitors at a deep tube well pump house', 'Barind Tract'),
      p('barind-leadership-workshop', 1280, 724, 'A large group outside a guest house holding a banner for the Leadership Workshop on Transforming Barind Agriculture', 'Leadership Workshop on Transforming Barind Agriculture, organised with the 2030 Water Resources Group, BMDA and the Rural Development Academy', 'Bogra, 2017'),
      p('barind-field-visit', 1800, 1013, 'Six officials standing beside a lotus-covered pond on a field visit', 'Inspecting a re-excavated pond that now stores water for irrigation and recharge', 'Barind Tract'),
      p('canal-reexcavation', 1800, 1350, 'Children fishing in a freshly re-excavated canal full of water', 'A re-excavated canal, months after the work', 'June 2011'),
      p('traditional-lift', 1200, 1600, 'Farmers operating a bamboo lever lift to raise water into a field channel', 'Water lifted by hand: the irrigation that came before deep tube wells', 'Northwest Bangladesh'),
      landscapes.farmer,
    ],
  },
  {
    id: 'prime',
    title: 'Prime University',
    lede: 'Since January 2026 he has headed the Department of Civil Engineering at Prime University in Dhaka.',
    photos: [
      p('prime-ai-seminar', 1204, 1600, 'Dr Hossain at a lectern in front of a screen reading Seminar on Implications of Artificial Intelligence in Civil Engineering', 'Chairing the department’s seminar on artificial intelligence in civil engineering', 'Prime University, 2 October 2026'),
      p('prime-teachers-reception', 1600, 1204, 'Students with lanyards presenting Dr Hossain with a flower; the screen behind reads Teacher’s Reception, Fall 2026, Department of Civil Engineering', 'The department’s Teacher’s Reception, Fall 2026', 'Prime University'),
      p('prime-posters', 1600, 1200, 'Faculty members looking at research posters along a university corridor beside a Hall of Fame board', 'Looking at student posters', 'Prime University'),
    ],
  },
  {
    id: 'service',
    title: 'Lecture halls, panels and workshops',
    lede: 'Since leaving BMDA he has turned to teaching, advising and sharing what the Barind taught him.',
    photos: [
      p('cifar-talk', 1800, 675, 'Dr Hossain speaking at a podium beside a panel, under a banner reading AI for Climate-Resilient Water Management in Bangladesh', 'Speaking at the CIFAR, University of Toronto and UCL workshop on AI for climate-resilient water management', 'University of Dhaka, November 2026'),
      p('cifar-workshop', 1800, 1355, 'Workshop participants standing in a row behind a long table', 'Workshop speakers and organisers', 'University of Dhaka, November 2026'),
      p('bmda-farewell', 1280, 597, 'Dr Hossain receiving a crest on a flower-decked stage under a farewell banner', 'Farewell from BMDA after 31 years', 'Rajshahi'),
      p('bauet-advisory-panel', 1280, 960, 'Faculty members in blazers standing in a meeting room under a banner for the 4th Industrial Advisory Panel Meeting', '4th Industrial Advisory Panel meeting, Department of Civil Engineering, BAUET', 'Natore, 18 December 2025'),
      p('iwmi-renew', 1153, 474, 'Large group photo at an IWMI RENEW workshop', 'IWMI RENEW workshop on nature-based water solutions for food systems', 'Dhaka'),
      p('renew-session', 1800, 1350, 'Dr Hossain taking notes at a round table during a workshop session', 'Working session on the Barind', 'Dhaka'),
      p('barind-flipchart', 1280, 960, 'Dr Hossain speaking into a microphone beside a flip chart headed Barind, colleagues seated at a round table', 'Leading the session on the Barind', 'IWMI RENEW workshop, Dhaka'),
      p('water-hackathon', 800, 497, 'Jury members and a team holding a large Water Hackathon prize cheque in front of a BRAC, Canada and IWMI backdrop', 'The final of the Water Hackathon on the safe water crisis in the Barind, where he sat on the jury', 'BRAC, GCA and IWMI, November 2025'),
      p('sau-freshers-2026', 1600, 1200, 'Guests seated below a screen announcing the faculty freshers’ reception 2026 in Bangla', 'Special guest at the freshers’ reception of the Faculty of Agricultural Engineering and Technology', 'Sylhet Agricultural University, 26 July 2026'),
      p('iom-model-training', 1280, 622, 'Dr Hossain in a cap receiving a certificate in front of a Groundwater Model User Training banner from IOM', 'Receiving his certificate at the IOM groundwater model user training', 'University of Dhaka, November 2019'),
      p('nata-iwrm-closing', 1280, 960, 'A speaker at a lectern beside a slide reading Closing Ceremony, Integrated Water Resources Management in Agriculture', 'Closing ceremony of the course on Integrated Water Resources Management in Agriculture', 'NATA, Gazipur, 20 February 2025'),
      p('iccei-2025', 800, 600, 'Four people exchanging a certificate beside a lectern decked with pink flowers and an ICCEI 2025 banner', 'Certificates at ICCEI 2025', 'RUET, Rajshahi'),
      p('sau-students', 1800, 1200, 'A large group of students and faculty on the steps of a university building', 'With students of the Faculty of Agricultural Engineering', 'Sylhet Agricultural University'),
      p('lab-students', 1800, 1350, 'Dr Hossain with students in lab coats at a chemistry bench', 'In the water quality lab with students', 'Bangladesh'),
      p('cee-colleagues', 1800, 1355, 'Twelve faculty members in front of a brick wall reading Civil and Environmental Engineering', 'With colleagues of a Civil and Environmental Engineering department', 'Bangladesh'),
    ],
  },
];
