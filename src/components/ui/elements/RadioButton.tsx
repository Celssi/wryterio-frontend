import { useThemeValues } from '@/components/ui/providers';
import { Flex } from '@chakra-ui/react';
import { FC } from 'react';

export interface RadioButtonProps {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  accentColor?: string;
}

const RadioButton: FC<RadioButtonProps> = ({
  id,
  name,
  value,
  checked,
  onChange,
  label,
  accentColor,
}) => {
  const { colors } = useThemeValues();

  return (
    <Flex align="center">
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        style={{
          marginRight: '10px',
          width: '16px',
          height: '16px',
          accentColor: accentColor || colors.accentColor,
        }}
      />
      <label
        htmlFor={id}
        style={{
          fontSize: '14px',
          cursor: 'pointer',
          color: colors.textColor,
        }}
      >
        {label}
      </label>
    </Flex>
  );
};

export default RadioButton;
