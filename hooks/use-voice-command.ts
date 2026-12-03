"use client"

import { useEffect, useRef, useState } from "react"

type Recognizer = {
  lang: string
  onresult: ((event: { results: SpeechRecognitionResultList }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognizer
  webkitSpeechRecognition?: new () => Recognizer
}

function release(recognition: Recognizer) {
  recognition.onresult = recognition.onerror = recognition.onend = null
  recognition.abort()
}

export function useVoiceCommand(onCommand: (command: string) => void) {
  const active = useRef<Recognizer | null>(null)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => () => {
    if (active.current) release(active.current)
  }, [])

  function finish(message = "") {
    if (active.current) release(active.current)
    active.current = null
    setListening(false)
    setNotice(message)
  }

  function toggle() {
    if (active.current) {
      finish("Voice command canceled.")
      return
    }
    const browser = window as SpeechWindow
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Speech) {
      setNotice("Voice input is unavailable in this browser. Type your command and select Search.")
      return
    }
    const recognition = new Speech()
    active.current = recognition
    recognition.lang = navigator.language.startsWith("en") ? navigator.language : "en-IN"
    const unheard = "We couldn’t hear a command. Try speaking again or type your search."
    recognition.onend = () => finish(unheard)
    recognition.onerror = ({ error }) => {
      const message = error === "not-allowed" || error === "service-not-allowed"
        ? "Microphone access is blocked. Allow it in your browser settings or type your search."
        : error === "no-speech" ? unheard : "Voice input stopped. Check your microphone and connection, or type your search."
      finish(message)
    }
    recognition.onresult = ({ results }) => {
      const command = results[0]?.isFinal && results[0][0]?.transcript.trim()
      if (command) {
        finish()
        onCommand(command)
      }
    }
    try {
      setNotice("Listening for your command…")
      setListening(true)
      recognition.start()
    } catch {
      finish("Couldn’t start the microphone. Try again or type your search.")
    }
  }

  return { listening, notice, toggle }
}
