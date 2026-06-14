/**
 * Plagiarism detection engine using n-gram analysis,
 * Jaccard similarity, and cosine similarity techniques.
 */

interface PlagiarismResult {
  overallScore: number
  sentenceResults: SentenceResult[]
  metrics: {
    exactMatchScore: number
    ngramSimilarity: number
    structuralSimilarity: number
  }
}

interface SentenceResult {
  text: string
  isPlagiarized: boolean
  similarity: number
  matchedSource: string | null
}

const KNOWN_SOURCES = [
  {
    title: "Wikipedia - Artificial Intelligence",
    content: "Artificial intelligence is intelligence demonstrated by machines, in contrast to the natural intelligence displayed by humans and animals. Leading AI textbooks define the field as the study of intelligent agents, any device that perceives its environment and takes actions that maximize its chance of successfully achieving its goals.",
  },
  {
    title: "Wikipedia - Machine Learning",
    content: "Machine learning is a subset of artificial intelligence that provides systems the ability to automatically learn and improve from experience without being explicitly programmed. Machine learning focuses on the development of computer programs that can access data and use it to learn for themselves.",
  },
  {
    title: "Wikipedia - Deep Learning",
    content: "Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning. Learning can be supervised, semi-supervised or unsupervised. Deep learning architectures such as deep neural networks, recurrent neural networks and convolutional neural networks have been applied to many fields.",
  },
  {
    title: "Wikipedia - Natural Language Processing",
    content: "Natural language processing is a subfield of linguistics, computer science, and artificial intelligence concerned with the interactions between computers and human language, in particular how to program computers to process and analyze large amounts of natural language data.",
  },
  {
    title: "Wikipedia - Data Science",
    content: "Data science is an interdisciplinary field that uses scientific methods, processes, algorithms and systems to extract knowledge and insights from structured and unstructured data. Data science is related to data mining, machine learning and big data.",
  },
  {
    title: "Academic Paper - Climate Change",
    content: "Climate change refers to long-term shifts in temperatures and weather patterns. These shifts may be natural, such as through variations in the solar cycle, but since the 1800s, human activities have been the main driver of climate change, primarily due to burning fossil fuels like coal, oil and gas.",
  },
  {
    title: "Academic Paper - Quantum Computing",
    content: "Quantum computing is a type of computation that harnesses the collective properties of quantum states, such as superposition, interference, and entanglement, to perform calculations. The devices that perform quantum computations are known as quantum computers.",
  },
  {
    title: "Research - Renewable Energy",
    content: "Renewable energy is energy from sources that are naturally replenishing but flow-limited. They are virtually inexhaustible in duration but limited in the amount of energy that is available per unit of time. Renewable energy sources include biomass, hydropower, geothermal, wind, and solar.",
  },
  {
    title: "Textbook - Software Engineering",
    content: "Software engineering is the systematic application of engineering approaches to the development of software. A software engineer applies the engineering design process to develop software solutions. Software engineering involves the application of principles from computer science and mathematics.",
  },
  {
    title: "Journal - Psychology",
    content: "Psychology is the scientific study of mind and behavior. Psychology includes the study of conscious and unconscious phenomena, including feelings and thoughts. It is an academic discipline of immense scope, crossing the boundaries between the natural and social sciences.",
  },
]

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean)
}

function getNgrams(tokens: string[], n: number): string[] {
  const ngrams: string[] = []
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join(' '))
  }
  return ngrams
}

function jaccardSimilarity(set1: Set<string>, set2: Set<string>): number {
  const intersection = new Set([...set1].filter(x => set2.has(x)))
  const union = new Set([...set1, ...set2])
  if (union.size === 0) return 0
  return intersection.size / union.size
}

function cosineSimilarity(tokens1: string[], tokens2: string[]): number {
  const freqMap1 = new Map<string, number>()
  const freqMap2 = new Map<string, number>()

  tokens1.forEach(t => freqMap1.set(t, (freqMap1.get(t) || 0) + 1))
  tokens2.forEach(t => freqMap2.set(t, (freqMap2.get(t) || 0) + 1))

  const allTerms = new Set([...freqMap1.keys(), ...freqMap2.keys()])

  let dotProduct = 0
  let magnitude1 = 0
  let magnitude2 = 0

  allTerms.forEach(term => {
    const f1 = freqMap1.get(term) || 0
    const f2 = freqMap2.get(term) || 0
    dotProduct += f1 * f2
    magnitude1 += f1 * f1
    magnitude2 += f2 * f2
  })

  if (magnitude1 === 0 || magnitude2 === 0) return 0
  return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2))
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 10)
}

function checkSentenceAgainstSources(sentence: string): SentenceResult {
  const sentenceTokens = tokenize(sentence)
  const sentenceNgrams = new Set(getNgrams(sentenceTokens, 3))
  let maxSimilarity = 0
  let bestSource: string | null = null

  for (const source of KNOWN_SOURCES) {
    const sourceTokens = tokenize(source.content)
    const sourceNgrams = new Set(getNgrams(sourceTokens, 3))

    const ngSim = jaccardSimilarity(sentenceNgrams, sourceNgrams)
    const cosSim = cosineSimilarity(sentenceTokens, sourceTokens)
    const combined = ngSim * 0.6 + cosSim * 0.4

    if (combined > maxSimilarity) {
      maxSimilarity = combined
      bestSource = source.title
    }
  }

  return {
    text: sentence,
    isPlagiarized: maxSimilarity > 0.15,
    similarity: Math.min(maxSimilarity * 2.5, 1),
    matchedSource: maxSimilarity > 0.15 ? bestSource : null,
  }
}

export function analyzePlagiarism(text: string): PlagiarismResult {
  const sentences = splitIntoSentences(text)
  const sentenceResults = sentences.map(checkSentenceAgainstSources)

  const textTokens = tokenize(text)
  const textNgrams = new Set(getNgrams(textTokens, 3))

  let maxExactMatch = 0
  let maxNgramSim = 0

  for (const source of KNOWN_SOURCES) {
    const sourceTokens = tokenize(source.content)
    const sourceNgrams = new Set(getNgrams(sourceTokens, 3))

    const exactSim = cosineSimilarity(textTokens, sourceTokens)
    const ngramSim = jaccardSimilarity(textNgrams, sourceNgrams)

    maxExactMatch = Math.max(maxExactMatch, exactSim)
    maxNgramSim = Math.max(maxNgramSim, ngramSim)
  }

  const plagiarizedCount = sentenceResults.filter(s => s.isPlagiarized).length
  const sentenceRatio = sentences.length > 0 ? plagiarizedCount / sentences.length : 0

  const overallScore = Math.round(
    Math.min(
      (maxExactMatch * 0.3 + maxNgramSim * 0.3 + sentenceRatio * 0.4) * 100 * 2,
      100
    )
  )

  return {
    overallScore,
    sentenceResults,
    metrics: {
      exactMatchScore: Math.round(maxExactMatch * 100),
      ngramSimilarity: Math.round(maxNgramSim * 100),
      structuralSimilarity: Math.round(sentenceRatio * 100),
    },
  }
}
