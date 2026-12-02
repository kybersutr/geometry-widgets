import React, { useState, useCallback, useEffect } from "react";

const BaseCaseWidget = ({ size = 300, title, onPointsChange }) => {
    const margin = 6;
    const [point, setPoint] = useState({ x: size / 2, y: size / 2 });
    const [isDragging, setIsDragging] = useState(false);
    const svgRef = React.useRef();
    
    // Trigger initial update when component mounts
    useEffect(() => {
        if (onPointsChange) {
            onPointsChange([point]);
        }
    }, [onPointsChange, point]);

    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (!isDragging || !svgRef.current) return;
        
        const rect = svgRef.current.getBoundingClientRect();
        const newX = Math.max(margin, Math.min(size - margin, e.clientX - rect.left));
        const newY = Math.max(margin, Math.min(size - margin, e.clientY - rect.top));
        
        const newPoint = { x: newX, y: newY };
        setPoint(newPoint);
        
        if (onPointsChange) {
            onPointsChange([newPoint]);
        }
    }, [isDragging, size, margin, onPointsChange]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <svg 
                ref={svgRef}
                width={size} 
                height={size} 
                style={{ border: "1px solid #ccc", background: "#ddffdd", cursor: "crosshair" }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                <circle
                    cx={point.x}
                    cy={point.y}
                    r={6}
                    fill="#4a90e2"
                    stroke="#2c5aa0"
                    strokeWidth={2}
                    style={{ cursor: "move" }}
                    onMouseDown={handleMouseDown}
                />
            </svg>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "5px", textAlign: "center" }}>
                Base case: X<sub>k,2</sub> = X<sub>2,l</sub> = single point
            </div>
        </div>
    );
};

export default BaseCaseWidget;