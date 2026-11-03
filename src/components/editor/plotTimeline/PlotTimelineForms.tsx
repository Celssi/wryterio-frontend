'use client';

import { MarkdownTextarea } from '@/components/ui';
import { useLocalization } from '@/hooks';
import type { PlotTimelinePoint } from '@/models/content';
import {
  Box,
  Button,
  chakra,
  Field,
  Flex,
  Input,
  InputGroup,
  NativeSelect,
  Slider,
  Text,
} from '@chakra-ui/react';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';

const fieldProps = {
  h: '42px',
  bg: 'var(--wr-elevated)',
  borderColor: 'line',
  borderRadius: 'control',
  fontSize: 'md',
} as const;

const PREDEFINED_ACT_OPTIONS = [
  { value: '1', label: 'Act 1' },
  { value: '2', label: 'Act 2A' },
  { value: '3', label: 'Act 2B' },
  { value: '4', label: 'Act 3' },
];

/** Act colours that sit calmly on both cream and night-study surfaces. */
const ACT_TONES: Record<string, string> = {
  '1': 'var(--wr-accent)',
  '2': '#c08a4a',
  '3': '#8a6fb0',
  '4': '#4f8f6a',
  '0': 'var(--wr-text-muted)',
};

function actTone(act: number | string) {
  return ACT_TONES[String(act)] ?? 'var(--wr-text-muted)';
}

function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <Box
      w="full"
      maxW="page"
      minW={0}
      p={{ base: 4, md: 5 }}
      borderRadius="card"
      borderWidth="1px"
      borderColor="line"
      bg="surface"
    >
      {title && (
        <Text as="h3" fontWeight="semibold" fontSize="md" color="inkHeading" mb={3}>
          {title}
        </Text>
      )}
      {children}
    </Box>
  );
}

export function CustomActsCard({
  customActs,
  onAdd,
  onRemove,
}: {
  customActs: string[];
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}) {
  const { t } = useLocalization();
  const [name, setName] = useState('');
  const trimmed = name.trim();
  const canAdd = Boolean(trimmed) && !customActs.includes(trimmed);
  const submit = () => {
    if (!canAdd) return;
    onAdd(trimmed);
    setName('');
  };

  return (
    <Card title={t('editor.plotTimeline.customActs')}>
      {customActs.length > 0 ? (
        <Flex gap={2} wrap="wrap" mb={3}>
          {customActs.map(act => (
            <Flex
              key={act}
              align="center"
              gap={1}
              ps={3}
              pe={1}
              h="32px"
              borderRadius="full"
              bg="accentSubtle"
              color="accent"
              fontSize="sm"
              fontWeight="medium"
              maxW="full"
            >
              <Text truncate>{act}</Text>
              <chakra.button
                type="button"
                onClick={() => onRemove(act)}
                aria-label={`${t('editor.plotTimeline.removeAct')}: ${act}`}
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                w="24px"
                h="24px"
                borderRadius="full"
                cursor="pointer"
                _hover={{ bg: 'var(--wr-accent-subtle-hover)' }}
              >
                <X size={14} aria-hidden />
              </chakra.button>
            </Flex>
          ))}
        </Flex>
      ) : (
        <Text fontSize="sm" color="inkMuted" mb={3}>
          {t('editor.plotTimeline.noCustomActs')}
        </Text>
      )}
      <Flex
        as="form"
        onSubmit={e => {
          e.preventDefault();
          submit();
        }}
        align="stretch"
        w="full"
        maxW={{ md: '420px' }}
        borderWidth="1px"
        borderColor="line"
        borderRadius="control"
        bg="var(--wr-elevated)"
        overflow="hidden"
        _focusWithin={{ borderColor: 'accent', boxShadow: '0 0 0 1px var(--wr-accent)' }}
      >
        <Input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder={t('editor.plotTimeline.addActPlaceholder')}
          aria-label={t('editor.plotTimeline.addActPlaceholder')}
          name="custom-act"
          autoComplete="off"
          h="42px"
          flex="1"
          minW={0}
          border="none"
          bg="transparent"
          borderRadius={0}
          _focusVisible={{ outline: 'none', boxShadow: 'none' }}
          css={{ '&:focus-visible': { outline: 'none !important', boxShadow: 'none !important' } }}
        />
        <Button
          type="submit"
          disabled={!canAdd}
          h="42px"
          px={4}
          borderRadius={0}
          bg="accent"
          color="accentFg"
          _hover={{ bg: 'var(--wr-accent-hover, var(--wr-accent))' }}
          flexShrink={0}
        >
          <Plus size={16} aria-hidden />
          {t('editor.plotTimeline.addCustomAct')}
        </Button>
      </Flex>
    </Card>
  );
}

function clampPct(value: string) {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

function PercentInput({
  label,
  value,
  onChange,
  invalid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  return (
    <Field.Root flex="1" minW={0} invalid={invalid}>
      <Field.Label fontSize="sm" color="inkMuted">
        {label.replace(/\s*%$/, '')}
      </Field.Label>
      <InputGroup endElement={<Text color="inkMuted">%</Text>}>
        <Input
          {...fieldProps}
          type="number"
          inputMode="numeric"
          min={0}
          max={100}
          value={value}
          onChange={e => onChange(e.target.value)}
        />
      </InputGroup>
    </Field.Root>
  );
}

export function NewPlotPointForm({
  customActs,
  onAdd,
}: {
  customActs: string[];
  onAdd: (point: Omit<PlotTimelinePoint, 'id'>) => void;
}) {
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('10');
  const [act, setAct] = useState('0');

  const s = clampPct(start);
  const e = clampPct(end);
  const rangeValid = s !== null && e !== null && s >= 0 && e <= 100 && s <= e;
  const canSubmit = Boolean(name.trim()) && Boolean(description.trim()) && rangeValid;

  const reset = () => {
    setName('');
    setDescription('');
    setStart('0');
    setEnd('10');
    setAct('0');
  };

  const submit = () => {
    if (!canSubmit || s === null || e === null) return;
    const actValue = ['0', '1', '2', '3', '4'].includes(act) ? parseInt(act, 10) : act;
    onAdd({
      name: name.trim(),
      description,
      percentageStart: s,
      percentageEnd: e,
      act: actValue as PlotTimelinePoint['act'],
    });
    reset();
    setOpen(false);
  };

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        w={{ base: 'full', sm: 'auto' }}
        h="44px"
        borderStyle="dashed"
        borderColor="lineStrong"
        color="accent"
      >
        <Plus size={18} aria-hidden />
        {t('editor.plotTimeline.newPointButton')}
      </Button>
    );
  }

  return (
    <Card title={t('editor.plotTimeline.addNewPoint')}>
      <Flex
        as="form"
        direction="column"
        gap={4}
        onSubmit={ev => {
          ev.preventDefault();
          submit();
        }}
      >
        <Field.Root>
          <Field.Label fontSize="sm" color="inkMuted">
            {t('editor.plotTimeline.pointName')}
          </Field.Label>
          <Input
            {...fieldProps}
            value={name}
            onChange={ev => setName(ev.target.value)}
            placeholder={t('editor.plotTimeline.pointNamePlaceholder')}
            autoComplete="off"
          />
        </Field.Root>

        <Field.Root>
          <Field.Label fontSize="sm" color="inkMuted">
            {t('editor.plotTimeline.pointDescription')}
          </Field.Label>
          <MarkdownTextarea
            value={description}
            onChange={ev => setDescription(ev.target.value)}
            placeholder={t('editor.plotTimeline.pointDescriptionPlaceholder')}
            minHeight="88px"
          />
        </Field.Root>

        <Box>
          <Text fontSize="sm" fontWeight="medium" color="ink" mb={2}>
            {t('editor.plotTimeline.rangeLabel')}
          </Text>
          <Slider.Root
            min={0}
            max={100}
            step={1}
            minStepsBetweenThumbs={0}
            value={[s ?? 0, Math.max(s ?? 0, e ?? 0)]}
            onValueChange={d => {
              setStart(String(d.value[0]));
              setEnd(String(d.value[1]));
            }}
            aria-label={[
              t('editor.plotTimeline.percentageStart'),
              t('editor.plotTimeline.percentageEnd'),
            ]}
            mb={3}
            px={2}
          >
            <Slider.Control>
              <Slider.Track bg="surfaceMuted" h="6px">
                <Slider.Range bg="accent" />
              </Slider.Track>
              <Slider.Thumbs boxSize="20px" bg="surface" borderWidth="2px" borderColor="accent" />
            </Slider.Control>
          </Slider.Root>
          <Flex gap={3}>
            <PercentInput
              label={t('editor.plotTimeline.percentageStart')}
              value={start}
              onChange={setStart}
              invalid={!rangeValid}
            />
            <PercentInput
              label={t('editor.plotTimeline.percentageEnd')}
              value={end}
              onChange={setEnd}
              invalid={!rangeValid}
            />
          </Flex>
          {!rangeValid && (
            <Text fontSize="sm" color="dangerFg" mt={2} role="alert">
              {t('editor.plotTimeline.rangeError')}
            </Text>
          )}
        </Box>

        <Field.Root>
          <Field.Label fontSize="sm" color="inkMuted">
            {t('editor.plotTimeline.act')}
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              {...fieldProps}
              value={act}
              onChange={ev => setAct(ev.target.value)}
            >
              <option value="0">{t('editor.plotTimeline.actCustom')}</option>
              {PREDEFINED_ACT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
              {customActs.map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>

        <Flex gap={3} direction={{ base: 'column-reverse', sm: 'row' }} justify="flex-end">
          <Button
            type="button"
            variant="ghost"
            h="44px"
            w={{ base: 'full', sm: 'auto' }}
            onClick={() => {
              reset();
              setOpen(false);
            }}
          >
            {t('editor.dialogs.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit}
            h="44px"
            w={{ base: 'full', sm: 'auto' }}
            bg="accent"
            color="accentFg"
          >
            <Plus size={16} aria-hidden />
            {t('editor.plotTimeline.addPoint')}
          </Button>
        </Flex>
      </Flex>
    </Card>
  );
}

/** Compact 0–100% overview of all plot points, coloured by act. */
export function TimelineOverview({
  points,
  onSelect,
}: {
  points: PlotTimelinePoint[];
  onSelect: (point: PlotTimelinePoint) => void;
}) {
  const { t } = useLocalization();
  const sorted = [...points].sort((a, b) => a.percentageStart - b.percentageStart);
  return (
    <Card title={t('editor.plotTimeline.overview')}>
      <Box position="relative" h="40px" mb={1}>
        <Box
          position="absolute"
          left={0}
          right={0}
          top="18px"
          h="4px"
          bg="surfaceMuted"
          borderRadius="full"
        />
        {[25, 50, 75].map(m => (
          <Box
            key={m}
            position="absolute"
            left={`${m}%`}
            top="12px"
            h="16px"
            w="1px"
            bg="lineStrong"
          />
        ))}
        {sorted.map(point => {
          const width = Math.max(point.percentageEnd - point.percentageStart, 0);
          return (
            <chakra.button
              key={point.id}
              type="button"
              title={`${point.name} · ${point.percentageStart}–${point.percentageEnd}%`}
              aria-label={`${point.name}, ${point.percentageStart}–${point.percentageEnd}%`}
              onClick={() => onSelect(point)}
              position="absolute"
              top={width ? '16px' : '12px'}
              left={`${point.percentageStart}%`}
              w={width ? `${width}%` : '16px'}
              minW={width ? '6px' : '16px'}
              h={width ? '8px' : '16px'}
              transform={width ? undefined : 'translateX(-50%)'}
              borderRadius="full"
              bg={actTone(point.act)}
              opacity={width ? 0.75 : 1}
              borderWidth={width ? 0 : '2px'}
              borderColor="surface"
              cursor="pointer"
              _hover={{
                opacity: 1,
                transform: width ? 'scaleY(1.4)' : 'translateX(-50%) scale(1.15)',
              }}
              transition="transform 0.15s ease, opacity 0.15s ease"
            />
          );
        })}
      </Box>
      <Flex justify="space-between" fontSize="xs" color="inkMuted">
        <Text>0%</Text>
        <Text>50%</Text>
        <Text>100%</Text>
      </Flex>
    </Card>
  );
}
