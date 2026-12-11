const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

const ADD_REGEX = /acc = acc \+ (-?[0-9]+)( if acc (<|>) (-?[0-9]+))?/;
const SUB_REGEX = /acc = (-?[0-9]+) - acc( if acc (<|>) (-?[0-9]+))?/;

function lineToFowardFunction(line) {
    if (ADD_REGEX.test(line)) {
        const match = ADD_REGEX.exec(line);
        const adder = match[1] * 1;
        return (acc) => {
            if (match[3] == "<" && acc < (match[4] * 1)) {
                return adder + acc;
            } else if (match[3] == ">" && acc > (match[4] * 1)) {
                return adder + acc;
            } else if (match[2] == undefined) {
                return adder + acc;
            } else {
                return acc;
            }
        }

    }

    if (SUB_REGEX.test(line)) {
        const match = SUB_REGEX.exec(line);
        const adder = match[1] * 1;
        return (acc) => {
            if (match[3] == "<" && acc < (match[4] * 1)) {
                return adder - acc;
            } else if (match[3] == ">" && acc > (match[4] * 1)) {
                return adder - acc;
            } else if (match[2] == undefined) {
                return adder - acc;
            } else {
                return acc;
            }
        }
    }
}

function lineToBackwardFunction(line) {
    if (ADD_REGEX.test(line)) {
        const match = ADD_REGEX.exec(line);
        const adder = match[1] * 1;
        return (acc) => {
            if (match[2] != undefined) {
                const option1 = acc - adder;
                const option2 = acc;
                return [option1, option2];
            } else {
                return [acc - adder];
            }
        }

    }

    if (SUB_REGEX.test(line)) {
        const match = SUB_REGEX.exec(line);
        const adder = match[1] * 1;
        return (acc) => {
            if (match[2] != undefined) {
                const option1 = -1 * (acc - adder);
                const option2 = acc;
                return [option1, option2];
            } else {
                return [-1 * (acc - adder)];
            }
        }
    }
}

function lineToBackwardBucketFunction(line) {
    if (ADD_REGEX.test(line)) {
        const match = ADD_REGEX.exec(line);
        const adder = match[1] * 1;
        return (bucket) => {
            let shiftedBucket = { min: bucket.min - adder, max: bucket.max - adder };
            if (match[3] == "<") {
                let number = match[4] * 1;
                if (number > shiftedBucket.min && number <= shiftedBucket.max) {
                    return [{ min: shiftedBucket.min, max: number - 1 }, { min: number, max: shiftedBucket.max }];
                } else {
                    return [shiftedBucket];
                }
            } else if (match[3] == ">") {
                let number = match[4] * 1;
                if (number >= shiftedBucket.min && number < shiftedBucket.max) {
                    return [{ min: shiftedBucket.min, max: number }, { min: number + 1, max: shiftedBucket.max }];
                } else {
                    return [shiftedBucket];
                }
            } else {
                return [shiftedBucket];
            }
        }

    }

    if (SUB_REGEX.test(line)) {
        const match = SUB_REGEX.exec(line);
        const adder = match[1] * 1;
        return (bucket) => {
            let shiftedBucket = { min: -1 * (bucket.max - adder), max: -1 * (bucket.min - adder) };
            if (match[3] == "<") {
                let number = match[4] * 1;
                if (number > shiftedBucket.min && number <= shiftedBucket.max) {
                    return [{ min: shiftedBucket.min, max: number - 1 }, { min: number, max: shiftedBucket.max }];
                } else {
                    return [shiftedBucket];
                }
            } else if (match[3] == ">") {
                let number = match[4] * 1;
                if (number >= shiftedBucket.min && number < shiftedBucket.max) {
                    return [{ min: shiftedBucket.min, max: number }, { min: number + 1, max: shiftedBucket.max }];
                } else {
                    return [shiftedBucket];
                }
            } else {
                return [shiftedBucket];
            }
        }
    }
}

function lineToBucketFunction(line) {
    if (ADD_REGEX.test(line)) {
        const match = ADD_REGEX.exec(line);
        const adder = match[1] * 1;
        return (bucket) => {
            if (match[3] == "<") {
                const number = match[4] * 1;
                if (bucket.min < number && bucket.max >= number) {
                    return [{ min: bucket.min + adder, max: adder + number - 1, count: bucket.count }, { min: number, max: bucket.max, count: bucket.count }];
                } else if (bucket.max < number) {
                    return [{ min: bucket.min + adder, max: bucket.max + adder, count: bucket.count }];
                } else {
                    return [{ min: bucket.min, max: bucket.max, count: bucket.count }];
                }
            } else if (match[3] == ">") {
                const number = match[4] * 1;
                if (bucket.min <= number && bucket.max > number) {
                    return [{ min: bucket.min, max: number, count: bucket.count }, { min: number + 1 + adder, max: bucket.max + adder, count: bucket.count }];
                } else if (bucket.max <= number) {
                    return [{ min: bucket.min, max: bucket.max, count: bucket.count }];
                } else {
                    return [{ min: bucket.min + adder, max: bucket.max + adder, count: bucket.count }];
                }
            } else {
                return [{ min: bucket.min + adder, max: bucket.max + adder, count: bucket.count }];
            }

        }

    }

    if (SUB_REGEX.test(line)) {
        const match = SUB_REGEX.exec(line);
        const adder = match[1] * 1;
        return (bucket) => {
            if (match[3] == "<") {
                const number = match[4] * 1;
                if (bucket.min < number && bucket.max >= number) {
                    return [{ min: adder - (number - 1), max: adder - bucket.min, count: bucket.count }, { min: number, max: bucket.max, count: bucket.count }];
                } else if (bucket.max < number) {
                    return [{ min: adder - bucket.max, max: adder - bucket.min, count: bucket.count }];
                } else {
                    return [{ min: bucket.min, max: bucket.max, count: bucket.count }];
                }
            } else if (match[3] == ">") {
                const number = match[4] * 1;
                if (bucket.min <= number && bucket.max > number) {
                    return [{ min: bucket.min, max: number, count: bucket.count }, { min: adder - bucket.max, max: adder - (number + 1), count: bucket.count }];
                } else if (bucket.max <= number) {
                    return [{ min: bucket.min, max: bucket.max, count: bucket.count }];
                } else {
                    return [{ min: adder - bucket.max , max: adder - bucket.min, count: bucket.count }];
                }
            } else {
                return [{ min: adder - bucket.max, max: adder - bucket.min, count: bucket.count }];
            }

        }

    }
}

function part1() {
    return lines.map(lineToFowardFunction).reduce((a, b) => b(a), 2026);
}

function part2() {
    const forwardFunctions = lines.map(lineToFowardFunction).reverse();
    const backwardFunctions = lines.map(lineToBackwardFunction).reverse();
    let accs = [2026];

    for (let i = 0; i < backwardFunctions.length; i++) {
        console.log(i);
        const next = new Set();
        const forward = forwardFunctions[i];
        const backward = backwardFunctions[i];
        for (let j = 0; j < accs.length; j++) {
            let acc = accs[j];
            backward(acc).filter(it => forward(it) == acc).forEach(it => next.add(it));
        }
        accs = Array.from(next);
    }

    return accs.sort((a, b) => a - b);
}

let answers = [412, 415, 416, 421, 422, 423, 424, 429, 430, 433, 438, 441, 442, 447,
    448, 449, 450, 455, 456, 459, 460, 463, 464, 469, 470, 471, 472, 477,
    478, 481, 486, 489, 490, 495, 496, 497, 498, 503, 504, 507];

function createRanges(list) {
    let flattened = [];
    list.forEach(it => flattened.push({min: it, max: it, count: 0}));

    for (let i = 0; i < list.length - 1; i++) {
        const min = list[i] + 1;
        const max = list[i + 1] - 1;

        if (min <= max) {
            flattened.push({min, max, count: 0});
        }
    }

    return flattened.sort((a, b) => a.min - b.min);
}

function flattenBuckets(buckets) {
    let nodes = new Set();
    buckets.forEach(bucket => {
        nodes.add(bucket.min);
        nodes.add(bucket.max);
    });

    let sorted = Array.from(nodes).sort((a, b) => a - b);

    let flattened = createRanges(sorted);

    // this is where most of the time is spent.
    // a binary search or something could speed this up, but whatever
    buckets.forEach(bucket => {
        flattened.forEach(flat => {
            if (bucket.min <= flat.min && bucket.max >= flat.max) {
                flat.count += bucket.count;
            }
        })
    })

    return flattened;
}

function part2Attempt2(goal) {
    let start = [{ min: -Infinity, max: Infinity, count: 1 }];
    let buckets = lines.map(lineToBucketFunction).reduce((buckets, func) => flattenBuckets(buckets.flatMap(func)), start).sort((a, b) => a.min - b.min);

    return buckets.filter(bucket => bucket.min <= goal && bucket.max >= goal)[0].count;
}

console.log(part1());

console.log(part2Attempt2(2026));

