import React from "react";
import { useSharedPoints } from "./SharedPointsContext";
import { isConvexChain, getSubsequences } from "./sharedGeometry";

const SharedPointsWidget = ({ highlightCups = false, cupSize = 4 }) => {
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

    // Find all (cupSize)-cups
    let cups = [];
    if (highlightCups && points.length >= cupSize) {
        const subs = getSubsequences(points, cupSize);
        cups = subs.filter(isConvexChain);
    }

    return (
        <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc" }}>
            {/* Highlight cups */}
            {highlightCups && cups.map((chain, idx) => (
                <polyline
                    key={"cup-" + idx}
                    points={chain.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="red"
                    strokeWidth={3}
                    opacity={0.5}
                />
            ))}
            {/* Draw points */}
            {points.map((p, i) => (
                <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={6}
                    fill="black"
                    onMouseDown={() => setDragIndex(i)}
                    style={{ cursor: "pointer" }}
                />
            ))}
        </svg>
    );
};

export default SharedPointsWidget;
