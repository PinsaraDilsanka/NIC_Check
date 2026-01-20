import { NICSearch } from '@/components/nic-search'
import { Suspense } from 'react'
import Loading from './loading'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4 py-8 md:py-16">
        {/* Header */}
        <div className="text-center mb-8 space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
            </svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
            Sri Lanka NIC Lookup
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto text-balance">
            Enter NIC number to view the details.
          </p>
        </div>

        {/* Search Component */}
        <Suspense fallback={<Loading />}>
          <NICSearch />
        </Suspense>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <p className="text-xs text-muted-foreground">
            NIC format details are extracted automatically from the number
          </p>
        </div>
      </div>
    </main>
  )
}
