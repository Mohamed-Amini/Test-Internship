import { isCategory } from '../domain/category';
import { isStatusFilter } from '../domain/selectors';
import { toggleLocale } from '../i18n/locale';
import { closestOf, type Context } from './context';

export function bindFilters({ app, filter, locale, signal }: Context): void {
  app.addEventListener(
    'click',
    (event) => {
      if (closestOf(event, '[data-action="toggle-locale"]') !== null) {
        locale.update(toggleLocale);
        return;
      }

      const list = closestOf(event, '[data-list]')?.dataset.list;
      if (list === 'all' || isCategory(list)) {
        filter.update((current) =>
          current.category === list ? current : { ...current, category: list },
        );
        if (isCategory(list)) {
          const chip = app.querySelector<HTMLInputElement>(`.chip__input[value="${list}"]`);
          if (chip !== null) {
            chip.checked = true;
          }
        }
        return;
      }

      const status = closestOf(event, '[data-status]')?.dataset.status;
      if (isStatusFilter(status)) {
        filter.update((current) => (current.status === status ? current : { ...current, status }));
      }
    },
    { signal },
  );

  app.addEventListener(
    'input',
    (event) => {
      if (event.target instanceof HTMLInputElement && event.target.matches('.search__input')) {
        const query = event.target.value;
        filter.update((current) => (current.query === query ? current : { ...current, query }));
      }
    },
    { signal },
  );
}
