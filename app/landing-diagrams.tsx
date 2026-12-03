import type { CSSProperties, ReactNode } from "react"

import styles from "./landing.module.css"

function Diagram({ title, pattern, wide = false, children }: {
  title: string; pattern: "dots" | "rings" | "grid"; wide?: boolean; children: ReactNode
}) {
  return (
    <div className={styles.diagramStage} data-pattern={pattern}>
      <svg className={styles.diagramSvg} viewBox={wide ? "0 0 420 204" : "0 0 320 204"} aria-hidden="true" focusable="false">
        <title>{title}</title>
        {children}
      </svg>
    </div>
  )
}

function Pill({ x, y, width, children, className }: {
  x: number; y: number; width: number; children: string; className?: string
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <rect className={styles.selection} width={width} height="28" rx="9" />
        <text x={width / 2} y="19" textAnchor="middle" fontSize="14">{children}</text>
      </g>
    </g>
  )
}

function Check({ x, y, className }: { x: number; y: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <circle className={styles.selection} r="9" />
        <path d="m-4 0 2.8 3 5.5-6" className={styles.checkStroke} />
      </g>
    </g>
  )
}

export function FundingDiagram() {
  return (
    <Diagram wide pattern="grid" title="Four example funding rounds grow from a common baseline. The latest is a six-million-dollar round.">
      <path d="M47 63h326M47 110h326M47 157h326" className={styles.chartGrid} />
      {[2, 4, 3, 6].map((amount, index) => {
        const x = 66 + index * 80
        const height = amount * 17
        return (
          <g key={amount} style={{ "--delay": `${index * .16}s` } as CSSProperties}>
            <rect x={x} y={157 - height} width="48" height={height} rx="5"
              className={styles.chartBar} data-latest={index === 3 || undefined} />
            <text x={x + 24} y={147 - height} textAnchor="middle" className={styles.barLabel}>${amount}M</text>
          </g>
        )
      })}
      <Pill x={298} y={164} width={64} className={styles.secondReveal}>Latest</Pill>
    </Diagram>
  )
}

const locations = ["Any location", "Based in India", "Remote from India", "India or remote from India"]

export function JobsDiagram() {
  return (
    <Diagram pattern="dots" title="The Location field cycles through the four available search options.">
      <text x="39" y="24" fontSize="14">Location</text>
      <rect className={styles.panel} x="34" y="32" width="252" height="34" rx="8" />
      <rect className={styles.panel} x="34" y="73" width="252" height="119" rx="9" />
      <rect className={`${styles.selection} ${styles.locationIndicator}`} x="40" y="78" width="240" height="25" rx="6" />
      {locations.map((location, index) => (
        <g key={location}>
          <g className={styles.locationChoice} data-default={index === 1 || undefined}
            style={{ animationDelay: `${(index - locations.length) * 2}s` }}>
            <text x="48" y="54" fontSize="15">{location}</text>
          </g>
          <text x="48" y={95 + index * 28} fontSize="14">{location}</text>
        </g>
      ))}
    </Diagram>
  )
}

function Word({ x, y, width, value, later = false }: {
  x: number; y: number; width: number; value: string; later?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-5" y="-17" width={width} height="24" rx="7" className={`${styles.selection} ${later ? styles.locationHighlight : styles.roleHighlight}`} />
      <text>{value}</text>
    </g>
  )
}

function MovingWord({ x, y, toX, value, later = false }: { x: number; y: number; toX: number; value: string; later?: boolean }) {
  return (
    <text x={x} y={y} className={later ? styles.locationWord : styles.roleWord}
      style={{ "--dx": `${toX - x}px`, "--dy": `${158 - y}px` } as CSSProperties}>{value}</text>
  )
}

export function SearchDiagram() {
  return (
    <Diagram pattern="rings" title="Design, remote, and from India are highlighted in the sentence and become the filters Design and Remote from India.">
      <rect x="21" y="30" width="278" height="78" rx="12" className={styles.panel} />
      <text x="39" y="60">Find</text>
      <Word x={82} y={60} width={61} value="remote" later />
      <Word x={151} y={60} width={59} value="design" />
      <text x="218" y="60">jobs</text>
      <text x="39" y="90">I can do</text>
      <Word x={111} y={90} width={86} value="from India" later />
      <MovingWord x={151} y={60} toX={49} value="design" />
      <MovingWord x={82} y={60} toX={145} value="remote" later />
      <MovingWord x={111} y={90} toX={204} value="from India" later />
      <Pill x={26} y={139} width={91} className={styles.roleFilter}>Design</Pill>
      <Pill x={128} y={139} width={165} className={styles.locationFilter}>Remote from India</Pill>
    </Diagram>
  )
}

export function ProfileDiagram() {
  return (
    <Diagram pattern="grid" title="Example AI intern role requiring Python, PyTorch, vLLM, and CUDA. Python and PyTorch match the example profile.">
      <rect x="15" y="17" width="148" height="172" rx="10" className={styles.panel} />
      <text x="28" y="43" fontSize="15">AI intern</text>
      <path d="M28 54h122" className={styles.rule} />
      <text x="28" y="75" fontSize="13" className={styles.quietText}>Required skills</text>
      {["Python", "PyTorch", "vLLM", "CUDA"].map((skill, index) => (
        <text key={skill} x="28" y={100 + index * 25} fontSize="14">{skill}</text>
      ))}
      <g className={styles.suggestion}>
        <rect x="170" y="65" width="136" height="88" rx="10" className={styles.panel} />
        <text x="182" y="88" fontSize="13" className={styles.accentText}>Matched in profile</text>
        <Check x={191} y={110} /><text x="207" y="115" fontSize="14">Python</text>
        <Check x={191} y={134} /><text x="207" y="139" fontSize="14">PyTorch</text>
      </g>
    </Diagram>
  )
}

export function HackathonsDiagram() {
  return (
    <Diagram pattern="rings" title="Example from the directory: Amazon ML Challenge typically runs in September and October and offers internship interviews for the top 50 teams.">
      <rect x="25" y="31" width="270" height="142" rx="12" className={styles.panel} />
      <text x="43" y="61">Amazon ML Challenge</text>
      <path d="M43 75h233" className={styles.rule} />
      <text x="43" y="99" fontSize="14" className={styles.quietText}>September – October</text>
      <g className={styles.secondReveal}>
        <text x="43" y="129" fontSize="14" className={styles.accentText}>Top 50 teams</text>
        <text x="43" y="152" fontSize="15">Internship interviews</text>
      </g>
    </Diagram>
  )
}

export function MatchesDiagram() {
  return (
    <Diagram pattern="dots" title="Product Designer moves up the shortlist. Design systems and B2B product work are the evidence for its fit.">
      <g className={styles.lowerRank}>
        <rect x="32" y="144" width="256" height="34" rx="8" className={styles.panel} />
        <text x="47" y="166" className={styles.quietText}>UX Designer</text>
      </g>
      <g className={styles.topRank}>
        <rect x="32" y="27" width="256" height="104" rx="11" className={styles.panel} />
        <text x="47" y="51">Product Designer</text>
        <g className={styles.secondReveal}>
          <path d="M47 62h225" className={styles.rule} />
          <Check x={57} y={81} /><text x="77" y="86" fontSize="14">Design systems</text>
          <Check x={57} y={108} /><text x="77" y="113" fontSize="14">B2B product work</text>
        </g>
      </g>
    </Diagram>
  )
}
