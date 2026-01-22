/**
 * Empty State Component
 * 
 * 데이터가 없을 때 표시하는 공통 컴포넌트
 */

import { ReactNode } from 'react';
import { Text, Heading, Stack, Button } from '../../design-system';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Stack direction="vertical" align="center" gap="md" className="max-w-md text-center">
        {icon && <div className="text-gray-400 mb-2">{icon}</div>}
        <Heading level={3} className="text-gray-900">
          {title}
        </Heading>
        {description && (
          <Text color="muted" className="text-center">
            {description}
          </Text>
        )}
        {action && (
          <Button variant="primary" onClick={action.onClick} className="mt-4">
            {action.label}
          </Button>
        )}
      </Stack>
    </div>
  );
};

