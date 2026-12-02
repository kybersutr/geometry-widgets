import React, { useState, useEffect, useMemo, useCallback } from "react";
import { getSubsequences, isCup, isCap } from "./sharedGeometry";

const InductiveConstructionWidget = ({ 
    size = 400, 
    leftSet = [], 
    rightSet = [], 
    targetCupSize = 5, 
    targetCapSize = 3,
    allowEditing = false,
    onPointsChange = null
}) => {
    const margin = 6;
    const svgRef = React.useRef();
    
    // State for the two copies and their transformations
    const [leftCopy, setLeftCopy] = useState({
        points: leftSet,
        offsetX: 40,
        offsetY: 220,
        scale: 0.2
    });
    
    const [rightCopy, setRightCopy] = useState({
        points: rightSet,
        offsetX: 200,
        offsetY: 40,
        scale: 0.2
    });
    
    const [dragState, setDragState] = useState({
        dragging: null, // 'left', 'right', 'leftPoint', 'rightPoint'
        pointIndex: -1,
        startX: 0,
        startY: 0
    });
    
    // Update copies when input sets change
    useEffect(() => {
        setLeftCopy(prev => ({ ...prev, points: leftSet }));
    }, [leftSet]);
    
    useEffect(() => {
        setRightCopy(prev => ({ ...prev, points: rightSet }));
    }, [rightSet]);
    
    // Transform a point according to copy parameters
    const transformPoint = (point, copyParams) => ({
        x: copyParams.offsetX + point.x * copyParams.scale,
        y: copyParams.offsetY + point.y * copyParams.scale
    });
    
    // Auto-construct when we have input sets but no output yet
    useEffect(() => {
        if (leftSet.length > 0 && rightSet.length > 0 && onPointsChange) {
            // Perform default construction by combining transformed points
            const leftTransformed = leftSet.map(p => transformPoint(p, leftCopy));
            const rightTransformed = rightSet.map(p => transformPoint(p, rightCopy));
            const combined = [...leftTransformed, ...rightTransformed];
            
            // Only update if we don't have points yet (avoid infinite loops)
            if (combined.length > 0) {
                onPointsChange(combined);
            }
        }
    }, [leftSet, rightSet, onPointsChange, leftCopy, rightCopy]);
    
    // Get all transformed points - memoized for performance
    const allPoints = useMemo(() => {
        const leftTransformed = leftCopy.points.map(p => transformPoint(p, leftCopy));
        const rightTransformed = rightCopy.points.map(p => transformPoint(p, rightCopy));
        return [...leftTransformed, ...rightTransformed];
    }, [leftCopy.points, leftCopy.offsetX, leftCopy.offsetY, leftCopy.scale, 
        rightCopy.points, rightCopy.offsetX, rightCopy.offsetY, rightCopy.scale]);

    // Check if current configuration violates cup/cap constraints - memoized
    const constraints = useMemo(() => {
        if (allPoints.length < Math.max(targetCupSize, targetCapSize)) return { valid: true, violations: [] };
        
        const violations = [];
        const sorted = [...allPoints].sort((a, b) => a.x - b.x);
        
        // Check for forbidden cups
        if (allPoints.length >= targetCupSize) {
            const cupSubs = getSubsequences(sorted, targetCupSize);
            const cups = cupSubs.filter(isCup);
            if (cups.length > 0) {
                violations.push(`Found ${targetCupSize}-cup`);
            }
        }
        
        // Check for forbidden caps
        if (allPoints.length >= targetCapSize) {
            const capSubs = getSubsequences(sorted, targetCapSize);
            const caps = capSubs.filter(isCap);
            if (caps.length > 0) {
                violations.push(`Found ${targetCapSize}-cap`);
            }
        }
        
        return { valid: violations.length === 0, violations };
    }, [allPoints, targetCupSize, targetCapSize]);    // Check geometric constraint: Both directions must be satisfied - memoized
    const geometricValid = useMemo(() => {
        const leftTransformed = leftCopy.points.map(p => transformPoint(p, leftCopy));
        const rightTransformed = rightCopy.points.map(p => transformPoint(p, rightCopy));
        
        if (leftTransformed.length < 2 && rightTransformed.length < 2) return true;
        
        // Constraint 1: Red points must be above all lines through pairs of blue points
        if (leftTransformed.length >= 2) {
            for (let i = 0; i < leftTransformed.length; i++) {
                for (let j = i + 1; j < leftTransformed.length; j++) {
                    const p1 = leftTransformed[i];
                    const p2 = leftTransformed[j];
                    
                    // Skip vertical lines to avoid division by zero
                    if (Math.abs(p2.x - p1.x) < 0.001) continue;
                    
                    // Check if any red point is below this blue line
                    for (const rp of rightTransformed) {
                        const slope = (p2.y - p1.y) / (p2.x - p1.x);
                        const expectedY = slope * (rp.x - p1.x) + p1.y;
                        if (rp.y >= expectedY - 5) { // 5px tolerance
                            return false;
                        }
                    }
                }
            }
        }
        
        // Constraint 2: Blue points must be below all lines through pairs of red points
        if (rightTransformed.length >= 2) {
            for (let i = 0; i < rightTransformed.length; i++) {
                for (let j = i + 1; j < rightTransformed.length; j++) {
                    const p1 = rightTransformed[i];
                    const p2 = rightTransformed[j];
                    
                    // Skip vertical lines to avoid division by zero
                    if (Math.abs(p2.x - p1.x) < 0.001) continue;
                    
                    // Check if any blue point is above this red line (should be below)
                    for (const bp of leftTransformed) {
                        const slope = (p2.y - p1.y) / (p2.x - p1.x);
                        const expectedY = slope * (bp.x - p1.x) + p1.y;
                        if (bp.y <= expectedY + 5) { // 5px tolerance - blue point should be below red line
                            return false;
                        }
                    }
                }
            }
        }
        
        return true;
    }, [leftCopy.points, leftCopy.offsetX, leftCopy.offsetY, leftCopy.scale,
        rightCopy.points, rightCopy.offsetX, rightCopy.offsetY, rightCopy.scale]);
    
    // Mouse handlers for dragging - memoized for performance
    const handleMouseDown = useCallback((e, type, pointIndex = -1) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = svgRef.current.getBoundingClientRect();
        setDragState({
            dragging: type,
            pointIndex,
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
        
        if (dragState.dragging === 'left') {
            const rectSize = size * leftCopy.scale;
            setLeftCopy(prev => ({
                ...prev,
                offsetX: Math.max(0, Math.min(size - rectSize, prev.offsetX + deltaX)),
                offsetY: Math.max(0, Math.min(size - rectSize, prev.offsetY + deltaY))
            }));
        } else if (dragState.dragging === 'right') {
            const rectSize = size * rightCopy.scale;
            setRightCopy(prev => ({
                ...prev,
                offsetX: Math.max(0, Math.min(size - rectSize, prev.offsetX + deltaX)),
                offsetY: Math.max(0, Math.min(size - rectSize, prev.offsetY + deltaY))
            }));
        }
        
        setDragState(prev => ({ ...prev, startX: currentX, startY: currentY }));
    }, [dragState.dragging, dragState.startX, dragState.startY, size, leftCopy.scale, rightCopy.scale]);

    const handleMouseUp = useCallback(() => {
        setDragState({ dragging: null, pointIndex: -1, startX: 0, startY: 0 });
        
        // Notify parent of changes if callback provided
        if (onPointsChange) {
            onPointsChange(allPoints);
        }
    }, [onPointsChange, allPoints]);    return (
        <div>
            <svg 
                ref={svgRef}
                width={size} 
                height={size} 
                style={{ 
                    border: "1px solid #ccc", 
                    background: constraints.valid && geometricValid ? "#ddffdd" : "#ffdddd"
                }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                {/* Left copy points */}
                {leftCopy.points.map((point, i) => {
                    const transformed = transformPoint(point, leftCopy);
                    return (
                        <circle
                            key={`left-${i}`}
                            cx={transformed.x}
                            cy={transformed.y}
                            r={4}
                            fill="blue"
                            stroke="darkblue"
                            strokeWidth={1}
                            style={{ cursor: "move" }}
                            onMouseDown={(e) => handleMouseDown(e, 'left')}
                        />
                    );
                })}
                
                {/* Right copy points */}
                {rightCopy.points.map((point, i) => {
                    const transformed = transformPoint(point, rightCopy);
                    return (
                        <circle
                            key={`right-${i}`}
                            cx={transformed.x}
                            cy={transformed.y}
                            r={4}
                            fill="red"
                            stroke="darkred"
                            strokeWidth={1}
                            style={{ cursor: "move" }}
                            onMouseDown={(e) => handleMouseDown(e, 'right')}
                        />
                    );
                })}
                
                {/* Visual indicators for copy boundaries */}
                <rect
                    x={leftCopy.offsetX}
                    y={leftCopy.offsetY}
                    width={size * leftCopy.scale}
                    height={size * leftCopy.scale}
                    fill="none"
                    stroke="blue"
                    strokeWidth={1}
                    strokeDasharray="3,3"
                    style={{ cursor: "move" }}
                    onMouseDown={(e) => handleMouseDown(e, 'left')}
                />
                
                {/* Transparent drag area for left copy */}
                <rect
                    x={leftCopy.offsetX}
                    y={leftCopy.offsetY}
                    width={size * leftCopy.scale}
                    height={size * leftCopy.scale}
                    fill="transparent"
                    style={{ cursor: "move" }}
                    onMouseDown={(e) => handleMouseDown(e, 'left')}
                />
                
                <rect
                    x={rightCopy.offsetX}
                    y={rightCopy.offsetY}
                    width={size * rightCopy.scale}
                    height={size * rightCopy.scale}
                    fill="none"
                    stroke="red"
                    strokeWidth={1}
                    strokeDasharray="3,3"
                    style={{ cursor: "move" }}
                    onMouseDown={(e) => handleMouseDown(e, 'right')}
                />
                
                {/* Transparent drag area for right copy */}
                <rect
                    x={rightCopy.offsetX}
                    y={rightCopy.offsetY}
                    width={size * rightCopy.scale}
                    height={size * rightCopy.scale}
                    fill="transparent"
                    style={{ cursor: "move" }}
                    onMouseDown={(e) => handleMouseDown(e, 'right')}
                />
                
                {/* Lines through pairs of blue points */}
                {(() => {
                    const leftTransformed = leftCopy.points.map(p => transformPoint(p, leftCopy));
                    const lines = [];
                    
                    for (let i = 0; i < leftTransformed.length; i++) {
                        for (let j = i + 1; j < leftTransformed.length; j++) {
                            const p1 = leftTransformed[i];
                            const p2 = leftTransformed[j];
                            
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
                                
                                lines.push(
                                    <line
                                        key={`blue-line-${i}-${j}`}
                                        x1={x1}
                                        y1={y1}
                                        x2={x2}
                                        y2={y2}
                                        stroke="blue"
                                        strokeWidth={1}
                                        strokeOpacity={0.3}
                                        strokeDasharray="2,2"
                                    />
                                );
                            } else { // Vertical line
                                lines.push(
                                    <line
                                        key={`blue-line-${i}-${j}`}
                                        x1={p1.x}
                                        y1={0}
                                        x2={p1.x}
                                        y2={size}
                                        stroke="blue"
                                        strokeWidth={1}
                                        strokeOpacity={0.3}
                                        strokeDasharray="2,2"
                                    />
                                );
                            }
                        }
                    }
                    return lines;
                })()}
                
                {/* Lines through pairs of red points */}
                {(() => {
                    const rightTransformed = rightCopy.points.map(p => transformPoint(p, rightCopy));
                    const lines = [];
                    
                    for (let i = 0; i < rightTransformed.length; i++) {
                        for (let j = i + 1; j < rightTransformed.length; j++) {
                            const p1 = rightTransformed[i];
                            const p2 = rightTransformed[j];
                            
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
                                
                                lines.push(
                                    <line
                                        key={`red-line-${i}-${j}`}
                                        x1={x1}
                                        y1={y1}
                                        x2={x2}
                                        y2={y2}
                                        stroke="red"
                                        strokeWidth={1}
                                        strokeOpacity={0.3}
                                        strokeDasharray="2,2"
                                    />
                                );
                            } else { // Vertical line
                                lines.push(
                                    <line
                                        key={`red-line-${i}-${j}`}
                                        x1={p1.x}
                                        y1={0}
                                        x2={p1.x}
                                        y2={size}
                                        stroke="red"
                                        strokeWidth={1}
                                        strokeOpacity={0.3}
                                        strokeDasharray="2,2"
                                    />
                                );
                            }
                        }
                    }
                    return lines;
                })()}
            </svg>
        </div>
    );
};

export default InductiveConstructionWidget;