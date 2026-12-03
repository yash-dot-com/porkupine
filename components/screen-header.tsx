import { PageBar } from "@teamofsilicons/silicon-ui/page-bar"

export function ScreenHeader({ title, children, parent }: {
  title: string
  children: string
  parent?: { label: string; href: string }
}) {
  return (
    <header className="screen-heading">
      <PageBar className="screen-bar" title={title} parent={parent} />
      <p className="page-description">{children}</p>
    </header>
  )
}
