"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Lang } from "./i18n"

export const SPEECH_LOCALES: Record<Lang, string> = {
  ar: "ar-SA",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  zh: "zh-CN",
}

export type NarrationState = "idle" | "playing" | "paused"

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) return null
  const locale = SPEECH_LOCALES[lang].toLowerCase()
  const exact = voices.find((v) => v.lang.toLowerCase().replace("_", "-") === locale)
  if (exact) return exact
  return voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ?? null
}

export function useNarration(text: string, lang: Lang) {
  const [supported, setSupported] = useState(false)
  const [state, setState] = useState<NarrationState>("idle")
  const [voiceMissing, setVoiceMissing] = useState(false)
  const tokenRef = useRef(0)

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined")
  }, [])

  const stop = useCallback(() => {
    tokenRef.current++
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel()
    setState("idle")
  }, [])

  useEffect(() => {
    return () => {
      tokenRef.current++
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel()
    }
  }, [text, lang])

  useEffect(() => {
    setState("idle")
    setVoiceMissing(false)
  }, [text, lang])

  const toggle = useCallback(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    if (state === "playing") {
      synth.pause()
      setState("paused")
      return
    }
    if (state === "paused") {
      synth.resume()
      setState("playing")
      return
    }
    synth.cancel()
    const token = ++tokenRef.current
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = SPEECH_LOCALES[lang]
    const voice = pickVoice(lang)
    if (voice) utter.voice = voice
    setVoiceMissing(!voice && synth.getVoices().length > 0)
    utter.rate = 0.95
    utter.onend = () => {
      if (tokenRef.current === token) setState("idle")
    }
    utter.onerror = () => {
      if (tokenRef.current === token) setState("idle")
    }
    synth.speak(utter)
    setState("playing")
  }, [supported, state, text, lang])

  return { supported, state, toggle, stop, voiceMissing }
}
