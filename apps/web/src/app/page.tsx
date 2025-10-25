import { Hero } from '@/components/Hero'
import { Features } from '@/components/Features'
import { QuickStart } from '@/components/QuickStart'
import { Stats } from '@/components/Stats'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <Stats />
      <Features />
      <QuickStart />
    </main>
  )
}
