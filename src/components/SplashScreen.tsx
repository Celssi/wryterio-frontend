'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Box, Flex, useBreakpointValue } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const scaleUp = keyframes`
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
`;

const SplashScreen = () => {
  const [isVisible, setIsVisible] = useState(true);

  // Hide splash screen after it's shown
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2000); // Show splash screen for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  const logoSize = useBreakpointValue({ base: '120px', md: '160px' });

  if (!isVisible) return null;

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      right="0"
      bottom="0"
      zIndex="9999"
      bg="#4FD1C5"
      animation={`${fadeIn} 0.5s ease-in-out`}
    >
      <Flex
        height="100%"
        direction="column"
        justify="center"
        align="center"
        color="white"
      >
        <Box
          animation={`${scaleUp} 0.7s ease-out`}
          position="relative"
          width={logoSize}
          height={logoSize}
        >
          <Image
            src="/icons/icon-512x512.png"
            alt="Wryterio"
            layout="fill"
            objectFit="contain"
            priority
          />
        </Box>
        <Box
          mt="6"
          fontSize={{ base: "2xl", md: "3xl" }}
          fontWeight="bold"
          animation={`${fadeIn} 1s ease-in-out 0.3s forwards`}
          opacity="0"
        >
          Wryterio
        </Box>
        <Box
          mt="2"
          fontSize={{ base: "md", md: "lg" }}
          opacity="0"
          animation={`${fadeIn} 1s ease-in-out 0.5s forwards`}
        >
          A modern writing application
        </Box>
      </Flex>
    </Box>
  );
};

export default SplashScreen; 