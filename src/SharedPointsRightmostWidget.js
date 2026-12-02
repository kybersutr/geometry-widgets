import React, { useState } from "react";
import { useSharedPoints } from "./SharedPointsContext";
import { getSubsequences, isCup } from "./sharedGeometry";


const SharedPointsRightmostWidget = ({ cupSize = 4 }) => {
    const { points, setPoints, size } = useSharedPoints();
    const [dragIndex, setDragIndex] = useState(null);
    const [hoveredIdx, setHoveredIdx] = useState(null);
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

    // Find all (cupSize)-cups (concave, always turning right)
    let cups = [];
    if (points.length >= cupSize) {
        const sorted = [...points].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, cupSize);
        cups = subs.filter(isCup);
    }

    // Find all rightmost points of cups
    const rightmostIndices = new Set();
    const cupsByRightmost = {};
    cups.forEach(chain => {
        let maxX = -Infinity;
        let idx = -1;
        chain.forEach(p => {
            if (p.x > maxX) {
                maxX = p.x;
                idx = points.findIndex(q => q.x === p.x && q.y === p.y);
            }
        });
        if (idx !== -1) {
            rightmostIndices.add(idx);
            if (!cupsByRightmost[idx]) cupsByRightmost[idx] = [];
            cupsByRightmost[idx].push(chain);
        }
    });

    // On hover, pick a random cup for the hovered rightmost point
    let hoveredCup = null;
    if (hoveredIdx !== null && cupsByRightmost[hoveredIdx] && cupsByRightmost[hoveredIdx].length > 0) {
        const arr = cupsByRightmost[hoveredIdx];
        hoveredCup = arr[Math.floor(Math.random() * arr.length)];
    }

    return (
        <div style={{ display: "inline-block" }}>
            <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc" }}>
                {/* Draw hovered cup in blue */}
                {hoveredCup && (
                    <polyline
                        points={hoveredCup.map((p) => `${p.x},${p.y}`).join(" ")}
                        fill="none"
                        stroke="blue"
                        strokeWidth={4}
                        opacity={0.8}
                    />
                )}
                {/* Draw points, highlight rightmost in yellow, show cup on hover */}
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
                        onMouseEnter={() => rightmostIndices.has(i) ? setHoveredIdx(i) : null}
                        onMouseLeave={() => setHoveredIdx(null)}
                        style={{ cursor: "pointer" }}
                    />
                ))}
            </svg>
        </div>
    );
};

export default SharedPointsRightmostWidget;
