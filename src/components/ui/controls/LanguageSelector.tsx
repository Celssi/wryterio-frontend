'use client';

import { Button, Flex, MenuContent, MenuItem, MenuRoot, MenuTrigger, Text } from '@chakra-ui/react';
import { ChevronDown } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React from 'react';

import { useLocalization } from '@/hooks/useLocalization';
import { SupportedLocale } from '@/stores/languageStore';

export const LanguageSelector = observer(() => {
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
  } = useLocalization();

  return (
    <MenuRoot positioning={{ placement: 'bottom-end', flip: true, gutter: 2 }}>
      <MenuTrigger asChild>
        <Button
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
            <ChevronDown size={16} style={{ marginLeft: '8px' }} />
          </Flex>
        </Button>
      </MenuTrigger>

      <MenuContent
        zIndex={1500}
        bg="white"
        _dark={{ bg: 'gray.800' }}
        boxShadow="md"
        borderRadius="md"
        p={2}
        minWidth="150px"
        position="absolute"
      >
        {supportedLocales.map(locale => (
          <MenuItem
            key={locale}
            value={locale}
            onClick={() => changeLocale(locale)}
            fontWeight={currentLocale === locale ? 'bold' : 'normal'}
            bg={currentLocale === locale ? 'brand.50' : 'transparent'}
            _dark={{ bg: currentLocale === locale ? 'gray.700' : 'transparent' }}
            mb={1}
            _last={{ mb: 0 }}
            borderRadius="md"
          >
            <Flex alignItems="center">
              <Text fontSize="md" mr={2}>
                {flags[locale]}
              </Text>
              <Text>{locale.toUpperCase()}</Text>
            </Flex>
          </MenuItem>
        ))}
      </MenuContent>
    </MenuRoot>
  );
});
