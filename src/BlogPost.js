import React from "react";
import { SharedPointsProvider } from "./SharedPointsContext";
import { InductiveProvider } from "./InductiveContext";
import { X_5_2_Widget, X_4_3_Widget, X_5_3_Widget } from "./InductiveWidgets";
import InductiveConstructionPyramid from "./InductiveConstructionPyramid";
import NoKGonWidget from "./NoKGonWidget";
import SharedPointsWidget from "./SharedPointsWidget";
import SharedPointsRightmostWidget from "./SharedPointsRightmostWidget";
import SharedPointsLargestCupWidget from "./SharedPointsLargestCupWidget";
import SharedPointsCupsCapsWidget from "./SharedPointsCupsCapsWidget";
import SharedPointsCapAmongYellowWidget from "./SharedPointsCapAmongYellowWidget";
import SharedPointsCapCupLinkWidget from "./SharedPointsCapCupLinkWidget";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import DraggablePoints from "./DraggablePoints";
import ConvexConcaveSequence from "./ConvexConcaveSequence";
import "./BlogPost.css"; // Import the styles

import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const markdownContent = `
# Avoiding Convex Polygons
# How chaotic can we really be?

Ramsey theory is a branch of mathematics that studies the fact that in any sufficiently large chaos, some order must appear. 
A famous result in this area is the Erdős-Szekeres theorem, which states that for any integer k, there exists a minimum number N(k) such that any set of N(k) points in the plane in general position (no three points are collinear) contains k points that form the vertices of a convex polygon.
In this blog post, we will explore this theorem and its implications through interactive visualizations.

## Warm Up: 4 points

First of all, let us get familiar with the concept of convex and non-convex positions of points. 
Convex position means that the points are the vertices of a convex polygon. In other words, if we wrap the points with a rubber band (this is also called the convex hull), there will be no points in the interior.

You can try it in the widget below: try to move the points around so that there is no convex 4-gon (highlighted in red):

<four-points />


Okay, that was pretty easy, right? What if we add more points? Can you move the points in the following widget in such a way that there is no convex 4-gon?

<five-points />

When you play with the widget a little bit, you might start to suspect that the task is impossible -- in each configuration of five points in the plane, 
there is necessarily a convex 4-gon. And you would be absolutely correct.

We can actually prove this by a simple case analysis:

- If the convex hull of all the points has at least 4 points, we are done.
- If the convex hull is a triangle, there are exactly two points inside. Connect these two points by a line -- this line will intersect two sides of the triangle.
If we connect the inside two points and the two endpoints of the remaining triangle face, we get a convex 4-gon.

By now you might have suspect if this is the case for any convex k-gon. Is there always a number $N = N(k)$ such that a convex k-gon is unavoidable in any configuration
of $N$ points? And if that is the case, how big does the $N$ have to be?

## Finding Convex k-Gons

It turns out that yes! For each k there is a number of points that will always contain a convex k-gon. To prove this we shall use a simple observation:
any convex k-gon can be split into two parts: convex and concave. 
- convex -- we go from left to right and always turn left
- concave -- we go from left to right and always turn right

Alternatively, we can call the convex part a cup and the concave part a cap.
Try it out! Build any convex 8-gon and observe that it is always built out of a blue (convex) part and a red (concave) part. 
<convex-vs-concave />

## Upper bound

Now instead of trying to prove directly that in large enough set we will always find a convex $k$-gon, we will first try to prove that we will always find either a $k$-cup or an $l$-cap. This will naturally also give us a convex $\\min(k, l)$-gon, since a cup or a cap is a special case of a convex polygon.
So if we then set $k = l$, we will get a convex $k$-gon.

How large does the set need to be to contain a $k$-cup or a $l$-cap? We will prove that $ {k + l - 4 \\choose k-2} + 1$ points is enough. We will prove this by induction:

- If $k = 2$ or $l = 2$ than the above value is $2$. Any two points are both $2$-cup and $2$-cap, so this part is done.

- For the rest of the induction we will play a little game: You will try to avoid $k$-cups and $l$-caps among $ {k + l - 4 \\choose k-2} + 1$ points, and I will show you that no matter what you do, you cannot win.
In the following widget we wil be using $k = 5$ and $l = 4$. We will be using the induction hypothesis that the statement is true for all smaller values of $k$ and $l$.

Try to move the points around so that there is no 5-cup nor 4-cap. The position of the points will stay the same in the following widgets, so you can try to solve the puzzle step by step.
<shared-points />

- If there is a $k$-cup, we are done and you have lost. Therefore assume the largest size of a cup is $k-1$. (If there is a $5$-cup among your points, try to get rid of it by moving the points.)

<shared-points-largest-cup />

- Take all the $(k-1)$-cups in the point set, and remove the rightmost point of each of them. Call this set of rightmost points $P$ (highlighted in yellow). If you hover over the yellow points, you will see one of the $(k-1)$-cups that it belonged to.

<shared-points-rightmost />

- Let us ignore the yellow points for now. What happens in the rest of the set? There is definitely no $k-1$ cup, since we removed at least one point from each of them.

- Is there a $l$-cap among the non-yellow points? If yes, you have lost. Therefore assume there is no $l$-cap among the non-yellow points. (Try to move the points around until there is no 4-cap among the non-yellow points. Be careful not to create a 5-cup while doing this. This might be a bit tricky, so if you get stuck, you can just click the "Perturb points" button to randomly move the points around.)

<shared-points-cups-caps />

- After a bit of playing with the non-yellow set, you have probably found out that to destroy all the $l$-caps, it is necessary to move quite a few points into the yellow part. And that is exactly the right intuition!

- The non-yellow set does not contain any $(k-1)$-cup, nor $l$-cap, therefore it must be quite small: from the induction hypothesis its size is at most $ {k + l - 5 \\choose k-3}$.

- Since the size of the whole set is at least $ {k + l - 4 \\choose k - 2} + 1$, then $|P|$ has to be at least $ {k + l - 4 \\choose k-2} + 1 - {k + l - 5 \\choose k -3} = {k + l -5 \\choose k -2} + 1$.

- From the induction hypothesis, this means that it either contains $k$-cup or $(l-1)$-cap.

- But there is no $k$-cup! So $(l-1)$-cap it is!

<shared-points-cap-among-yellow />

- But each point in $P$ was the rightmost point of a $(k-1)$-cup.

- We can now either extend the $(k-1)$-cup or $(l-1)$-cap and our proof is done.

<shared-points-cap-cup-link />

So the set of size $ {2k - 4 \\choose k - 2}$ either contains a $k$-cup or a $k$-cap, therefore it also contains a convex $k$-gon. This bound is definitely an overkill -- not every convex k-gon is a cup or a cap, but it is a nice and easy to remember bound.
We will talk about better bounds later.


## Lower bound: Fr fr no cap

Interestingly, for cups and caps the above bound is tight. There are configurations of $ {k + l - 4 \\choose k-2}$ points that do not contain a $k$-cup nor an $l$-cap.

Those sets can be constructed inductively. If $k$ or $l$ is 2, this is easy. Since $ {x \\choose 0} = {x \\choose x} = 1$, it will be just a single point.
Otherwise denote $X_{k, l}$ the set of $ {k + l - 4 \\choose k-2}$ points that does not contain a $k$-cup nor an $l$-cap. We can construct it as follows:

- Take a copy of $X_{k-1, l}$ and place it somewhere in the plane.
- Take a copy of $X_{k, l-1}$ and place it to the right and above the first copy, so that any line through two points of the first copy lies below the second copy.
- Then the union of these two sets is $X_{k, l}$.

Let's see this construction in action with concrete examples. The pyramid below shows multiple constructions simultaneously:

<inductive-pyramid />

In the pyramid above:
- **Level 0**: Base case widget representing all X₂,* constructions (single points)
- **Level 1**: X₃,₃ built from the base cases  
- **Level 2**: X₄,₃ and X₃,₄ built from Level 1 and base cases
- **Level 3**: X₅,₃, X₄,₄, and X₃,₅ built from previous levels
- Each level uses only constructions from levels above it, showing the true inductive nature

You can interact with each widget to build valid point sets and see how they combine inductively.

## How to apply this to k-gons?

The nice property of the $X_{k, l}$ sets is that they cannot contain any convex $k+l-2$-gon.
So if we wanted to avoid $6$-gons, we could just build $X_{6, 2}$, $X_{5, 3}$ or $X_{4, 4}$. However, they are still quite small... can we do better?
Is there a way to combine these sets to get larger configurations without convex 6-gons?

<SuperWidget />

## Happy Ending Theorem

There also exists a different proof of the teorem, discovered by Erdős and Szekeres, using the Ramsey theory.


## Exact Bounds

## Conclusion

This visualization helps understand how convex hulls and convex k-gons work in computational geometry.
`;

const widgetMap = {
    "<four-points />": <DraggablePoints numPoints={4} k={4} size={400} />,
    "<five-points />": <DraggablePoints numPoints={5} k={4} size={400}/>,
    "<no-six-gon />": <DraggablePoints numPoints={16} k={6} size={400}/>,
    "<convex-vs-concave />": <ConvexConcaveSequence numPoints={8} size={400} cupLength={1} capLength={1} />,
    "<cup-cap-3-3 />": <ConvexConcaveSequence numPoints={2} size={400} cupLength={3} capLength={3}/>,
    "<cup-cap-4-3 />": <ConvexConcaveSequence numPoints={3} size={400} cupLength={4} capLength={3} />,
    "<cup-cap-4-4 />": <ConvexConcaveSequence numPoints={6} size={400} cupLength={4} capLength={4} />,
    "<cup-cap-5-3 />": <ConvexConcaveSequence numPoints={4} size={400} cupLength={5} capLength={3} />,
    // Shared points widgets examples:
    "<shared-points />": <SharedPointsWidget />,
    "<shared-points-cups />": <SharedPointsWidget highlightCups={true} cupSize={4} />,
    "<shared-points-rightmost />": <SharedPointsRightmostWidget cupSize={4} />,
    "<shared-points-largest-cup />": <SharedPointsLargestCupWidget cupCheckSize={5} threshold={4} />,
    "<shared-points-cups-caps />": <SharedPointsCupsCapsWidget cupSize={5} capSize={4} />,
    // Use a shared capIndex for both widgets for deterministic highlighting
    "<shared-points-cap-among-yellow />": <SharedPointsCapAmongYellowWidget capSize={3} cupSize={4} capIndex={0} />,
    "<shared-points-cap-cup-link />": <SharedPointsCapCupLinkWidget capSize={3} cupSize={4} capIndex={0} />,
    // Inductive construction widgets:
    "<x-5-2 />": <X_5_2_Widget size={400} />,
    "<x-4-3 />": <X_4_3_Widget size={400} />,
    "<x-5-3 />": <X_5_3_Widget size={400} />,
    "<inductive-pyramid />": <InductiveConstructionPyramid size={280} />,
    "<SuperWidget />": <NoKGonWidget size={600} />,
};


// Function to replace widget placeholders
const renderMarkdownWithWidgets = (markdown) => {
    const parts = markdown.split(/(<[\w-]+ \/>)/g);
    return parts.map((part, index) =>
        widgetMap[part] ? (
            <div key={index} className="widget-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: "24px 0" }}>
                {widgetMap[part]}
            </div>
        ) : (
            <ReactMarkdown key={index} children={part} remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} />
        )
    );
};

const BlogPost = () => {
    // Wrap the blog in SharedPointsProvider to enable shared points widgets
    // and InductiveProvider for the inductive construction widgets
    return (
        <InductiveProvider>
            <SharedPointsProvider numPoints={11} size={400}>
                <div className="blog-container" style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px" }}>
                    {renderMarkdownWithWidgets(markdownContent)}
                </div>
            </SharedPointsProvider>
        </InductiveProvider>
    );
};

export default BlogPost;


// // Blog.js
// import React, { useState } from "react";
// import ConvexConcaveSequence from "./ConvexConcaveSequence";
// import SuperWidget from "./SuperWidget";

// const Blog = () => {
//     const [points1, setPoints1] = useState([]);
//     const [points2, setPoints2] = useState([]);
//     const [points3, setPoints3] = useState([]);

//     return (
//         <div>
//             <h2>Build convex sequence of 3 points:</h2>
//             <ConvexConcaveSequence numPoints={3} points={points1} setPoints={setPoints1} cupLength={3} capLength={3} />

//             <h2>Now let's build concave sequence of 5 points:</h2>
//             <ConvexConcaveSequence numPoints={5} points={points2} setPoints={setPoints2} cupLength={5} capLength={5} />

//             <h2>And now let’s put it all together:</h2>
//             <SuperWidget sources={[points1, points2, points3]} />
//         </div>
//     );
// };

// export default Blog;