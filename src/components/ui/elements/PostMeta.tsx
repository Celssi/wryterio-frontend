import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { Flex, FlexProps, Text } from '@chakra-ui/react';
import React from 'react';

interface PostMetaProps extends Omit<FlexProps, 'children'> {
  author: string;
  date: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PostMeta: React.FC<PostMetaProps> = ({ author, date, size = 'md', ...flexProps }) => {
  const { colors } = useThemeValues();

  // Size configurations
  const sizeConfig = {
    sm: {
      fontSize: 'sm',
      fontWeight: 'normal',
    },
    md: {
      fontSize: 'md',
      fontWeight: 'normal',
    },
    lg: {
      fontSize: 'lg',
      fontWeight: 'medium',
    },
  };

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Flex gap={4} color={colors.textColor} alignItems="center" {...flexProps}>
      <Text {...sizeConfig[size]}>{formattedDate}</Text>
      <Text fontSize={sizeConfig[size].fontSize}>•</Text>
      <Text {...sizeConfig[size]}>{author}</Text>
    </Flex>
  );
};
