import Image from "next/image"

import styles from "./landing.module.css"

export function LandingHeroArtwork() {
  return (
    <div className={styles.heroArtwork} aria-hidden="true">
      <Image className={styles.heroSticker} src="/landing/hero-shortlist.webp" alt="" width={512} height={512} unoptimized loading="eager" />
      <Image className={styles.heroSticker} src="/landing/hero-tracker.webp" alt="" width={512} height={512} unoptimized loading="eager" />
    </div>
  )
}
