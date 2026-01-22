/**
 * Score Dashboard Component
 * 
 * 점수 대시보드 (점수, 정답률, 문제 수, 제출 시간)
 */

import { memo } from 'react';
import { Card, Badge, Text } from '../../../../design-system';
import { getScoreColor, getScoreBgColor, getGrade } from '../../../../lib/utils/scoreUtils';
import { formatDate } from '../../../../lib/utils/dateUtils';

interface ScoreDashboardProps {
  score: number;
  questionCount: number;
  submittedAt: string;
  language: 'ko' | 'en';
}

export const ScoreDashboard = memo(({
  score,
  questionCount,
  submittedAt,
  language,
}: ScoreDashboardProps) => {
  return (
    <Card className={`mb-6 border-2 ${getScoreBgColor(score)}`}>
      <Card.Body>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* 최종 점수 */}
          <div className="text-center">
            <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
              {language === 'ko' ? '최종 점수' : 'Final Score'}
            </Text>
            <div className="flex items-baseline justify-center gap-2">
              <Text className={`text-6xl font-bold ${getScoreColor(score)}`}>
                {score}
              </Text>
              <Text color="muted" className="text-3xl">/100</Text>
            </div>
            <Badge
              variant={score >= 90 ? 'success' : score >= 70 ? 'info' : 'warning'}
              className="mt-3 text-lg"
            >
              {language === 'ko' ? '등급' : 'Grade'}: {getGrade(score)}
            </Badge>
          </div>

          {/* 정답률 (원형 차트) */}
          <div className="text-center">
            <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
              {language === 'ko' ? '정답률' : 'Accuracy'}
            </Text>
            <div className="relative w-24 h-24 mx-auto">
              <svg className="transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="8"
                  strokeDasharray={`${score * 2.51} 251`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Text className="text-2xl font-bold">{Math.round(score)}%</Text>
              </div>
            </div>
          </div>

          {/* 문제 수 */}
          <div className="text-center">
            <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
              {language === 'ko' ? '문제 수' : 'Questions'}
            </Text>
            <Text className="text-5xl font-bold text-primary-600">
              {questionCount}
            </Text>
            <Text variant="small" color="muted" className="mt-2">
              {language === 'ko' ? '개 문제' : 'problems'}
            </Text>
          </div>

          {/* 제출 시간 */}
          <div className="text-center">
            <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
              {language === 'ko' ? '제출 시간' : 'Submitted'}
            </Text>
            <Text weight="semibold" className="text-lg">
              {formatDate(submittedAt, language === 'ko' ? 'ko-KR' : 'en-US')}
            </Text>
            <Text variant="small" color="muted">
              {new Date(submittedAt).toLocaleTimeString()}
            </Text>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
});

ScoreDashboard.displayName = 'ScoreDashboard';

