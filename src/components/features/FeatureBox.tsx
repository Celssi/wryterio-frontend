import { Icon, useThemeValues } from '@/components';
import { Card } from '@/components/ui';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import React from 'react';

interface FeatureBoxProps {
  title: string;
  description: string;
  iconName: string;
}

export function FeatureBox({ title, description, iconName }: FeatureBoxProps) {
  const { colors } = useThemeValues();

  return (
    <Box borderTop="4px solid #DAA" borderColor={colors.accentColor} borderRadius="xl">
      <Card
        p={8}
        variant="hover-effect"
        display="flex"
        flexDirection="column"
        alignItems="center"
        textAlign="center"
        height="100%"
        overflow="hidden"
        _hover={{
          borderColor: colors.secondaryAccent,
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
          <Icon name={iconName} />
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

        <Text color={colors.textColor} fontSize="md" lineHeight="1.7">
          {description}
        </Text>
      </Card>
    </Box>
  );
}
