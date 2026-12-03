const concepts: Record<string, string[]> = {
  "Artificial intelligence": ["AI"],
  "Machine learning": ["ML"],
  "Generative AI": ["GenAI", "Gen AI", "Generative artificial intelligence"],
  "Large language models": ["LLM", "LLMs", "Large language model"],
  "Natural language processing": ["NLP"],
  "Retrieval-augmented generation": ["RAG"],
  "Computer vision": ["Visual recognition"],
  "Deep learning": [],
  "Reinforcement learning": [],
  "MLOps": ["ML Ops", "Machine learning operations"],
  "DevOps": ["Dev Ops", "Development operations"],
  "Site reliability engineering": ["Site reliability engineer", "SRE"],
  "Quality assurance": ["QA"],
  "Test automation": ["Automated testing", "Automation testing"],
  "Continuous integration and delivery": ["CI/CD", "CI CD", "Continuous integration and continuous delivery", "Continuous integration and continuous deployment"],
  "Frontend": ["Front end"],
  "Backend": ["Back end"],
  "Full stack": ["Fullstack"],
  "Data engineering": ["Data engineer"],
  "Data science": ["Data scientist"],
  "Data analytics": ["Data analyst", "Data analysis"],
  "Business intelligence": ["BI"],
  "Extract transform load": ["ETL"],
  "Extract load transform": ["ELT"],
  "Product management": ["Product manager"],
  "User experience": ["UX"],
  "User interface": ["UI", "User interfaces"],
  "Search engine optimization": ["SEO"],
  "Customer relationship management": ["CRM"],
  "Enterprise resource planning": ["ERP"],
  "Software as a service": ["SaaS"],
  "E-commerce": ["Ecommerce", "Electronic commerce"],
  "Financial technology": ["Fintech"],
  "Education technology": ["Edtech", "Educational technology"],
  "Health technology": ["Healthtech", "Health tech"],
  "Climate technology": ["Climate tech", "Climatetech"],
  "Know your customer": ["KYC"],
  "Anti-money laundering": ["AML"],
  "Electric vehicles": ["EV", "EVs", "Electric vehicle"],
  "Internet of Things": ["IoT"],
  "Cybersecurity": ["Cyber security", "Information security", "InfoSec"],
  "Security operations center": ["SOC"],
  "Security information and event management": ["SIEM"],
  "AWS": ["Amazon Web Services"],
  "Google Cloud": ["GCP", "Google Cloud Platform"],
  "Azure": ["Microsoft Azure"],
  "Kubernetes": ["K8s"],
  "PostgreSQL": ["Postgres"],
  "MongoDB": ["Mongo DB"],
  "JavaScript": ["Java Script", "JS"],
  "TypeScript": ["Type Script", "TS"],
  "Node.js": ["NodeJS"],
  "Next.js": ["NextJS"],
  "React": ["React.js", "ReactJS"],
  "Vue": ["Vue.js", "VueJS"],
  "C++": ["CPP"],
  "C#": ["C sharp", "CSharp"],
  ".NET": ["Dot Net", "DotNet"],
  "Golang": ["Go programming", "Go language"],
  "Python": [],
  "Java": [],
  "SQL": [],
  "REST API": ["REST APIs", "RESTful API", "RESTful APIs"],
  "GraphQL": ["Graph QL"],
  "Rust": [],
  "Docker": [],
  "Terraform": [],
  "Pandas": [],
  "PyTorch": [],
  "TensorFlow": [],
  "Power BI": [],
  "Tableau": [],
}

const commonWords = new Set((
  "about across all also am an and any are as at be been build building business businesses but by can company companies " +
  "could develop development do each experience for from had has have he help how if in including india indian into is " +
  "it its me more my new of on or other our out over provide role service skill so solution startup such system team " +
  "technology than that the their them these they this through to up us use using was we were what when where which who " +
  "will with work working would year you your engineer engineering developer manager analyst specialist consultant intern " +
  "lead junior senior associate architect design designer software go"
).split(" "))

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase()
    .replace(/\b\d+(?:[.,]\d+)?\s*ml\b/g, " ")
    .replace(/\bc\+\+/g, " cpp ")
    .replace(/\bc#/g, " csharp ")
    .replace(/(?<!\w)\.net\b/g, " dotnet ")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
}

const aliases = new Map(Object.entries(concepts).flatMap(([concept, names]) =>
  [concept, ...names].map((name) => [normalize(name), concept] as const),
))
const phrases = [...aliases.keys()].sort((a, b) => b.length - a.length).join("|")
const phrasePattern = new RegExp(`(?<![\\p{L}\\p{N}\\p{M}])(?:${phrases})(?![\\p{L}\\p{N}\\p{M}])`, "gu")

export function careerConcepts(text: string) {
  return [...new Set([...normalize(text).matchAll(phrasePattern)].map(([phrase]) => aliases.get(phrase)!))]
}

export function careerTerms(text: string) {
  const terms = new Set<string>()
  const remaining = normalize(text).replace(phrasePattern, (phrase) => {
    terms.add(aliases.get(phrase)!)
    return " "
  })
  for (const word of remaining.split(/\s+/)) {
    if (word.length < 2 || !/\p{L}/u.test(word) || commonWords.has(word)) continue
    const term = word.length > 4 ? word.replace(/ies$/, "y").replace(/(?<![su])s$/, "") : word
    if (!commonWords.has(term)) terms.add(term)
  }
  return terms
}
