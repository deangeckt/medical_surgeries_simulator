import { createRoot } from 'react-dom/client';
import { Site } from './Site.tsx';
import { initTheme } from './state/theme.ts';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/space-grotesk';
import './styles.css';

initTheme();

// No StrictMode: the 3D engine owns a WebGL context, and mounting it twice in development
// would create and discard a context on every load.
createRoot(document.getElementById('root')!).render(<Site />);
