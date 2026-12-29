const STORAGE_KEY = 'interviewer.profile'

// The candidate details for the interviewer's system prompt.
// Focus and number of questions are chosen before each interview, not here.
export const EMPTY_PROFILE = {
  name: '',
  targetRole: '',
  level: 'Mid-level',
  targetPackage: '',
  targetCompanies: '',
  targetDate: '',
  experience: '',
  stack: '',
  skills: [],
  weakAreas: [],
  highlights: [],
}

export function loadProfile() {
  try {
    return { ...EMPTY_PROFILE, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return EMPTY_PROFILE
  }
}

/** Returns false if the browser refused to store it. */
export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}
