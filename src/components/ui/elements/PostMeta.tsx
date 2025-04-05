import { useThemeValues } from '@/components/ui/providers';
import { Flex, FlexProps, Text } from '@chakra-ui/react';
import React from 'react';

interface PostMetaProps extends Omit<FlexProps, 'children'> {
  author: string;
  date: string;
  size?: 'sm' | 'md' | 'lg';
  wordCount?: number;
  readingTime?: string;
}

export const PostMeta: React.FC<PostMetaProps> = ({ 
  author, 
  date, 
  size = 'md', 
  wordCount, 
  readingTime,
  ...flexProps 
}) => {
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

  let formattedDate = "Invalid Date";
  
  try {
    const dateObj = new Date(date);
    if (!isNaN(dateObj.getTime())) {
      formattedDate = dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  } catch (error) {
    console.error(`Error formatting date: ${date}`, error);
  }

  return (
    <Flex gap={4} color={colors.textColor} alignItems="center" {...flexProps} flexWrap="wrap">
      <Text {...sizeConfig[size]}>{formattedDate}</Text>
      <Text fontSize={sizeConfig[size].fontSize}>•</Text>
      <Text {...sizeConfig[size]}>{author}</Text>
      
      {wordCount && readingTime && (
        <>
          <Text fontSize={sizeConfig[size].fontSize}>•</Text>
          <Text {...sizeConfig[size]}>{wordCount.toLocaleString()} words</Text>
          <Text fontSize={sizeConfig[size].fontSize}>•</Text>
          <Text {...sizeConfig[size]}>{readingTime}</Text>
        </>
      )}
    </Flex>
  );
};
