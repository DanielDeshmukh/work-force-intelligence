export type Candidate = {
  id: string
  em: string
  geo: string
  m: number
  t: string
  n: string
  g: number
  face: number
  aad: string
  pan: string
  d: string
  /** ISO date (YYYY-MM-DD) when the application was received */
  enr?: string
  exp?: string
  city?: string
  state?: string
  ph?: string
  mob?: string
  cc?: string
  country?: string
  addr?: string
  pin?: string
  dist?: string
  hash?: string
  pass?: string
  abs?: number
  fr?: number
  fl?: number
  src?: string
}

export type ApplicantStatus = 'Completed' | 'Not completed' | 'Absent'