'use client';

import { Box, CloseButton, Flex, Icon, Portal, Stack } from '@chakra-ui/react';
import { createContext, ReactNode, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import theme from '@/theme/colors';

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
const alertStyles = {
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

// Custom alert icon component
const AlertIconComponent = ({ type }: { type: AlertType }) => {
  const style = alertStyles[type];

  return (
    <Flex
      alignItems="center"
      justifyContent="center"
      borderRadius="full"
      bg={style.iconBg}
      p={2}
      boxSize="32px"
    >
      <Icon as={style.icon} boxSize={4} color={style.iconColor} />
    </Flex>
  );
};

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [exiting, setExiting] = useState<Record<string, boolean>>({});

  const showAlert = (
    message: string,
    type: AlertType = 'info',
    title?: string,
    duration: number = 5000
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newAlert: AlertData = {
      id,
      message,
      type,
      title,
      duration,
    };

    setAlerts(prevAlerts => [...prevAlerts, newAlert]);

    // Auto dismiss after duration
    if (duration !== 0) {
      setTimeout(() => {
        dismissAlert(id);
      }, duration);
    }
  };

  const dismissAlert = (id: string) => {
    // Mark the alert as exiting to trigger animation
    setExiting(prev => ({ ...prev, [id]: true }));

    // Remove after animation completes
    setTimeout(() => {
      setAlerts(prevAlerts => prevAlerts.filter(alert => alert.id !== id));
      setExiting(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }, 300); // Animation duration
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <Portal>
        <Box position="fixed" top="1rem" right="1rem" zIndex={9999} maxWidth="400px" width="100%">
          <Stack gap={3}>
            {alerts.map(alert => {
              const style = alertStyles[alert.type];

              return (
                <Box
                  key={alert.id}
                  opacity={exiting[alert.id] ? 0 : 1}
                  transform={exiting[alert.id] ? 'translateX(20px)' : 'translateX(0)'}
                  transition="all 0.3s ease"
                  _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
                >
                  <Box
                    borderRadius="lg"
                    overflow="hidden"
                    boxShadow="md"
                    bg={style.bg}
                    border="1px solid"
                    borderColor={style.borderColor}
                    borderLeftWidth="4px"
                    position="relative"
                    backdropFilter="blur(8px)"
                  >
                    <Flex p={4} alignItems="flex-start">
                      <Box mr={4}>
                        <AlertIconComponent type={alert.type} />
                      </Box>
                      <Box flex="1">
                        {alert.title && (
                          <Box
                            as="h3"
                            fontWeight="bold"
                            fontSize="md"
                            mb={1}
                            color={theme.colors.headingColor}
                          >
                            {alert.title}
                          </Box>
                        )}
                        <Box fontSize="sm" color={theme.colors.headingColor} opacity={0.9}>
                          {alert.message}
                        </Box>
                      </Box>
                      <CloseButton
                        size="sm"
                        onClick={() => dismissAlert(alert.id)}
                        position="relative"
                        top="-4px"
                        right="-4px"
                        opacity={0.7}
                        _hover={{ opacity: 1 }}
                      />
                    </Flex>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Portal>
    </AlertContext.Provider>
  );
};
