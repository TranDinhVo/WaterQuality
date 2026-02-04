import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import enUS from 'antd/locale/en_US'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import './i18n' // Import i18n config
import App from './App'
import { store } from './store'
import './styles/global.scss'
import './styles/antd-override.scss'
import 'antd/dist/reset.css'

// Get language from localStorage
const language = localStorage.getItem('language') || 'vi';
dayjs.locale(language);

// Select locale based on language
const antdLocale = language === 'vi' ? viVN : enUS;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <ConfigProvider 
        locale={antdLocale}
        theme={{
          token: {
            colorPrimary: '#1890ff',
            colorSuccess: '#52c41a',
            colorWarning: '#faad14',
            colorError: '#ff4d4f',
            borderRadius: 8,
          },
        }}
      >
        <App />
      </ConfigProvider>
    </Provider>
  </React.StrictMode>,
)