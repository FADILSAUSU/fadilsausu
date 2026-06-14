'use client'

import { useState } from 'react'
import Header from './components/Header'
import TextInput from './components/TextInput'
import ResultsDisplay from './components/ResultsDisplay'

interface PlagiarismResult {
  overallScore: number
  sentenceResults: {
    text: string
    isPlagiarized: boolean
    similarity: number
    matchedSource: string | null
  }[]
  metrics: {
    exactMatchScore: number
    ngramSimilarity: number
    structuralSimilarity: number
  }
}

interface AIResult {
  aiScore: number
  humanScore: number
  verdict: 'likely-ai' | 'mixed' | 'likely-human'
  details: {
    perplexityScore: number
    burstinessScore: number
    vocabularyRichness: number
    sentenceUniformity: number
    repetitivePatterns: number
  }
  sentences: {
    text: string
    aiProbability: number
    label: 'ai' | 'mixed' | 'human'
  }[]
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)
  const [plagiarismResult, setPlagiarismResult] = useState<PlagiarismResult | null>(null)
  const [aiResult, setAIResult] = useState<AIResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async (text: string) => {
    setIsLoading(true)
    setError(null)
    setPlagiarismResult(null)
    setAIResult(null)

    try {
      const [plagResponse, aiResponse] = await Promise.all([
        fetch('/api/check-plagiarism', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        }),
        fetch('/api/check-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        }),
      ])

      if (!plagResponse.ok || !aiResponse.ok) {
        throw new Error('Analysis failed. Please try again.')
      }

      const plagData = await plagResponse.json()
      const aiData = await aiResponse.json()

      setPlagiarismResult(plagData)
      setAIResult(aiData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Detect Plagiarism & AI Content
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Analyze your text for plagiarism and AI-generated content. Get detailed
            similarity scores, source matching, and AI detection analysis.
          </p>
        </div>

        {/* Features Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900">Plagiarism Check</h3>
            <p className="text-xs text-gray-500 mt-1">N-gram analysis & sentence-level matching</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900">AI Detection</h3>
            <p className="text-xs text-gray-500 mt-1">Perplexity, burstiness & pattern analysis</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-2">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900">Detailed Reports</h3>
            <p className="text-xs text-gray-500 mt-1">Sentence-level scoring & source matching</p>
          </div>
        </div>

        {/* Text Input */}
        <div className="mb-8">
          <TextInput onAnalyze={handleAnalyze} isLoading={isLoading} />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Results */}
        <ResultsDisplay
          plagiarismResult={plagiarismResult}
          aiResult={aiResult}
        />

        {/* Footer */}
        <footer className="text-center mt-12 py-6 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            PlagCheck uses n-gram analysis, cosine similarity, and statistical text analysis
            to detect plagiarism and AI-generated content. Results are for reference only.
          </p>
        </footer>
      </main>
    </div>
  )
}
