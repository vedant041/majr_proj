"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sparkles, Brain, Download, LogOut, User } from "lucide-react"
import { QuestionPaper } from "@/components/question-paper"
import { UploadWizard } from "@/components/upload-wizard"
import { ConfigureSettings } from "@/components/configure-settings"
import { AIGeneration } from "@/components/ai-generation"
import { DownloadAnimation } from "@/components/download-animation"
import { DownloadOptions } from "@/components/download-options"
import { generatePDF, generateWord, generateTXT } from "@/lib/document-generators"
import type { Question, ACOState } from "@/types"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { cn } from "@/lib/utils"

interface QuestionGeneratorProps {
  user: SupabaseUser
}

function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { number: 1, label: "Upload Material" },
    { number: 2, label: "Configure Settings" },
    { number: 3, label: "AI Generation" },
    { number: 4, label: "Preview & Export" },
  ]

  return (
    <div className="flex items-center justify-center mb-12">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all duration-300",
                currentStep === step.number
                  ? "bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-lg shadow-cyan-500/50"
                  : currentStep > step.number
                    ? "bg-slate-700 text-slate-300"
                    : "bg-slate-800 text-slate-500 border-2 border-slate-700",
              )}
            >
              {step.number}
            </div>
            <span
              className={cn(
                "text-sm mt-2 transition-colors duration-300",
                currentStep === step.number ? "text-cyan-400 font-medium" : "text-slate-500",
              )}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "w-24 h-0.5 mx-4 mb-6 transition-colors duration-300",
                currentStep > step.number ? "bg-slate-700" : "bg-slate-800",
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export function QuestionGenerator({ user }: QuestionGeneratorProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [uploadData, setUploadData] = useState<{
    files?: File[]
    prompt?: string
    subject?: string
    topic?: string
  }>({})
  const [paperConfig, setPaperConfig] = useState<any>(null)
  const [subject, setSubject] = useState("")
  const [topic, setTopic] = useState("")
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [questionCount, setQuestionCount] = useState(10)
  const [isGenerating, setIsGenerating] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])
  const [acoState, setAcoState] = useState<ACOState | null>(null)
  const [activeTab, setActiveTab] = useState("configure")
  const [error, setError] = useState<string | null>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadType, setDownloadType] = useState<'pdf' | 'word' | 'txt'>('pdf')
  const [customTitle, setCustomTitle] = useState("")
  const [customSubtitle, setCustomSubtitle] = useState("")
  const [textStyle, setTextStyle] = useState<{ bold: boolean; italic: boolean; underline: boolean; fontSize: number; fontFamily: string; color: string }>({
    bold: false,
    italic: false,
    underline: false,
    fontSize: 16,
    fontFamily: 'Inter, ui-sans-serif, system-ui',
    color: '#e2e8f0',
  })
  const [instructionsText, setInstructionsText] = useState("")
  const [rulesText, setRulesText] = useState("")
  const [guidelinesText, setGuidelinesText] = useState("")
  const [includeSolutions, setIncludeSolutions] = useState(true)
  const [headingBold, setHeadingBold] = useState(true)
  const [apiCompleted, setApiCompleted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setMousePosition({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        })
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  // Auto-transition when API completes during generation phase
  useEffect(() => {
    if (apiCompleted && currentStep === 3 && questions.length > 0) {
      setCurrentStep(4)
      setActiveTab("result")
    }
  }, [apiCompleted, currentStep, questions.length])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const handleUploadComplete = (data: { files?: File[]; prompt?: string; subject?: string; topic?: string }) => {
    setUploadData(data)
    console.log("[v0] Upload data received:", data)

    // If manual subject/topic provided, set them immediately
    if (data.subject && data.topic) {
      setSubject(data.subject)
      setTopic(data.topic)
    }
  }

  const handleConfigComplete = (config: any) => {
    setPaperConfig(config)
    console.log("[v0] Configuration completed:", config)
    setCurrentStep(3)
    setActiveTab("generating")
    // Start API call immediately, don't wait for animation
    handleGenerate(config)
  }

  const handleGenerate = async (config?: any) => {
    const configToUse = config || paperConfig

    if (!configToUse) {
      setError("Please complete the configuration first")
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      console.log("[DEBUG] Configuration being sent:", JSON.stringify(configToUse, null, 2))
      console.log("[DEBUG] Enabled question types:", configToUse.questionTypes?.filter(qt => qt.enabled))
      
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000"
      const response = await fetch(`${apiBase}/api/generate-questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY
            ? { "x-gemini-key": process.env.NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY }
            : {}),
        },
        body: JSON.stringify({
          subject: subject || "General",
          topic: topic || configToUse.topics?.[0] || "General Topics",
          difficulty: difficulty,
          questionCount: questionCount,
          config: configToUse,
          apiKey: undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.questions) {
        throw new Error(data.error || "Failed to generate questions")
      }

      // Sort questions in a stable, sequential manner by configured type order
      const typeOrderMap: Record<string, number> = {}
      const mapping: Record<string, string> = { mcq: 'MCQ', short: 'Short Answer', long: 'Long Answer', numerical: 'Numerical', fill: 'Fill in the Blanks' }
      const enabledTypes = (configToUse?.questionTypes || [])
        .filter((qt: any) => qt.enabled)
        .map((qt: any, idx: number) => ({ type: mapping[qt.id] || qt.id, idx }))
      enabledTypes.forEach(({ type, idx }: any) => { typeOrderMap[type] = idx })
      const sorted = [...data.questions].sort((a: any, b: any) => {
        const ao = typeOrderMap[a.type] ?? 999
        const bo = typeOrderMap[b.type] ?? 999
        if (ao !== bo) return ao - bo
        // Then by marks descending, then by original id
        if (b.marks !== a.marks) return b.marks - a.marks
        return String(a.id).localeCompare(String(b.id))
      })
      setQuestions(sorted)
      setAcoState(data.acoState)
      setApiCompleted(true)
    } catch (error) {
      console.error("[v0] Error generating questions:", error)
      setError(error instanceof Error ? error.message : "An unexpected error occurred")
      setCurrentStep(2)
      setActiveTab("configure")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = (type: 'pdf' | 'word' | 'txt') => {
    setDownloadType(type)
    setIsDownloading(true)
    setActiveTab("downloading")
  }

  const handleDownloadComplete = async () => {
    if (!questions.length || !paperConfig) return

    const config = {
      subject: paperConfig.uploadData?.subject || "General",
      topic: paperConfig.uploadData?.topic || "General Topics",
      totalMarks: paperConfig.totalMarks || 100,
      timeDuration: paperConfig.timeDuration || 120,
      difficulty: paperConfig.difficulty || { easy: 30, medium: 50, hard: 20 }
      ,
      // Header metadata and ordering for exports
      institution: (paperConfig as any)?.institution || undefined,
      board: (paperConfig as any)?.board || undefined,
      classLevel: (paperConfig as any)?.classLevel || undefined,
      year: (paperConfig as any)?.year || undefined,
      section: (paperConfig as any)?.section || undefined,
      questionTypes: (paperConfig as any)?.questionTypes || undefined,
      instructions: instructionsText || undefined,
      rules: rulesText || undefined,
      guidelines: guidelinesText || undefined,
      includeSolutions,
      headingBold,
      customTitle,
      customSubtitle,
      templateHtml: (paperConfig as any)?.templateHtml || undefined,
      templateFile: (paperConfig as any)?.templateFile || undefined,
    }

    try {
      switch (downloadType) {
        case 'pdf':
          await generatePDF(questions, config)
          break
        case 'word':
          await generateWord(questions, config)
          break
        case 'txt':
          await generateTXT(questions, config)
          break
      }
    } catch (error) {
      console.error('Error generating document:', error)
      setError('Failed to generate document. Please try again.')
    }

    setIsDownloading(false)
    setActiveTab("result")
  }

  const handleGenerationComplete = () => {
    // If API is already completed, transition immediately
    if (apiCompleted) {
      setCurrentStep(4)
      setActiveTab("result")
      // Automatically save the paper when generation is complete
      if (questions.length > 0) {
        savePaper(true)
      }
    } else {
      // API still running, wait for it to complete
      setTimeout(() => {
        if (apiCompleted) {
          setCurrentStep(4)
          setActiveTab("result")
          // Automatically save the paper when generation is complete
          if (questions.length > 0) {
            savePaper(true)
          }
        }
      }, 100)
    }
  }

  const savePaper = async (isAutoSave = false) => {
    if (questions.length === 0) return
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000"
      let userId: string | undefined = undefined
      // Only attempt Supabase if envs are present
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        try {
          const supabase = createClient()
          const { data: userResp } = await supabase.auth.getUser()
          userId = userResp.user?.id || undefined
        } catch {}
      }
      const res = await fetch(`${apiBase}/api/papers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject || "General",
          topic: topic || paperConfig?.topics?.[0] || "General Topics",
          difficulty,
          questionCount,
          questions,
          userId,
        }),
      })
      const payload = await res.json()
      if (!res.ok) throw new Error(payload.error || "Failed to save")
      
      // For manual saves, store id in localStorage as a saved paper
      if (!isAutoSave && payload?.id) {
        try {
          const raw = localStorage.getItem('savedPaperIds')
          const ids: string[] = raw ? JSON.parse(raw) : []
          if (!ids.includes(payload.id)) {
            ids.push(payload.id)
            localStorage.setItem('savedPaperIds', JSON.stringify(ids))
          }
        } catch {}
        console.log("Paper saved successfully!")
      }
    } catch (e) {
      console.error("[v0] Save paper error:", e)
    }
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl animate-pulse-glow" />
        <div
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-0 right-1/3 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none transition-all duration-300 ease-out"
        style={{
          left: `${mousePosition.x}px`,
          top: `${mousePosition.y}px`,
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      <div className="container mx-auto px-4 py-12 max-w-7xl relative z-10">
        <div className="flex items-center justify-end mb-6 gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-lg shadow-lg">
            <User className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-300">{user.email}</span>
          </div>
          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            variant="outline"
            className="gap-2 border-slate-700 bg-slate-900/50 backdrop-blur-xl hover:bg-red-950/50 hover:border-red-800 hover:text-red-400 transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </div>

        <div className="text-center mb-16 space-y-6">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-gradient-to-br from-indigo-500 via-violet-500 to-indigo-600 rounded-2xl shadow-2xl shadow-indigo-500/50 animate-float">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent animate-gradient">
              AI Question Paper Generator
            </h1>
          </div>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto text-pretty leading-relaxed">
            Powered by Ant Colony Optimization for intelligent question selection
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Badge className="gap-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white border-0 shadow-lg shadow-emerald-500/30 px-4 py-1.5 transition-all duration-300 hover:scale-105">
              <Brain className="w-3.5 h-3.5" />
              ACO Optimized
            </Badge>
          </div>
        </div>

        <StepIndicator currentStep={currentStep} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-4 bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 shadow-xl">
            <TabsTrigger
              value="configure"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-violet-600 data-[state=active]:text-white"
            >
              Configure
            </TabsTrigger>
            <TabsTrigger
              value="generating"
              disabled={!isGenerating && questions.length === 0}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-violet-600 data-[state=active]:text-white"
            >
              {isGenerating ? "Generating" : "Process"}
            </TabsTrigger>
            <TabsTrigger
              value="result"
              disabled={questions.length === 0}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-violet-600 data-[state=active]:text-white"
            >
              Result
            </TabsTrigger>
            <TabsTrigger
              value="downloading"
              disabled={!isDownloading}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-violet-600 data-[state=active]:text-white"
            >
              Download
            </TabsTrigger>
          </TabsList>

          <TabsContent value="configure" className="space-y-6">
            {currentStep === 1 ? (
              <UploadWizard onComplete={handleUploadComplete} onNext={() => setCurrentStep(2)} />
            ) : currentStep === 2 ? (
              <ConfigureSettings
                uploadData={uploadData}
                onBack={() => setCurrentStep(1)}
                onNext={handleConfigComplete}
              />
            ) : null}
          </TabsContent>

          <TabsContent value="generating" className="space-y-6">
            {currentStep === 3 && (
              <AIGeneration 
                onComplete={handleGenerationComplete} 
                onProgress={(step, progress) => {
                  console.log(`${step}: ${progress}%`)
                }}
              />
            )}
          </TabsContent>

          <TabsContent value="result" className="space-y-6">
            {questions.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-6 rounded-xl bg-gradient-to-r from-indigo-950/50 via-violet-950/50 to-emerald-950/50 backdrop-blur-xl border border-slate-700/50 shadow-2xl">
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                      Generated Question Paper
                    </h2>
                    <p className="text-slate-400 mt-1">
                      {subject} - {topic} ({difficulty})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={savePaper}
                      variant="outline"
                      className="gap-2 border-slate-700 bg-slate-900/50"
                    >
                      Save
                    </Button>
                    <DownloadOptions 
                      onDownload={handleDownload} 
                      isDownloading={isDownloading}
                    />
                  </div>
                </div>

                {/* Manual Title/Subtitle and Styling */}
                <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-900/40">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Title</label>
                      <input value={customTitle} onChange={(e)=>setCustomTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-slate-100" placeholder="Enter custom title" />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Subtitle</label>
                      <input value={customSubtitle} onChange={(e)=>setCustomSubtitle(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-slate-100" placeholder="Enter custom subtitle" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="block text-sm text-slate-300 mb-1">Instructions (optional)</label>
                    <textarea value={instructionsText} onChange={(e)=>setInstructionsText(e.target.value)} rows={3} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-slate-100" placeholder="Type exam instructions here..." />
                    <div className="text-xs text-slate-500 mt-1">Leave empty to omit instructions in the export.</div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Rules (optional)</label>
                      <textarea value={rulesText} onChange={(e)=>setRulesText(e.target.value)} rows={3} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-slate-100" placeholder="Rule 1...\nRule 2..." />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Guidelines (optional)</label>
                      <textarea value={guidelinesText} onChange={(e)=>setGuidelinesText(e.target.value)} rows={3} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-slate-100" placeholder="Guideline 1...\nGuideline 2..." />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <input type="checkbox" checked={textStyle.bold} onChange={(e)=>setTextStyle({...textStyle, bold: e.target.checked})} /> Bold
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <input type="checkbox" checked={textStyle.italic} onChange={(e)=>setTextStyle({...textStyle, italic: e.target.checked})} /> Italic
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <input type="checkbox" checked={textStyle.underline} onChange={(e)=>setTextStyle({...textStyle, underline: e.target.checked})} /> Underline
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <input type="checkbox" checked={headingBold} onChange={(e)=>setHeadingBold(e.target.checked)} /> Bold headings
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <input type="checkbox" checked={includeSolutions} onChange={(e)=>setIncludeSolutions(e.target.checked)} /> Include solutions page
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <span>Font size</span>
                      <input type="number" min={10} max={32} value={textStyle.fontSize} onChange={(e)=>setTextStyle({...textStyle, fontSize: Number(e.target.value)})} className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-100" />
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <span>Font</span>
                      <select value={textStyle.fontFamily} onChange={(e)=>setTextStyle({...textStyle, fontFamily: e.target.value})} className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-100">
                        <option value="Inter, ui-sans-serif, system-ui">Inter</option>
                        <option value="Georgia, serif">Georgia</option>
                        <option value="Times New Roman, Times, serif">Times New Roman</option>
                        <option value="Arial, Helvetica, sans-serif">Arial</option>
                        <option value="Courier New, monospace">Courier New</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-sm">
                      <span>Color</span>
                      <input type="color" value={textStyle.color} onChange={(e)=>setTextStyle({...textStyle, color: e.target.value})} />
                    </label>
                  </div>
                </div>
                <QuestionPaper 
                  questions={questions} 
                  header={{
                    institution: (paperConfig as any)?.institution,
                    board: (paperConfig as any)?.board,
                    classLevel: (paperConfig as any)?.classLevel,
                    year: (paperConfig as any)?.year,
                    section: (paperConfig as any)?.section,
                    subject: subject,
                    topic: topic,
                  }}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="downloading" className="space-y-6">
            {isDownloading && <DownloadAnimation onComplete={handleDownloadComplete} downloadType={downloadType} />}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
