import { useThemeValues } from '@/components';
import { AlertType } from '@/models';
import { Flex, Icon } from '@chakra-ui/react';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import React from 'react';

// Color schemes for different alert types based on theme colors
export const useAlertStyles = () => {
  const { colors } = useThemeValues();

  const styles: Record<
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
      bg: colors.alertSuccessBg,
      borderColor: colors.alertSuccessBorderColor,
      icon: CheckCircle,
      iconColor: colors.alertSuccessIconColor,
      iconBg: colors.alertSuccessIconBg,
    },
    error: {
      bg: colors.alertErrorBg,
      borderColor: colors.alertErrorBorderColor,
      icon: AlertCircle,
      iconColor: colors.alertErrorIconColor,
      iconBg: colors.alertErrorIconBg,
    },
    warning: {
      bg: colors.alertWarningBg,
      borderColor: colors.alertWarningBorderColor,
      icon: AlertTriangle,
      iconColor: colors.alertWarningIconColor,
      iconBg: colors.alertWarningIconBg,
    },
    info: {
      bg: colors.alertInfoBg,
      borderColor: colors.alertInfoBorderColor,
      icon: Info,
      iconColor: colors.alertInfoIconColor,
      iconBg: colors.alertInfoIconBg,
    },
  };

  return styles;
};

interface AlertIconProps {
  type: AlertType;
  size?: 'sm' | 'md' | 'lg';
}

export const AlertIcon: React.FC<AlertIconProps> = ({ type, size = 'md' }) => {
  const styles = useAlertStyles();
  const style = styles[type];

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
