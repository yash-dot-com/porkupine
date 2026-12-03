"use client"

import { AppShell, useAppShell } from "@teamofsilicons/silicon-ui/app-shell"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { NavItem, NavList } from "@teamofsilicons/silicon-ui/nav-list"
import { SiliconProvider } from "@teamofsilicons/silicon-ui/provider"
import { BriefcaseBusiness, CodeXml, ListChecks, Layers3, Moon, Search, Sun, Target, UserRound } from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, useSyncExternalStore, type ReactNode } from "react"

import { Brand } from "@/components/brand"

const discoveryLinks = [
  { href: "/funding", label: "Funding feed", icon: Layers3 },
  { href: "/yc-jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/hackathons", label: "Hackathons", icon: CodeXml },
]

const personalLinks = [
  { href: "/tracker", label: "Job tracker", icon: ListChecks },
  { href: "/matches", label: "My matches", icon: Target },
  { href: "/profile", label: "My profile", icon: UserRound },
]

const sidebarWidths = [220, 260]
const subscribeToHydration = () => () => {}

function ThemeControl() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false)
  const isLight = mounted && resolvedTheme === "light"
  const Icon = isLight ? Moon : Sun

  return (
    <Button type="button" variant="ghost" className="theme-control" onClick={() => {
      setTheme(isLight ? "dark" : "light")
    }}>
      <Icon size={16} aria-hidden="true" />{isLight ? "Dark mode" : "Light mode"}
    </Button>
  )
}

function NavigationLinks({ pathname }: { pathname: string }) {
  const { closeMenu } = useAppShell()

  function renderLink({ href, label, icon: Icon }: (typeof discoveryLinks)[number]) {
    return <NavItem key={href} href={href} active={pathname === href} icon={<Icon aria-hidden="true" />}>{label}</NavItem>
  }

  return (
    <NavList label="Main navigation" onNavigate={closeMenu}>
      <NavItem href="/discover" active={pathname === "/discover"} icon={<Search aria-hidden="true" />}>Discover</NavItem>
      <li>
        <ul aria-label="Discover" className="discover-links">{discoveryLinks.map(renderLink)}</ul>
      </li>
      {personalLinks.map(renderLink)}
    </NavList>
  )
}

export function Navigation({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  useLayoutEffect(() => {
    document.getElementById("main")?.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])

  if (pathname === "/") return children

  return (
    <SiliconProvider link={Link}>
      <AppShell
        className="app-frame"
        brand={<Brand />}
        account={<ThemeControl />}
        steps={sidebarWidths} defaultStep={0} storageKey="brick-sidebar"
        nav={<NavigationLinks pathname={pathname} />}
      >
        <div className="main-content">{children}</div>
      </AppShell>
    </SiliconProvider>
  )
}
