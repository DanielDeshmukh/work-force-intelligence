import type { Candidate } from '../types/candidate'
import { EXP_LEVELS, TRADES } from './constants'

const PEOPLE: { n: string; city: string; state: string }[] = [
  { n: 'Vikram Mehta', city: 'Indore', state: 'Madhya Pradesh' },
  { n: 'Anita Rao', city: 'Hyderabad', state: 'Telangana' },
  { n: 'Harish Pillai', city: 'Kochi', state: 'Kerala' },
  { n: 'Kavita Nair', city: 'Thiruvananthapuram', state: 'Kerala' },
  { n: 'Imran Sheikh', city: 'Lucknow', state: 'Uttar Pradesh' },
  { n: 'Pooja Desai', city: 'Surat', state: 'Gujarat' },
  { n: 'Manoj Thakur', city: 'Bhopal', state: 'Madhya Pradesh' },
  { n: 'Sneha Iyer', city: 'Coimbatore', state: 'Tamil Nadu' },
  { n: 'Rahul Choudhury', city: 'Guwahati', state: 'Assam' },
  { n: 'Deepa Menon', city: 'Kozhikode', state: 'Kerala' },
  { n: 'Arjun Bakshi', city: 'Amritsar', state: 'Punjab' },
  { n: 'Lakshmi Reddy', city: 'Vijayawada', state: 'Andhra Pradesh' },
  { n: 'Nitin Saxena', city: 'Kanpur', state: 'Uttar Pradesh' },
  { n: 'Meera Kulkarni', city: 'Nagpur', state: 'Maharashtra' },
  { n: 'Faizan Ansari', city: 'Patna', state: 'Bihar' },
  { n: 'Shruti Bhat', city: 'Mysuru', state: 'Karnataka' },
  { n: 'Gopal Das', city: 'Cuttack', state: 'Odisha' },
  { n: 'Nandini Ghosh', city: 'Kolkata', state: 'West Bengal' },
  { n: 'Ashok Tiwari', city: 'Varanasi', state: 'Uttar Pradesh' },
  { n: 'Rekha Sinha', city: 'Ranchi', state: 'Jharkhand' },
  { n: 'Suresh Patil', city: 'Nashik', state: 'Maharashtra' },
  { n: 'Divya Chatterjee', city: 'Howrah', state: 'West Bengal' },
  { n: 'Mohit Agarwal', city: 'Agra', state: 'Uttar Pradesh' },
  { n: 'Kiran Malhotra', city: 'Ludhiana', state: 'Punjab' },
  { n: 'Bilal Hussain', city: 'Srinagar', state: 'Jammu and Kashmir' },
  { n: 'Anjali Dutta', city: 'Siliguri', state: 'West Bengal' },
  { n: 'Pradeep Rawat', city: 'Dehradun', state: 'Uttarakhand' },
  { n: 'Swati Pandey', city: 'Prayagraj', state: 'Uttar Pradesh' },
  { n: 'Yusuf Khan', city: 'Aurangabad', state: 'Maharashtra' },
  { n: 'Hema Krishnan', city: 'Madurai', state: 'Tamil Nadu' },
  { n: 'Rohit Bansal', city: 'Faridabad', state: 'Haryana' },
  { n: 'Payal Shah', city: 'Rajkot', state: 'Gujarat' },
  { n: 'Sanjay Mishra', city: 'Ghaziabad', state: 'Uttar Pradesh' },
  { n: 'Uma Venkatesh', city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { n: 'Adil Farooq', city: 'Saharanpur', state: 'Uttar Pradesh' },
  { n: 'Chitra Subramanian', city: 'Trichy', state: 'Tamil Nadu' },
  { n: 'Harsh Vardhan', city: 'Jaipur', state: 'Rajasthan' },
  { n: 'Irfan Pathan', city: 'Vadodara', state: 'Gujarat' },
  { n: 'Leela Rani', city: 'Mangalore', state: 'Karnataka' },
  { n: 'Karthik Raman', city: 'Salem', state: 'Tamil Nadu' },
  { n: 'Noor Jehan', city: 'Moradabad', state: 'Uttar Pradesh' },
  { n: 'Vinay Hegde', city: 'Hubballi', state: 'Karnataka' },
  { n: 'Tabassum Ali', city: 'Meerut', state: 'Uttar Pradesh' },
  { n: 'Omkar Joshi', city: 'Pune', state: 'Maharashtra' },
  { n: 'Radhika Kapoor', city: 'Chandigarh', state: 'Chandigarh' },
  { n: 'Sandeep Gill', city: 'Jalandhar', state: 'Punjab' },
  { n: 'Tasneem Bano', city: 'Aligarh', state: 'Uttar Pradesh' },
  { n: 'Uday Chauhan', city: 'Gwalior', state: 'Madhya Pradesh' },
  { n: 'Vani Murthy', city: 'Belagavi', state: 'Karnataka' },
  { n: 'Wasim Akram', city: 'Bareilly', state: 'Uttar Pradesh' },
  { n: 'Xavier D\'Souza', city: 'Margao', state: 'Goa' },
  { n: 'Yamini Prasad', city: 'Gaya', state: 'Bihar' },
  { n: 'Zubin Irani', city: 'Thane', state: 'Maharashtra' },
  { n: 'Aisha Fernandes', city: 'Panaji', state: 'Goa' },
  { n: 'Bhavesh Modi', city: 'Bhavnagar', state: 'Gujarat' },
  { n: 'Charu Saxena', city: 'Noida', state: 'Uttar Pradesh' },
  { n: 'Dinesh Yadav', city: 'Muzaffarpur', state: 'Bihar' },
  { n: 'Ekta Rana', city: 'Haridwar', state: 'Uttarakhand' },
]

/** Spread applications across 2024–2025 with gradual growth (dashboard chart) */
function enrollmentIso(index: number): string {
  const monthSlots: [number, number][] = []
  for (let y = 2023; y <= 2025; y++) {
    for (let m = 0; m < 12; m++) monthSlots.push([y, m])
  }
  const weights = monthSlots.map((_, i) => {
    const yearBoost = Math.floor(i / 12) * 2
    const season = 1 + Math.round(2 * Math.sin((i / 12) * Math.PI * 2))
    return 2 + yearBoost + season + (i % 4)
  })
  const expanded: [number, number][] = []
  monthSlots.forEach(([y, m], i) => {
    for (let w = 0; w < weights[i]; w++) expanded.push([y, m])
  })
  const slot = expanded[(index * 5 + index % 7) % expanded.length]
  const y = slot[0]
  const m = slot[1]
  const day = 2 + ((index * 9 + m * 3) % 26)
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatD(iso: string): string {
  const [y, mo, da] = iso.split('-').map(Number)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${da} ${months[mo - 1]} ${y}`
}

function slugEmail(name: string, id: number): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z]+/g, '.')
    .replace(/^\.|\.$/g, '')
  return `${base}.${id}@mail.com`
}

export const EXTRA_MOCK_CANDIDATES: Candidate[] = PEOPLE.map((person, i) => {
  const idNum = 1023 + i
  const id = `OWI-${idNum}`
  const enr = enrollmentIso(i)
  const trade = TRADES[i % TRADES.length]
  const exp = EXP_LEVELS[i % EXP_LEVELS.length]
  const g = i % 7 === 0 ? 6 : i % 5 === 0 ? 2 : i % 3 === 0 ? 4 : 3
  const face = g === 6 ? 85 + (i % 12) : i % 4 === 0 ? 0 : 72 + (i % 18)
  const ph = `9${String(100000000 + idNum * 12_345).slice(-9)}`

  return {
    id,
    em: slugEmail(person.n, idNum),
    geo: i % 11 === 0 ? 'Required' : 'Not required',
    m: 58 + (i % 38),
    t: trade,
    n: person.n,
    g,
    face,
    aad: i % 9 === 0 ? 'Pending' : 'Verified',
    pan: i % 13 === 0 ? 'Not Verified' : i % 17 === 0 ? 'Pending' : 'Verified',
    d: formatD(enr),
    enr,
    exp,
    city: person.city,
    state: person.state,
    ph,
    abs: g === 2 ? 1 : 0,
  }
})