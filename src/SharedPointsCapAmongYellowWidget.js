import React, { useState } from "react";
import { useSharedPoints } from "./SharedPointsContext";
import { getSubsequences, isCap, isCup } from "./sharedGeometry";

const SharedPointsCapAmongYellowWidget = ({ capSize = 3, cupSize = 4, capIndex = 0 }) => {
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

    // Find all rightmost points of (cupSize)-cups (consistent with SharedPointsRightmostWidget)
    const rightmostIndices = new Set();
    if (points.length >= cupSize) {
        const sorted = [...points].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, cupSize);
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

    // Get yellow points
    const yellowPoints = points.filter((_, i) => rightmostIndices.has(i));

    // Find all (capSize)-caps among yellow points, pick one at random
    let caps = [];
    if (yellowPoints.length >= capSize) {
        const sorted = [...yellowPoints].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, capSize);
        caps = subs.filter(isCap);
    }
    const cap = caps.length > 0 ? caps[capIndex % caps.length] : null;

    return (
        <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc" }}>
            {/* Draw cap among yellow points in red */}
            {cap && (
                <polyline
                    points={cap.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="red"
                    strokeWidth={4}
                    opacity={0.8}
                />
            )}
            {/* Draw points, highlight yellow */}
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
    );
};

export default SharedPointsCapAmongYellowWidget;
