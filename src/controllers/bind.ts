import { bindComposer } from './composer';
import type { Context } from './context';
import { bindFilters } from './filters';
import { bindShortcuts } from './shortcuts';
import { bindTasks } from './tasks';

export function bindInteractions(context: Context): void {
  bindFilters(context);
  bindComposer(context);
  bindTasks(context);
  bindShortcuts(context);
}
