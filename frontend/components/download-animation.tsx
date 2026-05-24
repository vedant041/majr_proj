"use client"

import { useEffect, useState } from "react"
import { Download, FileText, CheckCircle2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface DownloadAnimationProps {
  onComplete: () => void
  downloadType?: 'pdf' | 'word' | 'txt'
}

export function DownloadAnimation({ onComplete, downloadType = 'pdf' }: DownloadAnimationProps) {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)

  const getSteps = () => {
    switch (downloadType) {
      case 'pdf':
        return [
          { label: "Formatting Document", progress: 33 },
          { label: "Opening Print Dialog", progress: 66 },
          { label: "Ready for PDF Save", progress: 100 },
        ]
      case 'word':
        return [
          { label: "Formatting Document", progress: 33 },
          { label: "Generating Word File", progress: 66 },
          { label: "Downloading .doc File", progress: 100 },
        ]
      case 'txt':
        return [
          { label: "Formatting Text", progress: 50 },
          { label: "Downloading .txt File", progress: 100 },
        ]
      default:
        return [
          { label: "Formatting Document", progress: 33 },
          { label: "Generating File", progress: 66 },
          { label: "Preparing Download", progress: 100 },
        ]
    }
  }

  const steps = getSteps()

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setTimeout(onComplete, 500)
          return 100
        }
        return prev + 2
      })
    }, 50)

    return () => clearInterval(timer)
  }, [onComplete])

  useEffect(() => {
    if (progress >= 33 && currentStep === 0) setCurrentStep(1)
    if (progress >= 66 && currentStep === 1) setCurrentStep(2)
    if (progress >= 100 && currentStep === 2) setCurrentStep(3)
  }, [progress, currentStep])

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-xl border-slate-700/50 shadow-2xl">
        <CardContent className="p-12">
          <div className="space-y-8">
            {/* Icon */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full blur-xl opacity-50 animate-pulse" />
                <div className="relative p-6 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 rounded-full">
                  <Download className="w-16 h-16 text-cyan-400 animate-bounce" />
                </div>
              </div>
            </div>

            {/* Title */}
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-slate-100">Preparing Your Download</h3>
              <p className="text-slate-400">{progress < 100 ? steps[currentStep]?.label : "Download Ready!"}</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-3">
              <Progress value={progress} className="h-2 bg-slate-800" />
              <div className="flex justify-between text-sm text-slate-400">
                <span>{progress}%</span>
                <span>{progress < 100 ? "Processing..." : "Complete!"}</span>
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                    currentStep > index
                      ? "bg-emerald-950/30 border border-emerald-500/30"
                      : currentStep === index
                        ? "bg-cyan-950/30 border border-cyan-500/50"
                        : "bg-slate-800/30 border border-slate-700/30"
                  }`}
                >
                  {currentStep > index ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : currentStep === index ? (
                    <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FileText className="w-5 h-5 text-slate-600" />
                  )}
                  <span className={`text-sm ${currentStep >= index ? "text-slate-200 font-medium" : "text-slate-500"}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
