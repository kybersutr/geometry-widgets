import React from "react";
import InductiveConstructionWidget from "./InductiveConstructionWidget";
import BaseCaseWidget from "./BaseCaseWidget";
import { useInductiveContext } from "./InductiveContext";

const InductiveConstructionGrid = ({ size = 300 }) => {
    const { constructions, updateConstruction } = useInductiveContext();
    
    const gridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
        gap: "15px",
        padding: "20px",
        border: "2px solid #333",
        backgroundColor: "#f9f9f9",
        borderRadius: "8px"
    };
    
    const cellStyle = {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px",
        border: "1px solid #ddd",
        borderRadius: "4px",
        backgroundColor: "white"
    };
    
    const titleStyle = {
        fontSize: "14px",
        fontWeight: "bold",
        marginBottom: "10px",
        textAlign: "center"
    };
    
    return (
        <div>
            <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "20px", textAlign: "center" }}>
                Inductive Construction of Point Sets Avoiding k-cups and l-caps
            </div>
            <div style={gridStyle}>
                {/* Row 1: Base case and first constructions */}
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
                        }}
                    />
                </div>
                
                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₃</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_2_3 || []}
                            rightSet={constructions.X_3_2 || []}
                            targetCupSize={3}
                            targetCapSize={3}
                            onPointsChange={(points) => updateConstruction('X_3_3', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₂,₃ | Red: X₃,₂
                        </div>
                    </div>
                </div>

                <div style={cellStyle}>
                    <div style={titleStyle}>X₄,₃</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_3_3 || []}
                            rightSet={constructions.X_4_2 || []}
                            targetCupSize={4}
                            targetCapSize={3}
                            onPointsChange={(points) => updateConstruction('X_4_3', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₃,₃ | Red: X₄,₂
                        </div>
                    </div>
                </div>

                {/* Row 2: More first level constructions */}
                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₄</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_2_4 || []}
                            rightSet={constructions.X_3_3 || []}
                            targetCupSize={3}
                            targetCapSize={4}
                            onPointsChange={(points) => updateConstruction('X_3_4', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₂,₄ | Red: X₃,₃
                        </div>
                    </div>
                </div>

                <div style={cellStyle}>
                    <div style={titleStyle}>X₄,₄</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_3_4 || []}
                            rightSet={constructions.X_4_3 || []}
                            targetCupSize={4}
                            targetCapSize={4}
                            onPointsChange={(points) => updateConstruction('X_4_4', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₃,₄ | Red: X₄,₃
                        </div>
                    </div>
                </div>
                
                <div style={cellStyle}>
                    <div style={titleStyle}>X₅,₃</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_4_3 || []}
                            rightSet={constructions.X_5_2 || []}
                            targetCupSize={5}
                            targetCapSize={3}
                            onPointsChange={(points) => updateConstruction('X_5_3', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₄,₃ | Red: X₅,₂
                        </div>
                    </div>
                </div>

                {/* Row 3: Advanced constructions */}
                <div style={cellStyle}>
                    <div style={titleStyle}>X₃,₅</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <InductiveConstructionWidget
                            size={size}
                            leftSet={constructions.X_2_5 || []}
                            rightSet={constructions.X_3_4 || []}
                            targetCupSize={3}
                            targetCapSize={5}
                            onPointsChange={(points) => updateConstruction('X_3_5', points)}
                        />
                        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                            Blue: X₂,₅ | Red: X₃,₄
                        </div>
                    </div>
                </div>

                {/* Empty cells for layout balance */}
                <div style={cellStyle}>
                    <div style={{ fontSize: "12px", color: "#999", textAlign: "center", fontStyle: "italic" }}>
                        Higher constructions<br/>follow the same<br/>inductive pattern
                    </div>
                </div>

                <div style={cellStyle}>
                    <div style={{ fontSize: "12px", color: "#999", textAlign: "center", fontStyle: "italic" }}>
                        X<sub>k,l</sub> from<br/>X<sub>k-1,l</sub> ∪ X<sub>k,l-1</sub>
                    </div>
                </div>
            </div>
            
            <div style={{ marginTop: "20px", fontSize: "14px", color: "#666" }}>
                <p><strong>Instructions:</strong></p>
                <ul style={{ marginLeft: "20px" }}>
                    <li>Row 1: Base case widget (unified X₂,*) and first constructions (X₃,₃, X₄,₃)</li>
                    <li>Row 2: More first level constructions (X₃,₄, X₄,₄, X₅,₃)</li>
                    <li>Row 3: Advanced construction (X₃,₅) and explanatory text</li>
                    <li>Drag the dashed rectangles in constructed widgets to position the copies</li>
                    <li>Green background = valid construction, Red background = constraints violated</li>
                    <li>Blue points = left copy, Red points = right copy</li>
                </ul>
            </div>
        </div>
    );
};

export default InductiveConstructionGrid;