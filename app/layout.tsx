import type { Metadata } from 'next'
import Link from 'next/link'
import { copy } from '../lib/copy'
import { siteUrl } from '../lib/config'
import './globals.css'

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: 'OpenCity — Every city is an open-air museum', template: '%s · OpenCity' },
  description: copy.introduction,
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="shell top">
      <Link href="/" className="wordmark">OpenCity</Link>
      <nav aria-label="Primary">
        <Link href="/#discover">{copy.navigation.discover}</Link>
        <Link href="/map">{copy.navigation.map}</Link>
        <Link href="/passport">{copy.navigation.passport}</Link>
      </nav>
    </header>
    <main id="main">{children}</main>
    <footer className="shell footer"><Link href="/" className="wordmark">OpenCity</Link><span>{copy.tagline}</span></footer>
  </body></html>
}
