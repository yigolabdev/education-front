/**
 * Assignment Solve Page
 * 
 * 학생이 문제를 풀고 답안을 제출하는 인터랙티브 페이지
 * 
 * Features:
 * - 문제별 탭 네비게이션
 * - 실시간 답안 저장 (auto-save)
 * - 진행률 표시
 * - 타이머 (선택)
 * - 답안 제출 및 AI 채점 요청
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n';
import {
  Page,
  Card,
  Button,
  Badge,
  Spinner,
  Alert,
  Text,
  Heading,
  Stack,
} from '../../../design-system';
import { EnglishQuestion } from '../../../lib/english';
import { submitAssignment } from '../../../lib/api/mock/studentAssignments';

interface Answer {
  questionId: string;
  answer: string;
}

export const AssignmentSolve = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');

  // Mock questions - 실제로는 API에서 가져와야 함
  const [questions, setQuestions] = useState<EnglishQuestion[]>([]);
  const [assignmentTitle, setAssignmentTitle] = useState('');

  useEffect(() => {
    loadAssignment();
  }, [id]);

  const loadAssignment = async () => {
    setIsLoading(true);
    try {
      // Mock data - 실제로는 API 호출
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockQuestions: EnglishQuestion[] = [
        {
          id: 'q1',
          type: 'grammar',
          difficulty: 'beginner',
          title: 'Present Simple Tense',
          question: 'Fill in the blank with the correct form of the verb:\n\nShe _____ (play) tennis every Saturday.',
          correctAnswer: 'plays',
          rubric: 'Correct answer: "plays". Common mistakes: play, playing, played. Must use present simple third person singular form.',
          conceptTags: ['present-simple', 'third-person-singular'],
          estimatedTime: 2,
        },
        {
          id: 'q2',
          type: 'vocabulary',
          difficulty: 'intermediate',
          title: 'Synonym Selection',
          question: 'Choose the word that is closest in meaning to "magnificent":\n\nA) Terrible\nB) Splendid\nC) Ordinary\nD) Small',
          correctAnswer: 'B',
          rubric: 'Correct answer: B) Splendid. Magnificent means extremely beautiful, elaborate, or impressive.',
          conceptTags: ['synonyms', 'adjectives'],
          estimatedTime: 2,
        },
        {
          id: 'q3',
          type: 'writing',
          difficulty: 'advanced',
          title: 'Short Essay',
          question: 'Write a short paragraph (5-7 sentences) about your favorite hobby. Include:\n- What the hobby is\n- Why you enjoy it\n- How often you do it\n- What you have learned from it',
          correctAnswer: '', // Open-ended
          rubric: 'Length: 5-7 sentences. Must address: hobby description, reason for enjoyment, frequency, lessons learned. Scoring: clear organization, correct grammar, appropriate vocabulary, addresses all points.',
          conceptTags: ['paragraph-writing', 'descriptive-writing'],
          estimatedTime: 15,
        },
      ];

      setQuestions(mockQuestions);
      setAssignmentTitle('English Grammar & Writing Practice');
    } catch (error) {
      console.error('Failed to load assignment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = useCallback((questionId: string, value: string) => {
    setAnswers(prev => new Map(prev).set(questionId, value));
    
    // Auto-save simulation
    setAutoSaveStatus('saving');
    setTimeout(() => {
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus('idle'), 2000);
    }, 500);
  }, []);

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers.get(currentQuestion?.id || '') || '';
  const answeredCount = Array.from(answers.values()).filter(a => a.trim()).length;
  const progressPercentage = (answeredCount / questions.length) * 100;

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleQuestionSelect = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleSubmitConfirm = () => {
    setShowSubmitConfirm(true);
  };

  const handleSubmit = async () => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      // Convert answers Map to array
      const answerArray: Answer[] = questions.map(q => ({
        questionId: q.id,
        answer: answers.get(q.id) || '',
      }));

      // Submit assignment with AI grading simulation
      const result = await submitAssignment(id, answerArray);
      
      console.log('✅ Submission successful!', result);
      console.log('📝 Navigating to feedback page:', `/student/feedback/${result.submissionId}`);

      // Navigate to feedback page with the returned submission ID
      navigate(`/student/feedback/${result.submissionId}`, {
        state: { justSubmitted: true }
      });
    } catch (error) {
      console.error('Failed to submit assignment:', error);
      alert(language === 'ko'
        ? '제출 중 오류가 발생했습니다. 다시 시도해주세요.'
        : 'An error occurred during submission. Please try again.');
      setIsSubmitting(false);
      setShowSubmitConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Stack direction="vertical" align="center" gap="md">
          <Spinner size="lg" />
          <Text color="muted">
            {language === 'ko' ? '과제 로딩 중...' : 'Loading assignment...'}
          </Text>
        </Stack>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <Page>
        <Alert variant="error" description={language === 'ko' ? '문제를 찾을 수 없습니다.' : 'No questions found.'} />
        <Button variant="primary" onClick={() => navigate('/student/assignments')} className="mt-4">
          {language === 'ko' ? '목록으로' : 'Back to Assignments'}
        </Button>
      </Page>
    );
  }

  return (
    <Page>
      {/* Header with Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Heading level={1} className="mb-1">{assignmentTitle}</Heading>
            <Text color="muted">
              {language === 'ko'
                ? `${answeredCount}/${questions.length} 문제 답변 완료`
                : `${answeredCount}/${questions.length} questions answered`}
            </Text>
          </div>
          <div className="text-right">
            {autoSaveStatus !== 'idle' && (
              <Badge variant={autoSaveStatus === 'saved' ? 'success' : 'info'} className="mb-2">
                {autoSaveStatus === 'saved' 
                  ? (language === 'ko' ? '✓ 저장됨' : '✓ Saved')
                  : (language === 'ko' ? '저장 중...' : 'Saving...')}
              </Badge>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-primary-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question Navigator - Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <Card.Body>
              <Heading level={4} className="mb-3">
                {language === 'ko' ? '문제 목록' : 'Questions'}
              </Heading>
              <div className="space-y-2">
                {questions.map((q, index) => {
                  const isAnswered = answers.get(q.id)?.trim();
                  const isCurrent = index === currentQuestionIndex;

                  return (
                    <button
                      key={q.id}
                      onClick={() => handleQuestionSelect(index)}
                      className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                        isCurrent
                          ? 'border-primary-500 bg-primary-50'
                          : isAnswered
                          ? 'border-green-300 bg-green-50 hover:border-green-400'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${
                            isCurrent
                              ? 'bg-primary-500 text-white'
                              : isAnswered
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-200 text-gray-600'
                          }`}>
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium truncate">
                            {q.title}
                          </span>
                        </div>
                        {isAnswered && !isCurrent && (
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <Badge variant="neutral" className="mt-2 text-xs capitalize">
                        {q.type}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* Main Question Area */}
        <div className="lg:col-span-3">
          <Card className="mb-6">
            <Card.Body>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-500 text-white font-bold text-xl">
                    {currentQuestionIndex + 1}
                  </div>
                  <div>
                    <Heading level={2}>{currentQuestion.title}</Heading>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="neutral" className="capitalize">
                        {currentQuestion.type}
                      </Badge>
                      <Badge variant={
                        currentQuestion.difficulty === 'beginner' ? 'success' :
                        currentQuestion.difficulty === 'intermediate' ? 'warning' : 'error'
                      } className="capitalize">
                        {currentQuestion.difficulty}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question Text */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <Text className="whitespace-pre-wrap text-lg leading-relaxed">
                  {currentQuestion.question}
                </Text>
              </div>

              {/* Answer Input */}
              <div>
                <label className="block mb-2">
                  <Text weight="semibold">
                    {language === 'ko' ? '내 답안:' : 'Your Answer:'}
                  </Text>
                </label>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  placeholder={language === 'ko' ? '여기에 답안을 작성하세요...' : 'Type your answer here...'}
                  className="w-full min-h-[200px] p-4 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none text-lg resize-y"
                  disabled={isSubmitting}
                />
                {currentAnswer.trim() && (
                  <div className="mt-2 flex items-center gap-2 text-green-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <Text variant="small">
                      {language === 'ko' ? '답안이 작성되었습니다' : 'Answer recorded'}
                    </Text>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between">
            <Button
              variant="secondary"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0 || isSubmitting}
            >
              ← {language === 'ko' ? '이전 문제' : 'Previous'}
            </Button>

            <Text color="muted">
              {currentQuestionIndex + 1} / {questions.length}
            </Text>

            {currentQuestionIndex < questions.length - 1 ? (
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={isSubmitting}
              >
                {language === 'ko' ? '다음 문제' : 'Next'} →
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleSubmitConfirm}
                disabled={answeredCount === 0 || isSubmitting}
                className="bg-green-500 hover:bg-green-600"
              >
                🚀 {language === 'ko' ? '제출하기' : 'Submit'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <Card.Body>
              <Heading level={3} className="mb-4">
                {language === 'ko' ? '과제 제출 확인' : 'Confirm Submission'}
              </Heading>
              <Text className="mb-6">
                {language === 'ko'
                  ? `${answeredCount}개의 문제에 답변하셨습니다. 제출하시겠습니까? 제출 후에는 수정할 수 없습니다.`
                  : `You have answered ${answeredCount} question${answeredCount !== 1 ? 's' : ''}. Are you sure you want to submit? You cannot edit after submission.`}
              </Text>
              {answeredCount < questions.length && (
                <Alert
                  variant="warning"
                  description={language === 'ko'
                    ? `${questions.length - answeredCount}개의 문제가 아직 답변되지 않았습니다.`
                    : `${questions.length - answeredCount} question${questions.length - answeredCount !== 1 ? 's' : ''} not answered yet.`}
                  className="mb-4"
                />
              )}
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowSubmitConfirm(false)}
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {language === 'ko' ? '취소' : 'Cancel'}
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Spinner size="sm" />
                      {language === 'ko' ? '제출 중...' : 'Submitting...'}
                    </span>
                  ) : (
                    language === 'ko' ? '제출 확인' : 'Confirm Submit'
                  )}
                </Button>
              </div>
            </Card.Body>
          </Card>
        </div>
      )}
    </Page>
  );
};

