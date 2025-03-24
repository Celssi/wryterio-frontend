import { useThemeValues } from '@/components/ui/providers';
import { Box, Input as ChakraInput, InputProps as ChakraInputProps, Text } from '@chakra-ui/react';
import { FC, forwardRef } from 'react';

export interface InputProps extends ChakraInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
}

const Input: FC<InputProps> = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, helperText, isRequired = false, isFullWidth = true, placeholder, id, ...props },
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
        <ChakraInput
          ref={ref}
          placeholder={placeholder}
          size="md"
          bg={colors.inputBg}
          border="1px"
          p="2"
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

Input.displayName = 'Input';

export default Input;
