// part 1

const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");
const numbers = lines.map(it => it * 1);

function part1() {
    const counts = {};
    numbers.forEach(num => {
        if (counts[num] == undefined) {
            counts[num] = 1;
        } else {
            counts[num] = counts[num] + 1;
        }
    });

    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(it => it[0] * 1)
        .reduce((a, b) => a * b, 1);
}

console.log(part1());

function part2() {
    const counts = {};
    numbers.forEach(num => {
        if (counts[num] == undefined) {
            counts[num] = 1;
        } else {
            counts[num] = counts[num] + 1;
        }
    });

    return Object.entries(counts)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .map(it => it[0] * 1)
        .reduce((a, b) => a * b, 1);
}

console.log(part2());