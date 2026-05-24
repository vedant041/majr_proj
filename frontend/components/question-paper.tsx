import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Question } from "@/lib/types"

interface QuestionPaperProps {
  questions: Question[]
  header?: {
    institution?: string
    board?: string
    classLevel?: string
    year?: string
    section?: string
    subject?: string
    topic?: string
  }
}

export function QuestionPaper({ questions, header }: QuestionPaperProps) {
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0)

  return (
    <Card className="shadow-2xl bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
      <CardHeader className="border-b border-slate-700/50 bg-gradient-to-r from-emerald-950/50 to-cyan-950/50">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-slate-100">{header?.institution || "Question Paper"}</CardTitle>
            <div className="text-xs text-slate-300">
              {[header?.board, header?.classLevel, header?.section, header?.year].filter(Boolean).join(" • ")}
            </div>
            {(header?.subject || header?.topic) && (
              <div className="text-sm text-slate-300">
                {[header?.subject, header?.topic].filter(Boolean).join(" — ")}
              </div>
            )}
          </div>
          <Badge className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white border-0 px-3 py-1 shadow-lg shadow-indigo-500/30">
            Total Marks: {totalMarks}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {questions.map((question, index) => (
          <div
            key={question.id}
            className="p-5 rounded-lg border border-slate-700/50 bg-slate-800/30 backdrop-blur-sm hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 hover:scale-[1.01] transition-all duration-300 group"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center font-semibold text-white text-sm shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-300">
                {index + 1}
              </div>
              <div className="flex-1 space-y-3">
                <p className="text-base leading-relaxed text-slate-200">{question.question}</p>

                {question.type === "MCQ" && question.options && (
                  <div className="mt-4 space-y-2 pl-4">
                    {(["A", "B", "C", "D"] as const).map((option) => (
                      <div
                        key={option}
                        className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/30 hover:border-indigo-500/30 transition-colors"
                      >
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 text-sm font-semibold">
                          {option}
                        </span>
                        <span className="text-slate-300 text-sm leading-relaxed">{question.options[option]}</span>
                      </div>
                    ))}
                  </div>
                )}

                {question.type === "Fill in the Blanks" && (
                  <div className="mt-4 pl-4">
                    <div className="text-slate-400 text-sm mb-2">Answer:</div>
                    <div className="border-b-2 border-dashed border-indigo-500/50 w-full max-w-md h-8"></div>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="text-xs bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white border-0 shadow-sm">
                    {question.marks} marks
                  </Badge>
                  <Badge
                    className={`text-xs border-0 text-white shadow-sm ${
                      question.difficulty === "easy"
                        ? "bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700"
                        : question.difficulty === "medium"
                          ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                          : "bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700"
                    }`}
                  >
                    {question.difficulty}
                  </Badge>
                  <Badge className="text-xs bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white border-0 shadow-sm">
                    {question.type}
                  </Badge>
                  {question.bloomLevel && (
                    <Badge className="text-xs bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0 shadow-sm">
                      {question.bloomLevel}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
