/**
 * Error State Component
 * 
 * 에러 상태를 표시하는 공통 컴포넌트
 */

import { Alert, Button, Page } from '../../design-system';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  showPage?: boolean;
}

export const ErrorState = ({
  title,
  message,
  onRetry,
  retryLabel = 'Retry',
  showPage = true,
}: ErrorStateProps) => {
  const content = (
    <>
      <Alert variant="error" title={title} description={message} />
      {onRetry && (
        <Button variant="primary" onClick={onRetry} className="mt-4">
          {retryLabel}
        </Button>
      )}
    </>
  );

  if (showPage) {
    return <Page>{content}</Page>;
  }

  return <div className="p-6">{content}</div>;
};

