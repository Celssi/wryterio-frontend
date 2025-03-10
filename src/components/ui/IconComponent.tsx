import React from 'react';
import { Box } from '@chakra-ui/react';
import { BookOpen, Cloud, FileText, Moon, Save, Settings, Share2, Users } from 'lucide-react';
import { useThemeValues } from './color-mode';

interface IconComponentProps {
  name: string;
}

export function IconComponent({ name }: IconComponentProps) {
  const { colors } = useThemeValues();

  return (
    <Box
      width="60px"
      height="60px"
      borderRadius="full"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(20, 184, 166, 0.2)" // Using a semi-transparent version of the accent color
      color={colors.accentColor}
      fontSize="24px"
      fontWeight="bold"
      mb={6}
    >
      {name === 'BookIcon' && <BookOpen size={24} />}
      {name === 'EditorIcon' && <FileText size={24} />}
      {name === 'MoonIcon' && <Moon size={24} />}
      {name === 'CloudIcon' && <Cloud size={24} />}
      {name === 'SaveIcon' && <Save size={24} />}
      {name === 'ShareIcon' && <Share2 size={24} />}
      {name === 'SettingsIcon' && <Settings size={24} />}
      {name === 'UsersIcon' && <Users size={24} />}
    </Box>
  );
}
