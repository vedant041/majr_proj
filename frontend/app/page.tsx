"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { User } from "@supabase/supabase-js"
export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth
      .getUser()
      .then(({ data }) => {
        const u = data.user ?? null
        setUser(u)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300">
        Loading…
      </div>
    )
  }

  if (!user) {
    return (
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-20 -left-20 w-[600px] h-[600px] rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[500px] h-[500px] rounded-full bg-cyan-600/20 blur-3xl" />
        </div>
        <section className="max-w-7xl mx-auto px-6 pt-20 pb-12">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/50 text-slate-300 text-sm">
              Built for educators • Powered by ACO + AI
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
              Generate Beautiful, Balanced Question Papers in Minutes
            </h1>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Upload study material, configure marks and Bloom’s taxonomy, and export to PDF/Word—fast.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link href="/auth/sign-up" className="px-5 py-3 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg hover:from-emerald-700 hover:to-cyan-700">
                Create account
              </Link>
              <Link href="/auth/login" className="px-5 py-3 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-900/60">
                Log in
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard title="Upload or Prompt" desc="Drag-and-drop PDF/DOCX/TXT or paste content. We auto-extract topics." icon="📤" />
            <FeatureCard title="Precise Control" desc="Marks, question types, difficulty mix, and Bloom’s levels—fully configurable." icon="🎛️" />
            <FeatureCard title="Smart Selection" desc="ACO optimization balances coverage and marks for a high‑quality paper." icon="🧠" />
            <FeatureCard title="Live Preview" desc="Review and tweak titles, rules, and formatting before export." icon="👀" />
            <FeatureCard title="One‑click Export" desc="Export to PDF, Word, or TXT with your header template." icon="⬇️" />
            <FeatureCard title="Saved & History" desc="Manual saves go to Saved; everything else appears in History." icon="📚" />
          </div>
        </section>
      </div>
    )
  }

  return <QuestionGenerator user={user} />
}

function FeatureCard({ title, desc, icon }: { title: string; desc: string; icon: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950/70 via-slate-950/40 to-slate-900/60 p-6">
      <div className="text-3xl mb-3">{icon}</div>
      <div className="text-slate-100 font-semibold mb-1">{title}</div>
      <div className="text-slate-400 text-sm leading-relaxed">{desc}</div>
    </div>
  )
}


