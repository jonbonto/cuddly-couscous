import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { MainNav } from '@/components/layout/main-nav'
import { Footer } from '@/components/layout/footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sinau 2.0 - Modern Learning Management System',
  description: 'Scalable, modern learning platform for institutions, corporations, and individuals',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      {/* the dev overlay/nextjs runtime adds a `cz-shortcut-listen` attribute to
          <body> when running in development. React warns about the mismatch during
          hydration if our client render doesn't also include it, so we forward the
          attribute here. it's essentially a no-op in production. */}
      <body
        className={inter.className}
        {...{'cz-shortcut-listen': ''} as any} // TS doesn't know about the custom attr
      >
        <div className="flex min-h-screen flex-col">
          <MainNav />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
