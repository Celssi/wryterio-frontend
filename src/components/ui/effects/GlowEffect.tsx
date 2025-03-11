import { Box } from '@chakra-ui/react';

/**
 * A decorative glow effect that can be positioned absolutely
 */
interface GlowEffectProps {
  top?: string;
  left?: string;
  color?: string;
  opacity?: number;
  size?: string;
}

export const GlowEffect = ({
  top = '-40px',
  left = 'calc(50% - 75px)',
  color = 'teal.900',
  opacity = 0.5,
  size = '150px',
}: GlowEffectProps) => {
  return (
    <Box
      position="absolute"
      top={top}
      left={left}
      w={size}
      h={size}
      borderRadius="full"
      bgGradient={`radial(${color}, transparent 70%)`}
      filter="blur(40px)"
      opacity={opacity}
      zIndex={0}
    />
  );
};
