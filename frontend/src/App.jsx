import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';

/**
 * App shell — React Router is configured here.
 * Page components for /product, /market, /checklist, /outreach
 * will be added in Stage 5.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* Stage 5 routes will be added here */}
      </Routes>
    </BrowserRouter>
  );
}
