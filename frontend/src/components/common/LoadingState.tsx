/**
 * Loading State Component
 * 
 * 로딩 중 상태를 표시하는 공통 컴포넌트
 */

import { Spinner, Stack, Text } from '../../design-system';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
}

export const LoadingState = ({
  message = 'Loading...',
  size = 'lg',
  fullScreen = false,
}: LoadingStateProps) => {
  const containerClass = fullScreen
    ? 'flex items-center justify-center min-h-screen'
    : 'flex items-center justify-center min-h-[400px]';

  return (
    <div className={containerClass}>
      <Stack direction="vertical" align="center" gap="md">
        <Spinner size={size} />
        {message && (
          <Text color="muted" className="text-center">
            {message}
          </Text>
        )}
      </Stack>
    </div>
  );
};

