import type { Metadata } from "next"
import { ProfileForm } from "@/components/profile-form"

export const metadata: Metadata = { title: "My profile" }

export default function ProfilePage() {
  return (
    <div className="profile-page workspace-page">
      <h1 className="sr-only">My profile</h1>
      <ProfileForm />
    </div>
  )
}
