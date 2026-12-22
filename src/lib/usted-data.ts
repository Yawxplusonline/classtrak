export const USTED_FACULTIES: Record<string, string[]> = {
  'Faculty of Applied Sciences and Mathematics Education (FASME)': [
    'B.Sc. Information Technology Education (ITE)',
    'B.Sc. Mathematics Education',
    'B.Sc. Computer Science',
    'M.Sc. Information Technology Education',
    'M.Phil. Mathematics Education',
  ],
  'Faculty of Technical Education (FTE)': [
    'B.Sc. Construction Technology Education',
    'B.Sc. Wood Science and Technology Education',
    'B.Sc. Mechanical Technology Education',
    'B.Sc. Automotive Technology Education',
    'Ph.D. Construction Technology',
  ],
  'Faculty of Engineering and Technology (FET)': [
    'B.Sc. Civil Engineering',
    'B.Sc. Electrical and Electronic Engineering',
    'B.Sc. Mechanical Engineering',
    'B.Sc. Automotive Engineering',
  ],
  'Faculty of Vocational Education (FVE)': [
    'B.Sc. Catering and Hospitality Education',
    'B.Sc. Fashion Design and Textiles Education',
    'B.Sc. Tourism Education',
  ],
  'Faculty of Business Education (FBE)': [
    'B.Sc. Accounting',
    'B.Sc. Management',
    'B.Sc. Marketing',
    'B.Sc. Banking and Finance',
    'B.Sc. Procurement and Supply Chain Management',
  ],
  'Faculty of Education and Communication Sciences (FECS)': [
    'B.Ed. English Education',
    'B.Ed. Communication Sciences',
    'B.Ed. Educational Leadership',
  ],
  'Faculty of Agriculture Education (FAE)': [
    'B.Ed. Agricultural Science',
    'B.Sc. Agribusiness',
    'B.Sc. Agricultural Engineering Technology Education',
  ],
  'Faculty of Science Education (FSE)': [
    'B.Sc. Biological Sciences Education',
    'B.Sc. Chemistry Education',
    'B.Sc. Physics Education',
    'B.Ed. Integrated Science Education',
  ],
  'Faculty of Environment and Health Education (FEHE)': [
    'B.Sc. Environmental Health and Sanitation',
    'B.Sc. Public Health Education',
    'B.Sc. Occupational Health and Safety',
  ],
  'Faculty of Education and General Studies (FEGS)': [
    'B.Ed. Early Grade Education',
    'B.Ed. Physical Education',
    'B.Ed. Ghanaian Languages',
    'B.Ed. French / Arabic Education',
  ],
};

export const USTED_ALL_PROGRAMMES = Object.values(USTED_FACULTIES).flat();

export interface GeneratedQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerKey: string;
}

const SAMPLE_BANK: Omit<GeneratedQuestion, 'id'>[] = [
  {
    prompt: 'Which layer of the OSI model is responsible for routing packets across networks?',
    options: ['Physical Layer', 'Network Layer', 'Session Layer', 'Presentation Layer'],
    answerKey: 'Network Layer',
  },
  {
    prompt: 'In database design, what does SQL stand for?',
    options: [
      'Structured Query Language',
      'Simple Question Logic',
      'Sequential Query List',
      'System Quality Layer',
    ],
    answerKey: 'Structured Query Language',
  },
  {
    prompt: 'Which data structure operates on a Last-In, First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Hash Table'],
    answerKey: 'Stack',
  },
  {
    prompt: 'What is the primary purpose of Continuous Assessment (CA) in university grading?',
    options: [
      'Evaluate student progress throughout the semester',
      'Replace final exams completely',
      'Track only attendance',
      'Measure classroom size',
    ],
    answerKey: 'Evaluate student progress throughout the semester',
  },
  {
    prompt: 'Which protocol secures web traffic using encryption?',
    options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'],
    answerKey: 'HTTPS',
  },
  {
    prompt: 'What does CPU stand for in computer architecture?',
    options: ['Central Processing Unit', 'Core Program Utility', 'Central Power Unit', 'Computer Process Unit'],
    answerKey: 'Central Processing Unit',
  },
  {
    prompt: 'Which normal form eliminates transitive dependencies in relational databases?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    answerKey: '3NF',
  },
  {
    prompt: 'In project management, what does SWOT stand for?',
    options: [
      'Strengths, Weaknesses, Opportunities, Threats',
      'Systems, Workflows, Operations, Targets',
      'Strategy, Work, Output, Time',
      'Standards, Weights, Objectives, Tests',
    ],
    answerKey: 'Strengths, Weaknesses, Opportunities, Threats',
  },
  {
    prompt: 'Which port number is the default for HTTPS?',
    options: ['21', '80', '443', '8080'],
    answerKey: '443',
  },
  {
    prompt: 'What is the time complexity of binary search on a sorted array?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answerKey: 'O(log n)',
  },
  {
    prompt: 'Which accounting principle requires expenses to be matched with revenues?',
    options: ['Matching Principle', 'Cost Principle', 'Consistency Principle', 'Materiality Principle'],
    answerKey: 'Matching Principle',
  },
  {
    prompt: 'In electrical engineering, Ohm’s Law is expressed as:',
    options: ['V = I × R', 'P = V / I', 'I = V × R', 'R = V × I'],
    answerKey: 'V = I × R',
  },
  {
    prompt: 'Which HTML tag is used to create a hyperlink?',
    options: ['<link>', '<a>', '<href>', '<url>'],
    answerKey: '<a>',
  },
  {
    prompt: 'What is the primary function of an Operating System kernel?',
    options: ['Manage hardware resources', 'Render web pages', 'Compile TypeScript', 'Send emails'],
    answerKey: 'Manage hardware resources',
  },
  {
    prompt: 'Which gas is most abundant in Earth’s atmosphere?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
    answerKey: 'Nitrogen',
  },
  {
    prompt: 'In pedagogy, Bloom’s Taxonomy classifies:',
    options: ['Learning objectives', 'School budgets', 'Classroom furniture', 'Exam timetables'],
    answerKey: 'Learning objectives',
  },
  {
    prompt: 'Which command stages all modified files in Git?',
    options: ['git commit', 'git add .', 'git push', 'git status'],
    answerKey: 'git add .',
  },
  {
    prompt: 'What does RAM stand for?',
    options: ['Random Access Memory', 'Read Always Memory', 'Rapid Action Module', 'Run Application Memory'],
    answerKey: 'Random Access Memory',
  },
  {
    prompt: 'Which vitamin is primarily produced when human skin is exposed to sunlight?',
    options: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'],
    answerKey: 'Vitamin D',
  },
  {
    prompt: 'In civil engineering, concrete is strongest under:',
    options: ['Tension', 'Compression', 'Torsion', 'Shear'],
    answerKey: 'Compression',
  },
  {
    prompt: 'Which HTTP status code indicates "Not Found"?',
    options: ['200', '301', '404', '500'],
    answerKey: '404',
  },
  {
    prompt: 'What is the SI unit of electrical resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
    answerKey: 'Ohm',
  },
  {
    prompt: 'Which soil type has the highest water retention capacity?',
    options: ['Sandy soil', 'Clay soil', 'Loamy soil', 'Gravel'],
    answerKey: 'Clay soil',
  },
  {
    prompt: 'In entrepreneurship, a Minimum Viable Product (MVP) is built to:',
    options: [
      'Test core assumptions with minimal resources',
      'Replace final marketing',
      'Avoid customer feedback',
      'Maximize initial cost',
    ],
    answerKey: 'Test core assumptions with minimal resources',
  },
  {
    prompt: 'Which CSS property controls the space inside an element’s border?',
    options: ['margin', 'padding', 'gap', 'outline'],
    answerKey: 'padding',
  },
  {
    prompt: 'What is the chemical symbol for Gold?',
    options: ['Ag', 'Au', 'Fe', 'Gd'],
    answerKey: 'Au',
  },
  {
    prompt: 'Which type of testing verifies individual functions or modules in isolation?',
    options: ['Unit Testing', 'Load Testing', 'Penetration Testing', 'Alpha Testing'],
    answerKey: 'Unit Testing',
  },
  {
    prompt: 'In hospitality management, HACCP stands for:',
    options: [
      'Hazard Analysis Critical Control Point',
      'Hospitality And Catering Control Plan',
      'Health Assessment Cleaning Protocol',
      'Hazard Control Certification Program',
    ],
    answerKey: 'Hazard Analysis Critical Control Point',
  },
  {
    prompt: 'Which key uniquely identifies a record in a database table?',
    options: ['Foreign Key', 'Primary Key', 'Composite Index', 'Candidate Attribute'],
    answerKey: 'Primary Key',
  },
];

export function generateProgrammeQuestions(programme: string, count: number): GeneratedQuestion[] {
  return Array.from({ length: count }, (_, i) => {
    const base = SAMPLE_BANK[i % SAMPLE_BANK.length];
    return {
      id: `gen_${i + 1}`,
      prompt: `[${programme}] ${base.prompt}`,
      options: base.options,
      answerKey: base.answerKey,
    };
  });
}

export const GHANA_UNIVERSITIES = Array.from(
  new Set([
    'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)',
    'Academic City University College',
    'Accra Institute of Technology (AIT)',
    'Accra Technical University (ATU)',
    'African University College of Communications (AUCC)',
    'All Nations University',
    'Anglican University College of Technology',
    'Ashesi University',
    'BlueCrest University College',
    'Bolgatanga Technical University',
    'C. K. Tedam University of Technology and Applied Sciences (CKT-UTAS)',
    'Cape Coast Technical University (CCTU)',
    'Catholic Institute of Business and Technology',
    'Catholic University of Ghana (CUG)',
    'Central University',
    'Christian Service University',
    'Data Link Institute of Business and Technology',
    'Dominion University College',
    'Ensign Global College',
    'Evangelical Presbyterian University College',
    'Garden City University College',
    'Ghana Baptist University College',
    'Ghana Christian University College',
    'Ghana Communication Technology University (GCTU)',
    'Ghana Institute of Journalism (UniMAC-GIJ)',
    'Ghana Institute of Management and Public Administration (GIMPA)',
    'Heritage Christian University College',
    'Ho Technical University (HTU)',
    'Islamic University College, Ghana',
    'Jayee University College',
    'KAAF University College',
    'Kings University College',
    'Klintaps University College of Health and Allied Sciences',
    'Knutsford University College',
    'Koforidua Technical University (KTU)',
    'Kumasi Technical University (KsTU)',
    'Kwame Nkrumah University of Science and Technology (KNUST)',
    'Lancaster University Ghana',
    'Maranatha University College',
    'Methodist University Ghana',
    'MountCrest University College',
    'Nobel International Business School',
    'Osei Tutu II Institute for Advanced ICT Studies',
    'Pan African Christian University College',
    'Pentecost University',
    'Presbyterian University, Ghana',
    'Radford University College',
    'Regent University College of Science and Technology',
    'Regional Maritime University',
    'Simon Diedong Dombo University of Business and Integrated Development Studies (SDD-UBIDS)',
    'Spiritan University College',
    'Sunyani Technical University (STU)',
    'Takoradi Technical University (TTU)',
    'Tamale Technical University (TaTU)',
    'Trinity Theological Seminary, Legon',
    'University for Development Studies (UDS)',
    'University of Cape Coast (UCC)',
    'University of Education, Winneba (UEW)',
    'University of Energy and Natural Resources (UENR)',
    'University of Environment and Sustainable Development (UESD)',
    'University of Ghana (UG)',
    'University of Health and Allied Sciences (UHAS)',
    'University of Media, Arts and Communication (UniMAC)',
    'University of Mines and Technology (UMaT)',
    'University of Professional Studies, Accra (UPSA)',
    'Valley View University',
    'Webster University Ghana',
    'West End University College',
    'Wisconsin International University College',
    'Zenith University College',
  ])
);

export const UNIVERSITY_CAMPUSES: Record<string, string[]> = {
  'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)': [
    'Kumasi Campus',
    'Asante Mampong Campus',
  ],
  'University of Ghana (UG)': ['Legon Campus', 'Korle-Bu Campus', 'Accra City Campus'],
  'Kwame Nkrumah University of Science and Technology (KNUST)': ['Kumasi Main Campus', 'Obuasi Campus'],
  'University of Cape Coast (UCC)': ['Cape Coast Main Campus'],
  'University of Education, Winneba (UEW)': ['Winneba Campus', 'Ajumako Campus'],
  'University for Development Studies (UDS)': ['Tamale Campus', 'Nyankpala Campus'],
  'University of Health and Allied Sciences (UHAS)': ['Ho Campus', 'Hohoe Campus'],
  'University of Mines and Technology (UMaT)': ['Tarkwa Campus', 'Essikado Campus'],
  'University of Energy and Natural Resources (UENR)': ['Sunyani Campus', 'Dormaa Campus'],
};

export const LECTURER_COURSES = [
  'Database Management',
  'Computer Networks',
  'Software Engineering',
  'Discrete Mathematics',
  'Web Technologies',
  'Operating Systems',
  'Data Structures & Algorithms',
  'Information Systems Security',
  'Accounting Principles',
  'Educational Leadership',
  'Research Methods',
  'Communication Skills',
];

export interface UniversityTheme {
  primary: string;
  accent: string;
  short: string;
}

export const UNIVERSITY_THEMES: Record<string, UniversityTheme> = {
  'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)': {
    primary: '#146B3A',
    accent: '#FFC72C',
    short: 'USTED',
  },
  'University of Ghana (UG)': { primary: '#0A2342', accent: '#C59B27', short: 'UG' },
  'Kwame Nkrumah University of Science and Technology (KNUST)': {
    primary: '#006837',
    accent: '#FDB913',
    short: 'KNUST',
  },
  'University of Cape Coast (UCC)': { primary: '#003366', accent: '#FFD700', short: 'UCC' },
  'University of Education, Winneba (UEW)': { primary: '#800000', accent: '#FFC72C', short: 'UEW' },
  'University for Development Studies (UDS)': { primary: '#006B3F', accent: '#FACC15', short: 'UDS' },
  'University of Health and Allied Sciences (UHAS)': { primary: '#005B4F', accent: '#F59E0B', short: 'UHAS' },
  'University of Mines and Technology (UMaT)': { primary: '#0F4C3A', accent: '#D4AF37', short: 'UMaT' },
  'University of Energy and Natural Resources (UENR)': { primary: '#166534', accent: '#EAB308', short: 'UENR' },
  'University of Professional Studies, Accra (UPSA)': { primary: '#1E3A8A', accent: '#FACC15', short: 'UPSA' },
  'Ghana Institute of Management and Public Administration (GIMPA)': { primary: '#0F172A', accent: '#22C55E', short: 'GIMPA' },
  'Accra Technical University (ATU)': { primary: '#003366', accent: '#F59E0B', short: 'ATU' },
  'Kumasi Technical University (KsTU)': { primary: '#7F1D1D', accent: '#FACC15', short: 'KsTU' },
  'Takoradi Technical University (TTU)': { primary: '#1E3A8A', accent: '#FACC15', short: 'TTU' },
  'Ashesi University': { primary: '#9E1B32', accent: '#F59E0B', short: 'ASHESI' },
  'Central University': { primary: '#6B21A8', accent: '#FACC15', short: 'CU' },
  'Valley View University': { primary: '#1E40AF', accent: '#FBBF24', short: 'VVU' },
  'Pentecost University': { primary: '#1D4ED8', accent: '#FDE047', short: 'PU' },
};

export const GHANA_UNIVERSITIES_BY_REGION: Record<string, string[]> = {
  'Ashanti Region': [
    'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)',
    'Kwame Nkrumah University of Science and Technology (KNUST)',
    'Kumasi Technical University (KsTU)',
    'Christian Service University',
    'Garden City University College',
    'Ghana Baptist University College',
    'Osei Tutu II Institute for Advanced ICT Studies',
    'Spiritan University College',
  ],
  'Greater Accra Region': [
    'University of Ghana (UG)',
    'University of Professional Studies, Accra (UPSA)',
    'Ghana Institute of Management and Public Administration (GIMPA)',
    'Accra Technical University (ATU)',
    'Ghana Communication Technology University (GCTU)',
    'Academic City University College',
    'Accra Institute of Technology (AIT)',
    'African University College of Communications (AUCC)',
    'Ashesi University',
    'BlueCrest University College',
    'Central University',
    'Data Link Institute of Business and Technology',
    'Dominion University College',
    'Ghana Christian University College',
    'Ghana Institute of Journalism (UniMAC-GIJ)',
    'Islamic University College, Ghana',
    'Jayee University College',
    'Knutsford University College',
    'Lancaster University Ghana',
    'Maranatha University College',
    'Methodist University Ghana',
    'MountCrest University College',
    'Nobel International Business School',
    'Pentecost University',
    'Radford University College',
    'Regent University College of Science and Technology',
    'Regional Maritime University',
    'Trinity Theological Seminary, Legon',
    'University of Media, Arts and Communication (UniMAC)',
    'Valley View University',
    'Webster University Ghana',
    'West End University College',
    'Wisconsin International University College',
    'Zenith University College',
  ],
  'Central Region': [
    'University of Cape Coast (UCC)',
    'University of Education, Winneba (UEW)',
    'Cape Coast Technical University (CCTU)',
    'KAAF University College',
    'Pan African Christian University College',
  ],
  'Northern, Savannah & Upper Regions': [
    'University for Development Studies (UDS)',
    'Tamale Technical University (TaTU)',
    'Simon Diedong Dombo University of Business and Integrated Development Studies (SDD-UBIDS)',
    'C. K. Tedam University of Technology and Applied Sciences (CKT-UTAS)',
    'Bolgatanga Technical University',
  ],
  'Volta, Eastern & Western Regions': [
    'University of Health and Allied Sciences (UHAS)',
    'Ho Technical University (HTU)',
    'Koforidua Technical University (KTU)',
    'University of Environment and Sustainable Development (UESD)',
    'University of Mines and Technology (UMaT)',
    'Takoradi Technical University (TTU)',
    'All Nations University',
    'Presbyterian University, Ghana',
    'Evangelical Presbyterian University College',
    'Ensign Global College',
    'Heritage Christian University College',
    'Klintaps University College of Health and Allied Sciences',
    'Anglican University College of Technology',
  ],
  'Bono & Ahafo Regions': [
    'University of Energy and Natural Resources (UENR)',
    'Sunyani Technical University (STU)',
    'Catholic University of Ghana (CUG)',
    'Catholic Institute of Business and Technology',
    'Kings University College',
  ],
};

export const PROGRAMMES_BY_CAMPUS: Record<string, string[]> = {
  'Kumasi Campus': [
    ...USTED_FACULTIES['Faculty of Applied Sciences and Mathematics Education (FASME)'],
    ...USTED_FACULTIES['Faculty of Technical Education (FTE)'],
    ...USTED_FACULTIES['Faculty of Engineering and Technology (FET)'],
    ...USTED_FACULTIES['Faculty of Vocational Education (FVE)'],
    ...USTED_FACULTIES['Faculty of Business Education (FBE)'],
    ...USTED_FACULTIES['Faculty of Education and Communication Sciences (FECS)'],
  ],
  'Asante Mampong Campus': [
    ...USTED_FACULTIES['Faculty of Agriculture Education (FAE)'],
    ...USTED_FACULTIES['Faculty of Science Education (FSE)'],
    ...USTED_FACULTIES['Faculty of Environment and Health Education (FEHE)'],
    ...USTED_FACULTIES['Faculty of Education and General Studies (FEGS)'],
  ],
};

export const UNIVERSITY_INDEX_FORMATS: Record<string, string> = {
  'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)':
    'e.g. 5211040001 or USTED/2024/001',
  'University of Ghana (UG)': 'e.g. 10987654 (8-digit Student ID)',
  'Kwame Nkrumah University of Science and Technology (KNUST)': 'e.g. 20876543 (8-digit Index)',
  'University of Cape Coast (UCC)': 'e.g. PS/ITC/24/0001',
  'University of Education, Winneba (UEW)': 'e.g. 202400123',
  'University for Development Studies (UDS)': 'e.g. UDS/BIT/0001/24',
  'University of Health and Allied Sciences (UHAS)': 'e.g. UHAS/2024/001',
  'University of Mines and Technology (UMaT)': 'e.g. UMAT/CE/24/001',
  'University of Energy and Natural Resources (UENR)': 'e.g. UE20012324',
  'University of Professional Studies, Accra (UPSA)': 'e.g. 10293847',
  'Ashesi University': 'e.g. 45672024',
};

const UNIVERSITY_INDEX_REGEX: Record<string, RegExp> = {
  'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development (USTED)':
    /^52\d{8}$/,
  'University of Ghana (UG)': /^\d{8}$/,
  'Kwame Nkrumah University of Science and Technology (KNUST)': /^\d{8}$/,
  'University of Cape Coast (UCC)': /^[A-Z]{2,4}\/[A-Z]{2,4}\/\d{2}\/\d{4}$/i,
  'University of Education, Winneba (UEW)': /^\d{9}$/,
  'University for Development Studies (UDS)': /^UDS\/.+/i,
  'University of Health and Allied Sciences (UHAS)': /^UHAS\/.+/i,
  'University of Mines and Technology (UMaT)': /^UMAT\/.+/i,
  'University of Energy and Natural Resources (UENR)': /^UE\d+/i,
};

export function validateUniversityIndex(
  university: string,
  indexNumber: string
): { valid: boolean; message?: string } {
  const trimmed = indexNumber.trim();
  const regex = UNIVERSITY_INDEX_REGEX[university];
  if (!regex) return { valid: true };
  if (!regex.test(trimmed)) {
    const expected = UNIVERSITY_INDEX_FORMATS[university] ?? 'valid university index';
    return {
      valid: false,
      message: `Index Number "${trimmed}" does not match ${university}. Expected: ${expected}`,
    };
  }
  return { valid: true };
}
