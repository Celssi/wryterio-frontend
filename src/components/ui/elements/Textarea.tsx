import { useThemeValues } from '@/components/ui/providers';
import {
  Box,
  Textarea as ChakraTextarea,
  TextareaProps as ChakraTextareaProps,
  Text,
} from '@chakra-ui/react';
import { FC, forwardRef } from 'react';

export interface TextareaProps extends ChakraTextareaProps {
  label?: string;
  error?: string;
  helperText?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
}

const Textarea: FC<TextareaProps> = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      isRequired = false,
      isFullWidth = true,
      placeholder,
      id,
      minHeight = '120px',
      resize = 'vertical',
      ...props
    },
    ref
  ) => {
    const { colors } = useThemeValues();

    return (
      <Box width={isFullWidth ? 'full' : 'auto'} mb={3}>
        {label && (
          <Text fontSize="sm" fontWeight="medium" mb={2} display="block">
            {label}
            {isRequired && (
              <Box as="span" color="red.500" ml={1}>
                *
              </Box>
            )}
          </Text>
        )}
        <ChakraTextarea
          ref={ref}
          placeholder={placeholder}
          fontWeight="normal"
          fontSize="md"
          w="full"
          p={{ base: 2, md: 3 }}
          bg={colors.inputBg}
          border="1px"
          borderColor={error ? 'red.500' : colors.inputBorderColor}
          boxShadow={colors.inputBoxShadow}
          _hover={{ bg: colors.textareaHoverBg }}
          _focus={{
            boxShadow: `0 0 0 2px ${error ? 'red.500' : colors.inputOutlineColor}`,
            bg: colors.textareaHoverBg,
            borderColor: error ? 'red.500' : colors.inputFocusBorderColor,
            outline: 'none',
          }}
          _placeholder={{
            color: colors.inputPlaceholderColor,
            opacity: 0.8,
          }}
          borderRadius="md"
          color={colors.textColor}
          minHeight={minHeight}
          resize={resize}
          required={isRequired}
          id={id}
          {...props}
        />
        {helperText && !error && (
          <Text fontSize="xs" mt={1} color="gray.500">
            {helperText}
          </Text>
        )}
        {error && (
          <Text fontSize="xs" mt={1} color="red.500">
            {error}
          </Text>
        )}
      </Box>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
