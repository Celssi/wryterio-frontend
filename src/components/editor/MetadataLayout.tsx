'use client';

import { useThemeValues } from '@/components/ui';
import { Box, BoxProps, Flex, Heading, Text } from '@chakra-ui/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Shared container for every book-metadata sub-tab: left-aligned to the
 * sub-tab bar, one max width and one padding scale.
 */
export function MetadataTabLayout({ children, ...props }: BoxProps) {
  return (
    <Box
      w="full"
      maxW="wide"
      minW={0}
      px={{ base: 1, sm: 2, md: 4 }}
      pt={{ base: 4, md: 6 }}
      pb={{ base: 6, md: 8 }}
      display="flex"
      flexDirection="column"
      gap={{ base: 4, md: 5 }}
      {...props}
    >
      {children}
    </Box>
  );
}

interface MetadataSectionProps extends Omit<BoxProps, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
}

/** A titled card used to group related metadata fields. */
export function MetadataSection({
  title,
  description,
  icon: Icon,
  actions,
  children,
  ...props
}: MetadataSectionProps) {
  const { colors, elementStyles } = useThemeValues();
  return (
    <Box
      as="section"
      w="full"
      minW={0}
      bg={colors.editorBgColor}
      border="1px solid"
      borderColor={colors.borderColor}
      borderRadius="card"
      boxShadow={elementStyles.boxShadowSm}
      p={{ base: 4, md: 5 }}
      {...props}
    >
      <Flex align="start" justify="space-between" gap={3} mb={4} minW={0}>
        <Flex align="center" gap={3} minW={0}>
          {Icon ? (
            <Flex
              flexShrink={0}
              align="center"
              justify="center"
              w="32px"
              h="32px"
              borderRadius="control"
              bg={colors.activeItemBg}
              color={colors.accentColor}
            >
              <Icon size={16} />
            </Flex>
          ) : null}
          <Box minW={0}>
            <Heading as="h3" fontSize="md" fontWeight="semibold" color={colors.headingColor}>
              {title}
            </Heading>
            {description ? (
              <Text fontSize="sm" color={colors.mutedTextColor} mt={0.5}>
                {description}
              </Text>
            ) : null}
          </Box>
        </Flex>
        {actions}
      </Flex>
      {children}
    </Box>
  );
}
