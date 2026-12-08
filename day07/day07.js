// never mind, linear algebra isn't actually that bad

// part 1

const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

const LOC_REGEX = /([A-Z]+) is at ([0-9]+),([0-9]+)/;
const OFFSET_REGEX = /([A-Z]+) is \+?(-?[0-9]+),\+?(-?[0-9]+) from ([A-Z]+)/;
const HALFWAY_REGEX = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/;

const idToIndex = {};
let indexToId;

function getAllIds() {
    let ids = new Set();
    lines.filter(line => LOC_REGEX.test(line)).forEach(line => {
        const match = LOC_REGEX.exec(line);
        ids.add(match[1]);
    });

    lines.filter(line => OFFSET_REGEX.test(line)).forEach(line => {
        const match = OFFSET_REGEX.exec(line);
        ids.add(match[1]);
        ids.add(match[4]);
    });

    lines.filter(line => HALFWAY_REGEX.test(line)).forEach(line => {
        const match = HALFWAY_REGEX.exec(line);
        ids.add(match[1]);
        ids.add(match[2]);
        ids.add(match[3]);
    });

    indexToId = Array.from(ids).sort((a, b) => a.localeCompare(b));
    indexToId.forEach((it, i) => idToIndex[it] = i);
}

getAllIds();

function createZeroArray(length) {
    const out = [];
    for (let i = 0; i < length; i++) {
        out.push(0);
    }
    return out;
}

function parseLine(line) {
    const left = createZeroArray(indexToId.length);
    let x = 0;
    let y = 0;

    if (LOC_REGEX.test(line)) {
        const match = LOC_REGEX.exec(line);
        left[idToIndex[match[1]]] = 1;
        x = match[2] * 1;
        y = match[3] * 1;
    }

    if (OFFSET_REGEX.test(line)) {
        const match = OFFSET_REGEX.exec(line);
        left[idToIndex[match[1]]] = 1;
        left[idToIndex[match[4]]] = -1;
        x = match[2] * 1;
        y = match[3] * 1;
    }

    if (HALFWAY_REGEX.test(line)) {
        const match = HALFWAY_REGEX.exec(line);
        left[idToIndex[match[1]]] = 1;
        left[idToIndex[match[2]]] = -0.5;
        left[idToIndex[match[3]]] = -0.5;
    }

    return {left, x, y};
}

function createMatrix() {
    let matrix = lines.map(parseLine);
    return matrix;
}

function compare(row1, row2) {
    for (let i = 0; i < row1.left.length; i++) {
        if (row1.left[i] != row2.left[i]) {
            return row2.left[i] - row1.left[i];
        }
    }

    return 0;
}

function normalize(row) {
    let leadingDigit = row.left.filter(it => it != 0)[0];
    let x = row.x / leadingDigit + 0;
    let y = row.y / leadingDigit + 0;
    let left = row.left.map(it => it / leadingDigit + 0);
    return {left, x, y}
}

// subtract row a from row b
function subtract(a, b) {
    let leadingIndex = a.left.map((it, i) => it == 0 ? -1 : i).filter(it => it >= 0)[0];

    if (leadingIndex == undefined) {
        return;
    }

    let toSubtract = b.left[leadingIndex];

    b.x = b.x - (toSubtract * a.x);
    b.y = b.y - (toSubtract * a.y);
    b.left = b.left.map((it, i) => it - (toSubtract * a.left[i]));
}

function result(row) {
    const numberOfOnes = row.left.filter(it => it != 0).length;
    if (numberOfOnes != 1) {
        return null;
    }

    let leadingIndex = row.left.map((it, i) => it == 0 ? -1 : i).filter(it => it >= 0)[0];
    if (leadingIndex == undefined) {
        return null;
    }

    return {id: indexToId[leadingIndex], x: row.x, y: row.y};


}

function solve(matrix) {

    matrix = matrix.map(normalize).sort(compare);

    for (let i = 0; i < matrix.length; i++) {
        let a = matrix[i];
        for (let j = i + 1; j < matrix.length; j++) {
            let b = matrix[j];
            subtract(a, b);
        }
        matrix = matrix.map(normalize).sort(compare);
    }

    for (let i = matrix.length - 1; i > 0; i--) {
        let a = matrix[i];
        for (let j = i - 1; j >= 0; j--) {
            let b = matrix[j];
            subtract(a, b);
        }
        matrix = matrix.map(normalize).sort(compare);
    }

    return matrix.map(result).filter(it => it != null);
}

let solution = solve(createMatrix());

console.log(solution.filter(it => it.id == "SHOVEL")[0]);
console.log(solution.filter(it => it.id == "X")[0]);
