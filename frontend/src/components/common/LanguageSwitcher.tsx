import React from 'react';
import { useTranslation } from 'react-i18next';
import { Dropdown, Button} from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';

const languages = [
  { key: 'vi', label: '🇻🇳 Tiếng Việt' },
  { key: 'en', label: '🇺🇸 English' },
];

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const handleLanguageChange: MenuProps['onClick'] = ({ key }) => {
    i18n.changeLanguage(key);
    localStorage.setItem('language', key);
  };

  const currentLanguage = languages.find(lang => lang.key === i18n.language) || languages[0];

  const menuItems: MenuProps['items'] = languages.map(lang => ({
    key: lang.key,
    label: lang.label,
  }));

  return (
    <Dropdown
      menu={{ items: menuItems, onClick: handleLanguageChange, selectedKeys: [i18n.language] }}
      trigger={['click']}
      placement="bottomRight"
    >
      <Button type="text" icon={<GlobalOutlined />}>
        {currentLanguage.label}
      </Button>
    </Dropdown>
  );
};

export default LanguageSwitcher;
