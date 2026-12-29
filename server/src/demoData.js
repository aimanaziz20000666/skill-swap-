import bcrypt from 'bcryptjs'
import User from './models/User.js'
import Swap from './models/Swap.js'
import Message from './models/Message.js'

export const DEMO_PASSWORD = 'demo1234'

// key, name, department, semester, teaches, learns, availability, bio
const STUDENTS = [
  ['ayesha', 'Ayesha Khan', 'Computer Science', 4, ['Notes Making', 'Canva', 'Exam Preparation'], ['Python', 'Web Development'], 'Weekdays after 2 pm', 'My notes get photocopied by half the class. Now I want to finally understand coding.'],
  ['hamza', 'Hamza Ali', 'Computer Science', 4, ['Python', 'Web Development', 'Git & GitHub'], ['Notes Making', 'Public Speaking'], 'Evenings', 'I can debug your code but I cannot read my own notes. Help.'],
  ['fatima', 'Fatima Noor', 'Software Engineering', 6, ['React', 'Web Development', 'Figma'], ['Canva', 'Content Writing'], 'Tue and Thu, library', 'Built two small React apps for semester projects. Happy to start from zero with you.'],
  ['bilal', 'Bilal Ahmed', 'Mathematics', 5, ['Mathematics', 'Statistics', 'Chess'], ['Python', 'MS Excel'], 'Free slot at 11 am', 'Calculus is easier than people think. I explain it with drawings.'],
  ['zainab', 'Zainab Malik', 'English', 3, ['English Speaking', 'Content Writing', 'Public Speaking'], ['Canva', 'Video Editing'], 'Mornings', 'Debating society member. We can practise speaking over chai.'],
  ['usman', 'Usman Tariq', 'Computer Science', 6, ['C++', 'Data Structures', 'Java'], ['English Speaking', 'CV Writing'], 'After classes', 'Pointers and linked lists explained slowly, on paper first.'],
  ['maryam', 'Maryam Siddiqui', 'Fine Arts', 2, ['Graphic Design', 'Sketching', 'Urdu Calligraphy'], ['Photography', 'Web Development'], 'Weekends online', 'I design posters for college events and want a portfolio site of my own.'],
  ['danish', 'Danish Raza', 'Media Studies', 4, ['Video Editing', 'Photography'], ['Graphic Design', 'Exam Preparation'], 'Afternoons', 'I edit reels and short films. Bring your phone footage, we will make it work.'],
  ['hira', 'Hira Shah', 'Business Administration', 5, ['MS Excel', 'Presentation Slides', 'CV Writing'], ['Statistics', 'Python'], 'Mon and Wed', 'Excel formulas, clean slides and a one-page CV.'],
  ['saad', 'Saad Iqbal', 'Physics', 3, ['Physics', 'Mathematics', 'Guitar'], ['C++', 'Notes Making'], 'Evenings, hostel', 'Numericals first, theory later. Guitar in the breaks.'],
  ['noor', 'Noor Fatima', 'Software Engineering', 2, ['Assignment Writing', 'Notes Making', 'Cooking'], ['Java', 'Data Structures'], 'Any free lecture', 'Organised to a fault. Colour-coded notes for every subject.'],
  ['ali', 'Ali Hassan', 'Information Technology', 7, ['Databases', 'Python', 'Research'], ['Presentation Slides', 'Public Speaking'], 'Weekdays 3 to 5 pm', 'Final year. Ask me about SQL, MongoDB or surviving your FYP.'],
  ['sana', 'Sana Javaid', 'Psychology', 4, ['Research', 'Public Speaking', 'Fitness'], ['MS Excel', 'Figma'], 'Mornings', 'I like surveys, presentations and long walks between classes.'],
  ['omar', 'Omar Farooq', 'Information Technology', 1, ['Touch Typing', 'Chess', 'Canva'], ['Web Development', 'English Speaking'], 'Anytime', 'First semester, 90 words per minute, zero web pages made so far.'],
]

// Rebuilds the demo students. Accounts created through the website are left alone.
export async function seedDemo() {
  const old = await User.find({ isDemo: true }).distinct('_id')
  const oldSwaps = await Swap.find({ $or: [{ from: { $in: old } }, { to: { $in: old } }] }).distinct('_id')
  await Message.deleteMany({ swap: { $in: oldSwaps } })
  await Swap.deleteMany({ _id: { $in: oldSwaps } })
  await User.deleteMany({ _id: { $in: old } })

  const password = await bcrypt.hash(DEMO_PASSWORD, 10)
  const id = {}
  for (const [key, name, department, semester, teaches, learns, availability, bio] of STUDENTS) {
    const user = await User.create({
      name, department, semester, teaches, learns, availability, bio, password,
      email: `${key}@demo.college`,
      isDemo: true,
    })
    id[key] = user._id
  }

  // Hamza is left unconnected on purpose: he is Ayesha's perfect match for the live demo.
  const active = await Swap.create({ from: id.ayesha, to: id.fatima, want: 'Web Development', offer: 'Canva', status: 'accepted', note: 'Can you help me make my first web page?' })
  await Swap.create([
    { from: id.omar, to: id.ayesha, want: 'Canva', offer: 'Touch Typing', note: 'I know the basics, but your event posters look much better than mine.' },
    { from: id.danish, to: id.ayesha, want: 'Exam Preparation', offer: 'Video Editing', note: 'Mids are close and I have not started. Can we plan together?' },
    { from: id.ayesha, to: id.ali, want: 'Python', offer: 'Notes Making', note: 'I want to learn Python from the very beginning.' },
    { from: id.bilal, to: id.hira, want: 'MS Excel', offer: 'Statistics', status: 'accepted' },
  ])
  const chat = [
    ['fatima', 'Hi Ayesha! Sure, we can start with HTML and CSS.'],
    ['ayesha', 'Perfect. I will show you how I make posters in Canva after that.'],
    ['fatima', 'Deal. Thursday in the library, 2 pm?'],
    ['ayesha', 'Done, see you there!'],
  ]
  for (const [who, text] of chat) await Message.create({ swap: active._id, sender: id[who], text })
  return STUDENTS.length
}
