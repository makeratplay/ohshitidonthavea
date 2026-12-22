import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/600.css';
import './styles/site.css';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import { RemovePage } from './pages/RemovePage';

const path = window.location.pathname;
const page = path.startsWith('/admin') ? <AdminPage /> : path.startsWith('/remove') ? <RemovePage /> : <HomePage />;

createRoot(document.getElementById('root')!).render(<StrictMode>{page}</StrictMode>);
