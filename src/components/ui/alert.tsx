'use client';

import { Box, CloseButton, Flex, Icon, Portal } from '@chakra-ui/react';
import { createContext, ReactNode, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { useColorMode } from './color-mode';
import { keyframes } from '@emotion/react';

type AlertType = 'success' | 'error' | 'warning' | 'info';

interface AlertData {
  id: string;
  message: string;
  type: AlertType;
  title?: string;
  duration?: number;
}

interface AlertContextType {
  showAlert: (message: string, type?: AlertType, title?: string, duration?: number) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

// Color schemes for different alert types
const alertStyles: Record<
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

const AlertIconComponent = ({ type }: { type: AlertType }) => {
  const style = alertStyles[type];

  return (
    <Flex
      flexShrink={0}
      alignItems="center"
      justifyContent="center"
      width="32px"
      height="32px"
      borderRadius="full"
      mr={2}
      bg={style.iconBg}
    >
      <Icon as={style.icon} color={style.iconColor} boxSize="18px" />
    </Flex>
  );
};

// Alert component that displays a single alert
const AlertItem = ({ alert, onDismiss }: { alert: AlertData; onDismiss: (id: string) => void }) => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const { id, type, title, message } = alert;
  const style = alertStyles[type];

  // Animation for alert entry
  const fadeInUpAnimation = keyframes`
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  return (
    <Box
      p={4}
      borderRadius="md"
      bg={style.bg}
      color="white"
      boxShadow={isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.1)'}
      position="relative"
      backdropFilter="blur(8px)"
      border="1px solid"
      borderColor={style.borderColor}
      maxWidth="sm"
      width="full"
      transition="all 0.3s"
      animation={`${fadeInUpAnimation} 0.3s ease-out`}
      _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
    >
      <CloseButton
        size="sm"
        position="absolute"
        right={2}
        top={2}
        onClick={() => onDismiss(id)}
        color="white"
        opacity={0.7}
        _hover={{ opacity: 1 }}
      />

      <Flex align="flex-start">
        <AlertIconComponent type={type} />

        <Box>
          {title && (
            <Box fontWeight="bold" fontSize="md" mb={title ? 1 : 0}>
              {title}
            </Box>
          )}
          <Box fontSize="sm" opacity={0.9}>
            {message}
          </Box>
        </Box>
      </Flex>
    </Box>
  );
};

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [alerts, setAlerts] = useState<AlertData[]>([]);

  const showAlert = (
    message: string,
    type: AlertType = 'info',
    title?: string,
    duration: number = 5000
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newAlert: AlertData = { id, message, type, title, duration };

    setAlerts(prevAlerts => [...prevAlerts, newAlert]);

    if (duration > 0) {
      setTimeout(() => {
        dismissAlert(id);
      }, duration);
    }
  };

  const dismissAlert = (id: string) => {
    setAlerts(prevAlerts => prevAlerts.filter(alert => alert.id !== id));
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}

      <Portal>
        <Flex
          direction="column"
          gap={4}
          position="fixed"
          bottom="24px"
          right="24px"
          zIndex={9999}
          maxWidth="sm"
          width="auto"
        >
          {alerts.map(alert => (
            <AlertItem key={alert.id} alert={alert} onDismiss={dismissAlert} />
          ))}
        </Flex>
      </Portal>
    </AlertContext.Provider>
  );
};
