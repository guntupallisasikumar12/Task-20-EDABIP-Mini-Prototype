import { useEffect, useState } from "react";

/**
 * Custom Hook: useDebounce
 * Delays updating the returned value until
 * the specified delay has passed.
 *
 * @param {*} value - Value to debounce
 * @param {number} delay - Delay in milliseconds
 */

export default function useDebounce(value, delay = 500) {

    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {

        const timer = setTimeout(() => {

            setDebouncedValue(value);

        }, delay);

        return () => {

            clearTimeout(timer);

        };

    }, [value, delay]);

    return debouncedValue;

}