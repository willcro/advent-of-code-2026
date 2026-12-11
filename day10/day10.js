const text = await Deno.readTextFile("./input.txt");
const regions = text.split("\n\n");

// this is probably the 3rd year in a row I have implemented a heap.
// I am going to try to do it from memory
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


function regionToGrid(region) {
    return region.split("\n").map(it => it.split(""));
}

function findAll(grid, character) {
    let out = [];

    grid.forEach((row, y) => row.forEach((cell, x) => {
        if (cell == character) {
            out.push({ x, y });
        }
    }));

    return out;
}

function solveRegion(region) {
    const grid = regionToGrid(region);
    const robots = findAll(grid, "@");
    return robots.map(robot => pathFind(grid, robot.x, robot.y, "S").cost).reduce((a, b) => a + b, 0);
}

function parse(id) {
    const split = id.split(",");
    return {
        x: split[0] * 1,
        y: split[1] * 1
    }
}

const DIRS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

function pathFind(grid, x, y, goal) {
    const out = {};
    const searched = new Set();
    const toSearch = new Heap((a, b) => a.cost - b.cost);
    toSearch.push({ x, y, id: `${x},${y}`, cost: 0 });

    while (!toSearch.empty()) {
        const current = toSearch.pop();
        if (searched.has(current.id)) {
            continue;
        }

        out[current.id] = current;

        if (grid[current.y][current.x] == goal) {
            return {
                cost: current.cost,
                success: true,
                nodes: out
            };
        }

        searched.add(current.id);

        const next = DIRS.map(dir => {
            return {
                x: dir.x + current.x,
                y: dir.y + current.y,
                id: `${dir.x + current.x},${dir.y + current.y}`,
                cost: current.cost + 1
            };
        });

        next.filter(it => !searched.has(it.id))
            .filter(it => grid[it.y][it.x] != "#")
            .forEach(it => toSearch.push(it));
    }

    return {
        cost: Infinity,
        success: false,
        nodes: out
    };
}

function part1() {
    return regions.map(solveRegion).reduce((a, b) => a * b, 1);
}

function robotsToId(robots) {
    return robots.map(robot => `${robot.x},${robot.y}`).join("|");
}

function calculateHeuristic(robots, coordsToCost) {
    return robots.map(it => `${it.x},${it.y}`).map(it => coordsToCost[it]).reduce((a, b) => Math.max(a, b), 0);
}

function moveRobots(grid, robots, dir) {
    let robotsCopy = JSON.parse(JSON.stringify(robots));
    return robotsCopy.map(robot => {
        let x = robot.x + dir.x;
        let y = robot.y + dir.y;

        if (grid[y][x] == "#") {
            return robot;
        }

        return { x, y };
    });

}

function part2PathFind(grid, robots, costs) {
    const searched = new Set();
    const toSearch = new Heap((a, b) => a.total - b.total);

    toSearch.push({
        robots,
        id: robotsToId(robots),
        cost: 0,
        heuristic: calculateHeuristic(robots, costs),
        total: 0 + calculateHeuristic(robots, costs)
    });

    while (!toSearch.empty()) {
        const current = toSearch.pop();
        if (searched.has(current.id)) {
            continue;
        }

        if (current.heuristic == 0) {
            return {
                cost: current.cost,
                success: true
            };
        }

        searched.add(current.id);

        const next = DIRS.map(dir => {
            const movedRobots = moveRobots(grid, current.robots, dir);
            const heuristic = calculateHeuristic(movedRobots, costs);
            const id = robotsToId(movedRobots);

            return {
                robots: movedRobots,
                id: id,
                cost: current.cost + 1,
                heuristic: heuristic,
                total: current.cost + 1 + heuristic
            };
        });

        next.filter(it => !searched.has(it.id))
            .forEach(it => toSearch.push(it));
    }

    return {
        cost: Infinity,
        success: false
    };
}

function getCosts(grid) {
    const out = {};
    const shelters = findAll(grid, "S");
    shelters.map(shelter => pathFind(grid, shelter.x, shelter.y, "?").nodes)
        .flatMap(it => Object.values(it))
        .forEach(it => out[it.id] = it.cost);
    return out;
}

function part2() {
    return regions.map(region => {
        const grid = regionToGrid(region);
        const robots = findAll(grid, "@");
        const costs = getCosts(grid);
        const pathFind = part2PathFind(grid, robots, costs);
        return pathFind.cost;
    }).reduce((a, b) => a * b, 1);

}

console.log(part1());

console.log(part2());
