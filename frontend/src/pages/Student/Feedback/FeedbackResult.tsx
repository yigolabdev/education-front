/**
 * AI Feedback Result Page (Interactive)
 * 
 * AI 피드백을 시각적으로 표시하는 고급 UX 페이지
 * 
 * Features:
 * - 답안 텍스트 내 인라인 하이라이트 (오류/개선점)
 * - 하이라이트 클릭 시 해당 피드백으로 스크롤 + 강조
 * - 호버 시 미리보기 툴팁
 * - 피드백 사이드바 네비게이션
 * - 스무스 스크롤 애니메이션
 * - 문제별 탭 네비게이션
 */

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../../../i18n';
import {
  Page,
  Card,
  Badge,
  Button,
  Spinner,
  Alert,
  Text,
  Heading,
  Stack,
} from '../../../design-system';
import { EnglishSubmission, getSubmissionFeedback } from '../../../lib/api/mock/englishSubmissions';

interface HighlightAnnotation {
  id: string;
  start: number;
  end: number;
  type: 'error' | 'warning' | 'suggestion';
  message: string;
  detail: string;
}

export const FeedbackResult = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();

  const [submission, setSubmission] = useState<EnglishSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [activeAnnotation, setActiveAnnotation] = useState<string | null>(null);
  const [hoveredAnnotation, setHoveredAnnotation] = useState<string | null>(null);

  const feedbackRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const justSubmitted = location.state?.justSubmitted;

  useEffect(() => {
    loadFeedback();
  }, [id]);

  const loadFeedback = async () => {
    if (!id) {
      console.error('❌ No submission ID provided');
      return;
    }

    console.log('🔍 Loading feedback for submission ID:', id);
    setIsLoading(true);
    setError(null);

    try {
      const data = await getSubmissionFeedback(id);
      console.log('📦 Feedback data received:', data);
      
      if (!data) {
        console.error('❌ No feedback data found for ID:', id);
        setError(language === 'ko' ? '피드백을 찾을 수 없습니다.' : 'Feedback not found.');
        return;
      }
      
      console.log('✅ Feedback loaded successfully!');
      console.log('📊 Score:', data.overallScore);
      console.log('📝 Questions:', data.questions.length);
      setSubmission(data);
    } catch (err) {
      console.error('💥 Failed to load feedback:', err);
      setError(language === 'ko' ? '피드백을 불러오는데 실패했습니다.' : 'Failed to load feedback.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-green-50 border-green-300';
    if (score >= 80) return 'bg-blue-50 border-blue-300';
    if (score >= 70) return 'bg-yellow-50 border-yellow-300';
    return 'bg-red-50 border-red-300';
  };

  const getGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  const generateAnnotations = (answer: string, aiGrading: any): HighlightAnnotation[] => {
    const annotations: HighlightAnnotation[] = [];
    
    // Mock annotation generation based on AI feedback
    // 실제로는 AI가 구체적인 오류 위치를 반환해야 함
    
    if (!aiGrading || !answer) return annotations;

    // Grammar errors (mock)
    const grammarPatterns = [
      { pattern: /\bplay\b(?!\s+(tennis|football|basketball))/gi, message: 'Verb form', detail: 'Check subject-verb agreement' },
      { pattern: /\bi\s+goes?\b/gi, message: 'Verb agreement', detail: "Should be 'I go' not 'I goes'" },
      { pattern: /\bhe\s+go\b/gi, message: 'Verb agreement', detail: "Should be 'he goes' with 's'" },
    ];

    grammarPatterns.forEach((item, idx) => {
      let match;
      while ((match = item.pattern.exec(answer)) !== null) {
        annotations.push({
          id: `grammar-${idx}-${match.index}`,
          start: match.index,
          end: match.index + match[0].length,
          type: 'error',
          message: item.message,
          detail: item.detail,
        });
      }
    });

    // Spelling/vocabulary suggestions (mock)
    const vocabPatterns = [
      { pattern: /\bvery good\b/gi, message: 'Word choice', detail: 'Consider using "excellent" instead' },
      { pattern: /\ba lot of\b/gi, message: 'Informal', detail: 'Consider "many" or "much" in formal writing' },
    ];

    vocabPatterns.forEach((item, idx) => {
      let match;
      while ((match = item.pattern.exec(answer)) !== null) {
        annotations.push({
          id: `vocab-${idx}-${match.index}`,
          start: match.index,
          end: match.index + match[0].length,
          type: 'suggestion',
          message: item.message,
          detail: item.detail,
        });
      }
    });

    return annotations.sort((a, b) => a.start - b.start);
  };

  const renderHighlightedText = (text: string, annotations: HighlightAnnotation[]) => {
    if (annotations.length === 0) {
      return <span>{text}</span>;
    }

    const parts = [];
    let lastIndex = 0;

    annotations.forEach((annotation, idx) => {
      // Text before annotation
      if (annotation.start > lastIndex) {
        parts.push(
          <span key={`text-${idx}`}>
            {text.substring(lastIndex, annotation.start)}
          </span>
        );
      }

      // Highlighted annotation
      const isActive = activeAnnotation === annotation.id;
      const isHovered = hoveredAnnotation === annotation.id;
      
      const highlightClass = 
        annotation.type === 'error' ? 'bg-red-200 border-b-2 border-red-500' :
        annotation.type === 'warning' ? 'bg-yellow-200 border-b-2 border-yellow-500' :
        'bg-blue-200 border-b-2 border-blue-500';

      parts.push(
        <span
          key={`annotation-${annotation.id}`}
          className={`${highlightClass} cursor-pointer transition-all duration-200 ${
            isActive ? 'ring-2 ring-offset-2 ring-primary-500' : ''
          } ${isHovered ? 'opacity-80' : ''} relative group`}
          onClick={() => scrollToFeedback(annotation.id)}
          onMouseEnter={() => setHoveredAnnotation(annotation.id)}
          onMouseLeave={() => setHoveredAnnotation(null)}
        >
          {text.substring(annotation.start, annotation.end)}
          
          {/* Tooltip on hover */}
          {isHovered && (
            <span className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap z-10">
              {annotation.message}
              <span className="absolute top-full left-4 -mt-1 border-4 border-transparent border-t-gray-900"></span>
            </span>
          )}
        </span>
      );

      lastIndex = annotation.end;
    });

    // Remaining text
    if (lastIndex < text.length) {
      parts.push(
        <span key="text-end">
          {text.substring(lastIndex)}
        </span>
      );
    }

    return <>{parts}</>;
  };

  const scrollToFeedback = (annotationId: string) => {
    setActiveAnnotation(annotationId);
    const element = feedbackRefs.current.get(annotationId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Flash animation
      element.classList.add('animate-pulse');
      setTimeout(() => {
        element.classList.remove('animate-pulse');
      }, 1000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Stack direction="vertical" align="center" gap="md">
          <Spinner size="lg" />
          <Text color="muted">
            {language === 'ko' ? 'AI 피드백 분석 중...' : 'Analyzing AI feedback...'}
          </Text>
        </Stack>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <Page>
        <Alert variant="error" description={error || 'Not found'} />
        <Button variant="primary" onClick={() => navigate('/student/assignments')} className="mt-4">
          {language === 'ko' ? '목록으로' : 'Back to Assignments'}
        </Button>
      </Page>
    );
  }

  const finalScore = submission.teacherAdjustedScore || submission.overallScore;
  const currentQuestion = submission.questions[activeQuestionIndex];
  const currentAnswer = submission.answers.get(currentQuestion.id) || '';
  const currentAIGrading = submission.aiGradingResults.get(currentQuestion.id);
  const currentAnnotations = generateAnnotations(currentAnswer, currentAIGrading);

  return (
    <Page>
      {/* Success Banner (if just submitted) */}
      {justSubmitted && (
        <Alert
          variant="success"
          title={language === 'ko' ? '🎉 제출 완료!' : '🎉 Submitted Successfully!'}
          description={language === 'ko'
            ? 'AI가 답안을 분석했습니다. 아래에서 상세한 피드백을 확인하세요.'
            : 'AI has analyzed your answers. Check the detailed feedback below.'}
          className="mb-6"
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <Heading level={1} className="mb-1">
            {language === 'ko' ? '🤖 AI 학습 피드백' : '🤖 AI Learning Feedback'}
          </Heading>
          <Text color="muted">{submission.assignmentTitle}</Text>
        </div>
        <Button variant="secondary" onClick={() => navigate('/student/history')}>
          {language === 'ko' ? '목록으로' : 'Back to History'}
        </Button>
      </div>

      {/* Score Overview */}
      <Card className={`mb-6 border-2 ${getScoreBgColor(finalScore)}`}>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
                {language === 'ko' ? '최종 점수' : 'Final Score'}
              </Text>
              <div className="flex items-baseline justify-center gap-2">
                <Text className={`text-6xl font-bold ${getScoreColor(finalScore)}`}>
                  {finalScore}
                </Text>
                <Text color="muted" className="text-3xl">/100</Text>
              </div>
              <Badge
                variant={finalScore >= 90 ? 'success' : finalScore >= 70 ? 'info' : 'warning'}
                className="mt-3 text-lg"
              >
                {language === 'ko' ? '등급' : 'Grade'}: {getGrade(finalScore)}
              </Badge>
            </div>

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
                    strokeDasharray={`${finalScore * 2.51} 251`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Text className="text-2xl font-bold">{Math.round(finalScore)}%</Text>
                </div>
              </div>
            </div>

            <div className="text-center">
              <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
                {language === 'ko' ? '문제 수' : 'Questions'}
              </Text>
              <Text className="text-5xl font-bold text-primary-600">
                {submission.questions.length}
              </Text>
              <Text variant="small" color="muted" className="mt-2">
                {language === 'ko' ? '개 문제' : 'problems'}
              </Text>
            </div>

            <div className="text-center">
              <Text variant="small" color="muted" className="mb-2 uppercase tracking-wide">
                {language === 'ko' ? '제출 시간' : 'Submitted'}
              </Text>
              <Text weight="semibold" className="text-lg">
                {new Date(submission.submittedAt).toLocaleDateString()}
              </Text>
              <Text variant="small" color="muted">
                {new Date(submission.submittedAt).toLocaleTimeString()}
              </Text>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Question Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {submission.questions.map((q, index) => {
          const aiGrading = submission.aiGradingResults.get(q.id);
          const isActive = index === activeQuestionIndex;
          
          return (
            <button
              key={q.id}
              onClick={() => setActiveQuestionIndex(index)}
              className={`shrink-0 px-4 py-3 rounded-lg border-2 transition-all ${
                isActive
                  ? 'border-primary-500 bg-primary-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                    aiGrading?.isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="text-left">
                  <div className="font-semibold text-sm">{q.title}</div>
                  <div className="text-xs text-gray-500 capitalize">{q.type}</div>
                </div>
                <Badge variant={aiGrading?.isCorrect ? 'success' : 'error'} className="ml-2">
                  {aiGrading?.score || 0}
                </Badge>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Content: Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Student Answer with Highlights */}
        <Card className="h-fit sticky top-6">
          <Card.Body>
            <div className="flex items-center justify-between mb-4">
              <Heading level={3}>
                {language === 'ko' ? '내 답안' : 'Your Answer'}
              </Heading>
              <Badge variant="info">
                {language === 'ko' ? `${currentAnnotations.length}개 피드백` : `${currentAnnotations.length} feedbacks`}
              </Badge>
            </div>

            {/* Question */}
            <div className="bg-gray-100 rounded-lg p-4 mb-4">
              <Text variant="small" weight="semibold" className="mb-2 text-gray-600">
                {language === 'ko' ? '문제:' : 'Question:'}
              </Text>
              <Text className="whitespace-pre-wrap">{currentQuestion.question}</Text>
            </div>

            {/* Answer with highlights */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <Text weight="semibold" className="mb-3 text-blue-900">
                {language === 'ko' ? '작성한 답안:' : 'Your Answer:'}
              </Text>
              <div className="text-lg leading-relaxed text-gray-900 select-text">
                {currentAnswer ? (
                  renderHighlightedText(currentAnswer, currentAnnotations)
                ) : (
                  <Text color="muted">{language === 'ko' ? '(답변 없음)' : '(No answer)'}</Text>
                )}
              </div>
            </div>

            {/* Legend */}
            {currentAnnotations.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-red-200 border-b-2 border-red-500 rounded"></span>
                  <span>{language === 'ko' ? '오류' : 'Error'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-yellow-200 border-b-2 border-yellow-500 rounded"></span>
                  <span>{language === 'ko' ? '주의' : 'Warning'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-blue-200 border-b-2 border-blue-500 rounded"></span>
                  <span>{language === 'ko' ? '제안' : 'Suggestion'}</span>
                </div>
              </div>
            )}

            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Text variant="small" className="text-yellow-800">
                💡 {language === 'ko'
                  ? '하이라이트된 부분을 클릭하면 상세 피드백으로 이동합니다!'
                  : 'Click on highlighted text to jump to detailed feedback!'}
              </Text>
            </div>
          </Card.Body>
        </Card>

        {/* Right: Detailed Feedback */}
        <div className="space-y-6">
          {/* AI Overall Feedback */}
          <Card className="border-l-4 border-purple-500 bg-purple-50">
            <Card.Body>
              <div className="flex items-start gap-3">
                <svg className="w-7 h-7 text-purple-600 shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <div>
                  <Heading level={4} className="mb-2 text-purple-900">
                    🤖 AI {language === 'ko' ? '종합 평가' : 'Overall Assessment'}
                  </Heading>
                  <Text className="text-purple-900 leading-relaxed">
                    {currentAIGrading?.feedback || submission.overallFeedback}
                  </Text>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Annotation Details */}
          {currentAnnotations.length > 0 && (
            <Card>
              <Card.Body>
                <Heading level={4} className="mb-4">
                  {language === 'ko' ? '상세 피드백' : 'Detailed Feedback'}
                </Heading>
                <div className="space-y-4">
                  {currentAnnotations.map((annotation) => (
                    <div
                      key={annotation.id}
                      ref={(el) => {
                        if (el) feedbackRefs.current.set(annotation.id, el);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        activeAnnotation === annotation.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-white font-bold text-sm ${
                            annotation.type === 'error' ? 'bg-red-500' :
                            annotation.type === 'warning' ? 'bg-yellow-500' :
                            'bg-blue-500'
                          }`}
                        >
                          {annotation.type === 'error' ? '!' :
                           annotation.type === 'warning' ? '⚠' : '💡'}
                        </span>
                        <div className="flex-1">
                          <Text weight="semibold" className="mb-1">
                            {annotation.message}
                          </Text>
                          <Text variant="small" color="muted">
                            {annotation.detail}
                          </Text>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Strengths */}
          {currentAIGrading?.strengths && currentAIGrading.strengths.length > 0 && (
            <Card className="border-l-4 border-green-500 bg-green-50">
              <Card.Body>
                <Heading level={4} className="mb-3 text-green-900">
                  ✓ {language === 'ko' ? '잘한 점' : 'Strengths'}
                </Heading>
                <ul className="space-y-2">
                  {currentAIGrading.strengths.map((strength: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <Text className="text-green-900">{strength}</Text>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          {/* Weaknesses */}
          {currentAIGrading?.weaknesses && currentAIGrading.weaknesses.length > 0 && (
            <Card className="border-l-4 border-red-500 bg-red-50">
              <Card.Body>
                <Heading level={4} className="mb-3 text-red-900">
                  ✗ {language === 'ko' ? '개선할 점' : 'Areas to Improve'}
                </Heading>
                <ul className="space-y-2">
                  {currentAIGrading.weaknesses.map((weakness: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <Text className="text-red-900">{weakness}</Text>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          {/* Suggestions */}
          {currentAIGrading?.suggestions && currentAIGrading.suggestions.length > 0 && (
            <Card className="border-l-4 border-blue-500 bg-blue-50">
              <Card.Body>
                <Heading level={4} className="mb-3 text-blue-900">
                  💡 {language === 'ko' ? '학습 제안' : 'Study Suggestions'}
                </Heading>
                <ul className="space-y-2">
                  {currentAIGrading.suggestions.map((suggestion: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <Text className="text-blue-900">{suggestion}</Text>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          {/* Teacher's Additional Comment (if available) */}
          {submission.teacherComments?.get(currentQuestion.id) && (
            <Card className="border-2 border-green-400 bg-green-50">
              <Card.Body>
                <div className="flex items-start gap-3">
                  <div className="shrink-0 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-2xl">
                    👨‍🏫
                  </div>
                  <div className="flex-1">
                    <Heading level={4} className="mb-2 text-green-900">
                      {language === 'ko' ? '선생님 코멘트' : "Teacher's Comment"}
                    </Heading>
                    <Text className="text-green-900 leading-relaxed">
                      {submission.teacherComments.get(currentQuestion.id)}
                    </Text>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
        <Button
          variant="secondary"
          onClick={() => setActiveQuestionIndex(Math.max(0, activeQuestionIndex - 1))}
          disabled={activeQuestionIndex === 0}
        >
          ← {language === 'ko' ? '이전 문제' : 'Previous'}
        </Button>

        <Text color="muted">
          {activeQuestionIndex + 1} / {submission.questions.length}
        </Text>

        {activeQuestionIndex < submission.questions.length - 1 ? (
          <Button
            variant="primary"
            onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
          >
            {language === 'ko' ? '다음 문제' : 'Next'} →
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={() => navigate('/student/assignments')}
            className="bg-green-500 hover:bg-green-600"
          >
            {language === 'ko' ? '완료' : 'Finish'} ✓
          </Button>
        )}
      </div>
    </Page>
  );
};

