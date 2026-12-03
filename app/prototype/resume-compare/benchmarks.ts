import type { ResumeComparison } from "@/lib/resume-compare"
import { describeResumeOutput } from "@/lib/server/resume-suggestions"

const textPdfUnpdf = `Demo Candidate
Data Engineer
SUMMARY
I build data pipelines and machine learning tools.
EXPERIENCE
Data Engineer | Sample Company
Built batch pipelines used by reporting teams.
SKILLS
Languages: Python, SQL
Tools: PostgreSQL, Airflow`

const textPdfFirecrawl = `## Demo Candidate

Data Engineer

### SUMMARY

I build data pipelines and machine learning tools.

### EXPERIENCE

Data Engineer | Sample Company

Built batch pipelines used by reporting teams.

### SKILLS

Languages: Python, SQL

Tools: PostgreSQL, Airflow`

const scannedPdfFirecrawl = `## Demo Candidate

Data Engineer

## SUMMARY
I build data pipelines and machine learning tools.

## EXPERIENCE
Data Engineer | Sample Company
Built batch pipelines used by reporting teams.

## SKILLS
Languages: Python, SQL
Tools: PostgreSQL, Airflow`

export const benchmarks: { name: string; comparison: ResumeComparison }[] = [
  {
    name: "Text PDF sample",
    comparison: {
      pageCount: 1,
      unpdf: describeResumeOutput(textPdfUnpdf),
      firecrawl: describeResumeOutput(textPdfFirecrawl),
    },
  },
  {
    name: "Scanned PDF sample",
    comparison: {
      pageCount: 1,
      unpdf: describeResumeOutput(""),
      firecrawl: describeResumeOutput(scannedPdfFirecrawl),
    },
  },
]

