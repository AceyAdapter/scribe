/**
 * Calculates the word count of a given text string.
 * Words are defined as sequences of characters separated by whitespace.
 * Empty strings return 0.
 */
export function calculateWordCount(text: string): number {
  if (!text || text.trim().length === 0) {
    return 0
  }

  // Split by whitespace and filter out empty strings
  const words = text.trim().split(/\s+/).filter(word => word.length > 0)
  return words.length
}

