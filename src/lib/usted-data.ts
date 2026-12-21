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
