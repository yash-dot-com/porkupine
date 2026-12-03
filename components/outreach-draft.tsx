"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { Dialog, DialogContent, DialogTrigger } from "@teamofsilicons/silicon-ui/dialog"
import { Input } from "@teamofsilicons/silicon-ui/input"
import { Textarea } from "@teamofsilicons/silicon-ui/textarea"
import { useState } from "react"

import { formatDate, type Contact, type FundingRound } from "@/lib/funding"
import type { SavedProfile } from "@/lib/profile"

function draftMessage(round: FundingRound & { contact: Contact }, profile: SavedProfile) {
  const experience = profile.expertise || (profile.skills && `My skills include ${profile.skills}.`)
  const greeting = round.contact.email ? `Hi ${round.company} team,` : `Hi ${round.contact.name.split(" ")[0]},`
  const introduction = profile.role
    ? `I'm ${profile.name}, and I'm exploring ${profile.role} opportunities.`
    : `I'm ${profile.name}, and I'm interested in working with your team.`
  return [
    greeting,
    `I saw that ${round.company} raised funding in ${formatDate(round.fundingMonth)}. Congratulations on the raise!`,
    [introduction, experience].filter(Boolean).join(" "),
    "Would you be open to a short conversation about where I could contribute?",
    `Thanks,\n${profile.name}`,
  ].join("\n\n")
}

export function OutreachDraft({ round, profile }: { round: FundingRound & { contact: Contact }; profile: SavedProfile }) {
  const [subject, setSubject] = useState(`Exploring opportunities at ${round.company}`)
  const [message, setMessage] = useState(() => draftMessage(round, profile))
  const [status, setStatus] = useState("")
  const email = round.contact.email

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(subject + "\n\n" + message)
      setStatus("Draft copied.")
    } catch {
      setStatus("Couldn’t copy automatically. Select the draft to copy it.")
    }
  }

  return (
    <Dialog onOpenChange={() => setStatus("")}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary" size="sm" aria-label={`Draft outreach to ${round.company}`}>Draft outreach</Button>
      </DialogTrigger>
      <DialogContent title={`Outreach to ${round.company}`}
        description={email ? `Company inbox · ${email}` : `For ${round.contact.name}. Copy the draft into your preferred contact channel.`}>
        <div className="form-stack">
          <Input label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} />
          <Textarea label="Message" value={message} onChange={(event) => setMessage(event.target.value)} rows={9} />
          {status && <p className="text-sm text-muted-foreground" role="status">{status}</p>}
          <div className="control-row">
            <Button type="button" onClick={copyDraft} variant={email ? "secondary" : "primary"}>Copy draft</Button>
            {email && <ButtonLink href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}>Open in mail app</ButtonLink>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
