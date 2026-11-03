import { useThemeValues } from '@/components/ui';
import { WryterioMark } from '@/components/ui/elements/WryterioMark';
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

  return (
    <Link href={titleLink} passHref>
      <Box display="flex" flexDirection="column" alignItems="center" gap={isCompact ? 2 : 4}>
        <WryterioMark size={isCompact ? 56 : 112} priority />
        <Heading
          as="h1"
          size={isCompact ? { base: 'lg', md: '2xl' } : { base: '3xl', md: '5xl' }}
          fontWeight="extrabold"
          letterSpacing="tight"
          fontFamily="manuscript"
          color={colors.titleLinkColor}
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
                  bg: colors.titleLinkUnderlineBg,
                  boxShadow: colors.titleLinkUnderlineShadow,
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
