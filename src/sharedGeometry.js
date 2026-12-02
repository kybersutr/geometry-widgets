// Returns true if chain is a cup (always turning right, orientation < 0)
export function isCup(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) >= 0) return false;
    }
    return true;
}

// Finds the largest cup in a set of points (sorted left-to-right)
export function findLargestCup(points) {
    const sorted = [...points].sort((a, b) => a.x - b.x);
    for (let k = sorted.length; k >= 2; k--) {
        const subs = getSubsequences(sorted, k);
        for (const chain of subs) {
            if (isCup(chain)) {
                return chain;
            }
        }
    }
    return [];
}
// Returns true if chain is a cap (always turning left, orientation > 0)
export function isCap(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
    }
    return true;
}
export function findLargestCap(points) {
    const sorted = [...points].sort((a, b) => a.x - b.x);
    for (let k = sorted.length; k >= 2; k--) {
        const subs = getSubsequences(sorted, k);
        for (const chain of subs) {
            if (isCap(chain)) {
                return chain;
            }
        }
    }
    return [];
}
// sharedGeometry.js
// Utility functions for geometry widgets

export function orientation(p, q, r) {
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
}

export function isConvexChain(chain) {
    for (let i = 0; i < chain.length - 2; i++) {
        if (orientation(chain[i], chain[i + 1], chain[i + 2]) <= 0) return false;
    }
    return true;
}

export function getSubsequences(points, k) {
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
