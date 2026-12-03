import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { Inter } from "next/font/google"
import { Navigation } from "@/components/navigation"
import { ThemeProvider } from "@/components/theme-provider"
import { authConfigured } from "@/lib/server/auth-config"
import "@teamofsilicons/silicon-ui/styles.css"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

const clerkAppearance = {
  cssLayerName: "clerk",
  variables: {
    colorBackground: "var(--surface-raised)",
    colorForeground: "var(--foreground)",
    colorMuted: "var(--surface-muted)",
    colorMutedForeground: "var(--text-secondary)",
    colorNeutral: "var(--foreground)",
    colorBorder: "var(--border)",
    colorInput: "var(--surface-muted)",
    colorInputForeground: "var(--foreground)",
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorRing: "var(--focus-outline)",
    colorDanger: "var(--danger)",
    colorSuccess: "var(--success)",
    colorWarning: "var(--warning)",
    fontFamily: "var(--font-body)",
    fontFamilyButtons: "var(--font-body)",
    borderRadius: "var(--radius-control)",
  },
}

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
              appearance={clerkAppearance}
              localization={{
                signIn: { start: { title: "Sign in", subtitle: "Access your profile, résumé, and startup matches." } },
                signUp: { start: { title: "Create account", subtitle: "Save your profile, résumé, and applications." } },
              }}>
              {content}
            </ClerkProvider>
          : content}
      </body>
    </html>
  )
}
