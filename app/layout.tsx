import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Navigation } from "@/components/navigation"
import { ThemeProvider } from "@/components/theme-provider"
import "@teamofsilicons/silicon-ui/styles.css"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: { default: "Brick by Brick", template: "%s · Brick by Brick" },
  description: "Explore recently funded startups in India and find teams that fit your skills.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" data-corners="round" className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme" defaultTheme="dark">
          <Navigation>{children}</Navigation>
        </ThemeProvider>
      </body>
    </html>
  )
}
