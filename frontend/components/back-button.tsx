"use client"

import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export function BackButton() {
  const router = useRouter()
  const pathname = usePathname()
  if (pathname === "/") return null
  return (
    <button
      onClick={() => router.back()}
      className="px-3 py-1.5 rounded-full text-slate-200 border border-slate-700 bg-slate-900/60 hover:bg-slate-800 transition-colors flex items-center gap-2"
      title="Go back"
    >
      <ArrowLeft className="w-4 h-4" />
      Back
    </button>
  )
}


