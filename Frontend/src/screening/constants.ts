import { CCS, COUNTRIES, EXP5, TRADES_DEFAULT } from '../agent/constants'

export { CCS, COUNTRIES, EXP5 }
export const TRADES = TRADES_DEFAULT

export const ST_LABELS = [
  'Details',
  'CV',
  'Documents',
  'Face biometrics',
  'Data consistency',
  'Questions',
]

export const DOC_GROUPS = [
  'IDENTITY DOCUMENTS',
  'EMPLOYMENT AND FINANCIAL DOCUMENTS',
  'CLEARANCE AND MEDICAL DOCUMENTS',
  'EDUCATION DOCUMENT',
] as const

export const DOCS: [string, string, number][] = [
  ['aadhaar', 'Aadhaar Card', 0],
  ['pan', 'PAN Card', 0],
  ['passport', 'Passport', 0],
  ['dl', 'Driving Licence', 0],
  ['exp', 'Experience Letter', 1],
  ['slip', 'Salary Slip', 1],
  ['bank', 'Bank Statement', 1],
  ['pf', 'PF Account / EPFO Details', 1],
  ['pcc', 'Police Clearance Certificate', 2],
  ['med', 'Medical Certificate', 2],
  ['edu', 'Highest Education Certificate', 3],
]

export const STATES =
  'Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Delhi,Jammu and Kashmir,Chandigarh,Puducherry,Other'.split(
    ',',
  )

export const FACE_CHALLENGES = ['Blink your eyes', 'Turn your head slowly to the left', 'Smile']

export const EDU_OPTS = ['Below 10th', '10th pass', '12th pass', 'ITI', 'Diploma', 'Graduate']
export const PASS_OPTS = ['Yes', 'No', 'Applied']