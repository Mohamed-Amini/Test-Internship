import '@fontsource-variable/figtree/wght.css';
import '@fontsource-variable/fraunces/opsz.css';
import './styles/main.scss';
import { defaultFilter } from './domain/selectors';
import { createStore } from './lib/store';
import { createTaskStore } from './state/task-store';
import { mountApp } from './views/app-view';

mountApp({
  tasks: createTaskStore({ storage: localStorage }),
  filter: createStore(defaultFilter),
});
