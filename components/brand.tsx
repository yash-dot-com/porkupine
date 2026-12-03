import Link from "next/link"

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Brick by Brick home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      Brick by Brick
    </Link>
  )
}
