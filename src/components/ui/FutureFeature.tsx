import React from 'react';
import {Box} from '@chakra-ui/react';
import {BarChart, Cloud, FileText, Settings, Sparkles, Star, Users, Zap} from 'lucide-react';
import {useThemeValues} from './color-mode';

interface FutureFeatureProps {
  children: React.ReactNode;
  icon: string;
}

export function FutureFeature({ children, icon }: FutureFeatureProps) {
  const { colors, elementStyles } = useThemeValues();
  
  // Choose the icon
  const renderIcon = () => {
    switch (icon) {
      case 'analytics':
        return <BarChart size={16} />;
      case 'cloud':
        return <Cloud size={16} />;
      case 'settings':
        return <Settings size={16} />;
      case 'files':
        return <FileText size={16} />;
      case 'magic':
        return <Sparkles size={16} />;
      case 'stars':
        return <Star size={16} />;
      case 'users':
        return <Users size={16} />;
      default:
        return <Zap size={16} />;
    }
  };
  
  return (
    <Box 
      display="flex" 
      alignItems="center" 
      gap={2} 
      mb={3}
      color={colors.textColor}
    >
      <Box 
        borderRadius="full" 
        bg={`rgba(79, 209, 197, 0.1)`} 
        p={2} 
        display="flex" 
        alignItems="center" 
        justifyContent="center"
        color={colors.iconColor}
      >
        {renderIcon()}
      </Box>
      {children}
    </Box>
  );
} 
