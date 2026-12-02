import React, { useState } from "react";
import { getSubsequences, isCup, isCap } from "./sharedGeometry";

const BaseConstructionWidget = ({ 
    size = 400, 
    cupSize, 
    capSize, 
    initialPoints = 1,
    onPointsChange = null,
    title = "",
    hideControls = false
}) => {
    const margin = 6;
    const svgRef = React.useRef();
    
    // Initialize with single point for base cases, or provided points
    const [points, setPoints] = useState(() => {
        const pts = [];
        for (let i = 0; i < initialPoints; i++) {
            pts.push({
                x: margin + Math.random() * (size - 2 * margin),
                y: margin + Math.random() * (size - 2 * margin),
            });
        }
        return pts;
    });
    
    const [dragIndex, setDragIndex] = useState(null);
    
    // Check if current configuration violates constraints
    const checkConstraints = () => {
        const violations = [];
        
        if (points.length >= cupSize) {
            const sorted = [...points].sort((a, b) => a.x - b.x);
            const cupSubs = getSubsequences(sorted, cupSize);
            const cups = cupSubs.filter(isCup);
            if (cups.length > 0) {
                violations.push(`${cupSize}-cup found`);
            }
        }
        
        if (points.length >= capSize) {
            const sorted = [...points].sort((a, b) => a.x - b.x);
            const capSubs = getSubsequences(sorted, capSize);
            const caps = capSubs.filter(isCap);
            if (caps.length > 0) {
                violations.push(`${capSize}-cap found`);
            }
        }
        
        return { valid: violations.length === 0, violations };
    };
    
    const constraints = checkConstraints();
    
    // Notify parent when points change
    React.useEffect(() => {
        if (onPointsChange) {
            onPointsChange(points);
        }
    }, [points, onPointsChange]);
    
    // Mouse handlers
    const handleMouseMove = (e) => {
        if (dragIndex === null || !svgRef.current) return;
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
    
    const addPoint = () => {
        setPoints(prev => [...prev, {
            x: margin + Math.random() * (size - 2 * margin),
            y: margin + Math.random() * (size - 2 * margin),
        }]);
    };
    
    const removePoint = () => {
        if (points.length > 0) {
            setPoints(prev => prev.slice(0, -1));
        }
    };

    return (
        <div>
            <div style={{ marginBottom: "10px", fontSize: "16px", fontWeight: "bold" }}>
                {title}
            </div>
            <svg 
                ref={svgRef}
                width={size} 
                height={size} 
                style={{ 
                    border: "1px solid #ccc", 
                    background: constraints.valid ? "#ddffdd" : "#ffdddd"
                }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                {points.map((point, i) => (
                    <circle
                        key={i}
                        cx={point.x}
                        cy={point.y}
                        r={6}
                        fill="black"
                        stroke="gray"
                        strokeWidth={1}
                        style={{ cursor: "move" }}
                        onMouseDown={() => setDragIndex(i)}
                    />
                ))}
            </svg>
            
            {!hideControls && (
                <div style={{ marginTop: "10px" }}>
                    <button onClick={addPoint} style={{ marginRight: "10px", padding: "5px 10px" }}>
                        Add Point
                    </button>
                    <button onClick={removePoint} style={{ marginRight: "10px", padding: "5px 10px" }}>
                        Remove Point
                    </button>
                    <span style={{ marginLeft: "10px", fontSize: "14px" }}>
                        Points: {points.length}
                    </span>
                </div>
            )}
            
            <div style={{ marginTop: "10px", fontSize: "14px" }}>
                <div style={{ color: constraints.valid ? "green" : "red" }}>
                    {constraints.valid 
                        ? `✓ No ${cupSize}-cups or ${capSize}-caps found` 
                        : `✗ Constraint violated: ${constraints.violations.join(", ")}`
                    }
                </div>
                {!hideControls && (
                    <div style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
                        Build a set avoiding {cupSize}-cups and {capSize}-caps. Green background = valid configuration.
                    </div>
                )}
            </div>
        </div>
    );
};

export default BaseConstructionWidget;