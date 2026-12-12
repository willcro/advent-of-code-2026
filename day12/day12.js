/*
IMPORTANT NOTE:
A fully general solution to this problem as written is likely extremely difficult,
or maybe even impossible, but there is an optimization possible for this specific
data set. In both the practice and real input, the rooms deployed in recursive
mode have at most 1 (effective) entrance per side, always exactly in the middle of
the side. There can be several entrances, but only 1 will actually connect to anything.
All the others will just be dead ends. This allows us to recursively solve the
problem in a way that wouldn't work in a general solution. I left in some of the code
I used while verifying this.
*/

const text = await Deno.readTextFile("./input.txt");
const roomTexts = text.split("\n\n\n");

const ID_REGEX = /Room "(.)":/

// get the value in a cell after room has been expanded
// not used anywhere in final solution, but it does work
function getCell(roomId, x, y, expansions) {
    if (expansions == -1) {
        return rooms[roomId].grid[y][x];
    }

    let pow = Math.pow(rooms[roomId].length, expansions + 1);
    let templateX = Math.floor(x / pow);
    let templateY = Math.floor(y / pow);
    let nextX = x % pow;
    let nextY = y % pow;
    let nextId = rooms[roomId].template[templateY][templateX];

    return getCell(nextId, nextX, nextY, expansions - 1);
}

// copied from day10.js
// normally I try not to copy too much, but I wasn't about to write this again
class Heap {

    constructor(comparator) {
        this.comparator = comparator;
        this.array = [];
    }

    push(node) {
        this.array.push(node);
        this.balanceUp(this.array.length - 1);
    }

    swap(n, m) {
        const hold = this.array[n];
        this.array[n] = this.array[m];
        this.array[m] = hold;
    }

    lessThan(n, m) {
        return this.comparator(this.array[n], this.array[m]) < 1;
    }

    balanceUp(n) {
        if (n == 0) {
            return;
        }

        const parentId = Math.floor((n - 1) / 2)
        if (this.lessThan(n, parentId)) {
            this.swap(n, parentId);
            this.balanceUp(parentId);
        }
    }

    balanceDown(n) {
        const childA = n * 2 + 1;

        if (this.array[childA] == undefined) {
            return;
        }
        const childB = n * 2 + 2;

        let child = (this.array[childB] == undefined || this.lessThan(childA, childB)) ? childA : childB;

        if (this.lessThan(child, n)) {
            this.swap(n, child);
            this.balanceDown(child);
        }
    }

    pop() {
        this.swap(0, this.array.length - 1);
        let ret = this.array.pop();

        this.balanceDown(0);
        return ret;
    }

    empty() {
        return this.array.length == 0;
    }
}

const DIRS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

// run path finding on the mundane grid (the one with # and .)
function pathFind(grid, startX, startY, endX, endY) {
    let searched = new Set();
    let toSearch = new Heap((a, b) => a.cost - b.cost);

    toSearch.push({
        "id": `${startX},${startY}`,
        x: startX,
        y: startY,
        cost: 0
    });

    while (!toSearch.empty()) {
        const current = toSearch.pop();
        const id = current.id;
        if (searched.has(id)) {
            continue;
        }

        searched.add(id);

        if (current.x == endX && current.y == endY) {
            return {
                success: true,
                cost: current.cost
            };
        }

        DIRS.map(dir => {
            const x = current.x + dir.x;
            const y = current.y + dir.y;
            return {
                id: `${x},${y}`,
                x: x,
                y: y,
                cost: current.cost + 1
            };
        }).filter(it => it.y >= 0 && it.y < grid.length && it.x >= 0 && it.x < grid[0].length)
            .filter(it => grid[it.y][it.x] == ".")
            .filter(it => !searched.has(it.id))
            .forEach(it => toSearch.push(it));

    }

    return {
        success: false,
        cost: Infinity
    }

}

function parseRoom(room) {
    let parts = room.split("\n\n");
    let id = ID_REGEX.exec(parts[0])[1];
    let template = parts[1].split("\n").map(it => it.split(""));
    let grid = parts[2].split("\n").map(it => it.split(""));

    // costs are a three level nested object
    // cost[recursion level][starting side ID][ending side ID]
    // recursion level -1 is the cost of crossing the room in mundane mode
    // recursion level 0 would produce the first grid shown in the example
    // recursion level 1 would produce the second grid in the example
    // recursion level 8 is what we are looking for
    //
    // note: the provided costs are always for moving across a room.
    // It also costs 1 unit to move from one room to the next
    let costs = { };
    costs[-1] = {};

    let entranceLocation = Math.floor(grid.length / 2);

    let entrances = [
        { id: "U", x: entranceLocation, y: 0 },
        { id: "D", x: entranceLocation, y: grid.length - 1 },
        { id: "L", x: 0, y: entranceLocation },
        { id: "R", x: grid.length - 1, y: entranceLocation }
    ];

    for (let i = 0; i < entrances.length; i++) {
        let start = entrances[i];
        costs[-1][start.id] = {};
        for (let j = 0; j < entrances.length; j++) {
            let end = entrances[j];
            let cost = pathFind(grid, start.x, start.y, end.x, end.y);
            costs[-1][start.id][end.id] = cost.cost;
        }
    }

    return { id, template, grid, costs };
}

function addRecursionLevel(room, recursionLevel) {
    let entranceLocation = Math.floor(room.grid.length / 2);
    let entrances = [
        { id: "U", x: entranceLocation, y: 0 },
        { id: "D", x: entranceLocation, y: room.grid.length - 1 },
        { id: "L", x: 0, y: entranceLocation },
        { id: "R", x: room.grid.length - 1, y: entranceLocation }
    ];

    room.costs[recursionLevel] = {};
    for (let i = 0; i < entrances.length; i++) {
        let start = entrances[i];
        room.costs[recursionLevel][start.id] = {};
        for (let j = 0; j < entrances.length; j++) {
            let end = entrances[j];
            let cost = pathFindLetters(room.template, start.x, start.y, start.id, end.x, end.y, end.id, recursionLevel - 1);
            room.costs[recursionLevel][start.id][end.id] = cost.cost;
        }
    }
}

function addRecursionLevels(maxRecursionLevel) {
    for (let r = 0; r <= maxRecursionLevel; r++) {
        Object.values(rooms).forEach(room => addRecursionLevel(room, r));
    }
}

const rooms = {};

const sideIds = ["U", "D", "L", "R"]

const sideToDirs = {
    "U": { x: 0, y: -1, newSide: "D" },
    "D": { x: 0, y: 1, newSide: "U" },
    "L": { x: -1, y: 0, newSide: "R" },
    "R": { x: 1, y: 0, newSide: "L" }
}

// run path finding on recursively expanded rooms
function pathFindLetters(grid, startX, startY, startSide, endX, endY, endSide, recursionLevel) {
    let searched = new Set();
    let toSearch = new Heap((a, b) => a.cost - b.cost);

    toSearch.push({
        "id": `${startX},${startY},${startSide}`,
        x: startX,
        y: startY,
        side: startSide,
        cost: 0
    });

    while (!toSearch.empty()) {
        const current = toSearch.pop();
        const id = current.id;
        const letter = grid[current.y][current.x];
        if (searched.has(id)) {
            continue;
        }

        searched.add(id);

        if (current.x == endX && current.y == endY && current.side == endSide) {
            return {
                success: true,
                cost: current.cost
            };
        }

        // option 1: move from one side of this letter to another
        let temp = sideIds.filter(sideId => sideId != current.side)
            .map(sideId => {
                return {
                    id: `${current.x},${current.y},${sideId}`,
                    x: current.x,
                    y: current.y,
                    side: sideId,
                    cost: rooms[letter].costs[recursionLevel][current.side][sideId] + current.cost
                }
            });

        temp.filter(it => it.cost < Infinity)
            .filter(it => !searched.has(it.id))
            .forEach(it => toSearch.push(it));

        // option 2: move to an adjacent square
        let nextX = sideToDirs[current.side].x + current.x;
        let nextY = sideToDirs[current.side].y + current.y;
        let nextSide = sideToDirs[current.side].newSide;

        let adjacent = {
            id: `${nextX},${nextY},${nextSide}`,
            x: nextX,
            y: nextY,
            side: nextSide,
            cost: current.cost + 1
        }

        if (adjacent.y >= 0 && adjacent.y < grid.length && adjacent.x >= 0 && adjacent.x < grid[0].length) {
            if (!searched.has(adjacent.id)) {
                toSearch.push(adjacent);
            }
        }
    }

    return {
        success: false,
        cost: Infinity
    };

}

// only used for verifying assumption stated at the top of the file.
function getAllSides(sideLength) {
    let out = [];

    // up
    for (let i = 0; i < sideLength; i++) {
        out.push({ x: i, y: 0, side: "U" });
    }

    // down
    for (let i = 0; i < sideLength; i++) {
        out.push({ x: i, y: sideLength - 1, side: "D" });
    }

    // left
    for (let i = 0; i < sideLength; i++) {
        out.push({ x: 0, y: i, side: "L" });
    }

    // right
    for (let i = 0; i < sideLength; i++) {
        out.push({ x: sideLength - 1, y: i, side: "R" });
    }

    out.forEach(it => it.id = `${it.x},${it.y},${it.side}`);
    return out;
}

// only used for verifying assumption stated at the top of the file.
function getAllPaths(room) {
    let sides = getAllSides(room.grid.length);
    let out = [];
    sides.forEach((start, sid) => {
        sides.filter((end, eid) => eid > sid).forEach(end => {
            let cost = pathFindLetters(room.template, start.x, start.y, start.side, end.x, end.y, end.side, 0);
            if (cost.cost < Infinity) {
                out.push({ start, end });
            }
        })
    });
    return out;
}

roomTexts.map(room => parseRoom(room, 2)).forEach(it => rooms[it.id] = it);
addRecursionLevels(8);

console.log(rooms["T"].costs[8]["L"]["R"]);
