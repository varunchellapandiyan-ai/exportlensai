import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import Home from './pages/Home.jsx';
import ProductIntelligence from './pages/ProductIntelligence.jsx';
import MarketAssistant from './pages/MarketAssistant.jsx';
import ExportChecklist from './pages/ExportChecklist.jsx';
import BuyerOutreach from './pages/BuyerOutreach.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product" element={<ProductIntelligence />} />
            <Route path="/market" element={<MarketAssistant />} />
            <Route path="/checklist" element={<ExportChecklist />} />
            <Route path="/outreach" element={<BuyerOutreach />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
