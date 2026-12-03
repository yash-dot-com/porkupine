export type Profile = {
  name: string
  role: string
  skills: string
  expertise: string
  resume: { name: string; file: Blob } | null
}

export type SavedProfile = Omit<Profile, "resume"> & {
  revision: number
  resume: { name: string; hasText: boolean } | null
}

export const maxTargetRoles = 5
export const maxRolesLength = 500
export const maxSkillsLength = 500
export const maxExpertiseLength = 2000

export function targetRoles(value: string) {
  const roles = new Map<string, string>()
  for (const item of value.split(/[,;\r\n]+/)) {
    const role = item.trim().replace(/\s+/g, " ")
    if (role && !roles.has(role.toLowerCase())) roles.set(role.toLowerCase(), role)
  }
  return [...roles.values()]
}

export type ResumeSuggestions = Pick<SavedProfile, "skills" | "expertise"> & {
  roles: string[]
  hasText: boolean
}

const databaseName = "brick-by-brick"
const storeName = "profiles"
const profileKey = "local"

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function loadProfile(): Promise<Profile | null> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(storeName).objectStore(storeName).get(profileKey)
      request.onsuccess = () => resolve(request.result ?? null)
      request.onerror = () => reject(request.error)
    })
  } finally {
    db.close()
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  const db = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite")
      transaction.objectStore(storeName).put(profile, profileKey)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export const maxResumeSize = 8 * 1024 * 1024

export async function validateResume(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf")) return "Choose a PDF résumé."
  if (file.size > maxResumeSize) return "Choose a PDF that is 8 MB or smaller."
  const signature = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer())
  return signature === "%PDF-" ? "" : "This file is not a readable PDF."
}

export function downloadResume(resume: NonNullable<Profile["resume"]>) {
  const url = URL.createObjectURL(resume.file)
  const link = document.createElement("a")
  link.href = url
  link.download = resume.name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
