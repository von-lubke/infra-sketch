import '@fontsource/architects-daughter/400.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import { mount } from 'svelte';
import App from './App.svelte';
import './index.css';

mount(App, {
  target: document.getElementById('root')!,
});
