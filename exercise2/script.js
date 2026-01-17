// Box data
let boxes = [];
let boxCounter = 0;
let copiesMade = 0;

// DOM elements
const boxContainer = document.getElementById('boxContainer');
const boxCountElement = document.getElementById('boxCount');
const clickableCountElement = document.getElementById('clickableCount');
const copiesMadeElement = document.getElementById('copiesMade');
const resetBtn = document.getElementById('resetBtn');
const addRandomBtn = document.getElementById('addRandomBtn');
const logContainer = document.getElementById('logContainer');

// Box colors and icons
const boxTypes = [
    { class: 'box-1', icon: 'fas fa-star', name: 'Star Box' },
    { class: 'box-2', icon: 'fas fa-heart', name: 'Heart Box' },
    { class: 'box-3', icon: 'fas fa-gem', name: 'Gem Box' },
    { class: 'box-4', icon: 'fas fa-moon', name: 'Moon Box' },
    { class: 'box-5', icon: 'fas fa-sun', name: 'Sun Box' }
];

// Initialize with three boxes
function initializeBoxes() {
    boxes = [];
    boxCounter = 0;
    copiesMade = 0;
    
    // Create initial three boxes
    for (let i = 0; i < 3; i++) {
        createBox(i);
    }
    
    updateStats();
    addLogEntry('Initial boxes created.');
}

// Create a new box
function createBox(typeIndex) {
    boxCounter++;
    const boxType = boxTypes[typeIndex];
    
    const box = {
        id: boxCounter,
        typeIndex: typeIndex,
        clickable: true,
        element: null
    };
    
    boxes.push(box);
    
    // Create DOM element
    const boxElement = document.createElement('div');
    boxElement.className = `box ${boxType.class}`;
    boxElement.setAttribute('data-id', boxCounter);
    
    boxElement.innerHTML = `
        <i class="${boxType.icon}"></i>
        <div>${boxType.name}</div>
        <small>ID: ${boxCounter}</small>
    `;
    
    box.element = boxElement;
    boxContainer.appendChild(boxElement);
    
    // Add click event
    boxElement.addEventListener('click', () => handleBoxClick(box));
    
    return box;
}

// Handle box click
function handleBoxClick(box) {
    if (!box.clickable) return;
    
    // Disable the clicked box
    box.clickable = false;
    box.element.classList.add('disabled');
    
    // Create a copy at the end
    const newBox = createBox(box.typeIndex);
    copiesMade++;
    
    // Update stats
    updateStats();
    
    // Add log entry
    addLogEntry(`Box ${box.id} clicked and copied. New box ${newBox.id} created.`);
}

// Update statistics display
function updateStats() {
    const totalBoxes = boxes.length;
    const clickableBoxes = boxes.filter(box => box.clickable).length;
    
    boxCountElement.textContent = totalBoxes;
    clickableCountElement.textContent = clickableBoxes;
    copiesMadeElement.textContent = copiesMade;
}

// Add random box
function addRandomBox() {
    const randomTypeIndex = Math.floor(Math.random() * boxTypes.length);
    const newBox = createBox(randomTypeIndex);
    
    updateStats();
    addLogEntry(`Random box ${newBox.id} added.`);
}

// Reset all boxes
function resetBoxes() {
    // Clear box container
    boxContainer.innerHTML = '';
    
    // Reinitialize boxes
    initializeBoxes();
    
    addLogEntry('All boxes reset to initial state.');
}

// Add entry to activity log
function addLogEntry(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    logEntry.textContent = `[${timestamp}] ${message}`;
    
    logContainer.prepend(logEntry);
    
    // Keep only last 10 log entries
    if (logContainer.children.length > 10) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// Event listeners
resetBtn.addEventListener('click', resetBoxes);
addRandomBtn.addEventListener('click', addRandomBox);

// Initialize the application
initializeBoxes();