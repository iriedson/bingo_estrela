import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App.jsx';
import { start } from './lib/live/index.js';

start();
createRoot(document.getElementById('root')).render(<App />);
