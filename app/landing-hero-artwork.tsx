import { Bookmark, BriefcaseBusiness, Check, Flag, Layers3, ListChecks, MapPin } from "lucide-react"

import styles from "./landing.module.css"

export function LandingHeroArtwork() {
  return (
    <div className={styles.heroArtwork} aria-hidden="true">
      <div className={styles.heroJobStack}>
        <div className={styles.heroJobSheet} data-sheet="funding">
          <span><Layers3 /></span>
        </div>
        <div className={styles.heroJobSheet} data-sheet="programs">
          <span><Flag />Hiring programs</span>
        </div>
        <div className={styles.heroJobSheet} data-sheet="role">
          <span><BriefcaseBusiness />Job shortlist</span>
          <strong>Product engineer</strong>
          <span className={styles.heroJobLocation}><MapPin />Remote from India</span>
        </div>
      </div>
      <div className={styles.heroTracker}>
        <div className={styles.heroTrackerCard}>
          <span className={styles.heroTrackerLabel}><ListChecks />Application tracker</span>
          <strong>Product engineer</strong>
          <ol className={styles.heroTrackerSteps}>
            <li>Saved <Check /></li>
            <li data-current>Applied</li>
            <li>Interviewing</li>
          </ol>
        </div>
        <span className={styles.heroTrackerNote}><Bookmark />Follow up next week</span>
      </div>
    </div>
  )
}
