import { useState, useSyncExternalStore } from 'react';
import Sidebar from './menu/Sidebar';
import ImageConverter from './contents/image_converter/ImageConverter';
import JSONTools from './contents/json_tools/JSONTools';
import TimestampConverter from './contents/timestamp/TimestampConverter';
import Base64Tool from './contents/base64/Base64Tool';
import URLTool from './contents/url/URLTool';
import Calculator from './contents/calculator/Calculator';
import BaseConverter from './contents/base_converter/BaseConverter';
import PowerOfTwo from './contents/power_of_two/PowerOfTwo';
import KeyGenerator from './contents/key_generator/KeyGenerator';
import SQLConverter from './contents/sql_converter/SQLConverter';
import { useTheme } from './theme/ThemeContext';

const narrowViewport = window.matchMedia('(max-width: 760px)');
const isNarrowViewport = () => narrowViewport.matches;
function subscribeToViewport(listener) {
  narrowViewport.addEventListener('change', listener);
  return () => narrowViewport.removeEventListener('change', listener);
}

function App() {
  const [activeMenu, setActiveMenu] = useState('image-format');
  const { colors } = useTheme();
  const compact = useSyncExternalStore(subscribeToViewport, isNarrowViewport);

  const renderContent = () => {
    switch (activeMenu) {
      case 'image-format':
        return <ImageConverter />;
      case 'json-tools':
        return <JSONTools />;
      case 'timestamp':
        return <TimestampConverter />;
      case 'base64':
        return <Base64Tool />;
      case 'url':
        return <URLTool />;
      case 'calculator':
        return <Calculator />;
      case 'base-converter':
        return <BaseConverter />;
      case 'power-of-two':
        return <PowerOfTwo />;
      case 'key-generator':
        return <KeyGenerator />;
      case 'sql-converter':
        return <SQLConverter />;
      default:
        return <ImageConverter />;
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: compact ? 'column' : 'row',
      minHeight: '100vh',
      background: colors.background,
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      transition: 'background 0.3s ease',
    }}>
      <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} compact={compact} />
      <main style={{
        flex: 1,
        minWidth: 0,
        padding: compact ? '20px 12px' : '40px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{ flex: 1 }}>
          {renderContent()}
        </div>
        <footer style={{
          marginTop: '40px',
          paddingTop: '24px',
          paddingBottom: '24px',
          borderTop: `1px solid ${colors.border}`,
          textAlign: 'center',
          transition: 'all 0.3s ease',
        }}>
          <span style={{
            display: 'inline-block',
            color: colors.textTertiary,
            fontSize: '0.75rem',
            lineHeight: '1',
          }}>
            Copyright © 2026 MG Tools · All rights reserved.
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
