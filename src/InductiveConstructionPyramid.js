import React from "react";
import InductiveConstructionWidget from "./InductiveConstructionWidget";
import BaseCaseWidget from "./BaseCaseWidget";
import { useInductiveContext } from "./InductiveContext";

const InductiveConstructionPyramid = ({ size = 280 }) => {
    const { constructions, updateConstruction } = useInductiveContext();
    
    const levelStyle = {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: "20px 0",
        gap: "30px"
    };
    
    const cellStyle = {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        backgroundColor: "white",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        minWidth: "340px"
    };
    
    const titleStyle = {
        fontSize: "16px",
        fontWeight: "bold",
        marginBottom: "10px",
        textAlign: "center"
    };
    
    const levelLabelStyle = {
        fontSize: "14px",
        fontWeight: "bold",
        color: "#666",
        marginBottom: "15px",
        textAlign: "center"
    };
    
    return (
        <div style={{ padding: "20px" }}>
            <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "30px", textAlign: "center" }}>
                Inductive Construction Pyramid
            </div>
            
            {/* Level 0: Base case */}
            <div style={levelLabelStyle}>Level 0: Base Cases</div>
            <div style={levelStyle}>
                <div style={cellStyle}>
                    <div style={titleStyle}>X<sub>*,2</sub> = X<sub>2,*</sub></div>
                    <BaseCaseWidget
                        size={size}
                        title="Base Case"
                        onPointsChange={(points) => {
                            // Update all base case constructions
                            updateConstruction('X_2_3', points);
                            updateConstruction('X_3_2', points);
                            updateConstruction('X_2_4', points);
                            updateConstruction('X_4_2', points);
                            updateConstruction('X_2_5', points);
                            updateConstruction('X_5_2', points);
                            updateConstruction('X_2_6', points);
                            updateConstruction('X_6_2', points);
                        }}
                    />
                </div>
            </div>

            {/* Level 1: First constructions */}
            <div style={levelLabelStyle}>Level 1: First Constructions</div>
            <div style={levelStyle}>
                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₃</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_2_3 || []}
                        rightSet={constructions.X_3_2 || []}
                        targetCupSize={3}
                        targetCapSize={3}
                        onPointsChange={(points) => updateConstruction('X_3_3', points)}
                    />
                </div>
            </div>

            {/* Level 2: Second constructions */}
            <div style={levelLabelStyle}>Level 2: Second Constructions</div>
            <div style={levelStyle}>
                <div style={cellStyle}>
                    <div style={titleStyle}>X₄,₃</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_3_3 || []}
                        rightSet={constructions.X_4_2 || []}
                        targetCupSize={4}
                        targetCapSize={3}
                        onPointsChange={(points) => updateConstruction('X_4_3', points)}
                    />
                </div>
                
                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₄</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_2_4 || []}
                        rightSet={constructions.X_3_3 || []}
                        targetCupSize={3}
                        targetCapSize={4}
                        onPointsChange={(points) => updateConstruction('X_3_4', points)}
                    />
                </div>
            </div>

            {/* Level 3: Third constructions */}
            <div style={levelLabelStyle}>Level 3: Third Constructions</div>
            <div style={levelStyle}>
                <div style={cellStyle}>
                    <div style={titleStyle}>X₅,₃</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_4_3 || []}
                        rightSet={constructions.X_5_2 || []}
                        targetCupSize={5}
                        targetCapSize={3}
                        onPointsChange={(points) => updateConstruction('X_5_3', points)}
                    />
                </div>

                <div style={cellStyle}>
                    <div style={titleStyle}>X₄,₄</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_3_4 || []}
                        rightSet={constructions.X_4_3 || []}
                        targetCupSize={4}
                        targetCapSize={4}
                        onPointsChange={(points) => updateConstruction('X_4_4', points)}
                    />
                </div>

                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₅</div>
                    <InductiveConstructionWidget
                        size={size}
                        leftSet={constructions.X_2_5 || []}
                        rightSet={constructions.X_3_4 || []}
                        targetCupSize={3}
                        targetCapSize={5}
                        onPointsChange={(points) => updateConstruction('X_3_5', points)}
                    />
                </div>
            </div>
            
            <div style={{ marginTop: "30px", fontSize: "14px", color: "#666", textAlign: "center", maxWidth: "600px", margin: "30px auto" }}>
                <p><strong>Pyramid Construction:</strong></p>
                <ul style={{ textAlign: "left", marginLeft: "20px" }}>
                    <li>Level 0: Single base case widget representing all X₂,* constructions</li>
                    <li>Level 1: X₃,₃ built from base cases</li>
                    <li>Level 2: X₄,₃ and X₃,₄ built from Level 1 and base cases</li>
                    <li>Level 3: X₅,₃, X₄,₄, and X₃,₅ built from Levels 1-2</li>
                    <li>Each level uses only constructions from levels above it</li>
                </ul>
            </div>
        </div>
    );
};

export default InductiveConstructionPyramid;