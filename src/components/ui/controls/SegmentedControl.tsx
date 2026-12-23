'use client';

import { Box, chakra, Flex } from '@chakra-ui/react';
import { KeyboardEvent, ReactNode, useId, useRef } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T | undefined;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
}

/**
 * Accessible single-choice segmented control (native radios with roving focus).
 */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  const groupName = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const selectedIndex = Math.max(
    0,
    options.findIndex(option => option.value === value)
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <Flex
      role="radiogroup"
      aria-label={label}
      bg="canvas"
      borderWidth="1px"
      borderColor="line"
      borderRadius="control"
      p="3px"
      gap="3px"
      w="full"
      maxW={{ sm: '420px' }}
      minW={0}
      overflow="hidden"
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        return (
          <chakra.label
            key={option.value}
            flex="1 1 0"
            minW={0}
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            gap={2}
            minH="40px"
            px={2}
            py={1}
            borderRadius="calc(var(--chakra-radii-control) - 4px)"
            fontSize="sm"
            css={{
              '@media (max-width: 360px)': {
                flexDirection: 'column',
                gap: '2px',
                fontSize: '0.75rem',
              },
            }}
            lineHeight="short"
            textAlign="center"
            fontWeight={isSelected ? 'semibold' : 'medium'}
            color={isSelected ? 'accentFg' : 'inkMuted'}
            bg={isSelected ? 'accent' : 'transparent'}
            boxShadow={isSelected ? 'sm' : undefined}
            cursor="pointer"
            transition="background 0.15s ease, color 0.15s ease"
            _hover={isSelected ? undefined : { bg: 'surface', color: 'ink' }}
          >
            <input
              ref={(el: HTMLInputElement | null) => {
                refs.current[index] = el;
              }}
              className="sr-only"
              type="radio"
              name={groupName}
              value={option.value}
              aria-label={option.label}
              checked={isSelected}
              tabIndex={index === selectedIndex ? 0 : -1}
              onChange={() => onChange(option.value)}
              onKeyDown={event => handleKeyDown(event, index)}
            />
            {option.icon ? (
              <Box as="span" display="inline-flex" aria-hidden>
                {option.icon}
              </Box>
            ) : null}
            <Box as="span" minW={0} maxW="full" truncate>
              {option.label}
            </Box>
          </chakra.label>
        );
      })}
    </Flex>
  );
}
