/**
 * Date Utility Functions
 * 
 * 날짜 관련 공통 유틸리티 함수
 */

/**
 * 날짜 포맷팅 (2025. 1. 15)
 */
export const formatDate = (dateString: string | Date, locale: string = 'ko-KR'): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * 날짜 + 시간 포맷팅 (2025. 1. 15 14:30)
 */
export const formatDateTime = (dateString: string | Date, locale: string = 'ko-KR'): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * 상대 시간 (3일 전, 2시간 전)
 */
export const formatRelativeTime = (dateString: string | Date, language: 'ko' | 'en' = 'ko'): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return language === 'ko' ? '방금 전' : 'Just now';
  }
  if (diffMinutes < 60) {
    return language === 'ko' ? `${diffMinutes}분 전` : `${diffMinutes}m ago`;
  }
  if (diffHours < 24) {
    return language === 'ko' ? `${diffHours}시간 전` : `${diffHours}h ago`;
  }
  if (diffDays < 7) {
    return language === 'ko' ? `${diffDays}일 전` : `${diffDays}d ago`;
  }
  
  return formatDate(date, language === 'ko' ? 'ko-KR' : 'en-US');
};

/**
 * 마감일까지 남은 시간
 */
export const formatDueDate = (dueDate: string | Date, language: 'ko' | 'en' = 'ko'): {
  text: string;
  isOverdue: boolean;
  daysLeft: number;
} => {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const now = new Date();
  const diffMs = due.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return {
      text: language === 'ko' 
        ? `${Math.abs(daysLeft)}일 지남`
        : `${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} overdue`,
      isOverdue: true,
      daysLeft,
    };
  }
  
  if (daysLeft === 0) {
    return {
      text: language === 'ko' ? '오늘 마감' : 'Due today',
      isOverdue: false,
      daysLeft,
    };
  }
  
  if (daysLeft === 1) {
    return {
      text: language === 'ko' ? '내일 마감' : 'Due tomorrow',
      isOverdue: false,
      daysLeft,
    };
  }
  
  return {
    text: language === 'ko' ? `${daysLeft}일 남음` : `${daysLeft} days left`,
    isOverdue: false,
    daysLeft,
  };
};

/**
 * 활동 상태 (최근 활동 시간 기준)
 */
export const getActivityStatus = (lastActive: string, language: 'ko' | 'en' = 'ko'): {
  text: string;
  color: string;
} => {
  const diffMs = new Date().getTime() - new Date(lastActive).getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return {
      text: language === 'ko' ? '오늘 활동' : 'Active today',
      color: 'text-green-600',
    };
  }
  
  if (diffDays <= 3) {
    return {
      text: language === 'ko' ? '최근 활동' : 'Recently active',
      color: 'text-blue-600',
    };
  }
  
  if (diffDays <= 7) {
    return {
      text: language === 'ko' ? '이번 주 활동' : 'Active this week',
      color: 'text-gray-600',
    };
  }
  
  return {
    text: language === 'ko' ? '비활동' : 'Inactive',
    color: 'text-gray-400',
  };
};

