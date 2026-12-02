import React from 'react';
import { Rnd } from 'react-rnd';
import ConvexConcaveSequence from './ConvexConcaveSequence';

const MiniWidget = ({ id, x, y, width, height, onPointsChange, highlightPoints }) => {
    return (
        <Rnd
            default={{
                x,
                y,
                width,
                height,
            }}
            bounds="parent"
            minWidth={150}
            minHeight={150}
        >
            <div style={{ width: '100%', height: '100%' }}>
                <ConvexConcaveSequence
                    widgetId={id}
                    size={Math.min(width, height)}
                    onPointsChange={(points) => onPointsChange(id, points)}
                    highlightPoints={highlightPoints}
                />
            </div>
        </Rnd>
    );
};

export default MiniWidget;
