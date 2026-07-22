import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {

    const [theme, setTheme] = useState(() => {

        return localStorage.getItem("theme") || "light";

    });

    // =====================================
    // Apply Theme
    // =====================================

    useEffect(() => {

        document.body.classList.remove("light", "dark");

        document.body.classList.add(theme);

        localStorage.setItem("theme", theme);

    }, [theme]);

    // =====================================
    // Toggle Theme
    // =====================================

    const toggleTheme = () => {

        setTheme((prev) =>

            prev === "light"
                ? "dark"
                : "light"

        );

    };

    return (

        <ThemeContext.Provider

            value={{

                theme,

                toggleTheme,

                isDark: theme === "dark"

            }}

        >

            {children}

        </ThemeContext.Provider>

    );

}

// =====================================
// Custom Hook
// =====================================

export function useTheme() {

    return useContext(ThemeContext);

}