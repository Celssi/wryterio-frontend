import React from 'react';
import {Box, Heading, Text, Flex} from '@chakra-ui/react';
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
      borderRadius="xl" 
      bg={colors.contentBgColor}
      boxShadow={elementStyles.boxShadowLg}
      borderWidth="1px"
      borderStyle="solid"
      borderColor={colors.borderColor}
      display="flex"
      flexDirection="column"
      alignItems="center"
      textAlign="center"
      transition="all 0.3s ease-in-out"
      height="100%"
      position="relative"
      overflow="hidden"
      _after={{
        content: '""',
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '4px',
        background: colors.secondaryAccent,
        opacity: 0,
        transition: 'opacity 0.3s ease',
      }}
      _hover={{
        transform: 'translateY(-5px)',
        boxShadow: elementStyles.boxShadowXl,
        borderColor: colors.secondaryAccent,
        _after: {
          opacity: 1,
        }
      }}
    >
      <Flex
        width="70px"
        height="70px"
        alignItems="center"
        justifyContent="center"
        bg={`${colors.secondaryAccent}15`}
        borderRadius="full"
        color={colors.secondaryAccent}
        transition="all 0.3s"
        _hover={{
          transform: 'scale(1.05)',
        }}
      >
        <IconComponent name={iconName} />
      </Flex>
      
      <Heading 
        as="h3" 
        size="md" 
        color={colors.headingColor}
        mb={4}
        fontWeight="bold"
        letterSpacing="tight"
      >
        {title}
      </Heading>
      
      <Text 
        color={colors.textColor}
        fontSize="md"
        lineHeight="1.7"
      >
        {description}
      </Text>
    </Box>
  );
} 
