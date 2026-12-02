import React, { useState, useRef } from "react";
import * as d3 from "d3"; // Import D3 for convex hull calculation

const DraggablePoints = ({ numPoints = 9, k = 5, size=300 }) => {
    // Generate initial points - convex 4-gon for 4 points, random otherwise
    const generateRandomPoints = () => {
        let points = [];
        
        if (numPoints === 4) {
            // Start with a convex 4-gon (square-like shape) for the 4-points widget
            const centerX = size / 2;
            const centerY = size / 2;
            const radius = Math.min(size * 0.3, 100); // Scale radius based on size
            
            points = [
                { x: centerX - radius * 0.8, y: centerY - radius * 0.8 }, // Top-left
                { x: centerX + radius * 0.8, y: centerY - radius * 0.8 }, // Top-right
                { x: centerX + radius * 0.8, y: centerY + radius * 0.8 }, // Bottom-right
                { x: centerX - radius * 0.8, y: centerY + radius * 0.8 }  // Bottom-left
            ];
        } else {
            // Generate random points for other configurations
            for (let i = 0; i < numPoints; i++) {
                points.push({
                    x: Math.random() * size, // Random x between 0 and size
                    y: Math.random() * size, // Random y between 0 and size
                });
            }
        }
        return points;
    };

    const [points, setPoints] = useState(generateRandomPoints());
    const svgRef = useRef(null);

    const handleDrag = (index, event) => {
        if (!svgRef.current) return;

        const svg = svgRef.current;
        const point = svg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;

        const svgPoint = point.matrixTransform(svg.getScreenCTM().inverse());

        const width = svg.clientWidth;
        const height = svg.clientHeight;

        const clampedX = Math.max(0, Math.min(svgPoint.x, width));
        const clampedY = Math.max(0, Math.min(svgPoint.y, height));

        const newPoints = [...points];
        newPoints[index] = { x: clampedX, y: clampedY };
        setPoints(newPoints);
    };

    // Compute the convex hull of all points
    const hull = d3.polygonHull(points.map((p) => [p.x, p.y]));

    // Function to calculate the area of a polygon using the shoelace formula
    const polygonArea = (polygon) => {
        let area = 0;
        for (let i = 0; i < polygon.length; i++) {
            const j = (i + 1) % polygon.length;
            area += polygon[i][0] * polygon[j][1];
            area -= polygon[j][0] * polygon[i][1];
        }
        return Math.abs(area) / 2;
    };

    // Find the largest convex k-gon
    const comb = (arr, k) => {
        if (k === 0) return [[]];
        if (arr.length === 0) return [];
        const [first, ...rest] = arr;
        return [
            ...comb(rest, k - 1).map((c) => [first, ...c]),
            ...comb(rest, k),
        ];
    };

    const kPointCombinations = comb(points, k);
    let largestKgon = null;
    let largestArea = 0;

    kPointCombinations.forEach((kPoints) => {
        const polygon = kPoints.map((p) => [p.x, p.y]);
        const convexHull = d3.polygonHull(polygon);
        if (convexHull && convexHull.length === k) {
            const area = polygonArea(convexHull);
            if (area > largestArea) {
                largestKgon = convexHull;
                largestArea = area;
            }
        }
    });

    return (
        <svg
            ref={svgRef}
            width={size}
            height={size}
            style={{ border: "1px solid black" }}
        >
            {/* Draw the convex hull of all points in red */}
            {hull && (
                <polygon
                    points={hull.map((p) => p.join(",")).join(" ")}
                    fill="rgba(255, 255, 255, 0.3)"
                    stroke="black"
                    strokeWidth="2"
                />
            )}

            {/* Highlight the largest convex k-gon */}
            {largestKgon && (
                <polygon
                    points={largestKgon.map((p) => p.join(",")).join(" ")}
                    fill="rgba(255, 30, 0, 0.54)" // Orange fill for the largest convex k-gon
                    stroke="red"
                    strokeWidth="2"
                />
            )}

            
            {/* Draw draggable points */}
            {points.map((point, index) => (
                <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r="7"
                    fill="black"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        document.onmousemove = (event) => handleDrag(index, event);
                        document.onmouseup = () => {
                            document.onmousemove = null;
                            document.onmouseup = null;
                        };
                    }}
                />
            ))}
        </svg>
    );
};

export default DraggablePoints;


