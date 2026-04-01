// Segment theme definitions for Fluxio
export interface SegmentTheme {
  id: string;
  name: string;
  emoji: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  mood: string;
}

export const SEGMENT_THEMES: Record<string, SegmentTheme> = {
  confeitaria: {
    id: 'confeitaria',
    name: 'Confeitaria',
    emoji: '🍰',
    description: 'Doces, bolos e sobremesas artesanais',
    primaryColor: '#F472B6',
    secondaryColor: '#EC4899',
    mood: 'Quente, acolhedor',
  },
  clinica: {
    id: 'clinica',
    name: 'Clínica & Saúde',
    emoji: '🏥',
    description: 'Clínicas, consultórios e saúde',
    primaryColor: '#06B6D4',
    secondaryColor: '#0891B2',
    mood: 'Limpo, confiável',
  },
  beleza: {
    id: 'beleza',
    name: 'Beleza & Estética',
    emoji: '💅',
    description: 'Salões, spas e estética',
    primaryColor: '#A855F7',
    secondaryColor: '#9333EA',
    mood: 'Elegante, sofisticado',
  },
  construcao: {
    id: 'construcao',
    name: 'Construção',
    emoji: '🏗️',
    description: 'Construção civil e reformas',
    primaryColor: '#F59E0B',
    secondaryColor: '#D97706',
    mood: 'Sólido, robusto',
  },
  varejo: {
    id: 'varejo',
    name: 'Varejo',
    emoji: '🛍️',
    description: 'Lojas, e-commerce e vendas',
    primaryColor: '#10B981',
    secondaryColor: '#059669',
    mood: 'Fresco, dinâmico',
  },
  educacao: {
    id: 'educacao',
    name: 'Educação',
    emoji: '🎓',
    description: 'Escolas, cursos e treinamentos',
    primaryColor: '#3B82F6',
    secondaryColor: '#2563EB',
    mood: 'Moderno, intelectual',
  },
  empresarial: {
    id: 'empresarial',
    name: 'Empresarial',
    emoji: '🏢',
    description: 'Gestão corporativa e serviços',
    primaryColor: '#6C63FF',
    secondaryColor: '#4F8EF7',
    mood: 'Corporativo, premium',
  },
  multissegmento: {
    id: 'multissegmento',
    name: 'Multissegmento',
    emoji: '🌐',
    description: 'Acesso completo a todos os recursos',
    primaryColor: '#6C63FF',
    secondaryColor: '#EC4899',
    mood: 'Full power',
  },
};

export function getSegmentTheme(segmentId: string): SegmentTheme {
  return SEGMENT_THEMES[segmentId] || SEGMENT_THEMES.empresarial;
}

export function applyThemeColors(primary: string, secondary: string) {
  const root = document.documentElement;
  root.style.setProperty('--accent-primary', primary);
  root.style.setProperty('--accent-secondary', secondary);
  
  // Update RGB variables for Tailwind opacity support
  const primaryRgb = hexToRgb(primary);
  root.style.setProperty('--primary', primaryRgb);
  root.style.setProperty('--ring', primaryRgb);
}

export function applySegmentTheme(segmentId: string) {
  const theme = getSegmentTheme(segmentId);
  applyThemeColors(theme.primaryColor, theme.secondaryColor);
}

export function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '108 99 255';
  return `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}`;
}
