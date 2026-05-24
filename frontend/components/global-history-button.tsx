"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { History, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Paper {
  id: string
  subject: string
  topic: string
  difficulty: string
  question_count: number
  created_at: string
}

export function GlobalHistoryButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [papers, setPapers] = useState<Paper[]>([])
  const [loading, setLoading] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)

  // ✅ Check Supabase login state
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const loadPapers = async () => {
    if (papers.length > 0) return // Already loaded
    setLoading(true)
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000"
      let userId: string | undefined = undefined

      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        try {
          const { data } = await createClient().auth.getUser()
          userId = data.user?.id || undefined
        } catch {}
      }

      const url = userId ? `${apiBase}/api/papers?userId=${userId}` : `${apiBase}/api/papers`
      const res = await fetch(url, { cache: "no-store" })
      const payload = await res.json()
      if (!res.ok) throw new Error(payload.error || "Failed to fetch")
      setPapers(payload)
    } catch (e) {
      console.error("Failed to load papers:", e)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = () => {
    if (!isOpen) loadPapers()
    setIsOpen(!isOpen)
  }

  // 👇 Hide entire button if user not logged in
  if (!loggedIn) return null

  return (
    <div className="relative">
      {/* Floating History Button */}
      <button
        onClick={handleToggle}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 flex items-center justify-center group hover:scale-110"
        title="View History"
      >
        <History className="w-7 h-7" />
        {papers.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-7 h-7 flex items-center justify-center font-bold animate-pulse">
            {papers.length}
          </span>
        )}
        {/* Tooltip */}
        <div className="absolute right-20 top-1/2 transform -translate-y-1/2 bg-slate-900 text-white px-3 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
          View Question Papers History
          <div className="absolute right-0 top-1/2 transform translate-x-1 -translate-y-1/2 w-0 h-0 border-l-4 border-l-slate-900 border-t-4 border-t-transparent border-b-4 border-b-transparent"></div>
        </div>
      </button>

      {/* History Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-40 w-96 max-h-96 bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-700">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">Recent Papers</h3>
              {papers.length > 0 && (
                <span className="bg-cyan-600 text-white text-xs px-2 py-1 rounded-full">
                  {papers.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.open("/history", "_blank")}
                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-full transition-colors"
                title="Open full history page"
              >
                View All
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-slate-400">Loading...</div>
            ) : papers.length === 0 ? (
              <div className="p-4 text-center text-slate-400">
                <div className="mb-2 text-2xl">📄</div>
                <p>No papers yet</p>
                <p className="text-sm">Generate a paper to see it here</p>
              </div>
            ) : (
              <div className="p-2">
                {papers.slice(0, 5).map((paper) => (
                  <Link
                    key={paper.id}
                    href={`/history/${paper.id}`}
                    onClick={() => setIsOpen(false)}
                    className="block p-3 hover:bg-slate-800/50 rounded-lg transition-colors group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-medium truncate group-hover:text-indigo-300 transition-colors">
                          {paper.subject} - {paper.topic}
                        </h4>
                        <p className="text-sm text-slate-400 mt-1">
                          {paper.difficulty} • {paper.question_count} questions
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(paper.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}

                {papers.length > 5 && (
                  <Link
                    href="/history"
                    onClick={() => setIsOpen(false)}
                    className="block p-3 text-center text-indigo-400 hover:text-indigo-300 hover:bg-slate-800/50 rounded-lg transition-colors"
                  >
                    View all {papers.length} papers →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
