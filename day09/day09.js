const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");
const grid = lines.map(line => line.split(""));

const blocks = {
    "up": {
        "#": ["|", "L", "J"],
        "border": ["|", "L", "J"],
        ".": [],
        "|": ["-", "7", "F"],
        "-": ["|", "L", "J"],
        "F": ["-", "7", "F"],
        "7": ["-", "7", "F"],
        "L": ["|", "L", "J"],
        "J": ["|", "L", "J"],
    },
    "down": {
        "#": ["|", "7", "F"],
        "border": ["|", "7", "F"],
        ".": [],
        "|": ["-", "L", "J"],
        "-": ["|", "7", "F"],
        "F": ["|", "7", "F"],
        "7": ["|", "7", "F"],
        "L": ["-", "L", "J"],
        "J": ["-", "L", "J"],
    },
    "left": {
        "#": ["-", "J", "7"],
        "border": ["-", "J", "7"],
        ".": [],
        "|": ["-", "J", "7"],
        "-": ["|", "L", "F"],
        "F": ["|", "L", "F"],
        "7": ["-", "J", "7"],
        "L": ["|", "L", "F"],
        "J": ["-", "J", "7"],
    },
    "right": {
        "#": ["-", "F", "L"],
        "border": ["-", "F", "L"],
        ".": [],
        "|": ["-", "F", "L"],
        "-": ["|", "J", "7"],
        "F": ["-", "F", "L"],
        "7": ["|", "J", "7"],
        "L": ["-", "F", "L"],
        "J": ["|", "J", "7"],
    },
}

function getCell(x, y, overrides) {
    if (x < 0 || x >= grid[0].length) {
        return "border";
    }
    if (y < 0 || y >= grid.length) {
        return "border";
    }

    const id = `${x},${y}`;
    if (overrides && overrides[id] != undefined) {
        return overrides[id];
    }

    return grid[y][x];
}

function calculateOptions(x, y, overrides) {
    let current = getCell(x, y, overrides);
    if (current != ".") {
        return null;
    }

    const options = new Set(["|", "-", "F", "7", "L", "J"]);
    let up = getCell(x, y - 1, overrides);
    let down = getCell(x, y + 1, overrides);
    let left = getCell(x - 1, y, overrides);
    let right = getCell(x + 1, y, overrides);

    blocks["up"][up].forEach(it => options.delete(it));
    blocks["down"][down].forEach(it => options.delete(it));
    blocks["left"][left].forEach(it => options.delete(it));
    blocks["right"][right].forEach(it => options.delete(it));

    return options;
}

function part1Step() {
    let changed = false;
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[0].length; x++) {
            let option = calculateOptions(x, y);
            if (option != null && option.size == 1) {
                grid[y][x] = Array.from(option)[0];
                changed = true;
            }
        }
    }
    return changed;
}

const components = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13
}

function score() {
    let out = 0;
    grid.forEach((row, y) => {
        row.forEach((cell, x) => {
            if (components[cell]) {
                out += components[cell] * (1 + (1000 * x) + y);
            }
        });
    });

    return out;
}

function printGrid() {
    console.log(grid.map(it => it.join("")).join("\n"));
}

function part1() {
    let changed = true;
    while (changed) {
        changed = part1Step();
    }

    return score();
}

const DIRS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

function getPoolMembers(x, y) {
    if (getCell(x, y) != ".") {
        return new Set();
    }
    const toSearch = new Set([`${x},${y}`]);
    const searched = new Set();

    while (toSearch.size > 0) {
        const current = Array.from(toSearch)[0];
        toSearch.delete(current);
        searched.add(current);
        const split = current.split(",");
        const x = split[0] * 1;
        const y = split[1] * 1;
        DIRS.filter(dir => getCell(dir.x + x, dir.y + y) == ".")
            .map(dir => `${dir.x + x},${dir.y + y}`)
            .filter(it => !searched.has(it))
            .forEach(it => toSearch.add(it));
    }

    return searched;
}

function getAllPools() {
    let pools = {};
    let foundPoolSquares = new Set();
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[0].length; x++) {
            const id = `${x},${y}`;
            if (!foundPoolSquares.has(id)) {
                let poolMembers = getPoolMembers(x, y);
                if (poolMembers.size > 0) {
                    pools[id] = poolMembers;
                    Array.from(poolMembers).forEach(it => foundPoolSquares.add(it));
                }
            }
        }
    }

    return pools;
}

function poolOptions(pool, overrides) {
    if (pool.size == 0) {
        return [[]];
    }

    let id = Array.from(pool)[0];
    let split = id.split(",");
    const x = split[0] * 1;
    const y = split[1] * 1;


    let options = calculateOptions(x, y, overrides);

    if (options.size == 0) {
        return null;
    }

    let out = [];

    Array.from(options).forEach(option => {

        overrides[id] = option;
        pool.delete(id);

        let next = poolOptions(pool, overrides);

        if (next != null) {
            next.forEach(it => it.push({ id: id, value: option }))
            next.forEach(it => out.push(it));
        }


        pool.add(id);
        delete overrides[`${x},${y}`];
    });

    return out;
}

const ADJACENT = {
    "|": [{ x: 0, y: 1 }, { x: 0, y: -1 }],
    "-": [{ x: 1, y: 0 }, { x: -1, y: 0 }],
    "L": [{ x: 1, y: 0 }, { x: 0, y: -1 }],
    "J": [{ x: -1, y: 0 }, { x: 0, y: -1 }],
    "F": [{ x: 1, y: 0 }, { x: 0, y: 1 }],
    "7": [{ x: -1, y: 0 }, { x: 0, y: 1 }],
    ".": [],
    "#": [],
    "border": []
}

function getWormMembers(poolNodes, x, y) {
    const toSearch = new Set([`${x},${y}`]);
    const searched = new Set();
    const idToValue = {};
    const ends = new Set();
    poolNodes.forEach(it => idToValue[it.id] = it.value);

    while (toSearch.size > 0) {
        const current = Array.from(toSearch)[0];
        toSearch.delete(current);
        searched.add(current);
        const split = current.split(",");
        const x = split[0] * 1;
        const y = split[1] * 1;
        const value = idToValue[current];

        ADJACENT[value]
            .map(dir => `${dir.x + x},${dir.y + y}`)
            .filter(it => idToValue[it] != undefined)
            .filter(it => !searched.has(it))
            .forEach(it => toSearch.add(it));

        ADJACENT[value]
            .map(dir => `${dir.x + x},${dir.y + y}`)
            .filter(it => idToValue[it] == undefined)
            .forEach(it => ends.add(it));
    }

    return { members: searched, ends: ends };
}

function findAllWorms(poolNodes) {
    const searched = new Set();
    const worms = [];
    poolNodes.forEach(node => {
        if (searched.has(node.id)) {
            return;
        }

        let split = node.id.split(",");
        let x = split[0] * 1;
        let y = split[1] * 1;
        let worm = getWormMembers(poolNodes, x, y);
        Array.from(worm.members).forEach(it => searched.add(it));
        worms.push(worm.ends);
    });

    return worms;
}

function wormId(worms) {
    return worms.map(worm => Array.from(worm).sort((a, b) => a.localeCompare(b)).join("|")).sort((a, b) => a.localeCompare(b)).join("&")
}

function endsConnect(x1, y1, x2, y2) {
    const toSearch = new Set([`${x1},${y1}`]);
    const searched = new Set();

    while (toSearch.size > 0) {
        const current = Array.from(toSearch)[0];
        toSearch.delete(current);
        searched.add(current);
        const split = current.split(",");
        const x = split[0] * 1;
        const y = split[1] * 1;

        if (x == x2 && y == y2) {
            return true;
        }
        const value = getCell(x, y);

        ADJACENT[value]
            .map(dir => `${dir.x + x},${dir.y + y}`)
            .filter(it => !searched.has(it))
            .forEach(it => toSearch.add(it));
    }

    return false;
}

function endIdsConnect(id1, id2) {
    const split1 = id1.split(",");
    const x1 = split1[0] * 1;
    const y1 = split1[1] * 1;
    const split2 = id2.split(",");
    const x2 = split2[0] * 1;
    const y2 = split2[1] * 1;
    return endsConnect(x1, y1, x2, y2);
}

// gets rid of pool arrangements that create a non-unique connection pattern.
function cullPoolOptions(options) {
    const worms = [];
    options.forEach((option, i) => {
        const allWorms = findAllWorms(option);
        const hasSelfLoop = allWorms.some(it => it.size == 1 || it.size == 0);
        const hasLoop = allWorms.filter(it => it.size == 2).some(it => {
            const endIds = Array.from(it);
            return endIdsConnect(endIds[0], endIds[1]);
        });

        worms.push({
            id: i,
            wormId: wormId(allWorms),
            nodes: option,
            hasSelfLoop: hasSelfLoop,
            hasLoop: hasLoop
        });
    });

    const wormIdToCount = {};

    worms.forEach(worm => {
        if (wormIdToCount[worm.wormId] == undefined) {
            wormIdToCount[worm.wormId] = 1;
        } else {
            wormIdToCount[worm.wormId]++;
        }
    });

    return worms
        .filter(worm => wormIdToCount[worm.wormId] == 1)
        .filter(worm => !worm.hasSelfLoop)
        .filter(worm => !worm.hasLoop)
        .map(worm => worm.nodes);
}

// gets rid of pool arrangements that create a self loop
function cullPoolOptions2(options) {


}

function part2() {
    let pools = getAllPools();

    while (Object.values(pools).length > 0) {
        let allOptions = Object.values(pools).map(it => poolOptions(it, {})).map(it => cullPoolOptions(it));

        let sets = allOptions.map(poolOptions => poolOptions.map(poolOption => new Set(poolOption.map(node => `${node.id},${node.value}`))).reduce((a,b) => a.intersection(b)));

        sets.flatMap(it => Array.from(it)).forEach(it => {
            let split = it.split(",");
            let x = split[0] * 1;
            let y = split[1] * 1;
            let value = split[2];
            grid[y][x] = value;
        })

        pools = getAllPools();

    }

    return grid;
}

function verifySolution() {
    const toSearch = new Set([`0,0`]);
    const searched = new Set();
    const ends = new Set();

    while (toSearch.size > 0) {
        const current = Array.from(toSearch)[0];
        toSearch.delete(current);
        searched.add(current);
        const split = current.split(",");
        const x = split[0] * 1;
        const y = split[1] * 1;
        const value = grid[y][x];

        ADJACENT[value]
            .map(dir => `${dir.x + x},${dir.y + y}`)
            .filter(it => !searched.has(it))
            .forEach(it => toSearch.add(it));

    }

    return { members: searched, ends: ends };
}


console.log(part1())

part2()

console.log(score())
