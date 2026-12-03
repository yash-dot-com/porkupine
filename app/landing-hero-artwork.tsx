import Image from "next/image"

import styles from "./landing.module.css"

export function LandingHeroArtwork() {
  return (
    <div className={styles.heroArtwork} aria-hidden="true">
      <Image className={styles.fundingSticker} src="/landing/hero-funding-arrow.webp" alt="" width={384} height={384} unoptimized loading="eager" />
      <Image className={styles.shortlistSticker} src="/landing/hero-shortlist.webp" alt="" width={512} height={512} unoptimized loading="eager" />
      <Image className={styles.trackerSticker} src="/landing/hero-tracker.webp" alt="" width={512} height={512} unoptimized loading="eager" />
      <Image className={styles.hackathonSticker} src="/landing/hero-hackathon-burst.webp" alt="" width={384} height={384} unoptimized loading="eager" />
    </div>
  )
}
