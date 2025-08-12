const express = require('express');
const app = express();
app.use(express.json());

const asg = {
    instances: [],
    minInstances: 1,
    maxInstances: 10,
    scaleUpThreshold: 70,
    scaleDownThreshold: 25,
    cooldown: 5_000,
    lastActionTime: 0,
};

function createInstance(id) {
    return {
        id,
        load: Math.floor(Math.random() * 100),
    };
}

function initializeInstances() {
    for (let i = 0; i < asg.minInstances; i++) {
        asg.instances.push(createInstance(i + 1));
    }
    console.log(`Initialized with ${asg.instances.length} instance(s).`);
}

function addInstance() {
    if (asg.instances.length < asg.maxInstances) {
        const id = asg.instances.length + 1;
        const newInstance = createInstance(id);
        asg.instances.push(newInstance);
        console.log(`Scaled UP: Added instance #${id}`);
    }
}

function removeInstance() {
    if (asg.instances.length > asg.minInstances) {
        const removed = asg.instances.pop();
        console.log(`Scaled DOWN: Removed instance #${removed.id}`);
    }
}

function getAverageLoad() {
    if (asg.instances.length === 0) return 0;
    let totalLoad = asg.instances.reduce((sum, inst) => sum + inst.load, 0);
    return totalLoad / asg.instances.length;
}

function scale() {
    let now = Date.now();
    if (now - asg.lastActionTime < asg.cooldown) return;

    const avgLoad = getAverageLoad();
    console.log(`Average Load: ${avgLoad.toFixed(2)}%`);

    if (avgLoad > asg.scaleUpThreshold) {
        addInstance();
        asg.lastActionTime = now;
    } else if (avgLoad < asg.scaleDownThreshold) {
        removeInstance();
        asg.lastActionTime = now;
    }
}

function simulateLoad() {
    asg.instances.forEach(inst => {
        inst.load = Math.floor(Math.random() * 100);
    });
}

setInterval(() => {
    simulateLoad();
    scale();
}, 2000);

app.get('/instances', (req, res) => res.json(asg.instances));

app.listen(3000, () => {
    console.log('ASG simulation running on port 3000');
    initializeInstances();
});
