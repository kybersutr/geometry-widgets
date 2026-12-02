import React from "react";
import BaseConstructionWidget from "./BaseConstructionWidget";
import InductiveConstructionWidget from "./InductiveConstructionWidget";
import { useInductiveContext } from "./InductiveContext";

// X_{5,2} widget - builds set avoiding 5-cups and 2-caps
export const X_5_2_Widget = ({ size = 400 }) => {
    const { constructions, updateConstruction } = useInductiveContext();
    
    return (
        <BaseConstructionWidget
            size={size}
            cupSize={5}
            capSize={2}
            initialPoints={1}
            title="X_{5,2}: Build a set avoiding 5-cups and 2-caps"
            onPointsChange={(points) => updateConstruction('X_5_2', points)}
        />
    );
};

// X_{4,3} widget - builds set avoiding 4-cups and 3-caps  
export const X_4_3_Widget = ({ size = 400 }) => {
    const { constructions, updateConstruction } = useInductiveContext();
    
    return (
        <BaseConstructionWidget
            size={size}
            cupSize={4}
            capSize={3}
            initialPoints={1}
            title="X_{4,3}: Build a set avoiding 4-cups and 3-caps"
            onPointsChange={(points) => updateConstruction('X_4_3', points)}
        />
    );
};

// X_{5,3} widget - constructs from copies of X_{5,2} and X_{4,3}
export const X_5_3_Widget = ({ size = 400 }) => {
    const { constructions, updateConstruction } = useInductiveContext();
    
    return (
        <div>
            <div style={{ marginBottom: "10px", fontSize: "16px", fontWeight: "bold" }}>
                X_&#123;5,3&#125;: Construct from copies of X_&#123;5,2&#125; (blue) and X_&#123;4,3&#125; (red)
            </div>
            <InductiveConstructionWidget
                size={size}
                leftSet={constructions.X_5_2}
                rightSet={constructions.X_4_3}
                targetCupSize={5}
                targetCapSize={3}
                onPointsChange={(points) => updateConstruction('X_5_3', points)}
            />
        </div>
    );
};