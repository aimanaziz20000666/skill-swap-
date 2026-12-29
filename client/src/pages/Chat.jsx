import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { api } from '../api'
import { Avatar, Chip, ErrorNote } from '../components/ui'

const time = (at) => new Date(at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function Chat() {
  const { id } = useParams()
  const [swap, setSwap] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const box = useRef(null)

  // Checks for new messages every 3 seconds.
  useEffect(() => {
    let live = true
    const load = () => api(`/swaps/${id}/messages`).then((d) => live && setMessages(d.messages)).catch(() => {})
    api(`/swaps/${id}`).then((d) => live && setSwap(d.swap)).catch((e) => live && setError(e.message))
    load()
    const timer = setInterval(load, 3000)
    return () => { live = false; clearInterval(timer) }
  }, [id])

  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight) }, [messages.length, swap])

  async function send(e) {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      const { message } = await api(`/swaps/${id}/messages`, { method: 'POST', body: { text } })
      setMessages((list) => (list.some((m) => m.id === message.id) ? list : [...list, message]))
      setText('')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (!swap) return <div className="wrap py-10"><ErrorNote>{error}</ErrorNote></div>
  return (
    <div className="wrap flex h-[calc(100dvh-9rem)] max-w-3xl flex-col py-4 sm:h-[calc(100dvh-65px)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <Link to="/swaps" aria-label="Back to my swaps" className="grid size-11 place-items-center rounded-xl hover:bg-teach-tint"><ArrowLeft className="size-5" /></Link>
        <Avatar name={swap.partner.name} />
        <h1 className="flex-1 text-xl font-bold">{swap.partner.name}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <span>You learn <Chip kind="learn">{swap.iLearn}</Chip></span>
          <span>You teach <Chip kind="teach">{swap.iTeach}</Chip></span>
        </div>
      </div>
      <div ref={box} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto py-5">
        {messages.length === 0 && <p className="py-10 text-center text-soft">Say hello and suggest a time to meet.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.mine ? 'items-end' : 'items-start'}`}>
            <p className={`max-w-[80%] rounded-2xl px-4 py-2.5 wrap-anywhere whitespace-pre-wrap ${m.mine ? 'rounded-br-md bg-teach text-white' : 'rounded-bl-md bg-learn-tint'}`}>{m.text}</p>
            <span className="mt-1 text-xs text-soft">{time(m.at)}</span>
          </div>
        ))}
      </div>
      <ErrorNote>{error}</ErrorNote>
      {swap.status === 'accepted' ? (
        <form onSubmit={send} className="flex gap-2 pt-3">
          <input aria-label="Message" className="field" maxLength={1000} placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-main" disabled={busy || !text.trim()}><Send className="size-4" /> Send</button>
        </form>
      ) : (
        <p className="pt-3 text-center text-soft">Chat opens once the swap is accepted.</p>
      )}
    </div>
  )
}
