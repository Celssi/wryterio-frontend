import { useThemeValues } from '@/components';
import { Box, Flex } from '@chakra-ui/react';
import {
  BarChart,
  Cloud,
  FileText,
  LucideIcon,
  Settings,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import React, { ReactNode } from 'react';

interface FutureFeatureProps {
  children: ReactNode;
  icon: string;
}

const getIcon = (icon: string): LucideIcon => {
  switch (icon) {
    case 'analytics':
      return BarChart;
    case 'cloud':
      return Cloud;
    case 'settings':
      return Settings;
    case 'files':
      return FileText;
    case 'magic':
      return Sparkles;
    case 'stars':
      return Star;
    case 'users':
      return Users;
    default:
      return Zap;
  }
};

export function FutureFeature({ children, icon }: FutureFeatureProps) {
  const { colors } = useThemeValues();
  const IconComponent = getIcon(icon);

  return (
    <Flex alignItems="center" gap={2} mb={3} color={colors.textColor}>
      <Box
        borderRadius="full"
        bg={`rgba(79, 209, 197, 0.1)`}
        p={2}
        display="flex"
        alignItems="center"
        justifyContent="center"
        color={colors.iconColor}
      >
        <IconComponent size={16} />
      </Box>
      {children}
    </Flex>
  );
}
