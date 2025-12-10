// ============================================================
// Interactive MSE Graph Application
// ============================================================
// This script handles:
// 1. MSE calculation: MSE = ((y1-b)^2 + (y2-b)^2) / 2
// 2. Real-time graph updates when points or line position change
// 3. Interactive slider for moving the horizontal line y=b
// 4. MSE vs b visualization showing all possible b values
// 5. Finding the optimal b value (mean of y-coordinates)
// ============================================================

// Get all DOM elements
const x1Input = document.getElementById('x1');
const y1Input = document.getElementById('y1');
const x2Input = document.getElementById('x2');
const y2Input = document.getElementById('y2');
const bSlider = document.getElementById('bSlider');
const bValue = document.getElementById('bValue');
const mseDisplay = document.getElementById('mseDisplay');
const rmseDisplay = document.getElementById('rmseDisplay');
const optimalValue = document.getElementById('optimalValue');
const resetBtn = document.getElementById('resetBtn');
const findOptimalBtn = document.getElementById('findOptimalBtn');

// Default values
const defaults = {
    x1: 2,
    y1: 8,
    x2: 6,
    y2: 4,
    b: 6
};

// ============================================================
// MSE Calculation Functions
// ============================================================

/**
 * Calculate Mean Squared Error
 * MSE = ((y1 - b)^2 + (y2 - b)^2) / 2
 * Measures how well the line y=b fits the two points
 */
function calculateMSE(y1, y2, b) {
    const error1 = y1 - b;
    const error2 = y2 - b;
    const mse = (error1 * error1 + error2 * error2) / 2;
    return mse;
}

/**
 * Calculate Root Mean Squared Error
 * RMSE = sqrt(MSE)
 * Provides error metric in same units as y-coordinates
 */
function calculateRMSE(mse) {
    return Math.sqrt(mse);
}

/**
 * Calculate optimal b value (mean of y-coordinates)
 * Mathematically, the line that minimizes MSE passes through (y1+y2)/2
 * This is the optimal horizontal line fitting these two points
 */
function calculateOptimalB(y1, y2) {
    return (y1 + y2) / 2;
}

// ============================================================
// Graph Update Functions
// ============================================================

/**
 * Update the main scatter plot showing:
 * - Two data points
 * - Horizontal line y=b
 * - Vertical distance lines from points to the line
 */
function updateGraph() {
    const x1 = parseFloat(x1Input.value);
    const y1 = parseFloat(y1Input.value);
    const x2 = parseFloat(x2Input.value);
    const y2 = parseFloat(y2Input.value);
    const b = parseFloat(bSlider.value);

    // Calculate MSE and RMSE
    const mse = calculateMSE(y1, y2, b);
    const rmse = calculateRMSE(mse);

    // Update display values
    mseDisplay.textContent = mse.toFixed(2);
    rmseDisplay.textContent = rmse.toFixed(2);

    // Update optimal b display
    const optimalB = calculateOptimalB(y1, y2);
    optimalValue.textContent = `Optimal b: ${optimalB.toFixed(2)}`;

    // Update slider display
    bValue.textContent = b.toFixed(1);

    // Determine axis limits with padding
    const minX = Math.min(x1, x2) - 1;
    const maxX = Math.max(x1, x2) + 1;
    const minY = Math.min(y1, y2, b) - 2;
    const maxY = Math.max(y1, y2, b) + 2;

    // Create data points for scatter plot
    const points = {
        x: [x1, x2],
        y: [y1, y2],
        mode: 'markers',
        type: 'scatter',
        name: 'Data Points',
        marker: {
            size: 12,
            color: ['#FF6B6B', '#4ECDC4'],
            symbol: ['circle', 'square'],
            line: { color: 'white', width: 2 }
        }
    };

    // Create line y=b
    const line = {
        x: [minX, maxX],
        y: [b, b],
        mode: 'lines',
        type: 'scatter',
        name: 'Line y = b',
        line: {
            color: '#FFD93D',
            width: 3,
            dash: 'solid'
        },
        hovertemplate: `y = ${b.toFixed(2)}<extra></extra>`
    };

    // Create vertical distance lines (from points to line)
    const distanceLines = {
        x: [x1, x1, null, x2, x2],
        y: [y1, b, null, y2, b],
        mode: 'lines',
        type: 'scatter',
        name: 'Error Distance',
        line: {
            color: '#95E1D3',
            width: 2,
            dash: 'dot'
        },
        hovertemplate: 'Error line<extra></extra>'
    };

    // Combine all traces
    const data = [points, line, distanceLines];

    // Layout configuration
    const layout = {
        title: {
            text: `<b>Interactive MSE Visualization</b><br><sub>MSE = ${mse.toFixed(2)} | RMSE = ${rmse.toFixed(2)}</sub>`,
            font: { size: 18 }
        },
        xaxis: {
            title: 'X',
            range: [minX, maxX],
            showgrid: true,
            gridwidth: 1,
            gridcolor: '#f0f0f0',
            zeroline: true
        },
        yaxis: {
            title: 'Y',
            range: [minY, maxY],
            showgrid: true,
            gridwidth: 1,
            gridcolor: '#f0f0f0',
            zeroline: true
        },
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        paper_bgcolor: 'white',
        margin: { l: 80, r: 40, t: 100, b: 60 },
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.8)',
            bordercolor: '#999',
            borderwidth: 1
        }
    };

    // Redraw the plot
    Plotly.newPlot('graph', data, layout, {responsive: true});
}

/**
 * Update the MSE vs b visualization
 * Shows how MSE changes for different values of b
 * Helps users understand the optimal b value
 */
function updateMSEGraph() {
    const y1 = parseFloat(y1Input.value);
    const y2 = parseFloat(y2Input.value);
    const currentB = parseFloat(bSlider.value);
    const optimalB = calculateOptimalB(y1, y2);

    // Generate b values for the range
    const bValues = [];
    const mseValues = [];
    for (let b = -10; b <= 20; b += 0.2) {
        bValues.push(b);
        mseValues.push(calculateMSE(y1, y2, b));
    }

    // Current MSE point
    const currentMSE = calculateMSE(y1, y2, currentB);

    // MSE curve
    const mseCurve = {
        x: bValues,
        y: mseValues,
        mode: 'lines',
        type: 'scatter',
        name: 'MSE Function',
        line: {
            color: '#6C5CE7',
            width: 3
        }
    };

    // Current b position marker
    const currentMarker = {
        x: [currentB],
        y: [currentMSE],
        mode: 'markers',
        type: 'scatter',
        name: 'Current b',
        marker: {
            size: 12,
            color: '#FF6B6B',
            symbol: 'diamond',
            line: { color: 'white', width: 2 }
        }
    };

    // Optimal b position marker
    const optimalMarker = {
        x: [optimalB],
        y: [calculateMSE(y1, y2, optimalB)],
        mode: 'markers',
        type: 'scatter',
        name: 'Optimal b',
        marker: {
            size: 12,
            color: '#00B894',
            symbol: 'star',
            line: { color: 'white', width: 2 }
        }
    };

    const data = [mseCurve, currentMarker, optimalMarker];

    const layout = {
        title: {
            text: '<b>MSE vs b Value</b><br><sub>Shows how MSE changes as b moves</sub>',
            font: { size: 16 }
        },
        xaxis: {
            title: 'b Value',
            showgrid: true,
            gridwidth: 1,
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: 'Mean Squared Error (MSE)',
            showgrid: true,
            gridwidth: 1,
            gridcolor: '#f0f0f0'
        },
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        paper_bgcolor: 'white',
        margin: { l: 80, r: 40, t: 80, b: 60 },
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.8)',
            bordercolor: '#999',
            borderwidth: 1
        }
    };

    Plotly.newPlot('mseGraph', data, layout, {responsive: true});
}

// ============================================================
// Event Listeners and Initialization
// ============================================================

/**
 * Update both graphs whenever any input changes
 * This provides real-time visual feedback
 */
function handleInputChange() {
    updateGraph();
    updateMSEGraph();
}

// Attach event listeners to all input controls
x1Input.addEventListener('input', handleInputChange);
y1Input.addEventListener('input', handleInputChange);
x2Input.addEventListener('input', handleInputChange);
y2Input.addEventListener('input', handleInputChange);
bSlider.addEventListener('input', handleInputChange);

/**
 * Reset all values to defaults
 */
resetBtn.addEventListener('click', function() {
    x1Input.value = defaults.x1;
    y1Input.value = defaults.y1;
    x2Input.value = defaults.x2;
    y2Input.value = defaults.y2;
    bSlider.value = defaults.b;
    handleInputChange();
});

/**
 * Automatically move the line to the optimal position
 * The optimal b is the average of y1 and y2
 */
findOptimalBtn.addEventListener('click', function() {
    const y1 = parseFloat(y1Input.value);
    const y2 = parseFloat(y2Input.value);
    const optimalB = calculateOptimalB(y1, y2);
    bSlider.value = optimalB;
    handleInputChange();
});

// Initialize graphs on page load
window.addEventListener('load', function() {
    handleInputChange();
});
