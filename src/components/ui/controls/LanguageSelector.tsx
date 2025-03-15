'use client';

import { useLocalization } from '@/hooks/useLocalization';
import { SupportedLocale } from '@/stores/languageStore';
import { Box, Button, Flex, Portal, Text } from '@chakra-ui/react';
import { ChevronDown } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React, { useEffect, useRef, useState } from 'react';

export const LanguageSelector = observer(() => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const {
    currentLocale,
    supportedLocales,
    changeLocale,
    flags,
  }: {
    currentLocale: SupportedLocale;
    supportedLocales: SupportedLocale[];
    changeLocale: (locale: SupportedLocale) => void;
    flags: Record<SupportedLocale, string>;
    t: any;
  } = useLocalization();

  // Update position when button is clicked
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY + 5, // 5px gap
        left: rect.right - 125 + window.scrollX, // Align to right edge - menu width
      });
    }
  }, [isOpen]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (locale: SupportedLocale) => {
    changeLocale(locale);
    setIsOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        title="Select language"
        aria-label="Select language"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        minWidth={{ base: '40px', md: '100px' }}
        height="48px"
        px={{ base: 3, md: 4 }}
        py={3}
        borderRadius="md"
        transition="all 0.2s ease"
        display="flex"
        alignItems="center"
        justifyContent="center"
        onClick={() => setIsOpen(!isOpen)}
        ref={buttonRef}
      >
        <Flex alignItems="center">
          <Text fontSize="md" mr={1}>
            {flags[currentLocale]}
          </Text>
          <Text display={{ base: 'none', md: 'block' }}>{currentLocale.toUpperCase()}</Text>
          <ChevronDown size={16} style={{ marginLeft: '8px' }} />
        </Flex>
      </Button>

      {isOpen && (
        <Portal>
          <Box
            ref={menuRef}
            position="absolute"
            top={`${position.top}px`}
            left={`${position.left}px`}
            zIndex={1500}
            bg="white"
            _dark={{ bg: 'gray.800' }}
            boxShadow="md"
            borderRadius="md"
            p={2}
            minWidth="150px"
            maxHeight="300px"
            overflow="auto"
            role="listbox"
            aria-label="Select language"
          >
            {supportedLocales.map(locale => (
              <Box
                key={locale}
                onClick={() => handleSelect(locale)}
                fontWeight={currentLocale === locale ? 'bold' : 'normal'}
                bg={currentLocale === locale ? 'brand.50' : 'transparent'}
                _dark={{ bg: currentLocale === locale ? 'gray.700' : 'transparent' }}
                mb={1}
                _last={{ mb: 0 }}
                borderRadius="md"
                p={3}
                py={3}
                minHeight="48px"
                cursor="pointer"
                _hover={{ bg: 'gray.100', _dark: { bg: 'gray.700' } }}
                role="option"
                aria-selected={currentLocale === locale}
              >
                <Flex alignItems="center" height="100%">
                  <Text fontSize="md" mr={2}>
                    {flags[locale]}
                  </Text>
                  <Text>{locale.toUpperCase()}</Text>
                </Flex>
              </Box>
            ))}
          </Box>
        </Portal>
      )}
    </>
  );
});
