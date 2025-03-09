import React from 'react';
import {Box, Heading, Text} from '@chakra-ui/react';
import {useThemeValues} from './color-mode';

interface FeatureCardProps { 
  title: string; 
  description: string; 
  iconBg: string;
  icon: React.ReactNode;
}

export function FeatureCard({ title, description, iconBg, icon }: FeatureCardProps) {
  const { colors, elementStyles } = useThemeValues();
  
  return (
    <Box 
      mb={6}
      p={6}
      bg={colors.contentBgColor}
      borderRadius="lg"
      boxShadow={elementStyles.boxShadowMd}
      transition="all 0.3s"
      _hover={{ 
        transform: 'translateY(-3px)', 
        boxShadow: elementStyles.boxShadowLg
      }}
      borderWidth="1px"
      borderColor={colors.borderColor}
    >
      <Box 
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        bg={iconBg} 
        borderRadius="md" 
        p={3}
        mb={4}
        color={colors.iconColor}
      >
        {icon}
      </Box>
      <Heading 
        as="h3" 
        size="sm" 
        mb={2}
        color={colors.headingColor}
      >
        {title}
      </Heading>
      <Text 
        color={colors.textColor}
        fontSize="sm"
      >
        {description}
      </Text>
    </Box>
  );
} 
