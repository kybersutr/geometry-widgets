import React, { createContext, useContext, useState } from "react";

const SharedPointsContext = createContext();

export function SharedPointsProvider({ numPoints = 9, size = 300, children }) {
    const margin = 6;
    const [points, setPoints] = useState(
        Array.from({ length: numPoints }, () => ({
            x: margin + Math.random() * (size - 2 * margin),
            y: margin + Math.random() * (size - 2 * margin),
        }))
    );
    return (
        <SharedPointsContext.Provider value={{ points, setPoints, size }}>
            {children}
        </SharedPointsContext.Provider>
    );
}

export function useSharedPoints() {
    return useContext(SharedPointsContext);
}
