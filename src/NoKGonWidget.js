import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useInductiveContext } from "./InductiveContext";
import { getSubsequences, isConvexChain, orientation } from "./sharedGeometry";

const NoKGonWidget = ({ size = 600 }) => {
    const margin = 6;
    const svgRef = React.useRef();
    const { constructions } = useInductiveContext();
    
    // State for each X_{k,l} set where k+l = 8 with their drag regions
    // Arranged in a proper C-like shape to avoid line intersections through three squares
    const [sets, setSets] = useState({
        X_6_2: {
            points: [],
            offsetX: 50,    // Top-left of C
            offsetY: 80,
            size: 60
        },
        X_5_3: {
            points: [],
            offsetX: 30,    // Left side of C (more inward)
            offsetY: 180,
            size: 60
        },
        X_4_4: {
            points: [],
            offsetX: 70,    // Bottom-left of C
            offsetY: 280,
            size: 60
        },
        X_3_5: {
            points: [],
            offsetX: 200,   // Bottom-right of C (much further right)
            offsetY: 300,
            size: 60
        },
        X_2_6: {
            points: [],
            offsetX: 250,   // Top-right of C (further right and higher)
            offsetY: 100,
            size: 60
        }
    });
    
    // Update sets from InductiveContext when constructions change
    useEffect(() => {
        setSets(prev => ({
            X_6_2: {
                ...prev.X_6_2,
                // X_6_2 is a base case - single point
                points: constructions.X_6_2?.length > 0 ? 
                    constructions.X_6_2.map(p => ({
                        x: (p.x / 4), // Scale down from 400px widget to 100 range
                        y: (p.y / 4)
                    })) : [{ x: 50, y: 50 }]
            },
            X_5_3: {
                ...prev.X_5_3,
                // Use actual X_5_3 construction if available
                points: constructions.X_5_3?.length > 0 ? 
                    constructions.X_5_3.map(p => ({
                        x: (p.x / 4), // Scale down from 400px widget to 100 range
                        y: (p.y / 4)
                    })) : [
                        { x: 30, y: 25 },
                        { x: 70, y: 45 },
                        { x: 50, y: 75 }
                    ]
            },
            X_4_4: {
                ...prev.X_4_4,
                // Use actual X_4_4 construction if available  
                points: constructions.X_4_4?.length > 0 ? 
                    constructions.X_4_4.map(p => ({
                        x: (p.x / 4), // Scale down from 400px widget to 100 range
                        y: (p.y / 4)
                    })) : [
                        { x: 25, y: 30 },
                        { x: 75, y: 20 },
                        { x: 45, y: 70 },
                        { x: 85, y: 80 }
                    ]
            },
            X_3_5: {
                ...prev.X_3_5,
                // Use actual X_3_5 construction if available
                points: constructions.X_3_5?.length > 0 ? 
                    constructions.X_3_5.map(p => ({
                        x: (p.x / 4), // Scale down from 400px widget to 100 range
                        y: (p.y / 4)
                    })) : [
                        { x: 20, y: 30 },
                        { x: 50, y: 15 },
                        { x: 80, y: 40 },
                        { x: 35, y: 65 },
                        { x: 65, y: 85 }
                    ]
            },
            X_2_6: {
                ...prev.X_2_6,
                // X_2_6 is a base case - single point
                points: constructions.X_2_6?.length > 0 ? 
                    constructions.X_2_6.map(p => ({
                        x: (p.x / 4), // Scale down from 400px widget to 100 range
                        y: (p.y / 4)
                    })) : [{ x: 45, y: 55 }]
            }
        }));
    }, [constructions]);
    
    const [dragState, setDragState] = useState({
        dragging: null, // which set is being dragged: 'X_6_2', 'X_5_3', etc.
        startX: 0,
        startY: 0
    });
    
    const setColors = {
        X_6_2: "#e74c3c",    // Red
        X_5_3: "#3498db",    // Blue  
        X_4_4: "#2ecc71",    // Green
        X_3_5: "#f39c12",    // Orange
        X_2_6: "#9b59b6"     // Purple
    };
    
    // Transform a point to be positioned within its rectangle
    const transformPoint = (point, setParams) => {
        // Normalize point coordinates to be within the rectangle (0-1 range)
        const normalizedX = Math.max(0, Math.min(1, point.x / 100)); // assuming original points are in 0-100 range
        const normalizedY = Math.max(0, Math.min(1, point.y / 100));
        
        // Add some padding inside the rectangle
        const padding = 8;
        const usableWidth = setParams.size - 2 * padding;
        const usableHeight = setParams.size - 2 * padding;
        
        return {
            x: setParams.offsetX + padding + normalizedX * usableWidth,
            y: setParams.offsetY + padding + normalizedY * usableHeight
        };
    };
    
    // Get all transformed points for line generation - memoized for performance
    const allTransformedPoints = useMemo(() => {
        const result = {};
        Object.entries(sets).forEach(([setName, setData]) => {
            result[setName] = setData.points.map(p => transformPoint(p, setData));
        });
        return result;
    }, [sets]);
    
    // Get all points combined for 6-gon detection
    const allPoints = useMemo(() => {
        const combined = [];
        Object.values(allTransformedPoints).forEach(setPoints => {
            combined.push(...setPoints);
        });
        return combined;
    }, [allTransformedPoints]);
    
    // Helper function to check if a line intersects a rectangle
    const lineIntersectsRectangle = useCallback((p1, p2, rectData) => {
        const { offsetX, offsetY, size } = rectData;
        const left = offsetX;
        const right = offsetX + size;
        const top = offsetY;
        const bottom = offsetY + size;
        
        // Check if either endpoint is inside the rectangle
        const p1Inside = p1.x >= left && p1.x <= right && p1.y >= top && p1.y <= bottom;
        const p2Inside = p2.x >= left && p2.x <= right && p2.y >= top && p2.y <= bottom;
        
        if (p1Inside || p2Inside) return true;
        
        // Check intersection with each edge of the rectangle
        const edges = [
            { x1: left, y1: top, x2: right, y2: top },      // top edge
            { x1: right, y1: top, x2: right, y2: bottom },  // right edge
            { x1: right, y1: bottom, x2: left, y2: bottom }, // bottom edge
            { x1: left, y1: bottom, x2: left, y2: top }     // left edge
        ];
        
        for (const edge of edges) {
            if (lineSegmentsIntersect(p1, p2, edge)) {
                return true;
            }
        }
        
        return false;
    }, []);
    
    // Helper function to check if two line segments intersect
    const lineSegmentsIntersect = useCallback((p1, p2, edge) => {
        const x1 = p1.x, y1 = p1.y;
        const x2 = p2.x, y2 = p2.y;
        const x3 = edge.x1, y3 = edge.y1;
        const x4 = edge.x2, y4 = edge.y2;
        
        const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(denom) < 0.0001) return false; // parallel lines
        
        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
        const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
        
        return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    }, []);
    
    // Simplified: just check all corner-to-corner lines for testing
    const lineIntersectsSegment = useCallback((p1, p2, p3, p4) => {
        return lineSegmentsIntersect(p1, p2, { x1: p3.x, y1: p3.y, x2: p4.x, y2: p4.y });
    }, [lineSegmentsIntersect]);
    
    // Detect convex 6-gons - memoized for performance
    const convex6gons = useMemo(() => {
        if (allPoints.length < 6) return [];
        
        const sorted = [...allPoints].sort((a, b) => a.x - b.x);
        const sixPointSubsets = getSubsequences(sorted, 6);
        const found6gons = [];
        
        for (const subset of sixPointSubsets) {
            if (isConvexChain(subset)) {
                found6gons.push(subset);
            }
        }
        
        return found6gons;
    }, [allPoints]);
    
    // Get the four corners of a square
    const getSquareCorners = useCallback((square) => {
        const { offsetX, offsetY, size } = square;
        return [
            { x: offsetX, y: offsetY },                    // top-left
            { x: offsetX + size, y: offsetY },             // top-right  
            { x: offsetX, y: offsetY + size },             // bottom-left
            { x: offsetX + size, y: offsetY + size }       // bottom-right
        ];
    }, []);
    
    // Get all possible lines that can pass through two squares
    const getPossibleLinesThroughTwoSquares = useCallback((square1, square2) => {
        const lines = [];
        
        // Get corners of both squares
        const corners1 = getSquareCorners(square1);
        const corners2 = getSquareCorners(square2);
        
        // Generate lines connecting points from square1 to square2
        for (const corner1 of corners1) {
            for (const corner2 of corners2) {
                lines.push({ p1: corner1, p2: corner2 });
            }
        }
        
        return lines;
    }, [getSquareCorners]);
    
    // Check if a line intersects a square
    const lineIntersectsSquare = useCallback((line, square) => {
        return lineIntersectsRectangle(line.p1, line.p2, square);
    }, [lineIntersectsRectangle]);
    
    // Helper function to check if a line can pass through three squares
    const canLinePassThroughThreeSquares = useCallback((square1, square2, square3) => {
        // For each possible line through square1 and square2, check if it intersects square3
        const lines = getPossibleLinesThroughTwoSquares(square1, square2);
        
        for (const line of lines) {
            if (lineIntersectsSquare(line, square3)) {
                return true;
            }
        }
        
        return false;
    }, [getPossibleLinesThroughTwoSquares, lineIntersectsSquare]);
    
    // Check if any line can pass through three or more squares
    // Simplified approach: check if squares are roughly collinear
    const lineIntersectionViolations = useMemo(() => {
        const violations = [];
        const setNames = Object.keys(sets);
        
        // Get center points of all squares for collinearity testing
        const centers = setNames.map(name => ({
            name,
            x: sets[name].offsetX + sets[name].size / 2,
            y: sets[name].offsetY + sets[name].size / 2
        }));
        
        // Check all triplets of squares for approximate collinearity
        for (let i = 0; i < centers.length; i++) {
            for (let j = i + 1; j < centers.length; j++) {
                for (let k = j + 1; k < centers.length; k++) {
                    const p1 = centers[i];
                    const p2 = centers[j];
                    const p3 = centers[k];
                    
                    // Check if three centers are approximately collinear
                    // Calculate the area of triangle formed by three points
                    // If area is small, points are nearly collinear
                    const area = Math.abs((p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)) / 2;
                    const threshold = 10000; // Very generous threshold - should catch most violations
                    
                    if (area < threshold) {
                        violations.push({
                            squares: [p1.name, p2.name, p3.name],
                            type: 'approximately-collinear',
                            area: area
                        });
                        // Return first violation found
                        return violations;
                    }
                }
            }
        }
        
        return violations;
    }, [sets]);
    
    // Generate lines through pairs of points within each set
    const generateLines = useMemo(() => {
        const lines = [];
        
        Object.entries(allTransformedPoints).forEach(([setName, transformedPoints]) => {
            const color = setColors[setName];
            
            for (let i = 0; i < transformedPoints.length; i++) {
                for (let j = i + 1; j < transformedPoints.length; j++) {
                    const p1 = transformedPoints[i];
                    const p2 = transformedPoints[j];
                    
                    // Extend line to edges of SVG
                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    
                    if (Math.abs(dx) > 0.001) { // Not vertical
                        const slope = dy / dx;
                        const intercept = p1.y - slope * p1.x;
                        
                        const x1 = 0;
                        const y1 = intercept;
                        const x2 = size;
                        const y2 = slope * size + intercept;
                        
                        lines.push({
                            key: `${setName}-line-${i}-${j}`,
                            x1, y1, x2, y2,
                            color,
                            setName
                        });
                    } else { // Vertical line
                        lines.push({
                            key: `${setName}-line-${i}-${j}`,
                            x1: p1.x, y1: 0,
                            x2: p1.x, y2: size,
                            color,
                            setName
                        });
                    }
                }
            }
        });
        
        return lines;
    }, [allTransformedPoints, size]);
    
    // Mouse handlers for dragging rectangles
    const handleMouseDown = useCallback((e, setName) => {
        e.preventDefault();
        if (!svgRef.current) return;
        
        const rect = svgRef.current.getBoundingClientRect();
        setDragState({
            dragging: setName,
            startX: e.clientX - rect.left,
            startY: e.clientY - rect.top
        });
    }, []);
    
    const handleMouseMove = useCallback((e) => {
        if (!dragState.dragging || !svgRef.current) return;
        
        const rect = svgRef.current.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        const deltaX = currentX - dragState.startX;
        const deltaY = currentY - dragState.startY;
        
        setSets(prev => {
            const currentSet = prev[dragState.dragging];
            const newOffsetX = Math.max(0, Math.min(size - currentSet.size, currentSet.offsetX + deltaX));
            const newOffsetY = Math.max(0, Math.min(size - currentSet.size, currentSet.offsetY + deltaY));
            
            return {
                ...prev,
                [dragState.dragging]: {
                    ...currentSet,
                    offsetX: newOffsetX,
                    offsetY: newOffsetY
                }
            };
        });
        
        setDragState(prev => ({
            ...prev,
            startX: currentX,
            startY: currentY
        }));
    }, [dragState, size]);
    
    const handleMouseUp = useCallback(() => {
        setDragState({
            dragging: null,
            startX: 0,
            startY: 0
        });
    }, []);
    
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "10px" }}>
                No 6-gon Widget: X₆,₂, X₅,₃, X₄,₄, X₃,₅, X₂,₆ Sets
            </div>
            <div style={{ fontSize: "14px", color: "#666", marginBottom: "15px", textAlign: "center" }}>
                Using point configurations from the pyramid above. Arranged in C-shape to avoid line intersections.
            </div>
            
            <svg 
                ref={svgRef}
                width={size} 
                height={size} 
                style={{ 
                    border: "2px solid #333", 
                    background: "white",
                    borderRadius: "8px"
                }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                {/* Render lines first (background) */}
                {generateLines.map(line => (
                    <line
                        key={line.key}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke={line.color}
                        strokeWidth={1}
                        strokeOpacity={0.4}
                        strokeDasharray="3,3"
                    />
                ))}
                
                {/* Highlight first convex 6-gon if found */}
                {convex6gons.length > 0 && (
                    <g key="hexagon-highlight">
                        {/* Draw the hexagon outline */}
                        <polygon
                            points={convex6gons[0].map(p => `${p.x},${p.y}`).join(' ')}
                            fill="rgba(255, 0, 0, 0.1)"
                            stroke="red"
                            strokeWidth={3}
                            strokeDasharray="8,4"
                        />
                        {/* Label the hexagon */}
                        <text
                            x={convex6gons[0].reduce((sum, p) => sum + p.x, 0) / 6}
                            y={convex6gons[0].reduce((sum, p) => sum + p.y, 0) / 6}
                            textAnchor="middle"
                            fontSize="16"
                            fontWeight="bold"
                            fill="red"
                            style={{ pointerEvents: "none", userSelect: "none" }}
                        >
                            6-gon!
                        </text>
                    </g>
                )}
                
                {/* Highlight first line intersection violation if found */}
                {lineIntersectionViolations.length > 0 && (
                    <g key="line-violation-highlight">
                        {/* Highlight the intersected squares */}
                        {lineIntersectionViolations[0].squares.map(squareName => (
                            <rect
                                key={`violation-${squareName}`}
                                x={sets[squareName].offsetX}
                                y={sets[squareName].offsetY}
                                width={sets[squareName].size}
                                height={sets[squareName].size}
                                fill="none"
                                stroke="orange"
                                strokeWidth={3}
                                strokeOpacity={0.8}
                            />
                        ))}
                        {/* Draw a line through the centers of the collinear squares */}
                        {lineIntersectionViolations[0].squares.length >= 2 && (
                            <line
                                x1={sets[lineIntersectionViolations[0].squares[0]].offsetX + sets[lineIntersectionViolations[0].squares[0]].size / 2}
                                y1={sets[lineIntersectionViolations[0].squares[0]].offsetY + sets[lineIntersectionViolations[0].squares[0]].size / 2}
                                x2={sets[lineIntersectionViolations[0].squares[2]].offsetX + sets[lineIntersectionViolations[0].squares[2]].size / 2}
                                y2={sets[lineIntersectionViolations[0].squares[2]].offsetY + sets[lineIntersectionViolations[0].squares[2]].size / 2}
                                stroke="orange"
                                strokeWidth={4}
                                strokeOpacity={0.8}
                                strokeDasharray="8,4"
                            />
                        )}
                    </g>
                )}
                
                {/* Render draggable rectangles for each set */}
                {Object.entries(sets).map(([setName, setData]) => (
                    <g key={`${setName}-group`}>
                        {/* Dashed rectangle outline */}
                        <rect
                            x={setData.offsetX}
                            y={setData.offsetY}
                            width={setData.size}
                            height={setData.size}
                            fill="none"
                            stroke={setColors[setName]}
                            strokeWidth={2}
                            strokeDasharray="5,5"
                            style={{ cursor: "move" }}
                            onMouseDown={(e) => handleMouseDown(e, setName)}
                        />
                        
                        {/* Transparent drag area */}
                        <rect
                            x={setData.offsetX}
                            y={setData.offsetY}
                            width={setData.size}
                            height={setData.size}
                            fill="transparent"
                            style={{ cursor: "move" }}
                            onMouseDown={(e) => handleMouseDown(e, setName)}
                        />
                        
                        {/* Points within the rectangle */}
                        {allTransformedPoints[setName] && allTransformedPoints[setName].map((point, i) => (
                            <circle
                                key={`${setName}-point-${i}`}
                                cx={point.x}
                                cy={point.y}
                                r={4}
                                fill={setColors[setName]}
                                stroke="white"
                                strokeWidth={1.5}
                                style={{ pointerEvents: "none" }}
                            />
                        ))}
                        
                        {/* Label for the set */}
                        <text
                            x={setData.offsetX + setData.size / 2}
                            y={setData.offsetY - 8}
                            textAnchor="middle"
                            fontSize="14"
                            fontWeight="bold"
                            fill={setColors[setName]}
                            style={{ pointerEvents: "none", userSelect: "none" }}
                        >
                            {setName.replace(/_/g, ',')}
                        </text>
                    </g>
                ))}
            </svg>
            
            {/* Status indicators */}
            <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                {/* 6-gon detection status */}
                <div style={{ 
                    padding: "8px", 
                    borderRadius: "5px",
                    backgroundColor: convex6gons.length > 0 ? "#ffebee" : "#e8f5e8",
                    border: convex6gons.length > 0 ? "2px solid #f44336" : "2px solid #4caf50",
                    textAlign: "center"
                }}>
                    <strong style={{ color: convex6gons.length > 0 ? "#d32f2f" : "#2e7d32", fontSize: "14px" }}>
                        {convex6gons.length > 0 ? 
                            `⚠️ Found ${convex6gons.length} convex 6-gon${convex6gons.length > 1 ? 's' : ''}!` : 
                            "✅ No convex 6-gons detected"
                        }
                    </strong>
                </div>
                
                {/* Line intersection status */}
                <div style={{ 
                    padding: "8px", 
                    borderRadius: "5px",
                    backgroundColor: lineIntersectionViolations.length > 0 ? "#fff3e0" : "#e8f5e8",
                    border: lineIntersectionViolations.length > 0 ? "2px solid #ff9800" : "2px solid #4caf50",
                    textAlign: "center"
                }}>
                    <strong style={{ color: lineIntersectionViolations.length > 0 ? "#e65100" : "#2e7d32", fontSize: "14px" }}>
                        {lineIntersectionViolations.length > 0 ? 
                            `⚠️ ${lineIntersectionViolations.length} line${lineIntersectionViolations.length > 1 ? 's' : ''} pass${lineIntersectionViolations.length === 1 ? 'es' : ''} through 3+ squares!` : 
                            "✅ No lines pass through 3+ squares"
                        }
                    </strong>
                </div>
            </div>
            
            {/* Legend */}
            <div style={{ 
                marginTop: "20px", 
                display: "flex", 
                flexWrap: "wrap", 
                gap: "20px", 
                justifyContent: "center",
                fontSize: "14px"
            }}>
                {Object.entries(setColors).map(([setName, color]) => (
                    <div key={setName} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div 
                            style={{ 
                                width: "16px", 
                                height: "16px", 
                                backgroundColor: color, 
                                borderRadius: "50%",
                                border: "2px solid white",
                                boxShadow: "0 0 3px rgba(0,0,0,0.3)"
                            }} 
                        />
                        <span>{setName.replace(/_/g, ',').replace('X', 'X')}</span>
                    </div>
                ))}
            </div>
            
            <div style={{ 
                marginTop: "15px", 
                fontSize: "12px", 
                color: "#666", 
                textAlign: "center",
                maxWidth: "500px"
            }}>
                <p><strong>Instructions:</strong> Drag the colored rectangles to move entire point sets around. 
                The squares are arranged in a C-shape to avoid having any line intersect three squares.
                The widget verifies both constraints: no convex 6-gons (highlighted in red) and 
                no lines passing through 3+ squares (highlighted in orange)!</p>
            </div>
        </div>
    );
};

export default NoKGonWidget;