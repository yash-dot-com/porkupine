import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { Inter } from "next/font/google"
import { Navigation } from "@/components/navigation"
import { ThemeProvider } from "@/components/theme-provider"
import { authConfigured } from "@/lib/server/auth-config"
import "@teamofsilicons/silicon-ui/styles.css"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: { default: "Brick by Brick", template: "%s · Brick by Brick" },
  description: "Explore recently funded startups in India and find teams that fit your skills.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = (
    <ThemeProvider attribute="data-theme" defaultTheme="dark">
      <Navigation>{children}</Navigation>
    </ThemeProvider>
  )
  return (
    <html lang="en" data-theme="dark" data-corners="round" className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
      <body>
        {authConfigured()
          ? <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" afterSignOutUrl="/sign-in"
              localization={{ signIn: { start: { title: "Sign in to Brick by Brick" } } }}>
              {content}
            </ClerkProvider>
          : content}
      </body>
    </html>
  )
}
