import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { Box, Heading } from '@chakra-ui/react';
import Link from 'next/link';

export const TitleLink = ({
  title,
  titleLink,
  isCompact,
}: {
  title: string;
  titleLink: string;
  isCompact: boolean;
}) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();

  return (
    <Link href={titleLink} passHref>
      <Box>
        <Heading
          as="h1"
          size={isCompact ? { base: 'lg', md: '2xl' } : { base: '3xl', md: '5xl' }}
          fontWeight="extrabold"
          letterSpacing="tight"
          textShadow={
            colorMode === 'dark'
              ? '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)'
              : '0 0 25px rgba(100, 180, 255, 0.3)'
          }
          color={colorMode === 'dark' ? 'white' : 'rgba(30, 60, 110, 0.9)'}
          position="relative"
          textAlign="center"
          _after={
            !isCompact
              ? {
                  content: '""',
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '80px',
                  height: '4px',
                  borderRadius: 'full',
                  bg: colorMode === 'dark' ? colors.accentColor : 'rgba(70, 160, 200, 0.8)',
                  boxShadow: colorMode === 'dark' ? 'none' : '0 0 10px rgba(70, 160, 200, 0.4)',
                }
              : undefined
          }
        >
          {title}
        </Heading>
      </Box>
    </Link>
  );
};
