/**
 * Type definition for translation function
 */
type TranslationFunction = {
  (key: string, params?: object): string;
};

/**
 * Result of word count analysis
 */
type WordCountAnalysis = {
  targetCount: number;
  percentDifference: number;
  isValid: boolean;
  isUnder: boolean;
};

/**
 * Service for text-related functionality
 */
export class TextService {
  /**
   * Analyze the word count difference between current and target
   * 
   * @param currentWordCount The current word count
   * @param targetWordCount The target word count (string or number)
   * @returns Analysis of the word count comparison
   */
  private analyzeWordCount(
    currentWordCount: number,
    targetWordCount: number | string | undefined | null
  ): WordCountAnalysis {
    // Check if target is set
    if (!targetWordCount) {
      return { targetCount: 0, percentDifference: 0, isValid: false, isUnder: false };
    }

    // Convert target to number if it's a string
    const targetCount =
      typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

    // Check if target is valid
    if (isNaN(targetCount) || targetCount <= 0) {
      return { targetCount: 0, percentDifference: 0, isValid: false, isUnder: false };
    }

    // Calculate percentage difference
    const percentDifference = Math.abs((currentWordCount - targetCount) / targetCount) * 100;
    const isUnder = currentWordCount < targetCount;

    return { targetCount, percentDifference, isValid: true, isUnder };
  }

  /**
   * Calculate the status color based on current word count compared to target word count
   *
   * @param currentWordCount The current word count
   * @param targetWordCount The target word count (string or number)
   * @param defaultColor The default color to return if no target is set or invalid
   * @returns A color value from the theme (green.500, yellow.500, red.500, or defaultColor)
   */
  getWordCountStatusColor(
    currentWordCount: number,
    targetWordCount: number | string | undefined | null,
    defaultColor: string = 'inherit'
  ): string {
    const analysis = this.analyzeWordCount(currentWordCount, targetWordCount);
    
    if (!analysis.isValid) return defaultColor;

    // Determine color based on percentage difference
    if (analysis.percentDifference <= 10) {
      // Within 10% of target - green
      return 'green.500';
    } else if (analysis.percentDifference <= 20) {
      // Between 10-20% of target - yellow
      return 'yellow.500';
    } else {
      // More than 20% off target - red
      return 'red.500';
    }
  }

  /**
   * Get a status message based on word count comparison
   *
   * @param currentWordCount The current word count
   * @param targetWordCount The target word count
   * @param t Translation function
   * @returns Appropriate status message
   */
  getWordCountStatusMessage(
    currentWordCount: number,
    targetWordCount: number | string,
    t: TranslationFunction
  ): string {
    const analysis = this.analyzeWordCount(currentWordCount, targetWordCount);
    
    if (!analysis.isValid) return '';

    // Determine status message
    if (analysis.percentDifference <= 10) {
      return t('editor.wordCount.goodProgress');
    } else if (analysis.percentDifference <= 20) {
      return analysis.isUnder
        ? t('editor.wordCount.underTarget')
        : t('editor.wordCount.overTarget');
    } else {
      return analysis.isUnder
        ? t('editor.wordCount.farUnderTarget')
        : t('editor.wordCount.farOverTarget');
    }
  }
}

// Export a singleton instance
export const textService = new TextService();
