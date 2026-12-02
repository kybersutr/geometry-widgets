// // ConvexConcaveSequence.js
// import React, { useEffect, useRef, useState } from "react";

// function orientation(p, q, r) {
//     return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
// }

// function isConvexChain(chain) {
//     for (let i = 0; i < chain.length - 2; i++) {
//         if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
//     }
//     return true;
// }

// function isConcaveChain(chain) {
//     for (let i = 0; i < chain.length - 2; i++) {
//         if (orientation(chain[i], chain[i + 1], chain[i + 2]) >= 0) return false;
//     }
//     return true;
// }

// function getOrderedSubsequences(points) {
//     const n = points.length;
//     const result = [];

//     const dfs = (start, path) => {
//         if (path.length >= 3) result.push([...path]);
//         for (let i = start + 1; i < n; i++) {
//             dfs(i, [...path, points[i]]);
//         }
//     };

//     for (let i = 0; i < n; i++) {
//         dfs(i, [points[i]]);
//     }

//     return result;
// }

// const ConvexConcaveSequence = ({ numPoints = 9, size = 300, cupLength = 5, capLength = 5, points, setPoints }) => {
//     const [dragIndex, setDragIndex] = useState(null);
//     const svgRef = useRef();

//     useEffect(() => {
//         if (!points || points.length === 0) {
//             setPoints(
//                 Array.from({ length: numPoints }, () => ({
//                     x: Math.random() * size,
//                     y: Math.random() * size,
//                 }))
//             );
//         }
//     }, [numPoints, size, points, setPoints]);

//     useEffect(() => {
//         const handleMouseMove = (e) => {
//             if (dragIndex === null) return;
//             const rect = svgRef.current.getBoundingClientRect();
//             const x = Math.min(Math.max(e.clientX - rect.left, 0), size);
//             const y = Math.min(Math.max(e.clientY - rect.top, 0), size);
//             setPoints((prev) => {
//                 const updated = [...prev];
//                 updated[dragIndex] = { x, y };
//                 return updated;
//             });
//         };
//         const handleMouseUp = () => setDragIndex(null);
//         document.addEventListener("mousemove", handleMouseMove);
//         document.addEventListener("mouseup", handleMouseUp);
//         return () => {
//             document.removeEventListener("mousemove", handleMouseMove);
//             document.removeEventListener("mouseup", handleMouseUp);
//         };
//     }, [dragIndex, setPoints, size]);

//     const sortedPoints = [...points].sort((a, b) => a.x - b.x);
//     const subs = getOrderedSubsequences(sortedPoints);

//     let longestConvex = [];
//     let longestConcave = [];

//     for (const chain of subs) {
//         if (isConvexChain(chain) && chain.length > longestConvex.length) longestConvex = chain;
//         if (isConcaveChain(chain) && chain.length > longestConcave.length) longestConcave = chain;
//     }

//     const convexSet = new Set(longestConvex.map(p => `${p.x},${p.y}`));
//     const concaveSet = new Set(longestConcave.map(p => `${p.x},${p.y}`));

//     return (
//         <svg ref={svgRef} width={size} height={size} style={{ border: "1px solid black", background: "#fff" }}>
//             {points.map((p, i) => (
//                 <circle
//                     key={i}
//                     cx={p.x}
//                     cy={p.y}
//                     r={7}
//                     fill={
//                         convexSet.has(`${p.x},${p.y}`) && concaveSet.has(`${p.x},${p.y}`) ? "purple" :
//                         convexSet.has(`${p.x},${p.y}`) ? "red" :
//                         concaveSet.has(`${p.x},${p.y}`) ? "blue" : "black"
//                     }
//                     onMouseDown={() => setDragIndex(i)}
//                     style={{ cursor: "pointer" }}
//                 />
//             ))}
//         </svg>
//     );
// };

// export default ConvexConcaveSequence;


import React, { useState, useEffect, useRef } from "react";

// Orientation via cross product
function orientation(p, q, r) {
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
}

function isConvexChain(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
    }
    return true;
}

function isConcaveChain(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) >= 0) return false;
    }
    return true;
}

function getOrderedSubsequences(points) {
    const n = points.length;
    const result = [];

    const dfs = (start, path) => {
        if (path.length >= 3) result.push([...path]);
        for (let i = start + 1; i < n; i++) {
            dfs(i, [...path, points[i]]);
        }
    };

    for (let i = 0; i < n; i++) {
        dfs(i, [points[i]]);
    }

    return result;
}

const ConvexConcaveSequence = ({ numPoints = 9, size = 300, cupLength = 5, capLength = 5 }) => {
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
            const svg = svgRef.current;
            const rect = svg.getBoundingClientRect();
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

    const sortedPoints = [...points].sort((a, b) => a.x - b.x);
    const subs = getOrderedSubsequences(sortedPoints);

    let longestConvex = [];
    let longestConcave = [];

    for (const chain of subs) {
        if (isConvexChain(chain) && chain.length > longestConvex.length) {
            longestConvex = chain;
        }
        if (isConcaveChain(chain) && chain.length > longestConcave.length) {
            longestConcave = chain;
        }
        if (isConvexChain(chain) && chain.length === longestConvex.length && sortedPoints.indexOf(chain[chain.length-1]) > sortedPoints.indexOf(longestConvex[longestConvex.length-1])){
            longestConvex = chain;
        }
        if (isConcaveChain(chain) && chain.length === longestConcave.length && sortedPoints.indexOf(chain[chain.length-1]) > sortedPoints.indexOf(longestConcave[longestConcave.length-1])){
            longestConcave = chain;
        }
    }

    const noCupNorCap = longestConvex.length < cupLength && longestConcave.length < capLength;

    const convexSet = new Set(longestConvex.map((p) => `${p.x},${p.y}`));
    const concaveSet = new Set(longestConcave.map((p) => `${p.x},${p.y}`));

    const getColor = (p) => {
        const key = `${p.x},${p.y}`;
        const inConvex = convexSet.has(key);
        const inConcave = concaveSet.has(key);
        if (inConvex && inConcave) return "purple";
        if (inConvex) return "red";
        if (inConcave) return "blue";
        return "black";
    };

    const edgeKey = (p1, p2) => `${p1.x},${p1.y}-${p2.x},${p2.y}`;
    const edgesConvex = new Set();
    const edgesConcave = new Set();

    for (let i = 0; i < longestConvex.length - 1; i++) {
        edgesConvex.add(edgeKey(longestConvex[i], longestConvex[i + 1]));
    }
    for (let i = 0; i < longestConcave.length - 1; i++) {
        edgesConcave.add(edgeKey(longestConcave[i], longestConcave[i + 1]));
    }

    const getEdgeColor = (p1, p2) => {
        const key = edgeKey(p1, p2);
        const inConvex = edgesConvex.has(key);
        const inConcave = edgesConcave.has(key);
        if (inConvex && inConcave) return "violet";
        if (inConvex) return "#ffaaaa"; // light red
        if (inConcave) return "#aaaaff"; // light blue
        return null;
    };

    return (
        <svg
            ref={svgRef}
            width={size}
            height={size}
            style={{
                border: "1px solid black",
                backgroundColor: noCupNorCap ? "#ccffcc" : "white" // light green if no cup/cap
            }}
        >
            {[...new Set([
                ...longestConvex.map((_, i) =>
                    i < longestConvex.length - 1
                        ? `${longestConvex[i].x},${longestConvex[i].y}-${longestConvex[i + 1].x},${longestConvex[i + 1].y}`
                        : null
                ),
                ...longestConcave.map((_, i) =>
                    i < longestConcave.length - 1
                        ? `${longestConcave[i].x},${longestConcave[i].y}-${longestConcave[i + 1].x},${longestConcave[i + 1].y}`
                        : null
                ),
            ].filter(Boolean))].map((key, i) => {
                const [p1Str, p2Str] = key.split("-");
                const [x1, y1] = p1Str.split(",").map(Number);
                const [x2, y2] = p2Str.split(",").map(Number);

                const color = getEdgeColor({ x: x1, y: y1 }, { x: x2, y: y2 });
                if (!color) return null;

                return (
                    <line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={3}
                    />
                );
            })}

            {/* Points */}
            {points.map((p, i) => (
                <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={7}
                    fill={getColor(p)}
                    onMouseDown={() => setDragIndex(i)}
                    style={{ cursor: "pointer" }}
                />
            ))}
        </svg>
    );
};

export default ConvexConcaveSequence;
