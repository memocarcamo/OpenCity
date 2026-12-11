import type { Metadata } from 'next'
import { Passport } from '../../components/Passport'
import { catalog } from '../../lib/catalog'

export const metadata: Metadata = { title: 'My Passport', robots: { index: false, follow: false } }

export default async function PassportPage() {
  const { buildings } = await catalog()
  return <section className="shell section"><h1>My Passport</h1><p className="intro">Keep a collection of buildings you want to experience.</p>
    <Passport names={Object.fromEntries(buildings.map(({ id, slug, name }) => [id, { slug, name }]))} />
  </section>
}
