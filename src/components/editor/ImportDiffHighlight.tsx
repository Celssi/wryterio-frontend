'use client';

import { useThemeValues } from '@/components/ui';
import { DiffPart } from '@/utils/textDiff';
import { Box, Text } from '@chakra-ui/react';
import { forwardRef, type UIEvent } from 'react';

function diffPartKey(parts: DiffPart[], index: number) {
  let offset = 0;
  for (let cursor = 0; cursor < index; cursor += 1) {
    offset += Math.max(parts[cursor]?.text.length ?? 0, 1);
  }
  const part = parts[index];
  return `${offset}:${part?.changed ? 'changed' : 'same'}:${part?.text ?? ''}`;
}

interface ImportDiffHighlightProps {
  parts: DiffPart[];
  side: 'old' | 'new';
  emptyLabel: string;
  minH?: string;
  maxH?: string;
  embedded?: boolean;
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
}

export const ImportDiffHighlight = forwardRef<HTMLDivElement, ImportDiffHighlightProps>(
  (
    { parts, side, emptyLabel, minH = '220px', maxH = '320px', embedded = false, onScroll },
    ref
  ) => {
    const { colorMode } = useThemeValues();
    const isDark = colorMode === 'dark';

    const removedBg = isDark ? 'rgba(254, 178, 178, 0.22)' : 'rgba(254, 202, 202, 0.85)';
    const addedBg = isDark ? 'rgba(167, 243, 208, 0.22)' : 'rgba(187, 247, 208, 0.85)';
    const removedColor = isDark ? 'red.100' : 'red.900';
    const addedColor = isDark ? 'green.100' : 'green.900';
    const textColor = isDark ? 'gray.200' : 'gray.800';
    const panelBg = isDark ? 'whiteAlpha.50' : 'gray.50';
    const panelBorder = isDark ? 'whiteAlpha.200' : 'gray.200';

    const hasContent = parts.some(part => part.text.length > 0);

    return (
      <Box
        ref={ref}
        onScroll={onScroll}
        minH={embedded ? undefined : minH}
        maxH={embedded ? undefined : maxH}
        overflowY={embedded ? undefined : 'auto'}
        p={3}
        bg={panelBg}
        borderWidth={embedded ? 0 : '1px'}
        borderColor={panelBorder}
        borderRadius={embedded ? undefined : 'md'}
      >
        <Text
          as="pre"
          whiteSpace="pre-wrap"
          wordBreak="break-word"
          fontSize="sm"
          fontFamily="mono"
          color={textColor}
          m={0}
        >
          {hasContent
            ? parts.map((part, index) => {
                const key = diffPartKey(parts, index);

                if (!part.changed) {
                  return <span key={key}>{part.text}</span>;
                }

                return (
                  <Box
                    as="span"
                    key={key}
                    bg={side === 'old' ? removedBg : addedBg}
                    color={side === 'old' ? removedColor : addedColor}
                    borderRadius="sm"
                    px={0.5}
                    textDecoration={side === 'old' ? 'line-through' : undefined}
                  >
                    {part.text}
                  </Box>
                );
              })
            : emptyLabel}
        </Text>
      </Box>
    );
  }
);

ImportDiffHighlight.displayName = 'ImportDiffHighlight';
