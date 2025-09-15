import '../styles/globals.css'

export const metadata = {
  title: 'Warm Transfer LiveKit LLM',
  description: 'Seamless call transfers with AI-powered assistance - Professional video conferencing solution for modern call centers',
  keywords: ['video conferencing', 'call center', 'AI assistance', 'warm transfer', 'LiveKit', 'LLM'],
  authors: [{ name: 'Warm Transfer Team' }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
