// part 1

const text = await Deno.readTextFile("./input.txt");
const buttons = text.split(" ");

const APPEND_REGEX = /\[([0-9]+)\]/;
const MULT_REGEX = /\[\*([0-9]+)\]/;
const DIV_REGEX = /\[\/([0-9]+)\]/;
const CONVERT_REGEX = /\[([0-9])->([0-9])\]/;
const OCT_REGEX = /\[oct\]/;
const BKSP_REGEX = /\[bksp\]/;

function parseButton(button) {
    let match = APPEND_REGEX.exec(button);
    if (match) {
        return (input) => {
            if (input == "0") {
                return match[1];
            }
            return input + match[1];
        }
    }

    match = MULT_REGEX.exec(button);
    if (match) {
        return (input) => {
            return "" + (input * match[1]);
        }
    }

    match = DIV_REGEX.exec(button);
    if (match) {
        return (input) => {
            return "" + Math.floor(input / match[1]);
        }
    }

    match = CONVERT_REGEX.exec(button);
    if (match) {
        return (input) => {
            return input.replaceAll(match[1], match[2]);
        }
    }

    match = OCT_REGEX.exec(button);
    if (match) {
        return (input) => {
            return (input * 1).toString(8);
        }
    }

    match = BKSP_REGEX.exec(button);
    if (match) {
        return (input) => {
            if (input == "0") {
                return "0";
            }

            if (input.length == 1) {
                return "0";
            }
            return input.substring(0, input.length - 1);
        }
    }
}

const memo = {};
const actions = buttons.map(parseButton);


function getAllPossibilities(input, buttonPresses) {
    const key = `${input}:${buttonPresses}`;
    if (memo[key]) {
        return memo[key];
    }

    if (buttonPresses == 0) {
        return new Set([input]);
    }

    const out = new Set();

    for (let x = 0; x < actions.length; x++) {
        const action = actions[x];
        const next = action(input);
        const all = getAllPossibilities(next, buttonPresses - 1);
        Array.from(all).forEach(it => out.add(it));
    }
    memo[key] = out;
    return out;
}

function part1() {
    return Array.from(getAllPossibilities("0", 3)).map(it => it * 1).reduce((a, b) => a + b, 0);
}

console.log(part1())

function part2(input) {
    const out = new Set();
    const toSearch = new Set([input]);

    while (toSearch.size > 0) {
        const current = Array.from(toSearch)[0];
        out.add(current);
        toSearch.delete(current);

        for (let x = 0; x < actions.length; x++) {
            const action = actions[x];
            const next = action(current);
            if (next.length <= 4 && !out.has(next)) {
                toSearch.add(next);
            }
        }
    }

    return Array.from(out).map(it => it * 1).reduce((a, b) => a + b, 0);
}

console.log(part2("0"));
