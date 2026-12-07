// part 1

const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

const connections = {};

function add(left, right) {
    if (connections[left] == undefined) {
        connections[left] = new Set([right]);
    } else {
        connections[left].add(right);
    }

}

function getConnections() {
    lines.forEach(it => {
        const parts = it.split("-");
        const left = parts[0];
        const right = parts[1].split(",");
        
        right.forEach(r => {
            add(left, r);
            add(r, left);
        });
    });

    return connections;
}

function findCorners() {
    return Object.entries(connections).filter(it => it[1].size == 2).map(it => it[0]);
}

function findMin(costs) {
    let min = Infinity;
    let minKey = null;
    let entries = Object.entries(costs);

    for (let i = 0; i < entries.length; i++) {
        const cost = entries[i];
        if (cost[1] < min) {
            min = cost[1];
            minKey = cost[0];
        }
    }

    return minKey;
}

function findCenter() {
    const searched = new Set();
    const costs = {};

    findCorners().forEach(corner => {
        costs[corner] = 0;
    })

    let last = null;

    while(Object.entries(costs).length > 0) {
        const min = findMin(costs);
        const cost = costs[min];
        delete costs[min];
        searched.add(min);
        last = min;

        Array.from(connections[min])
            .filter(it => !searched.has(it))
            .filter(it => cost[it] == undefined || costs[it] > (cost + 1))
            .forEach(it => costs[it] = cost + 1);
    }

    return last;
}

getConnections();

console.log(findCenter())

// part 2

let memo = {};

function getDistance(a, b) {
    if (memo[`${a},${b}`]) {
        return memo[`${a},${b}`];
    }
    const searched = new Set();
    const costs = {};
    costs[a] = 0;

    while(Object.entries(costs).length > 0) {
        const min = findMin(costs);
        const cost = costs[min];

        if (min == b) {
            memo[`${a},${b}`] = cost;
            memo[`${b},${a}`] = cost;
            return cost;
        }

        delete costs[min];
        searched.add(min);

        Array.from(connections[min])
            .filter(it => !searched.has(it))
            .filter(it => cost[it] == undefined || costs[it] > (cost + 1))
            .forEach(it => costs[it] = cost + 1);
    }

    throw `No path from ${a} to ${b}`;
}

function manhattan(x1, y1, x2, y2) {
    return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}

function getCoordsAtDistance(x, y, distance) {
    const out = new Set();

    let currentX = x - distance;
    let currentY = y;

    for (let i = 0; i < distance; i++) {
        out.add(`${currentX},${currentY}`);
        currentX += 1;
        currentY += 1;
    }

    for (let i = 0; i < distance; i++) {
        out.add(`${currentX},${currentY}`);
        currentX += 1;
        currentY -= 1;
    }

    for (let i = 0; i < distance; i++) {
        out.add(`${currentX},${currentY}`);
        currentX -= 1;
        currentY -= 1;
    }

    for (let i = 0; i < distance; i++) {
        out.add(`${currentX},${currentY}`);
        currentX -= 1;
        currentY += 1;
    }

    return out;
}

function triangulate(goal) {
    const coords = {
        "1": [47, 30],
        "2": [29, 59],
        "3": [56, 35]
    };

    let out = attemptTriangulate(goal, coords);

    while (out.size != 1) {
        let nodes = Object.keys(connections);
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            let a = attemptTriangulate(node, coords);
            if (a.size == 1) {
                let aCoords = Array.from(a)[0].split(",").map(it => it * 1);
                coords[node] = aCoords;
                out = attemptTriangulate(goal, coords)
                if (out.size == 1) {
                    return out;
                }
            }
        }

        pass++;
    }

    return out;
}

function attemptTriangulate(goal, coords) {
    // const coords = {
    //     "1": [11, 20],
    //     "2": [10, 22],
    //     "3": [12, 20]
    // };

    const distances = {};
    Object.keys(coords).forEach(it => distances[it] = getDistance(it, goal));

    const possibleCoords = Object.entries(coords).map(it => getCoordsAtDistance(it[1][0], it[1][1], distances[it[0]]));

    return possibleCoords.reduce((a, b) => a.intersection(b));
}

// I really don't like the way I solved this. But it does work.

console.log(triangulate("2026"))
