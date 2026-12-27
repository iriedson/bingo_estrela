import React from 'react';

export function useMediaQuery(query) {
    const media = React.useMemo(() => window.matchMedia(query), [query]);

    return React.useSyncExternalStore(
        (onChange) => {
            media.addEventListener('change', onChange);

            return () => media.removeEventListener('change', onChange);
        },
        () => media.matches,
    );
}
