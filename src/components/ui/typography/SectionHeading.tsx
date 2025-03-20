import { useThemeValues } from '@/components/ui';
import { Heading, HeadingProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface SectionHeadingProps extends HeadingProps {
  children: ReactNode;
  withDecoration?: boolean;
}

export const SectionHeading = ({
  children,
  withDecoration = true,
  ...props
}: SectionHeadingProps) => {
  const { colors } = useThemeValues();

  return (
    <Heading
      as={props.as || 'h2'}
      size={props.size || 'xl'}
      mb={props.mb || 8}
      textAlign={props.textAlign || 'center'}
      color={props.color || colors.sectionHeadingColor}
      textShadow={colors.sectionHeadingShadow}
      position="relative"
      _after={
        withDecoration
          ? {
              content: '""',
              display: 'block',
              width: '60px',
              height: '4px',
              borderRadius: 'full',
              bg: colors.sectionHeadingDecorBg,
              mx: 'auto',
              mt: '2',
              boxShadow: colors.sectionHeadingDecorShadow,
            }
          : undefined
      }
      {...props}
    >
      {children}
    </Heading>
  );
};
