// part 1

const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

function part1() {
    return lines.map(score).reduce((a, b) => a + b, 0);
}

function score(input) {
    for (let i = 1; i < input.length; i++) {
        if (test(input, i)) {
            return i;
        }
    }
    return input.length;
}

function test(input, length) {
    for (let i = 0; i < length; i++) {
        const set = new Set(input.split("").filter((it, n) => n % length == i).filter(it => it != "?"));
        if (set.size > 1) {
            return false;
        }
    }
    return true;
}

console.log(part1())

console.log(score(lines.join("")));