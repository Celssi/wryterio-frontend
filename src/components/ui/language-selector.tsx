'use client';

import React, { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useLocalization } from '@/hooks/useLocalization';
import { ChevronDown, ChevronUp } from 'lucide-react';

export const LanguageSelector = observer((props: any) => {
  const { currentLocale, supportedLocales, changeLocale, flags } = useLocalization();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Custom click outside handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [ref]);

  return (
    <Box position="relative" {...props} ref={ref}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        size="sm"
        title="Select language"
        minWidth={{ base: 'unset', md: '100px' }}
        px={{ base: 3, md: 4 }}
        py={2}
        borderRadius="md"
        transition="all 0.2s ease"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Flex alignItems="center">
          <Text fontSize="md" mr={1}>
            {flags[currentLocale]}
          </Text>
          <Text display={{ base: 'none', md: 'block' }}>{currentLocale.toUpperCase()}</Text>
          {isOpen ? (
            <ChevronUp size={16} style={{ marginLeft: '8px' }} />
          ) : (
            <ChevronDown size={16} style={{ marginLeft: '8px' }} />
          )}
        </Flex>
      </Button>

      {isOpen && (
        <Box
          position="absolute"
          top="calc(100% + 8px)"
          right={0}
          zIndex={1500}
          bg="white"
          _dark={{ bg: 'gray.800' }}
          boxShadow="md"
          borderRadius="md"
          p={2}
          minWidth="150px"
        >
          {supportedLocales.map(locale => (
            <Button
              key={locale}
              onClick={() => {
                changeLocale(locale);
                setIsOpen(false);
              }}
              fontWeight={currentLocale === locale ? 'bold' : 'normal'}
              variant={currentLocale === locale ? 'solid' : 'ghost'}
              size="sm"
              width="100%"
              justifyContent="flex-start"
              mb={1}
              _last={{ mb: 0 }}
            >
              <Flex alignItems="center">
                <Text fontSize="md" mr={2}>
                  {flags[locale]}
                </Text>
                <Text>{locale.toUpperCase()}</Text>
              </Flex>
            </Button>
          ))}
        </Box>
      )}
    </Box>
  );
});
