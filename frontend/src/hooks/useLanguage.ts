import { useTranslation } from 'react-i18next';
import viVN from 'antd/locale/vi_VN';
import enUS from 'antd/locale/en_US';

export const useLanguage = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const getAntdLocale = () => {
    return i18n.language === 'vi' ? viVN : enUS;
  };

  return {
    currentLanguage: i18n.language,
    changeLanguage,
    getAntdLocale,
  };
};