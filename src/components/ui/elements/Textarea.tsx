import { useThemeValues } from '@/components/ui/providers';
import {
  Box,
  chakra,
  Textarea as ChakraTextarea,
  TextareaProps as ChakraTextareaProps,
  Text,
} from '@chakra-ui/react';
import { Ref, useId } from 'react';

export interface TextareaProps extends ChakraTextareaProps {
  label?: string;
  error?: string;
  helperText?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

function Textarea({
  ref,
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
}: TextareaProps) {
  const { colors } = useThemeValues();
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <Box width={isFullWidth ? 'full' : 'auto'} mb={3}>
      {label && (
        <chakra.label htmlFor={fieldId} fontSize="sm" fontWeight="medium" mb={2} display="block">
          {label}
          {isRequired && (
            <Box as="span" color="red.500" ml={1}>
              *
            </Box>
          )}
        </chakra.label>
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
        borderRadius="control"
        color={colors.textColor}
        minHeight={minHeight}
        resize={resize}
        required={isRequired}
        id={fieldId}
        name={props.name ?? fieldId}
        {...props}
      />
      {helperText && !error && (
        <Text fontSize="xs" mt={1} color="inkMuted">
          {helperText}
        </Text>
      )}
      {error && (
        <Text fontSize="xs" mt={1} color="dangerFg">
          {error}
        </Text>
      )}
    </Box>
  );
}

Textarea.displayName = 'Textarea';

export default Textarea;
