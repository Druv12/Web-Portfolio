import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// --- CONFIGURATION & DATA ---
const PROJECTS_COUNT = 5;
const COLORS = [0xff6347, 0x4682b4, 0x3cb371, 0xffd700, 0x9400d3];
const PROJECT_OBJECTS = [];
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
let INTERSECTED = null;
const ORIGINAL_SCALE = new THREE.Vector3(1, 1, 1);
const HOVER_SCALE = new THREE.Vector3(1.2, 1.2, 1.2);

// Project Data Array - FINALIZED WITH ALL PROVIDED LINKS
const PROJECTS_DATA = [
    { 
        title: "Advance GST Calculator", 
        description: "Developed an advanced GST calculator featuring voice-driven interaction for accessible and efficient tax-related decisions.", 
        link: "https://github.com/Druv12/Advance-Gst-calculator" 
    },
    { 
        title: "Lucky Travels Website", 
        description: "Built a responsive Dynamic website with modern UI and interactivity using frontend integrated with backend and SQL", 
        // 🚨 ACTION REQUIRED: INSERT YOUR LINK HERE 🚨
        link: "https://github.com/Druv12/Lucky-Travels-Website-URL-HERE" 
    },
    { 
        title: "Lucky Travels App", 
        description: "Built a responsive App with Android Studio and Kotlin", 
        // 🚨 ACTION REQUIRED: INSERT YOUR LINK HERE 🚨
        link: "https://github.com/Druv12/Lucky-Travels-App-URL-HERE" 
    },
    { 
        title: "Sales Data Viz Dashboard", 
        description: "Created a Power BI dashboard to visualize and analyze sales trends with interactive charts.", 
        link: "https://github.com/Druv12/Power-BI" 
    },
    { 
        title: "Stress Control App", 
        description: "Console-based app to monitor and manage stress levels with guided exercises.", 
        link: "https://github.com/Druv12/Stress-control-app" 
    }
];

// --- CAMERA ANIMATION VARIABLES ---
const targetCameraPosition = new THREE.Vector3();
const targetControlsTarget = new THREE.Vector3();
const LERP_FACTOR = 0.05; 
let isCameraMoving = false;
let clock = new THREE.Clock(); 


// --- SCENE INITIALIZATION ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.setClearColor(0x111111, 1); 
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

// --- DOM ELEMENTS (for 2D panel updates) ---
const detailsPanel = document.getElementById('project-details');
const detailTitle = detailsPanel.querySelector('h2');
const detailDesc = detailsPanel.querySelector('p');
const detailLink = detailsPanel.querySelector('.view-link');


// --- ENVIRONMENT MAP LIGHTING (HDR) ---
new RGBELoader().load(
    'https://threejs.org/examples/textures/equirectangular/royal_esplanade_1k.hdr',
    function (texture) {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.environment = texture;
    }
);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); 
scene.add(ambientLight);

// --- GROUND PLANE ---
const planeGeometry = new THREE.PlaneGeometry(20, 20);
const planeMaterial = new THREE.MeshStandardMaterial({
    color: 0x222222, 
    metalness: 0.1,
    roughness: 0.8
});
const plane = new THREE.Mesh(planeGeometry, planeMaterial);
plane.rotation.x = -Math.PI / 2;
plane.position.y = -1.5;
scene.add(plane);


// --- PROJECT DISPLAY GROUP ---
const projectGroup = new THREE.Group();
scene.add(projectGroup);

function createProject(color, index) {
    const geometry = new THREE.BoxGeometry(1, 1, 0.2); 
    const material = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 1.0, 
        roughness: 0.1,
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    // Position the project in a circle
    const radius = 3;
    const angle = (index / PROJECTS_COUNT) * Math.PI * 2;
    mesh.position.x = Math.cos(angle) * radius;
    mesh.position.z = Math.sin(angle) * radius;
    mesh.rotation.y = -angle;
    
    mesh.userData.projectIndex = index; 
    mesh.userData.originalColor = color; 
    // Store original Y position for floating effect
    mesh.userData.originalY = mesh.position.y; 
    
    projectGroup.add(mesh);
    PROJECT_OBJECTS.push(mesh);
}

for (let i = 0; i < PROJECTS_COUNT; i++) {
    createProject(COLORS[i % COLORS.length], i);
}

// Set initial camera positions
camera.position.set(0, 1, 5);
targetCameraPosition.copy(camera.position); 
targetControlsTarget.set(0, 0, 0); 


// --- USER INTERACTION (Orbit Controls) ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 2; 
controls.maxDistance = 15;
controls.target.copy(targetControlsTarget);


// --- RAYCASTING: MOUSE MOVE (HOVER) ---
function onPointerMove(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = - (event.clientY / window.innerHeight) * 2 + 1;
}

function checkIntersections() {
    if (isCameraMoving) return;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(PROJECT_OBJECTS, false);

    if (intersects.length > 0) {
        if (INTERSECTED != intersects[0].object) {
            // Restore previous object if needed
            if (INTERSECTED) {
                INTERSECTED.material.color.set(INTERSECTED.userData.originalColor);
                INTERSECTED.scale.lerp(ORIGINAL_SCALE, LERP_FACTOR);
            }
            
            // Set new intersected object
            INTERSECTED = intersects[0].object;
            INTERSECTED.material.color.set(0xffffff); // Color change
            document.body.style.cursor = 'pointer';
        }
        // Continuous scale up on hover
        INTERSECTED.scale.lerp(HOVER_SCALE, 0.1); 

    } else {
        if (INTERSECTED) {
            // Smoothly restore scale when mouse leaves
            INTERSECTED.material.color.set(INTERSECTED.userData.originalColor);
            INTERSECTED.scale.lerp(ORIGINAL_SCALE, 0.1);

            // Once restoration is complete, clear INTERSECTED
            if (INTERSECTED.scale.distanceTo(ORIGINAL_SCALE) < 0.01) {
                INTERSECTED = null;
                document.body.style.cursor = 'default';
            }
        } else {
             document.body.style.cursor = 'default';
        }
    }
}
window.addEventListener('pointermove', onPointerMove);


// --- RAYCASTING: MOUSE CLICK (PROJECT SELECTION & CAMERA TRANSITION) ---
function onMouseClick() {
    if (INTERSECTED && !isCameraMoving) {
        const index = INTERSECTED.userData.projectIndex;
        const data = PROJECTS_DATA[index];
        
        // 1. Update the 2D details panel
        detailTitle.textContent = data.title;
        detailDesc.textContent = data.description;
        detailLink.href = data.link;
        detailLink.textContent = "View Project";
        detailLink.style.display = 'inline-block';
        detailLink.target = "_blank"; // Open link in new tab

        // 2. Begin Camera Transition
        isCameraMoving = true;
        
        const objectWorldPos = new THREE.Vector3();
        INTERSECTED.getWorldPosition(objectWorldPos);

        targetControlsTarget.copy(objectWorldPos);
        
        const newCameraPos = objectWorldPos.clone().add(new THREE.Vector3(0, 1.5, 4));
        targetCameraPosition.copy(newCameraPos);
        
        INTERSECTED.scale.copy(HOVER_SCALE);
    
    } else if (!INTERSECTED && !isCameraMoving) {
        // Reset to global view
        isCameraMoving = true;
        targetControlsTarget.set(0, 0, 0); 
        targetCameraPosition.set(0, 1, 5); 

        detailTitle.textContent = "Click a Project to Begin";
        detailDesc.textContent = "Use your mouse to drag the 3D scene and explore the models.";
        detailLink.style.display = 'none';
    }
}
window.addEventListener('click', onMouseClick);


// --- CAMERA TRANSITION LOGIC ---
function updateCamera() {
    if (!isCameraMoving) return;
    
    camera.position.lerp(targetCameraPosition, LERP_FACTOR);
    controls.target.lerp(targetControlsTarget, LERP_FACTOR);

    if (camera.position.distanceTo(targetCameraPosition) < 0.1 && 
        controls.target.distanceTo(targetControlsTarget) < 0.1) {
        isCameraMoving = false;
        
        controls.target.copy(targetControlsTarget);
    }
}

// --- FLOATING ANIMATION LOGIC ---
function updateFloatingAnimation() {
    const elapsedTime = clock.getElapsedTime();
    PROJECT_OBJECTS.forEach((obj, index) => {
        const amplitude = 0.1; 
        const speed = 0.5; 
        const newY = obj.userData.originalY + Math.sin(elapsedTime * speed + index * 0.5) * amplitude;
        obj.position.y = newY;
    });
}


// --- ANIMATION LOOP ---
function animate() {
    requestAnimationFrame(animate);

    controls.update(); 
    
    if (!isCameraMoving) {
        projectGroup.rotation.y += 0.003; 
    }

    updateFloatingAnimation();
    updateCamera(); 
    checkIntersections(); 

    renderer.render(scene, camera);
}

// --- RESPONSIVENESS ---
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onWindowResize, false);

animate();