import { useEffect, useState } from 'react'
import { api } from '../api'
import { SkillPicker } from './ui'

export function AboutFields({ form, set }) {
  return (
    <>
      <div>
        <label htmlFor="name" className="label">Full name</label>
        <input id="name" className="field" required maxLength={60} autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor="department" className="label">Department</label>
          <input id="department" className="field" required maxLength={60} placeholder="Computer Science" value={form.department} onChange={(e) => set({ department: e.target.value })} />
        </div>
        <div>
          <label htmlFor="semester" className="label">Semester</label>
          <select id="semester" className="field" value={form.semester} onChange={(e) => set({ semester: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
    </>
  )
}

export function SkillFields({ form, set }) {
  const [skills, setSkills] = useState([])
  useEffect(() => {
    // One skill from each category in turn, so the suggestions are not all coding.
    const mix = (lists) => Array.from({ length: 8 }, (_, i) => lists.map((l) => l[i])).flat().filter(Boolean)
    api('/skills').then((d) => setSkills(mix(Object.values(d.catalogue)))).catch(() => {})
  }, [])
  const without = (list) => skills.filter((s) => !list.includes(s))
  return (
    <>
      <SkillPicker label="I can teach" kind="teach" value={form.teaches} onChange={(teaches) => set({ teaches })} suggestions={without(form.learns)} />
      <SkillPicker label="I want to learn" kind="learn" value={form.learns} onChange={(learns) => set({ learns })} suggestions={without(form.teaches)} />
      <div>
        <label htmlFor="availability" className="label">When are you free? (optional)</label>
        <input id="availability" className="field" maxLength={80} placeholder="Weekdays after 2 pm" value={form.availability} onChange={(e) => set({ availability: e.target.value })} />
      </div>
      <div>
        <label htmlFor="bio" className="label">About you (optional)</label>
        <textarea id="bio" className="field" rows={3} maxLength={300} placeholder="A line or two so classmates know who they are learning with" value={form.bio} onChange={(e) => set({ bio: e.target.value })} />
      </div>
    </>
  )
}
