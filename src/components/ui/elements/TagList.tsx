import { useThemeValues } from '@/components/ui/providers';
import { Badge, Flex, FlexProps } from '@chakra-ui/react';
import React from 'react';

interface TagListProps extends Omit<FlexProps, 'children'> {
  tags: string[];
  size?: 'sm' | 'md' | 'lg';
}

const TAG_LIST_SIZE_CONFIG = {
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
} as const;

export const TagList: React.FC<TagListProps> = ({ tags, size = 'md', ...flexProps }) => {
  const { colors } = useThemeValues();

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
          {...TAG_LIST_SIZE_CONFIG[size]}
        >
          {tag}
        </Badge>
      ))}
    </Flex>
  );
};
