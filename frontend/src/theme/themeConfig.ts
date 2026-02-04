import type { ThemeConfig } from 'antd';

const theme: ThemeConfig = {
  token: {
    fontSize: 14,
    colorPrimary: '#0ea5e9', // Sky 500
    colorInfo: '#0ea5e9',
    borderRadius: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', // Soft shadow
  },
  components: {
    Button: {
      controlHeight: 40,
      paddingContentHorizontal: 20,
      fontWeight: 500,
      algorithm: true, // Use algorithm for hover states
    },
    Input: {
      controlHeight: 40,
      activeShadow: '0 0 0 2px rgba(14, 165, 233, 0.1)',
    },
    Select: {
      controlHeight: 40,
    },
    Card: {
      borderRadiusLG: 12,
      boxShadowTertiary: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    },
    Layout: {
      bodyBg: '#f8fafc', // Slate 50
      headerBg: '#ffffff',
      siderBg: '#0f172a', // Slate 900
    },
    Menu: {
      itemBg: '#0f172a',
      darkItemBg: '#0f172a',
      darkItemColor: '#94a3b8', // Slate 400
      darkItemHoverBg: '#1e293b', // Slate 800
      darkItemSelectedBg: '#0ea5e9', // Primary
      darkItemSelectedColor: '#ffffff',
      itemBorderRadius: 8,
      itemMarginInline: 8,
    },
    Table: {
      headerBg: '#f1f5f9', // Slate 100
      rowHoverBg: '#f8fafc', // Slate 50
      borderRadiusLG: 8,
    },
  },
};

export default theme;
