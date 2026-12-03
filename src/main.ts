import { mount } from 'svelte';
import App from './App.svelte';
import './style.css';

declare global {
  const __APP_VERSION__: string;
}

mount(App, { target: document.getElementById('app')! });
