import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'Productivity Manager',
  description: 'Manage your tasks and expenses',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  )
}