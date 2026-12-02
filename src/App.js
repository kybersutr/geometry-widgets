// import logo from './logo.svg';
// import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;

// import React from "react";
// import DraggablePoints from "./DraggablePoints";

// function App() {
//     return (
//         <div style={{ textAlign: "center" }}>
//             <h1>Interactive Computational Geometry</h1>
//             <p>Drag the points to explore geometry!</p>
//             <DraggablePoints numPoints={8} k={5}/>
//         </div>
//     );
// }

// export default App;

import React from "react";
import BlogPost from "./BlogPost";

const App = () => {
    return (
        <div>
            <BlogPost />
        </div>
    );
};

export default App;


