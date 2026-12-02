// SuperWidget.js
import React from "react";
import Draggable from "react-draggable";
import { Rnd } from "react-rnd";

function orientation(p, q, r) {
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
}

function isConvex(chain) {
    if (chain.length < 3) return false;
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
    }
    return true;
}

function getAllSubsequences(points, length = 5) {
    const res = [];
    const dfs = (start, path) => {
        if (path.length === length) {
            res.push([...path]);
            return;
        }
        for (let i = start + 1; i < points.length; i++) {
            dfs(i, [...path, points[i]]);
        }
    };
    for (let i = 0; i < points.length; i++) {
        dfs(i, [points[i]]);
    }
    return res;
}

const SuperWidget = ({ sources, width = 800, height = 600 }) => {
    const allPoints = sources.flat();
    const subsequences = getAllSubsequences(allPoints, 5);
    const convex5 = subsequences.find(seq => isConvex(seq));

    return (
        <div style={{ position: "relative", width, height, border: "2px solid black" }}>
            {sources.map((points, index) => (
                <Rnd
                    key={index}
                    default={{ x: 20 + index * 220, y: 20, width: 200, height: 200 }}
                    bounds="parent"
                >
                    <svg width="100%" height="100%" style={{ border: "1px solid gray" }}>
                        {points.map((p, i) => (
                            <circle key={i} cx={p.x / 1.5} cy={p.y / 1.5} r={4} fill="black" />
                        ))}
                    </svg>
                </Rnd>
            ))}
            <svg style={{ position: "absolute", top: 0, left: 0 }} width={width} height={height}>
                {convex5 && (
                    <>
                        <polygon
                            points={convex5.map(p => `${p.x},${p.y}`).join(" ")}
                            fill="rgba(255, 165, 0, 0.2)"
                            stroke="orange"
                            strokeWidth={2}
                        />
                        {convex5.map((p, i) => (
                            <circle key={i} cx={p.x} cy={p.y} r={5} fill="orange" />
                        ))}
                    </>
                )}
            </svg>
        </div>
    );
};

export default SuperWidget;
// // SuperWidget.js
// import React, { useRef, useState, useEffect } from "react";
// import ConvexConcaveWidget from "./ConvexConcaveWidget";
// import Draggable from "react-draggable";
// import { Rnd } from "react-rnd";

// function isConvex(polygon) {
//     if (polygon.length < 3) return false;
//     for (let i = 0; i < polygon.length; i++) {
//         const a = polygon[i];
//         const b = polygon[(i + 1) % polygon.length];
//         const c = polygon[(i + 2) % polygon.length];
//         if (orientation(a, b, c) <= 0) return false;
//     }
//     return true;
// }

// function orientation(p, q, r) {
//     return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
// }

// function SuperWidget() {
//     const widgetRefs = [useRef(), useRef(), useRef()];
//     const [largestPentagon, setLargestPentagon] = useState([]);

//     const [layouts, setLayouts] = useState([
//         { x: 10, y: 10, width: 200, height: 200 },
//         { x: 220, y: 10, width: 200, height: 200 },
//         { x: 430, y: 10, width: 200, height: 200 },
//     ]);

//     useEffect(() => {
//         const interval = setInterval(() => {
//             const allPoints = widgetRefs.flatMap(ref => ref.current?.getPoints() || []);
//             const subsets = getSubsequences(allPoints, 5);
//             let best = [];
//             for (const subset of subsets) {
//                 if (isConvex(subset)) best = subset;
//             }
//             setLargestPentagon(best);
//         }, 500);
//         return () => clearInterval(interval);
//     }, []);

//     return (
//         <div style={{ position: "relative", width: 1000, height: 600, border: "1px solid black" }}>
//             {layouts.map((layout, i) => (
//                 <Rnd
//                     key={i}
//                     size={{ width: layout.width, height: layout.height }}
//                     position={{ x: layout.x, y: layout.y }}
//                     onDragStop={(e, d) => {
//                         const newLayouts = [...layouts];
//                         newLayouts[i].x = d.x;
//                         newLayouts[i].y = d.y;
//                         setLayouts(newLayouts);
//                     }}
//                     onResizeStop={(e, direction, ref, delta, position) => {
//                         const newLayouts = [...layouts];
//                         newLayouts[i] = {
//                             x: position.x,
//                             y: position.y,
//                             width: parseInt(ref.style.width),
//                             height: parseInt(ref.style.height),
//                         };
//                         setLayouts(newLayouts);
//                     }}
//                 >
//                     <ConvexConcaveWidget ref={widgetRefs[i]} numPoints={8} size={layouts[i].width} />
//                 </Rnd>
//             ))}

//             <svg width={1000} height={600} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
//                 {largestPentagon.length === 5 && (
//                     <polygon
//                         points={largestPentagon.map(p => `${p.x},${p.y}`).join(" ")}
//                         fill="rgba(255,0,0,0.2)"
//                         stroke="red"
//                         strokeWidth={2}
//                     />
//                 )}
//             </svg>
//         </div>
//     );
// }

// function getSubsequences(points, k) {
//     const res = [];
//     const dfs = (start, path) => {
//         if (path.length === k) {
//             res.push([...path]);
//             return;
//         }
//         for (let i = start; i < points.length; i++) dfs(i + 1, [...path, points[i]]);
//     };
//     dfs(0, []);
//     return res;
// }

// export default SuperWidget;
