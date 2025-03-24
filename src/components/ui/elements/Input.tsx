import { useThemeValues } from '@/components/ui/providers';
import {
  Box,
  Input as ChakraInput,
  InputProps as ChakraInputProps,
  Field,
  Text,
} from '@chakra-ui/react';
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
      <Field.Root width={isFullWidth ? 'full' : 'auto'}>
        {label && (
          <Field.Label fontSize="sm" fontWeight="medium" display="block">
            {label}
            {isRequired && (
              <Box as="span" color={colors.dangerBorderColor} ml={1}>
                *
              </Box>
            )}
          </Field.Label>
        )}
        <ChakraInput
          ref={ref}
          placeholder={placeholder}
          size="md"
          bg={colors.inputBg}
          border="1px"
          p="2"
          borderColor={error ? colors.dangerBorderColor : colors.inputBorderColor}
          boxShadow={colors.inputBoxShadow}
          _hover={{ bg: colors.textareaHoverBg }}
          _focus={{
            boxShadow: `0 0 0 2px ${error ? colors.dangerBorderColor : colors.inputOutlineColor}`,
            bg: colors.textareaHoverBg,
            borderColor: error ? colors.dangerBorderColor : colors.inputFocusBorderColor,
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
          <Text fontSize="xs" mt={1} color={colors.mutedTextColor}>
            {helperText}
          </Text>
        )}
        {error && (
          <Text fontSize="xs" mt={1} color={colors.dangerBorderColor}>
            {error}
          </Text>
        )}
      </Field.Root>
    );
  }
);

Input.displayName = 'Input';

export default Input;
