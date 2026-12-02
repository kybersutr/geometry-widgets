import React from "react";
import { useSharedPoints } from "./SharedPointsContext";
import { findLargestCup, getSubsequences, isCup } from "./sharedGeometry";

// ...existing code...


const SharedPointsLargestCupWidget = ({ cupCheckSize = 5, threshold = 4 }) => {
    const { points, setPoints, size } = useSharedPoints();
    const [dragIndex, setDragIndex] = React.useState(null);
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

    const largestCup = findLargestCup(points);
    const largestCupSize = largestCup.length;
    // Find indices in the original points array for highlighting
    const cupIndices = new Set(largestCup.map(p => points.findIndex(q => q.x === p.x && q.y === p.y)));

    // Check if there is a cup of size cupCheckSize
    let hasCup = false;
    if (points.length >= cupCheckSize) {
        const sorted = [...points].sort((a, b) => a.x - b.x);
        const subs = getSubsequences(sorted, cupCheckSize);
        hasCup = subs.some(isCup);
    }

    let bgColor = "white";
    if (hasCup) {
        bgColor = "#ffdddd"; // red
    } else if (largestCupSize <= threshold) {
        bgColor = "#ddffdd"; // green
    }

    return (
        <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc", background: bgColor }}>
            {/* Highlight largest cup */}
            {largestCup.length > 1 && (
                <polyline
                    points={largestCup.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="blue"
                    strokeWidth={4}
                    opacity={0.7}
                />
            )}
            {/* Draw points, highlight those in the largest cup */}
            {points.map((p, i) => (
                <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={6}
                    fill={cupIndices.has(i) ? "deepskyblue" : "black"}
                    stroke={cupIndices.has(i) ? "blue" : undefined}
                    strokeWidth={cupIndices.has(i) ? 2 : 0}
                    onMouseDown={() => setDragIndex(i)}
                    style={{ cursor: "pointer" }}
                />
            ))}
        </svg>
    );
};

export default SharedPointsLargestCupWidget;
