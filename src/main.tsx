import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

console.log('[main] Starting...');
const el = document.getElementById('root');
console.log('[main] Root element:', el);
if (!el) {
  document.body.innerHTML = '<div style="padding:20px;color:red">ERROR: Root element not found</div>';
  throw new Error('Root element not found');
}

try {
  createRoot(el).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  console.log('[main] Rendered successfully');
} catch (e) {
  console.error('[main] Render error:', e);
  el.innerHTML = '<div style="padding:20px;color:red">ERROR: ' + String(e) + '</div>';
}
