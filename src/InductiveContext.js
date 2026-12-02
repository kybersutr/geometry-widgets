import React, { createContext, useContext, useState } from "react";

const InductiveContext = createContext();

export function InductiveProvider({ children }) {
    const [constructions, setConstructions] = useState({
        // True base cases (k=2 or l=2, so single points)
        X_3_2: [{ x: 150, y: 150 }], // Single point (base case)  
        X_2_3: [{ x: 150, y: 150 }], // Single point (base case)
        X_4_2: [{ x: 150, y: 150 }], // Single point (base case)
        X_2_4: [{ x: 150, y: 150 }], // Single point (base case)
        X_5_2: [{ x: 150, y: 150 }], // Single point (base case)
        X_2_5: [{ x: 150, y: 150 }], // Single point (base case)
        X_6_2: [{ x: 150, y: 150 }], // Single point (base case)
        X_2_6: [{ x: 150, y: 150 }], // Single point (base case)
        
        // First level constructions (built from base cases)
        X_3_3: [], // From X_{2,3} + X_{3,2}
        X_4_3: [], // From X_{3,3} + X_{4,2}
        X_3_4: [], // From X_{2,4} + X_{3,3}
        
        // Second level constructions
        X_4_4: [], // From X_{3,4} + X_{4,3}
        X_5_3: [], // From X_{4,3} + X_{5,2}
        X_3_5: [], // From X_{2,5} + X_{3,4}
    });
    
    const updateConstruction = (key, points) => {
        setConstructions(prev => ({ ...prev, [key]: points }));
    };
    
    return (
        <InductiveContext.Provider value={{ constructions, updateConstruction }}>
            {children}
        </InductiveContext.Provider>
    );
}

export function useInductiveContext() {
    const context = useContext(InductiveContext);
    if (!context) {
        throw new Error("useInductiveContext must be used within InductiveProvider");
    }
    return context;
}