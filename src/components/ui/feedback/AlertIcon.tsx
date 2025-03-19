import { AlertType } from '@/models/alert';
import { Flex, Icon } from '@chakra-ui/react';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import React from 'react';

// Color schemes for different alert types
export const alertStyles: Record<
  AlertType,
  {
    bg: string;
    borderColor: string;
    icon: typeof AlertCircle;
    iconColor: string;
    iconBg: string;
  }
> = {
  success: {
    bg: 'rgba(47, 133, 90, 0.8)',
    borderColor: 'green.500',
    icon: CheckCircle,
    iconColor: 'green.500',
    iconBg: 'rgba(47, 133, 90, 0.2)',
  },
  error: {
    bg: 'rgba(229, 62, 62, 0.8)',
    borderColor: 'red.500',
    icon: AlertCircle,
    iconColor: 'red.500',
    iconBg: 'rgba(229, 62, 62, 0.2)',
  },
  warning: {
    bg: 'rgba(221, 107, 32, 0.8)',
    borderColor: 'orange.500',
    icon: AlertTriangle,
    iconColor: 'orange.500',
    iconBg: 'rgba(221, 107, 32, 0.2)',
  },
  info: {
    bg: 'rgba(49, 130, 206, 0.8)',
    borderColor: 'blue.500',
    icon: Info,
    iconColor: 'blue.500',
    iconBg: 'rgba(49, 130, 206, 0.2)',
  },
};

interface AlertIconProps {
  type: AlertType;
  size?: 'sm' | 'md' | 'lg';
}

export const AlertIcon: React.FC<AlertIconProps> = ({ type, size = 'md' }) => {
  const style = alertStyles[type];

  // Size configurations
  const sizeConfig = {
    sm: {
      width: '24px',
      height: '24px',
      iconSize: '14px',
      marginRight: 1.5,
    },
    md: {
      width: '32px',
      height: '32px',
      iconSize: '18px',
      marginRight: 2,
    },
    lg: {
      width: '40px',
      height: '40px',
      iconSize: '22px',
      marginRight: 3,
    },
  };

  const { width, height, iconSize, marginRight } = sizeConfig[size];

  return (
    <Flex
      flexShrink={0}
      alignItems="center"
      justifyContent="center"
      width={width}
      height={height}
      borderRadius="full"
      mr={marginRight}
      bg={style.iconBg}
    >
      <Icon as={style.icon} color={style.iconColor} boxSize={iconSize} />
    </Flex>
  );
};
