'use client'

import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import Link from 'next/link'
import { Bookmark } from 'lucide-react'
import { browser } from '../lib/browser'

export function Passport({ buildingId, names = {} }: { buildingId?: string; names?: Record<string, { name: string; slug: string }> }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [ids, setIds] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const userId = session?.user.id

  useEffect(() => {
    if (!browser) return
    const auth = browser.auth.onAuthStateChange((event, next) => {
      setSession(next)
      setReady(true)
      if (event === 'INITIAL_SESSION' && !next) {
        const fragment = new URLSearchParams(window.location.hash.slice(1))
        if (fragment.has('error')) setMessage('This sign-in link is invalid or expired. Request a new one.')
      }
    })
    return () => auth.data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!browser || !userId) return
    let active = true
    const db = browser
    async function load() {
      const { data, error } = await db.from('saved_buildings').select('building_id').eq('user_id', userId!).order('created_at', { ascending: false })
      if (!active) return
      if (error) setMessage('Could not load your passport. Refresh to try again.')
      else {
        setIds(data.map(row => row.building_id))
        setLoaded(true)
      }
    }
    void load()
    return () => { active = false }
  }, [userId])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!browser) return
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    setBusy(true)
    try {
      const redirect = new URL(window.location.pathname, window.location.origin)
      const { error } = await browser.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect.href } })
      setMessage(error ? 'Could not send a sign-in link. Try again shortly.' : 'Check your email for a sign-in link.')
    } catch {
      setMessage('Could not reach the sign-in service. Try again shortly.')
    } finally {
      setBusy(false)
    }
  }

  async function toggle(id: string) {
    if (!browser || !userId || !loaded || busy) return
    setBusy(true)
    try {
      const saved = ids.includes(id)
      const result = saved
        ? await browser.from('saved_buildings').delete().eq('building_id', id).eq('user_id', userId)
        : await browser.from('saved_buildings').insert({ building_id: id })
      if (result.error && result.error.code !== '23505') setMessage('Could not update your passport. Try again.')
      else {
        setIds(current => saved ? current.filter(item => item !== id) : [id, ...current])
        setMessage(saved ? 'Removed from your passport.' : 'Saved to your passport.')
      }
    } catch {
      setMessage('Could not reach your passport. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    const result = await browser?.auth.signOut()
    if (result?.error) setMessage('Could not sign out. Try again.')
    else {
      setIds([])
      setLoaded(false)
      setMessage('Signed out.')
    }
  }

  if (!browser) return <p>Passport is unavailable.</p>
  if (!ready) return <p role="status">Checking sign-in…</p>
  const saved = buildingId ? ids.includes(buildingId) : false
  return <div className="passport-panel">
    {!session ? <form className="signin" onSubmit={signIn}>
      <label>{buildingId ? 'Sign in to save this building' : 'Sign in to open your passport'}
        <input name="email" type="email" autoComplete="email" placeholder="Email address" required />
      </label>
      <button className="button primary" disabled={busy}>Send sign-in link</button>
    </form> : buildingId ? <button className="button primary" disabled={!loaded || busy} aria-pressed={saved} onClick={() => void toggle(buildingId)}>
      <Bookmark size={17} aria-hidden fill={saved ? 'currentColor' : 'none'} />{saved ? 'Remove from passport' : 'Save to passport'}
    </button> : <>
      {loaded && (ids.length ? <ul className="passport-list">{ids.map(id => {
        const building = names[id]
        return <li key={id}>
          {building ? <Link href={`/buildings/${building.slug}`}>{building.name}</Link> : <span>Building unavailable</span>}
          <button className="button" disabled={busy} onClick={() => void toggle(id)}>Remove</button>
        </li>
      })}</ul> : <p>Your passport is empty. <Link href="/#discover">Discover architecture</Link></p>)}
      <button className="button" onClick={() => void signOut()}>Sign out</button>
    </>}
    {message && <p role="status">{message}</p>}
  </div>
}
