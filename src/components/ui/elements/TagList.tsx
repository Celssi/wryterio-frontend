import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { Badge, Flex, FlexProps } from '@chakra-ui/react';
import React from 'react';

interface TagListProps extends Omit<FlexProps, 'children'> {
  tags: string[];
  size?: 'sm' | 'md' | 'lg';
}

export const TagList: React.FC<TagListProps> = ({ tags, size = 'md', ...flexProps }) => {
  const { colors } = useThemeValues();

  // Size configurations
  const sizeConfig = {
    sm: {
      px: 2,
      py: 1,
      fontSize: 'xs',
    },
    md: {
      px: 3,
      py: 1,
      fontSize: 'sm',
    },
    lg: {
      px: 4,
      py: 1,
      fontSize: 'sm',
      fontWeight: 'medium',
    },
  };

  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <Flex gap={2} flexWrap="wrap" {...flexProps}>
      {tags.map(tag => (
        <Badge
          key={tag}
          borderRadius="full"
          bg={colors.accentColor}
          color="white"
          {...sizeConfig[size]}
        >
          {tag}
        </Badge>
      ))}
    </Flex>
  );
};
