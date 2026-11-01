const family = ['Be Vietnam Pro', 'sans-serif'];
const aliases = [
  'sans',
  'serif',
  'mono',
  'body-sm',
  'body-md',
  'body-lg',
  'label-sm',
  'label-md',
  'label-lg',
  'headline-sm',
  'headline-md',
  'headline-lg',
  'headline-xl',
  'headline-lg-mobile',
  'headline-xl-mobile',
  'display-hero',
  'display-hero-mobile',
];

export function withTypography(config) {
  const theme = config.theme || {};
  const extend = theme.extend || {};
  const fontSize = Object.fromEntries(
    Object.entries(extend.fontSize || {}).map(([name, value]) => {
      if (!Array.isArray(value) || typeof value[1] !== 'object') return [name, value];
      const fontWeight = /^(headline|display)-/.test(name)
        ? '700'
        : name.startsWith('label-')
          ? '600'
          : '400';
      return [name, [value[0], { ...value[1], fontWeight }]];
    }),
  );
  return {
    ...config,
    theme: {
      ...theme,
      extend: {
        ...extend,
        fontFamily: Object.fromEntries(aliases.map((alias) => [alias, family])),
        fontWeight: {
          thin: '400',
          extralight: '400',
          light: '400',
          normal: '400',
          medium: '600',
          semibold: '600',
          bold: '700',
          extrabold: '700',
          black: '700',
        },
        fontSize,
      },
    },
  };
}
