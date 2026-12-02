// ConvexConcaveWidget.js
import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";

// Cross product orientation
function orientation(p, q, r) {
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
}

function isConvexChain(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
    }
    return true;
}

function getSubsequences(points, k) {
    const res = [];
    const n = points.length;
    const dfs = (start, path) => {
        if (path.length === k) {
            res.push([...path]);
            return;
        }
        for (let i = start; i < n; i++) dfs(i + 1, [...path, points[i]]);
    };
    dfs(0, []);
    return res;
}

const ConvexConcaveWidget = forwardRef(({ numPoints = 9, size = 300 }, ref) => {
    const [points, setPoints] = useState([]);
    const [dragIndex, setDragIndex] = useState(null);
    const svgRef = useRef();

    useEffect(() => {
        setPoints(
            Array.from({ length: numPoints }, () => ({
                x: Math.random() * size,
                y: Math.random() * size,
            }))
        );
    }, [numPoints, size]);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (dragIndex === null) return;
            const rect = svgRef.current.getBoundingClientRect();
            const x = Math.min(Math.max(e.clientX - rect.left, 0), size);
            const y = Math.min(Math.max(e.clientY - rect.top, 0), size);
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
    }, [dragIndex, size]);

    useImperativeHandle(ref, () => ({
        getPoints: () => points,
    }));

    return (
        <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid #ccc" }}>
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
});

export default ConvexConcaveWidget;