"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { BackButton } from "@/components/back-button"
import { FloatingHistoryButton } from "@/components/floating-history-button"

export function AppChrome() {
  const pathname = usePathname()
  const hide = pathname?.startsWith("/auth/login") || pathname?.startsWith("/auth/sign-up")
  const [loggedIn, setLoggedIn] = useState(false)

  // ✅ Check if user is logged in
  useEffect(() => {
    const supabase = createClient()

    // Check session immediately
    supabase.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session)
    })

    // Re-run on login/logout
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  // Hide AppChrome completely on login/signup pages
  if (hide) return null

  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-slate-950/60 backdrop-blur supports-[backdrop-filter]:bg-slate-950/40 border-b border-slate-800">
        <nav className="w-full max-w-7xl mx-auto h-14 px-6 flex items-center">
          {/* Logo / Title */}
          <div className="flex items-center gap-2 select-none">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-md shadow-indigo-900/40" />
            <span className="hidden sm:block text-sm font-semibold tracking-wide bg-gradient-to-r from-indigo-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              AI Question Generator
            </span>
          </div>

          {/* Buttons (only for logged-in users) */}
          <div className="ml-auto flex items-center gap-3">
            <BackButton />

            {loggedIn && (
              <>
                {/* History Button */}
                <Link
                  href="/history"
                  className="px-4 py-2 rounded-full text-slate-200 border border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-indigo-600 hover:to-cyan-600 hover:text-white transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  History
                </Link>

                {/* Saved Papers Button */}
                <Link
                  href="/saved"
                  className="px-4 py-2 rounded-full text-slate-200 border border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-emerald-600 hover:to-cyan-600 hover:text-white transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 5v14l7-4 7 4V5a2 2 0 00-2-2H7a2 2 0 00-2 2z"
                    />
                  </svg>
                  Saved Papers
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* ✅ Floating history button also appears only when logged in */}
      {loggedIn && <FloatingHistoryButton />}
    </>
  )
}
