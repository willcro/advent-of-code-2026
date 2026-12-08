const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

const seed = lines[0].split(" ")[1];
const start = lines[1].split(" ")[2] * 1;
const length = lines[2].split(" ")[2] * 1;
const requiredLength = start + length;

function part1() {
    let step = 1;
    let password = seed;
    
    while (password.length < requiredLength) {
        let suffix = password.substr(step - 1, step);
        let reversed = suffix.split("").reverse().join("");
        password = password + reversed;
        step++
    }

    return password.substr(start - 1, length);
}

// finds the value of the nth triangular number
function triangle(n) {
    return ((n * n) + n) / 2n;
}

// finds the index of the first triangular number that is greater than or 
// equal to x, as well as the offset from the previous one
function inverseTriangle(x) {
    let root = sqrt(8n * x + 1n);
    if (root.exact) {
        let batch = (root.sqrt - 1n) / 2n;
        let offset = batch;
        return {batch, offset}
    } else {
        let batch = ((root.sqrt - 1n) / 2n) + 1n;
        let previous = triangle(batch - 1n);
        let offset = x - previous;
        return {batch, offset};
    }
}

// uses a binary search to find the approximate square root of a BigInt
// there is probably a better way to do this, but it got the job done.
function sqrt(x) {
    let res = 1n;
    let pow = 0n
    while ((res * res) < x) {
        res = res * 2n;
        pow++;
    }

    if ((res * res) == x) {
        return {exact: true, sqrt: res};
    }

    res = res / 2n;
    let adder = res / 2n;

    for (let i = pow - 1n; i >= 0n; i--) {
        res = res + adder;

        if (res * res == x) {
            return {exact: true, sqrt: res};
        }

        if (res * res > x) {
            res = res - adder;
        }
        adder = adder / 2n;
    }

    return {exact: false, sqrt: res}
}

// works backwards from the end recursively to find the letter at huge positions
// Runs in O(log(n)), so it is actually pretty fast
function letterAtPosition(n) {
    if (n <= seed.length) {
        const intValue = n.toString() * 1;
        return seed.substr(intValue - 1, 1);
    }

    let next = inverseTriangle(n - BigInt(seed.length));
    let nextPosition = next.batch + (next.batch - next.offset);

    return letterAtPosition(nextPosition);
}

function part2() {
    let out = "";

    for (let i = 100000000000000n + BigInt(start); i < 100000000000000n + BigInt(start) + BigInt(length); i++) {
        out = out + letterAtPosition(i);
    }

    return out;
}

console.log(part1());
console.log(part2());
