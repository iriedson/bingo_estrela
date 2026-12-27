export const currentRoute = () => location.hash.slice(1).split('=')[0];

export function go(route) {
    location.hash = route || '';

    if (!route) {
        history.replaceState(null, '', location.pathname + location.search);
    }

    window.scrollTo({ top: 0 });
}
