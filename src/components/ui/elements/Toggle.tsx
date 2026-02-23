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
          style={{ display: 'none' }}
        />
        <label
          htmlFor={id}
          style={{
            display: 'inline-block',
            width: '36px',
            height: '20px',
            position: 'relative',
            borderRadius: '20px',
            background: checked
              ? activeColor || colors.accentColor
              : inactiveColor || colors.borderColor,
            cursor: 'pointer',
            transition: 'background-color 0.3s',
            marginLeft: '8px',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '2px',
              left: checked ? '18px' : '2px',
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              transition: 'left 0.3s',
              background: 'white',
            }}
          />
        </label>
      </div>
    </Flex>
  );
};

export default Toggle;
