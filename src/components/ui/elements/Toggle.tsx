import { useThemeValues } from '@/components/ui/providers';
import { Flex, Text } from '@chakra-ui/react';
import { ChangeEvent, FC } from 'react';

export interface ToggleProps {
  id: string;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  description?: string;
  activeColor?: string;
  inactiveColor?: string;
  textColor?: string;
}

const Toggle: FC<ToggleProps> = ({
  id,
  checked,
  onChange,
  label,
  description,
  activeColor,
  inactiveColor,
  textColor,
}) => {
  const { colors } = useThemeValues();
  const trackBackground = checked
    ? activeColor || colors.accentColor
    : inactiveColor || colors.borderColor;

  return (
    <Flex justify="space-between" align="center">
      {(label || description) && (
        <Flex direction="column">
          {label && (
            <Text fontWeight="bold" fontSize="sm" color={textColor || colors.textColor}>
              {label}
            </Text>
          )}
          {description && (
            <Text fontSize="xs" color={textColor || colors.mutedTextColor}>
              {description}
            </Text>
          )}
        </Flex>
      )}

      <div className="toggle-switch">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={onChange}
          aria-label={label || description || id}
        />
        <span
          className={`toggle-switch__track${checked ? ' toggle-switch__track--checked' : ''}`}
          style={{ background: trackBackground }}
          onClick={() => {
            onChange({
              target: { checked: !checked },
            } as ChangeEvent<HTMLInputElement>);
          }}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onChange({
                target: { checked: !checked },
              } as ChangeEvent<HTMLInputElement>);
            }
          }}
          role="presentation"
        >
          <span className="toggle-switch__thumb" />
        </span>
      </div>
    </Flex>
  );
};

export default Toggle;
