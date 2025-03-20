'use client';

import { useColorMode, useThemeValues } from '@/components';
import { AlertContextType, AlertData, AlertType } from '@/models';
import { Box, CloseButton, Flex, Portal } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { createContext, ReactNode, useContext, useState } from 'react';

import { AlertIcon, useAlertStyles } from './AlertIcon';

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

// Alert component that displays a single alert
const AlertItem = ({ alert, onDismiss }: { alert: AlertData; onDismiss: (id: string) => void }) => {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const isDark = colorMode === 'dark';
  const { id, type, title, message } = alert;
  const styles = useAlertStyles();
  const style = styles[type];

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
      boxShadow={isDark ? colors.alertBoxShadowDark : colors.alertBoxShadowLight}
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
        <AlertIcon type={type} />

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
          width="full"
        >
          {alerts.map(alert => (
            <AlertItem key={alert.id} alert={alert} onDismiss={dismissAlert} />
          ))}
        </Flex>
      </Portal>
    </AlertContext.Provider>
  );
};
