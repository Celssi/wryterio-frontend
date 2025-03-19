import { useThemeValues } from '@/components/ui/providers';
import { Box, BoxProps, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface FeatureCardProps extends Omit<BoxProps, 'title'> {
  icon: ReactNode;
  title: string;
  description?: string;
  iconColor?: string;
  children?: ReactNode;
}

export const FeatureCard = ({
  icon,
  title,
  description,
  iconColor,
  children,
  ...rest
}: FeatureCardProps) => {
  const { colors, elementStyles } = useThemeValues();

  return (
    <Box
      width="100%"
      p={{ base: 3, md: 6 }}
      borderWidth="1px"
      borderColor={colors.borderColor}
      borderRadius="md"
      overflow="hidden"
      bg={colors.contentBgColor}
      boxShadow={elementStyles.boxShadowSm}
      {...rest}
    >
      <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
        <Box mr={3} color={iconColor || colors.accentColor}>
          {icon}
        </Box>
        <Heading size="md" fontWeight="bold">
          {title}
        </Heading>
      </Flex>

      {description && (
        <Text fontSize="md" mb={6} color={colors.textColor}>
          {description}
        </Text>
      )}

      {children && (
        <VStack align="stretch" gap={6}>
          {children}
        </VStack>
      )}
    </Box>
  );
};
