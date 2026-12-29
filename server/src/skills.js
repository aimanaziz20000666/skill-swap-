// Skill catalogue. Students can also add their own skills; those fall under "Other".
export const CATALOGUE = {
  Coding: ['Python', 'C++', 'Java', 'Web Development', 'React', 'Data Structures', 'Databases', 'Git & GitHub'],
  Study: ['Notes Making', 'Mathematics', 'Physics', 'Statistics', 'Exam Preparation', 'Assignment Writing', 'Research'],
  Design: ['Graphic Design', 'Canva', 'Figma', 'Video Editing', 'Photography', 'Presentation Slides', 'Sketching'],
  Communication: ['English Speaking', 'Public Speaking', 'Content Writing', 'Urdu Calligraphy', 'CV Writing'],
  Other: ['MS Excel', 'Guitar', 'Cooking', 'Chess', 'Fitness', 'Touch Typing'],
}

const known = new Map(Object.values(CATALOGUE).flat().map((s) => [s.toLowerCase(), s]))

// Trims, removes duplicates and uses the catalogue spelling, so "python" and "Python" match.
export function cleanSkills(list) {
  if (!Array.isArray(list)) return []
  const out = new Map()
  for (const item of list) {
    const text = String(item).trim().replace(/\s+/g, ' ').slice(0, 40)
    if (text) out.set(text.toLowerCase(), known.get(text.toLowerCase()) ?? text)
  }
  return [...out.values()].slice(0, 8)
}
