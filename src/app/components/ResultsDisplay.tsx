'use client'

import { useState } from 'react'
import ScoreRing from './ScoreRing'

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

interface ResultsDisplayProps {
  plagiarismResult: PlagiarismResult | null
  aiResult: AIResult | null
}

function getScoreColor(score: number): 'green' | 'yellow' | 'red' {
  if (score <= 20) return 'green'
  if (score <= 50) return 'yellow'
  return 'red'
}

function getVerdictBadge(verdict: string) {
  switch (verdict) {
    case 'likely-ai':
      return { text: 'Likely AI-Generated', bg: 'bg-red-100', textColor: 'text-red-700' }
    case 'mixed':
      return { text: 'Mixed Content', bg: 'bg-yellow-100', textColor: 'text-yellow-700' }
    case 'likely-human':
      return { text: 'Likely Human-Written', bg: 'bg-green-100', textColor: 'text-green-700' }
    default:
      return { text: 'Unknown', bg: 'bg-gray-100', textColor: 'text-gray-700' }
  }
}

function getSentenceLabelColor(label: string) {
  switch (label) {
    case 'ai': return 'bg-red-50 border-red-200 text-red-800'
    case 'mixed': return 'bg-yellow-50 border-yellow-200 text-yellow-800'
    case 'human': return 'bg-green-50 border-green-200 text-green-800'
    default: return 'bg-gray-50 border-gray-200 text-gray-800'
  }
}

export default function ResultsDisplay({ plagiarismResult, aiResult }: ResultsDisplayProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'plagiarism' | 'ai'>('overview')

  if (!plagiarismResult && !aiResult) return null

  const verdictBadge = aiResult ? getVerdictBadge(aiResult.verdict) : null

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'overview'
              ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('plagiarism')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'plagiarism'
              ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Plagiarism Details
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'ai'
              ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          AI Detection Details
        </button>
      </div>

      <div className="p-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-16 mb-8">
              {plagiarismResult && (
                <ScoreRing
                  score={plagiarismResult.overallScore}
                  label="Plagiarism Score"
                  color={getScoreColor(plagiarismResult.overallScore)}
                />
              )}
              {aiResult && (
                <ScoreRing
                  score={aiResult.aiScore}
                  label="AI Content Score"
                  color={getScoreColor(aiResult.aiScore)}
                />
              )}
              {aiResult && (
                <ScoreRing
                  score={aiResult.humanScore}
                  label="Human Content"
                  color={aiResult.humanScore >= 50 ? 'green' : 'yellow'}
                  size={120}
                />
              )}
            </div>

            {verdictBadge && (
              <div className="flex justify-center mb-6">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${verdictBadge.bg} ${verdictBadge.textColor}`}>
                  {verdictBadge.text}
                </span>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {plagiarismResult && (
                <>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">{plagiarismResult.metrics.exactMatchScore}%</p>
                    <p className="text-xs text-gray-500 mt-1">Exact Match</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">{plagiarismResult.metrics.ngramSimilarity}%</p>
                    <p className="text-xs text-gray-500 mt-1">N-gram Similarity</p>
                  </div>
                </>
              )}
              {aiResult && (
                <>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">{aiResult.details.perplexityScore}%</p>
                    <p className="text-xs text-gray-500 mt-1">Perplexity</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">{aiResult.details.burstinessScore}%</p>
                    <p className="text-xs text-gray-500 mt-1">Burstiness</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Plagiarism Tab */}
        {activeTab === 'plagiarism' && plagiarismResult && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Sentence Analysis</h3>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-red-400" /> Plagiarized
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-green-400" /> Original
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {plagiarismResult.sentenceResults.map((sentence, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border transition-all ${
                    sentence.isPlagiarized
                      ? 'bg-red-50 border-red-200'
                      : 'bg-green-50 border-green-200'
                  }`}
                >
                  <p className="text-sm text-gray-700 leading-relaxed">{sentence.text}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs font-medium ${
                      sentence.isPlagiarized ? 'text-red-600' : 'text-green-600'
                    }`}>
                      Similarity: {Math.round(sentence.similarity * 100)}%
                    </span>
                    {sentence.matchedSource && (
                      <span className="text-xs text-gray-500">
                        Source: {sentence.matchedSource}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Metrics */}
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Detailed Metrics</h4>
              <div className="space-y-2">
                <MetricBar label="Exact Match Score" value={plagiarismResult.metrics.exactMatchScore} />
                <MetricBar label="N-gram Similarity" value={plagiarismResult.metrics.ngramSimilarity} />
                <MetricBar label="Structural Similarity" value={plagiarismResult.metrics.structuralSimilarity} />
              </div>
            </div>
          </div>
        )}

        {/* AI Detection Tab */}
        {activeTab === 'ai' && aiResult && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">AI Detection Analysis</h3>
              {verdictBadge && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${verdictBadge.bg} ${verdictBadge.textColor}`}>
                  {verdictBadge.text}
                </span>
              )}
            </div>

            {/* Detail metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <DetailCard
                title="Perplexity Analysis"
                score={aiResult.details.perplexityScore}
                description="Measures text predictability. AI text tends to be more predictable."
              />
              <DetailCard
                title="Burstiness Analysis"
                score={aiResult.details.burstinessScore}
                description="Measures sentence length variation. AI text tends to be more uniform."
              />
              <DetailCard
                title="Vocabulary Richness"
                score={aiResult.details.vocabularyRichness}
                description="Analyzes word diversity patterns across the text."
              />
              <DetailCard
                title="Sentence Uniformity"
                score={aiResult.details.sentenceUniformity}
                description="Checks for uniform sentence structures typical of AI."
              />
            </div>

            {/* Sentence-level analysis */}
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Sentence-Level Detection</h4>
            <div className="space-y-2">
              {aiResult.sentences.map((sentence, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg border text-sm ${getSentenceLabelColor(sentence.label)}`}
                >
                  <p className="leading-relaxed">{sentence.text}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-medium capitalize">{sentence.label}</span>
                    <span className="text-xs">AI Probability: {sentence.aiProbability}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function MetricBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{value}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            value > 50 ? 'bg-red-400' : value > 20 ? 'bg-yellow-400' : 'bg-green-400'
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function DetailCard({ title, score, description }: { title: string; score: number; description: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h5 className="text-sm font-semibold text-gray-700">{title}</h5>
        <span className={`text-lg font-bold ${
          score > 60 ? 'text-red-600' : score > 35 ? 'text-yellow-600' : 'text-green-600'
        }`}>
          {score}%
        </span>
      </div>
      <p className="text-xs text-gray-500">{description}</p>
      <div className="mt-2 w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${
            score > 60 ? 'bg-red-400' : score > 35 ? 'bg-yellow-400' : 'bg-green-400'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}
