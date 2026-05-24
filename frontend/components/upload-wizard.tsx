"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, FileText, X, FileUp, MessageSquare, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

interface UploadWizardProps {
  onComplete: (data: { files?: File[]; prompt?: string; subject?: string; topic?: string }) => void
  onNext: () => void
}

export function UploadWizard({ onComplete, onNext }: UploadWizardProps) {
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [inputMethod, setInputMethod] = useState<"file" | "prompt" | "manual">("file")
  const [prompt, setPrompt] = useState("")
  const [subject, setSubject] = useState("")
  const [topic, setTopic] = useState("")

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase()
      return ext === "pdf" || ext === "docx" || ext === "txt"
    })

    setFiles((prev) => [...prev, ...droppedFiles])
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      setFiles((prev) => [...prev, ...selectedFiles])
    }
  }, [])

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  

  const handleNext = () => {
    if (inputMethod === "file") {
      onComplete({ files })
    } else if (inputMethod === "prompt") {
      onComplete({ prompt })
    } else {
      onComplete({ subject, topic })
    }
    onNext()
  }

  const canProceed =
    (inputMethod === "file" && files.length > 0) ||
    (inputMethod === "prompt" && prompt.trim().length > 0) ||
    (inputMethod === "manual" && subject.trim().length > 0 && topic.trim().length > 0)

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold text-slate-100">Upload Study Material</h2>
        <p className="text-slate-400">Choose how you want to provide content for question generation</p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="flex gap-2 p-1 bg-slate-900/50 rounded-lg border border-slate-700/50">
          <button
            onClick={() => setInputMethod("file")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md transition-all duration-200 font-medium",
              inputMethod === "file"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/30"
                : "text-slate-400 hover:text-slate-300 hover:bg-slate-800/50",
            )}
          >
            <FileUp className="w-4 h-4" />
            Upload Files
          </button>
          <button
            onClick={() => setInputMethod("prompt")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md transition-all duration-200 font-medium",
              inputMethod === "prompt"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/30"
                : "text-slate-400 hover:text-slate-300 hover:bg-slate-800/50",
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Enter Prompt
          </button>
          <button
            onClick={() => setInputMethod("manual")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md transition-all duration-200 font-medium",
              inputMethod === "manual"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/30"
                : "text-slate-400 hover:text-slate-300 hover:bg-slate-800/50",
            )}
          >
            <BookOpen className="w-4 h-4" />
            Subject & Topic
          </button>
        </div>
      </div>

      <Card className="max-w-3xl mx-auto shadow-2xl bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
        <CardContent className="p-8">
          {inputMethod === "file" && (
            <>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "relative border-2 border-dashed rounded-xl p-12 transition-all duration-300",
                  isDragging
                    ? "border-cyan-500 bg-cyan-500/10"
                    : "border-slate-600 hover:border-cyan-500/50 hover:bg-slate-800/50",
                )}
              >
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                  <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-2xl">
                    <Upload className="w-12 h-12 text-cyan-400" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-lg font-medium text-slate-200">Drag and drop files here</p>
                    <p className="text-sm text-slate-400">
                      or{" "}
                      <label
                        htmlFor="file-upload"
                        className="text-cyan-400 hover:text-cyan-300 cursor-pointer underline"
                      >
                        browse files
                      </label>
                    </p>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      accept=".pdf,.docx,.txt"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-slate-800 text-slate-300 border-slate-700">
                      PDF
                    </Badge>
                    <Badge variant="secondary" className="bg-slate-800 text-slate-300 border-slate-700">
                      DOCX
                    </Badge>
                    <Badge variant="secondary" className="bg-slate-800 text-slate-300 border-slate-700">
                      TXT
                    </Badge>
                  </div>
                </div>
              </div>

              {files.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-sm font-medium text-slate-300">Uploaded Files ({files.length})</p>
                  <div className="space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-cyan-400" />
                          <span className="text-sm text-slate-300">{file.name}</span>
                          <span className="text-xs text-slate-500">({(file.size / 1024).toFixed(1)} KB)</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="h-8 w-8 p-0 hover:bg-red-950/50 hover:text-red-400"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              
            </>
          )}

          {inputMethod === "prompt" && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center gap-4 text-center py-6">
                <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-2xl">
                  <MessageSquare className="w-12 h-12 text-cyan-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-medium text-slate-200">Enter Your Content</p>
                  <p className="text-sm text-slate-400">
                    Paste or type the study material you want to generate questions from
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prompt" className="text-slate-300">
                  Study Material Content
                </Label>
                <Textarea
                  id="prompt"
                  placeholder="Enter your study material, notes, or content here..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[300px] bg-slate-800/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
                />
                <p className="text-xs text-slate-500">{prompt.length} characters</p>
              </div>
            </div>
          )}

          {inputMethod === "manual" && (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-center gap-4 text-center py-6">
                <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-2xl">
                  <BookOpen className="w-12 h-12 text-cyan-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-medium text-slate-200">Specify Subject & Topic</p>
                  <p className="text-sm text-slate-400">Enter the subject and topic to generate questions about</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-slate-300">
                    Subject Name
                  </Label>
                  <Input
                    id="subject"
                    placeholder="e.g., Mathematics, Physics, History..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="bg-slate-800/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic" className="text-slate-300">
                    Topic Name
                  </Label>
                  <Input
                    id="topic"
                    placeholder="e.g., Quadratic Equations, Newton's Laws, World War II..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="bg-slate-800/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              className="gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white shadow-lg shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Configure Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
