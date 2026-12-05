import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import InvitePage from './pages/InvitePage';
import PrivateGatePage from './pages/PrivateGatePage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import AdminPortal from './pages/AdminPortal';
import UploadCandidPage from './pages/UploadCandidPage';

function ThemeController({ children }) {
  const { pathname } = useLocation();
  const side = pathname.startsWith('/bride') ? 'bride' : 'groom';

  useEffect(() => {
    document.documentElement.dataset.side = side;
  }, [side]);

  return children;
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ThemeController>
          <Routes>
            <Route path="/" element={<PrivateGatePage />} />
            <Route path="/groom" element={<InvitePage side="groom" />} />
            <Route path="/bride" element={<InvitePage side="bride" />} />
            <Route path="/groom/admin" element={<AdminPortal side="groom" />} />
            <Route path="/bride/admin" element={<AdminPortal side="bride" />} />
            <Route path="/uploadcandid" element={<UploadCandidPage />} />
            <Route path="*" element={<UnauthorizedPage />} />
          </Routes>
        </ThemeController>
      </BrowserRouter>
    </LanguageProvider>
  );
}