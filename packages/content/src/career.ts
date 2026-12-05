import type { Education, Organisation, Service, Training } from './types.js';

export const education: Education[] = [
  {
    degree: 'PhD in Civil Engineering',
    institution: 'Rajshahi University of Engineering & Technology (RUET)',
    year: 2023,
    grade: 'CGPA 3.88 / 4.00',
    thesis: 'Development of Onsite Surface Water Treatment Unit for Managed Aquifer Recharge in Barind Area, Bangladesh',
    supervisor: 'Prof. Dr. Md. Niamul Bari',
  },
  {
    degree: 'MSc in Civil Engineering',
    institution: 'Rajshahi University of Engineering & Technology (RUET)',
    year: 2011,
    grade: 'CGPA 3.75 / 4.00',
    thesis: 'Groundwater Modelling for Joypurhat District',
  },
  {
    degree: 'BSc in Agricultural Engineering (Irrigation and Water Management)',
    institution: 'Bangladesh Agricultural University (BAU), Mymensingh',
    year: 1991,
    grade: 'Second Class, 9th position',
    thesis: 'Irrigation Methods Suitable for Diversified Crops in Mymensingh District',
  },
];

export const academic: Organisation[] = [
  {
    name: 'Prime University',
    place: 'Dhaka',
    start: 'January 2026',
    end: 'Present',
    roles: [
      {
        title: 'Assistant Professor and Head',
        unit: 'Department of Civil Engineering',
        start: 'January 2026',
        end: 'Present',
        points: [],
      },
    ],
  },
  {
    name: 'Sylhet Agricultural University',
    place: 'Sylhet',
    start: 'September 2023',
    end: 'December 2025',
    roles: [
      {
        title: 'Invited Academic Contributor and Resource Person',
        unit: 'Faculty of Agricultural Engineering and Technology',
        start: 'September 2023',
        end: 'December 2025',
        points: [
          'Lectures, seminars and expert sessions on groundwater management in water-scarce regions, Barind terracing and land development, irrigation technology and water-use efficiency, and irrigation and drainage engineering.',
        ],
      },
    ],
  },
  {
    name: 'Rajshahi University of Engineering & Technology (RUET)',
    place: 'Rajshahi',
    start: '2008',
    end: '2021',
    roles: [
      {
        title: 'Postgraduate Research Fellow (PhD)',
        unit: 'Department of Civil Engineering',
        start: '2012',
        end: '2021',
        points: ['Developed and field-tested an onsite surface water treatment unit for managed aquifer recharge to restore the depleted aquifer of the Barind Tract.'],
      },
      {
        title: 'Postgraduate Research Fellow (MSc)',
        unit: 'Department of Civil Engineering',
        start: '2008',
        end: '2010',
        points: ['Developed a groundwater model for Joypurhat District.'],
      },
    ],
  },
];

/** BMDA career, most recent first. */
export const bmda: Organisation = {
  name: 'Barind Multipurpose Development Authority (BMDA)',
  place: 'Rajshahi',
  start: 'July 1994',
  end: 'December 2025',
  roles: [
    {
      title: 'Additional Chief Engineer',
      unit: 'Planning Wing, Headquarters',
      start: 'December 2025',
      end: 'December 2025',
      points: [
        'Planned, designed and formulated projects on groundwater development, surface water augmentation, rainwater harvesting and managed aquifer recharge.',
        'Took part in policy formulation, strategic and master planning, and supervised study, research, monitoring and evaluation.',
      ],
    },
    {
      title: 'Superintending Engineer',
      unit: 'Planning Wing, Headquarters',
      start: 'April 2024',
      end: 'December 2025',
      points: [
        'Monitored, evaluated and reported on ten ongoing development projects and prepared their evaluation and completion reports.',
        'Supervised research including groundwater modelling by the Institute of Water Modelling (IWM), MAR design for water-stressed areas, and river water irrigation.',
      ],
      projects: [
        'Expansion of Irrigation in Natore District through Best Uses of Surface Water and Conservation of Rain Water',
        'Expansion of Irrigation in Greater Rangpur District through Best Uses of Surface Water and Conservation of Rain Water',
        'Enhancement of Irrigation through Surface Water Augmentation in Greater Dinajpur & Joypurhat District',
        'Rehabilitation of Irrigation Infrastructure Project',
        'Enhancement of Command Area and Irrigation Efficiency through Extension of Subsurface Irrigation Channel and Piloting of Drip Irrigation System',
        'Extension of Irrigation in Barind Area through Conservation of Water in Canal, 2nd Phase',
        'Program on Agricultural and Rural Transformation for Nutrition, Entrepreneurship and Resilience (PARTNER)',
        'Project for Capacity Building Acceleration Including Infrastructure Development of BMDA',
        'Water Supply from Padma River and Extension of Irrigation in Barind Area by Double Lifting System',
        'Minor Irrigation through Pond Re-excavation and Surface Water Augmentation',
      ],
    },
    {
      title: 'Superintending Engineer',
      unit: 'Thakurgaon Circle (Thakurgaon, Panchagarh and Dinajpur)',
      start: 'September 2021',
      end: 'April 2024',
      points: [
        'Administrative head of the circle: work plans, budgets, tenders and human resources.',
        'Supervised surface water and groundwater augmentation for irrigation, and ran training programmes.',
      ],
    },
    {
      title: 'Secretary',
      unit: 'Administration',
      start: 'August 2020',
      end: 'September 2021',
      points: ['Managed BMDA’s administration, including human resources management and development.'],
    },
    {
      title: 'Director',
      unit: 'Research and Training Unit',
      start: 'July 2016',
      end: 'August 2020',
      points: [
        'Ran research with universities and research institutes and supervised IWM modelling studies.',
        'Built training on irrigation, solar systems, prepaid metering and water distribution for farmers, operators and BMDA officials.',
        'Ran internships for students of BAUET, RUET, the University of Rajshahi and others.',
      ],
    },
    {
      title: 'Project Director',
      unit: 'Smart Card-based Prepaid Pump Usages and Energy Measuring System, Phase II',
      start: 'July 2013',
      end: 'June 2016',
      points: [
        'Fitted prepaid pump-use and energy metering to 4,100 deep tube wells, so farmers pay for the water they actually draw and over-pumping falls.',
      ],
    },
    {
      title: 'Project Director',
      unit: 'Command Area Development and Training Project, Phase II',
      start: 'December 2011',
      end: 'June 2013',
      points: [
        'Extended buried-pipe distribution to 2,500 deep tube well schemes, cutting conveyance losses and bringing more land under irrigation.',
      ],
    },
    {
      title: 'Executive Engineer',
      start: 'July 2003',
      end: 'November 2011',
      points: [
        'Supervised irrigation, groundwater development, surface water augmentation, drought management, rural drinking water and MAR structures.',
        'Formulated development project proposals (DPP) and oversaw six headquarters projects.',
      ],
      projects: [
        'Barind DTW Installation Project',
        'Drinking Water Supply from Irrigation Deep Tubewell Project',
        'Barind Rural Road Development Project, Phase III',
        'Activating Inoperable DTW for Irrigation Project',
        'Deep Tubewell Installation Project, Phase II',
        'Barind DTW Electrification Project',
      ],
    },
    {
      title: 'Assistant Engineer',
      start: 'July 1994',
      end: 'June 2003',
      points: [
        'Led field offices across BMDA’s area: deep tube well installation, electrification and solar irrigation.',
        'Built feeder roads, rural drinking water points, buried-pipe networks, and re-excavated ponds and canals for rainwater conservation and recharge.',
      ],
      projects: [
        'Barind Integrated Area Development Project, Phase II',
        'Rural Drinking Water Supply (Pilot) Project',
        'Barind Rural Road Development Project, Phase I',
        'Barind Command Area Development and Training Project',
        'Barind DTW Electrification Project',
      ],
    },
  ],
};

export const earlyCareer: Organisation = {
  name: 'NGO consultancy',
  start: 'February 1993',
  end: 'July 1994',
  roles: [
    { title: 'Assistant Designer', unit: 'Kranti Associates Ltd., for Grameen Krishi Foundation (Grameen Bank)', start: 'May 1994', end: 'July 1994', points: ['Surveyed schemes and designed buried-pipe water distribution systems.'] },
    { title: 'Supervisor, Land Market Survey', unit: 'Polli Unnayon Andolon, for the Jamuna Multipurpose Bridge Authority', start: 'October 1993', end: 'November 1993', points: ['Ran field studies in Tangail on land markets, crop diversification and soils.'] },
    { title: 'Research Assistant', unit: 'Nutrition study, Northeast Regional Project (FAP-6), for the World Bank', start: 'July 1993', end: 'August 1993', points: ['Data processing, analysis and report writing.'] },
    { title: 'Research Investigator', unit: 'Water transport study, FAP-6, for the World Bank', start: 'February 1993', end: 'July 1993', points: ['Interviewed boatmen and traders across the northeast region.'] },
  ],
};

export const modellingStudies: { title: string; years: string }[] = [
  { title: 'Groundwater Model Study for Deep Tube Well Installation Project in Barind Area', years: '2004–2006' },
  { title: 'Groundwater Resource Study and Decision Support System Development of Thakurgaon, Panchagarh, Dinajpur and Joypurhat Districts', years: '2007–2009' },
  { title: 'Determination of Hydro-geological Parameters for Different Regions of Bangladesh, Phase I', years: '2008–2011' },
  { title: 'Groundwater Resources Study and Decision Support System for Rajshahi, Naogaon, Chapai Nawabganj, Pabna, Natore and the rest of Rajshahi Division (BIADP Phase III)', years: '2009–2012' },
  { title: 'Strengthening BMDA’s Capacity on Water Resources Management', years: '2010–2011' },
  { title: 'Groundwater Resources Study and Interactive Information System for Pabna, Sirajganj, Bogra, Gaibandha, Rangpur, Kurigram, Nilphamari and Lalmonirhat', years: '2011–2014' },
  { title: 'Water Resources Management by Mathematical Modelling of the Panchagarh, Thakurgaon, Dinajpur & Joypurhat Integrated Agriculture Development Project Areas', years: '2013–2015' },
];

export const courses: string[] = [
  'Fluid Mechanics',
  'Open Channel Flow',
  'Hydrology',
  'Engineering Materials',
  'Research Methodology',
  'Environmental Engineering I',
  'Environmental Engineering III: Solid and Hazardous Waste Management',
  'Project Planning and Management',
  'Professional Practice, Engineering Ethics, and Communication',
];

export const supervision: { title: string; body: string; date?: string }[] = [
  {
    title: 'Joint supervisor, MS thesis — Department of Geology, University of Dhaka',
    body: 'Spatiotemporal Assessment of Groundwater Irrigation Sustainability in the High Barind and Ganges-Mahananda Floodplain of Northwestern Bangladesh, with Prof. Dr. Kazi Matin Uddin Ahmed. A journal paper is in preparation.',
    date: '2025',
  },
  {
    title: 'Research advisor — Department of Civil Engineering, RUET',
    body: 'With Prof. Dr. Md. Niamul Bari: an MSc on groundwater vulnerability (DRASTIC index) and 14 undergraduate studies on machine-learning groundwater forecasts, SWAT recharge modelling, recharge-well siting, pond-fed supplementary irrigation and rainwater harvesting.',
  },
];

export const training: Training[] = [
  { title: 'Integrated Water Resource Management in Agriculture', provider: 'National Agriculture Training Academy (NATA), Gazipur', date: 'February 2025' },
  { title: 'Using Groundwater Models to Make Water Management Decisions', provider: 'International Organization for Migration (IOM), University of Dhaka', date: 'November 2019' },
  { title: 'Concept and Practice of Integrated Water Resources Management', provider: 'CEGIS with Bangladesh Water Partnership', date: 'April 2017' },
  { title: 'Disaster Management', provider: 'National Agriculture Training Academy (NATA), Gazipur', date: 'September 2016' },
  { title: 'Underground Taming of Floods for Irrigation (UTFI)', provider: 'International Water Management Institute (IWMI), New Delhi', date: 'June 2016', note: 'Site visits in New Delhi and Rampur District, India' },
  { title: 'Mathematical Modelling and Interactive Information System', provider: 'Institute of Water Modelling (IWM), Dhaka', date: 'September 2011' },
  { title: 'Mathematical Modelling', provider: 'Institute of Water Modelling (IWM), Dhaka', date: 'December 2010' },
  { title: 'Risk Management in Water Resources', provider: 'IWFM, Bangladesh University of Engineering and Technology', date: 'March 2010' },
  { title: 'DSS and Mathematical Modelling for the DTW Installation Programme', provider: 'Institute of Water Modelling (IWM), Dhaka', date: 'June 2009' },
  { title: 'Integrated Field Water Management', provider: 'BRRI with the International Rice Research Institute (IRRI)', date: 'August 2007' },
  { title: 'Public Procurement Management', provider: 'CPTU, IMED, Ministry of Planning', date: 'December 2004' },
  { title: 'Assembling and Service of Submersible Pumps', provider: 'KSB Pumps Limited, Pune, India', date: 'May 2004' },
  { title: 'Arsenic Detection by Digital Arsenator', provider: 'Wagtech International Ltd.', date: 'March 2004' },
  { title: 'ISO 9000:2000 Quality Management System', provider: 'Engineering Staff College, Bangladesh', date: 'July 2003' },
  { title: 'Computer Applications, Internet and E-mail', provider: 'Bangladesh Computer Council', date: 'January 2003' },
  { title: 'Deep Tube Well Installation and Operation', provider: 'BMDA', date: 'September 2002' },
  { title: 'Irrigation Management Programme', provider: 'Rural Development Academy (RDA), Bogra', date: 'October 1996' },
];

export const service: Service[] = [
  { role: 'Member, Working Group', body: 'Groundwater Situation Analysis and Action Plan for Sustainable Development in Bangladesh — Water Resources Planning Organization (WARPO), Ministry of Water Resources', date: 'June–December 2025' },
  { role: 'Member, Technical Committee', body: 'Feasibility Study on Livelihood and Integrated Management of Land and Water Resources in Chalan Beel, towards restoring Chalan Beel', date: 'October–December 2025' },
  { role: 'Jury Member', body: 'Water Hackathon: Tackling the Safe Water Crisis in the Barind Region — BRAC with the Global Center on Adaptation and IWMI, in partnership with Canada', date: 'November 2025' },
  { role: 'Member, Industrial Advisory Panel', body: 'Department of Civil Engineering, RUET', date: 'July 2024–December 2025' },
  { role: 'Member, Industrial Advisory Panel', body: 'Department of Civil Engineering, BAUET', date: '2025' },
];

export const memberships: { title: string; body: string; id: string }[] = [
  { title: 'Fellow', body: 'Institution of Engineers, Bangladesh (IEB)', id: 'F/9563' },
  { title: 'Member', body: 'International Water Resources Association (IWRA)', id: '3268777' },
];
