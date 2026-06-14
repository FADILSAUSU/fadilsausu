/**
 * AI content detection engine using statistical text analysis.
 * Analyzes perplexity, burstiness, sentence uniformity, and
 * vocabulary patterns to estimate AI-generated content probability.
 */

interface AIDetectionResult {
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
  sentences: AIDetectionSentence[]
}

interface AIDetectionSentence {
  text: string
  aiProbability: number
  label: 'ai' | 'mixed' | 'human'
}

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean)
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 5)
}

function calculatePerplexity(tokens: string[]): number {
  if (tokens.length < 2) return 50

  const bigrams = new Map<string, number>()
  const unigrams = new Map<string, number>()

  tokens.forEach(t => unigrams.set(t, (unigrams.get(t) || 0) + 1))
  for (let i = 0; i < tokens.length - 1; i++) {
    const bg = `${tokens[i]} ${tokens[i + 1]}`
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1)
  }

  const uniqueRatio = unigrams.size / tokens.length
  const bigramUniqueRatio = bigrams.size / Math.max(tokens.length - 1, 1)

  // AI text tends to have more predictable patterns (lower perplexity)
  // Lower unique ratios suggest more repetitive/predictable text
  const predictability = 1 - (uniqueRatio * 0.5 + bigramUniqueRatio * 0.5)
  return Math.round(predictability * 100)
}

function calculateBurstiness(sentences: string[]): number {
  if (sentences.length < 2) return 50

  const lengths = sentences.map(s => s.split(/\s+/).length)
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - mean, 2), 0) / lengths.length
  const stdDev = Math.sqrt(variance)
  const cv = mean > 0 ? stdDev / mean : 0

  // Human text tends to have higher burstiness (more variance)
  // AI text tends to be more uniform
  // Low CV = uniform = more likely AI
  const uniformity = Math.max(0, 1 - cv) * 100
  return Math.round(uniformity)
}

function calculateVocabularyRichness(tokens: string[]): number {
  if (tokens.length === 0) return 50

  const uniqueTokens = new Set(tokens)
  const ttr = uniqueTokens.size / tokens.length // type-token ratio

  // Hapax legomena - words that appear only once
  const freq = new Map<string, number>()
  tokens.forEach(t => freq.set(t, (freq.get(t) || 0) + 1))
  const hapax = [...freq.values()].filter(v => v === 1).length
  const hapaxRatio = hapax / tokens.length

  // AI text often has moderate vocabulary - not too rich, not too repetitive
  // Very uniform TTR across windows suggests AI
  const windowSize = Math.min(50, Math.floor(tokens.length / 2))
  const ttrs: number[] = []
  if (tokens.length >= windowSize * 2) {
    for (let i = 0; i <= tokens.length - windowSize; i += windowSize) {
      const window = tokens.slice(i, i + windowSize)
      const uniqueInWindow = new Set(window)
      ttrs.push(uniqueInWindow.size / window.length)
    }
  }

  let ttrVariance = 0
  if (ttrs.length >= 2) {
    const ttrMean = ttrs.reduce((a, b) => a + b, 0) / ttrs.length
    ttrVariance = ttrs.reduce((sum, t) => sum + Math.pow(t - ttrMean, 2), 0) / ttrs.length
  }

  // Low variance in TTR across windows = more likely AI
  const vocabUniformity = Math.max(0, 1 - ttrVariance * 20) * 100
  return Math.round(vocabUniformity)
}

function calculateSentenceUniformity(sentences: string[]): number {
  if (sentences.length < 3) return 50

  const lengths = sentences.map(s => s.length)
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - mean, 2), 0) / lengths.length
  const cv = mean > 0 ? Math.sqrt(variance) / mean : 0

  // Check starting word patterns
  const starters = sentences.map(s => s.split(/\s+/)[0]?.toLowerCase() || '')
  const uniqueStarters = new Set(starters)
  const starterDiversity = uniqueStarters.size / sentences.length

  // AI tends to start sentences with similar patterns
  const starterUniformity = (1 - starterDiversity) * 100

  // Combine metrics
  const uniformity = Math.max(0, 1 - cv) * 50 + starterUniformity * 0.5
  return Math.round(Math.min(uniformity, 100))
}

function detectRepetitivePatterns(text: string): number {
  const tokens = tokenize(text)
  if (tokens.length < 10) return 50

  // Check for common AI transition phrases
  const aiPhrases = [
    'in conclusion', 'furthermore', 'moreover', 'additionally',
    'it is important to note', 'it should be noted', 'in other words',
    'on the other hand', 'in addition', 'as a result',
    'in summary', 'to summarize', 'overall', 'in essence',
    'this suggests that', 'this indicates that', 'this demonstrates',
    'it is worth noting', 'it is evident that', 'this highlights',
    'plays a crucial role', 'is essential for', 'is a key factor',
    'understanding the', 'the importance of', 'the significance of',
  ]

  const lowerText = text.toLowerCase()
  let phraseCount = 0
  aiPhrases.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi')
    const matches = lowerText.match(regex)
    if (matches) phraseCount += matches.length
  })

  const sentenceCount = splitIntoSentences(text).length
  const phraseRatio = sentenceCount > 0 ? phraseCount / sentenceCount : 0

  return Math.round(Math.min(phraseRatio * 200, 100))
}

function analyzeSentenceAI(sentence: string): AIDetectionSentence {
  const tokens = tokenize(sentence)
  const words = sentence.split(/\s+/)

  // Per-sentence heuristics
  let score = 0
  let factors = 0

  // Average word length (AI tends to use slightly longer, more formal words)
  const avgWordLen = tokens.reduce((sum, t) => sum + t.length, 0) / Math.max(tokens.length, 1)
  if (avgWordLen > 5.5) { score += 0.6; factors++ }
  else if (avgWordLen > 4.5) { score += 0.4; factors++ }
  else { score += 0.2; factors++ }

  // Sentence length (AI tends toward medium-length sentences)
  if (words.length >= 15 && words.length <= 30) { score += 0.5; factors++ }
  else { score += 0.2; factors++ }

  // Check for passive voice indicators
  const passiveIndicators = /\b(is|are|was|were|been|being|be)\s+\w+ed\b/i
  if (passiveIndicators.test(sentence)) { score += 0.3; factors++ }
  else { factors++ }

  // Check for hedging language
  const hedging = /\b(may|might|could|perhaps|possibly|arguably|generally|typically|often|usually)\b/i
  if (hedging.test(sentence)) { score += 0.4; factors++ }
  else { factors++ }

  const probability = factors > 0 ? score / factors : 0.5

  return {
    text: sentence,
    aiProbability: Math.round(probability * 100),
    label: probability > 0.6 ? 'ai' : probability > 0.35 ? 'mixed' : 'human',
  }
}

export function detectAIContent(text: string): AIDetectionResult {
  const tokens = tokenize(text)
  const sentences = splitIntoSentences(text)

  const perplexityScore = calculatePerplexity(tokens)
  const burstinessScore = calculateBurstiness(sentences)
  const vocabularyRichness = calculateVocabularyRichness(tokens)
  const sentenceUniformity = calculateSentenceUniformity(sentences)
  const repetitivePatterns = detectRepetitivePatterns(text)

  // Weighted combination
  const aiScore = Math.round(
    perplexityScore * 0.2 +
    burstinessScore * 0.25 +
    vocabularyRichness * 0.15 +
    sentenceUniformity * 0.2 +
    repetitivePatterns * 0.2
  )

  const humanScore = 100 - aiScore

  let verdict: 'likely-ai' | 'mixed' | 'likely-human'
  if (aiScore >= 65) verdict = 'likely-ai'
  else if (aiScore >= 35) verdict = 'mixed'
  else verdict = 'likely-human'

  const sentenceAnalysis = sentences.map(analyzeSentenceAI)

  return {
    aiScore,
    humanScore,
    verdict,
    details: {
      perplexityScore,
      burstinessScore,
      vocabularyRichness,
      sentenceUniformity,
      repetitivePatterns,
    },
    sentences: sentenceAnalysis,
  }
}
