import React, { useState } from "react";
import { useSharedPoints } from "./SharedPointsContext";
import { getSubsequences, isCup, isCap } from "./sharedGeometry";

const SharedPointsCupsCapsWidget = ({ cupSize = 5, capSize = 4 }) => {
    const { points, setPoints, size } = useSharedPoints();
    const [dragIndex, setDragIndex] = useState(null);
    const svgRef = React.useRef();

    React.useEffect(() => {
    const margin = 6;
        const handleMouseMove = (e) => {
            if (dragIndex === null) return;
            const rect = svgRef.current.getBoundingClientRect();
            const x = Math.min(Math.max(e.clientX - rect.left, margin), size - margin);
            const y = Math.min(Math.max(e.clientY - rect.top, margin), size - margin);
            setPoints((prev) => {
                const newPoints = [...prev];
                newPoints[dragIndex] = { x, y };
                return newPoints;
            });
        };
        const handleMouseUp = () => setDragIndex(null);
        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, [dragIndex, setPoints, size]);

    // Find all 5-cups (blue), pick one at random
    let cups = [];
    if (points.length >= cupSize) {
        const sorted = [...points].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, cupSize);
        cups = subs.filter(isCup);
    }
    const cup = cups.length > 0 ? cups[Math.floor(Math.random() * cups.length)] : null;

    // Find all rightmost points of (cupSize-1)-cups
    const rightmostIndices = new Set();
    if (points.length >= cupSize - 1) {
        const sorted = [...points].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, cupSize - 1);
        subs.filter(isCup).forEach(chain => {
            let maxX = -Infinity;
            let idx = -1;
            chain.forEach(p => {
                if (p.x > maxX) {
                    maxX = p.x;
                    idx = points.findIndex(q => q.x === p.x && q.y === p.y);
                }
            });
            if (idx !== -1) rightmostIndices.add(idx);
        });
    }

    // Non-yellow points
    const nonYellowPoints = points.filter((_, i) => !rightmostIndices.has(i));

    // Find all 4-caps (red) among non-yellow points, pick one at random
    let caps = [];
    if (nonYellowPoints.length >= capSize) {
        const sorted = [...nonYellowPoints].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, capSize);
        caps = subs.filter(isCap);
    }
    const cap = caps.length > 0 ? caps[Math.floor(Math.random() * caps.length)] : null;

    // Set background green if no cup nor cap is highlighted
    let bgColor = "white";
    if (!cup && !cap) {
        bgColor = "#ddffdd";
    }

    const perturbPoints = () => {
        const margin = 6;
        
        // Helper function to check if a configuration has cups/caps
        const hasStructures = (testPoints) => {
            // Check for cups
            if (testPoints.length >= cupSize) {
                const sorted = [...testPoints].sort((a, b) => a.x - b.x);
                const subs = getSubsequences(sorted, cupSize);
                if (subs.filter(isCup).length > 0) return true;
            }
            
            // Check for caps among non-yellow points
            const rightmostIndices = new Set();
            if (testPoints.length >= cupSize - 1) {
                const sorted = [...testPoints].sort((a, b) => a.x - b.x);
                const subs = getSubsequences(sorted, cupSize - 1);
                subs.filter(isCup).forEach(chain => {
                    let maxX = -Infinity;
                    let idx = -1;
                    chain.forEach(p => {
                        if (p.x > maxX) {
                            maxX = p.x;
                            idx = testPoints.findIndex(q => q.x === p.x && q.y === p.y);
                        }
                    });
                    if (idx !== -1) rightmostIndices.add(idx);
                });
            }
            
            const nonYellowPoints = testPoints.filter((_, i) => !rightmostIndices.has(i));
            if (nonYellowPoints.length >= capSize) {
                const sorted = [...nonYellowPoints].sort((a, b) => a.x - b.x);
                const subs = getSubsequences(sorted, capSize);
                if (subs.filter(isCap).length > 0) return true;
            }
            
            return false;
        };
        
        setPoints(prevPoints => {
            let bestPoints = prevPoints;
            let attempts = 50; // Try multiple random configurations
            
            for (let attempt = 0; attempt < attempts; attempt++) {
                const testPoints = prevPoints.map(point => {
                    // If we have structures, try more aggressive perturbation
                    const perturbStrength = hasStructures(prevPoints) ? 60 : 40;
                    return {
                        x: Math.max(margin, Math.min(size - margin, point.x + (Math.random() - 0.5) * perturbStrength)),
                        y: Math.max(margin, Math.min(size - margin, point.y + (Math.random() - 0.5) * perturbStrength))
                    };
                });
                
                // If this configuration has no structures, use it
                if (!hasStructures(testPoints)) {
                    return testPoints;
                }
                
                // Keep track of the best attempt (fallback)
                bestPoints = testPoints;
            }
            
            // If no structure-free configuration found, return the last attempt
            return bestPoints;
        });
    };

    return (
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc", background: bgColor }}>
            {/* Draw one 5-cup in blue */}
            {cup && (
                <polyline
                    points={cup.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="blue"
                    strokeWidth={3}
                    opacity={0.7}
                />
            )}
            {/* Draw one 4-cap in red among non-yellow points */}
            {cap && (
                <polyline
                    points={cap.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="red"
                    strokeWidth={3}
                    opacity={0.7}
                />
            )}
            {/* Draw points, highlight rightmost in yellow */}
            {points.map((p, i) => (
                <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={6}
                    fill={rightmostIndices.has(i) ? "yellow" : "black"}
                    stroke={rightmostIndices.has(i) ? "orange" : undefined}
                    strokeWidth={rightmostIndices.has(i) ? 2 : 0}
                    onMouseDown={() => setDragIndex(i)}
                    style={{ cursor: "pointer" }}
                />
            ))}
        </svg>
        <button 
            onClick={perturbPoints}
            style={{
                marginTop: "10px",
                padding: "8px 16px",
                backgroundColor: "#007ACC",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px"
            }}
        >
            Perturb Points
        </button>
    </div>
    );
};

export default SharedPointsCupsCapsWidget;
