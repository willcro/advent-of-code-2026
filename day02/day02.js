const text = await Deno.readTextFile("./input.txt");
const instructions = text.split("");

const colors = "roygbv";
const colorMap = Object.fromEntries(Object.entries(colors.split("")).map(it => [it[1], it[0] * 1]));
const mod = colors.length;

function part1() {
    return instructions.map(it => colorMap[it]).reduce((a, b) => a + (((((b - (a % mod)) + mod) % mod) - mod) % mod) + mod, 0);
}

console.log(part1())

function part2() {
    const counts = {};
    colors.split("").forEach(it => counts[it] = 0);
    instructions.forEach(it => counts[it]++);

    const order = "rvbgyo".split("");
    let i = 0;
    let next = mod;
    let ret = 0;

    for(let i = 0; i < order.length; i++) {
        const letter = order[i];
        if (counts[letter] > 0) {
            // jump to next letter
            ret += next;

            // handle all the jumps within a letter
            ret += mod * (counts[letter] - 1);

            // set cost to jump to next letter
            next = mod - 1;
        } else {
            next -= 1;
        }
    }

    return ret;

}

console.log(part2());