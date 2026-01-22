/**
 * Score Utility Functions
 * 
 * 점수 관련 공통 유틸리티 함수
 */

export type ScoreBadgeVariant = 'success' | 'info' | 'warning' | 'error';

export interface ScoreBadge {
  variant: ScoreBadgeVariant;
  label: string;
  color: string;
}

/**
 * 점수에 따른 배지 정보 반환
 * @param score - 0-100 점수
 * @returns 배지 variant, label, color
 */
export const getScoreBadge = (score: number): ScoreBadge => {
  if (score >= 90) {
    return {
      variant: 'success',
      label: 'A',
      color: 'text-green-700',
    };
  }
  if (score >= 80) {
    return {
      variant: 'info',
      label: 'B',
      color: 'text-blue-700',
    };
  }
  if (score >= 70) {
    return {
      variant: 'warning',
      label: 'C',
      color: 'text-yellow-700',
    };
  }
  return {
    variant: 'error',
    label: 'D',
    color: 'text-red-700',
  };
};

/**
 * 점수 색상 (Tailwind 클래스)
 */
export const getScoreColor = (score: number): string => {
  if (score >= 90) return 'text-green-600';
  if (score >= 80) return 'text-blue-600';
  if (score >= 70) return 'text-yellow-600';
  return 'text-red-600';
};

/**
 * 점수 배경색 (Tailwind 클래스)
 */
export const getScoreBgColor = (score: number): string => {
  if (score >= 90) return 'bg-green-50 border-green-300';
  if (score >= 80) return 'bg-blue-50 border-blue-300';
  if (score >= 70) return 'bg-yellow-50 border-yellow-300';
  return 'bg-red-50 border-red-300';
};

/**
 * 점수에 따른 등급 (A, B, C, D, F)
 */
export const getGrade = (score: number): string => {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

/**
 * 평균 점수 계산
 */
export const calculateAverage = (scores: number[]): number => {
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, score) => sum + score, 0);
  return Math.round(total / scores.length);
};

/**
 * 점수 추세 계산
 */
export const calculateTrend = (recentScores: number[], olderScores: number[]): 'improving' | 'declining' | 'stable' => {
  if (recentScores.length === 0) return 'stable';
  
  const recentAvg = calculateAverage(recentScores);
  const olderAvg = olderScores.length > 0 ? calculateAverage(olderScores) : recentAvg;
  
  if (recentAvg > olderAvg + 5) return 'improving';
  if (recentAvg < olderAvg - 5) return 'declining';
  return 'stable';
};

