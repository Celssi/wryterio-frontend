import React from 'react';
import {Box, Heading, Text} from '@chakra-ui/react';
import {IconComponent} from './IconComponent';
import {useThemeValues} from './color-mode';

interface FeatureBoxProps {
  title: string;
  description: string;
  iconName: string;
}

export function FeatureBox({ title, description, iconName }: FeatureBoxProps) {
  const { colors, elementStyles } = useThemeValues();
  
  return (
    <Box 
      p={8} 
      borderRadius="lg" 
      bg={colors.contentBgColor}
      boxShadow={elementStyles.boxShadowLg}
      borderWidth="1px"
      borderStyle="solid"
      borderColor={colors.borderColor}
      display="flex"
      flexDirection="column"
      alignItems="center"
      textAlign="center"
      transition="all 0.3s"
      _hover={{
        transform: 'translateY(-5px)',
        boxShadow: elementStyles.boxShadowXl
      }}
    >
      <IconComponent name={iconName} />
      
      <Heading 
        as="h3" 
        size="md" 
        color={colors.headingColor}
        mb={4}
        bgGradient={colors.titleGradient}
        bgClip="text"
      >
        {title}
      </Heading>
      
      <Text color={colors.textColor}>
        {description}
      </Text>
    </Box>
  );
} 
