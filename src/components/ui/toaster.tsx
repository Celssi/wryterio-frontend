"use client"

import {Box, createToaster, Icon, Portal, Spinner, Stack, Toast, Toaster as ChakraToaster,} from "@chakra-ui/react"
import {AlertCircle, AlertTriangle, CheckCircle, Info, X} from "lucide-react"
import theme from '@/theme/colors'

// Create a styled toaster with custom configuration
export const toaster = createToaster({
  placement: "top-end",
  max: 5,
  pauseOnPageIdle: true,
})

// Toast icons based on the toast type
const ToastIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'success':
      return <Icon as={CheckCircle} boxSize={{ base: 5, md: 6 }} color="green.400" />
    case 'error':
      return <Icon as={AlertCircle} boxSize={{ base: 5, md: 6 }} color="red.400" />
    case 'warning':
      return <Icon as={AlertTriangle} boxSize={{ base: 5, md: 6 }} color="orange.400" />
    case 'info':
      return <Icon as={Info} boxSize={{ base: 5, md: 6 }} color="blue.400" />
    case 'loading':
      return <Spinner size={{ base: "sm", md: "md" }} color="blue.400" />
    default:
      return <Icon as={Info} boxSize={{ base: 5, md: 6 }} color="blue.400" />
  }
}

// Define toast status to color mapping
const statusColorMap: Record<string, string> = {
  success: 'green.500',
  error: 'red.500',
  warning: 'orange.500',
  info: 'blue.500',
  loading: 'blue.500',
}

export const Toaster = () => {
  return (
    <Portal>
      <ChakraToaster 
        toaster={toaster} 
        insetInline={{ base: "4", md: "6" }}
        insetBlock={{ base: "4", md: "6" }}
        gap={{ base: "3", md: "5" }}
      >
        {(toast) => {
          const type = toast.type || 'info';
          const accentColor = statusColorMap[type];
          
          return (
            <Toast.Root 
              minWidth={{ base: "auto", md: "550px" }}
              maxWidth={{ base: "calc(100vw - 32px)", md: "700px" }}
              width="100%"
              bg={theme.colors.contentBgColor}
              color={theme.colors.textColor}
              border={`1px solid ${theme.colors.borderColor}`}
              borderLeftWidth="6px"  // Thicker left border
              borderLeftColor={accentColor}
              borderRadius="md"
              boxShadow="0 4px 12px rgba(0, 0, 0, 0.15)"
              backdropFilter="blur(8px)"
              overflow="hidden"
              px={{ base: 4, md: 8 }}  // Responsive horizontal padding
              py={5}  // Increased vertical padding
              display="flex"
              alignItems="flex-start"  // Align to top for better multi-line appearance
              gap={{ base: 3, md: 4 }}
              mb={1}  // Slight bottom margin
              transition="all 0.2s ease"
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.2)",
              }}
            >
              <Box 
                display="flex" 
                alignItems="center" 
                justifyContent="center"
                mt={0.5}  // Slight top margin to align with title
              >
                <ToastIcon type={type} />
              </Box>
              
              <Stack gap={2.5} flex="1" maxWidth="100%" py={0.5}>
                {toast.title && (
                  <Toast.Title
                    color={theme.colors.headingColor}
                    fontWeight="bold"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="shorter"
                  >
                    {toast.title}
                  </Toast.Title>
                )}
                {toast.description && (
                  <Toast.Description
                    color={theme.colors.textColor}
                    fontSize={{ base: "sm", md: "md" }}
                    mt={-0.5}  // Pull closer to title
                    lineHeight="tall"
                    opacity={0.9}
                  >
                    {toast.description}
                  </Toast.Description>
                )}
              </Stack>
              
              {toast.action && (
                <Toast.ActionTrigger
                  ml={4}
                  mt={1}
                  color={theme.colors.accentColor}
                  fontWeight="medium"
                  fontSize="sm"
                  _hover={{
                    color: theme.colors.accentHoverColor,
                  }}
                >
                  {toast.action.label}
                </Toast.ActionTrigger>
              )}
              
              {toast.meta?.closable !== false && (
                <Toast.CloseTrigger 
                  ml={2}
                  mr={{ base: 1, md: 3 }}
                  mt={1}
                  p={{ base: 1, md: 1.5 }}
                  borderRadius="md"
                  color="gray.400" 
                  _hover={{ 
                    color: "gray.200",
                    bg: "rgba(255, 255, 255, 0.1)"
                  }}
                >
                  <Icon as={X} boxSize={{ base: 3.5, md: 4 }} />
                </Toast.CloseTrigger>
              )}
            </Toast.Root>
          );
        }}
      </ChakraToaster>
    </Portal>
  )
}
