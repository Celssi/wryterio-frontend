import { useThemeValues } from '@/components/ui/providers';
import { Box, BoxProps, Text } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface BulletListItemProps {
  label?: string;
  children: ReactNode;
  accentColor?: string;
  mb?: number | string;
}

export const BulletListItem = ({ label, children, accentColor, mb = 3 }: BulletListItemProps) => {
  const { colors } = useThemeValues();
  const textColor = accentColor || colors.accentColor;

  return (
    <Box as="li" mb={mb}>
      {label && (
        <Text fontWeight="bold" display="inline" color={textColor}>
          {label}{' '}
        </Text>
      )}
      <Text display="inline" color={colors.textColor} lineHeight="taller">
        {children}
      </Text>
    </Box>
  );
};

export interface BulletListProps extends Omit<BoxProps, 'children'> {
  children: ReactNode;
  maxWidth?: string | number;
}

export const BulletList = ({
  children,
  maxWidth = '960px',
  mb = 4,
  pl = 4,
  ...rest
}: BulletListProps) => {
  return (
    <Box
      as="ul"
      mb={mb}
      pl={pl}
      listStyleType="disc"
      listStylePosition="outside"
      maxW={maxWidth}
      mx="auto"
      {...rest}
    >
      {children}
    </Box>
  );
};
