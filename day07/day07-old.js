// first attempt at the solution. Really wanted to avoid linear algebra

// part 1

const text = await Deno.readTextFile("./input.txt");
const lines = text.split("\n");

const LOC_REGEX = /([A-Z]+) is at ([0-9]+),([0-9]+)/;
const OFFSET_REGEX = /([A-Z]+) is \+?(-?[0-9]+),\+?(-?[0-9]+) from ([A-Z]+)/;
const HALFWAY_REGEX = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/;

function getAllLocations() {
    const synonymMap = reduceSynonyms(findSynonyms());
    const parsed = new Set();
    const locations = {};
    let done = false;

    while (!done) {
        done = true;
        const unparsed = lines.filter(line => !parsed.has(line));

        unparsed.filter(line => LOC_REGEX.test(line)).forEach(line => {
            const match = LOC_REGEX.exec(line);
            locations[synonymMap[match[1]]] = { x: match[2] * 1, y: match[3] * 1 };
            parsed.add(line);
            done = false;
        });

        unparsed.filter(line => OFFSET_REGEX.test(line)).forEach(line => {
            const match = OFFSET_REGEX.exec(line);
            let destination = synonymMap[match[1]];
            let source = locations[synonymMap[match[4]]];
            let xOffset = match[2] * 1;
            let yOffset = match[3] * 1;
            if (source != undefined) {
                locations[destination] = { x: source.x + xOffset, y: source.y + yOffset };
                parsed.add(line);
                done = false;
            }

            destination = synonymMap[match[4]];
            source = locations[synonymMap[match[1]]];
            xOffset = match[2] * -1;
            yOffset = match[3] * -1;
            if (source != undefined) {
                locations[destination] = { x: source.x + xOffset, y: source.y + yOffset };
                parsed.add(line);
                done = false;
            }
        });

        unparsed.filter(line => HALFWAY_REGEX.test(line)).forEach(line => {
            const match = HALFWAY_REGEX.exec(line);

            let destination = synonymMap[match[1]];
            let a = locations[synonymMap[match[1]]];
            let b = locations[synonymMap[match[2]]];
            let c = locations[synonymMap[match[3]]];
            if (b != undefined && c != undefined) {
                locations[destination] = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
                parsed.add(line);
                done = false;
            }

            destination = synonymMap[match[2]];
            if (a != undefined && c != undefined) {
                locations[destination] = { x: (2 * a.x) - c.x, y: (2 * a.y) - c.y };
                parsed.add(line);
                done = false;
            }

            destination = synonymMap[match[3]];
            if (a != undefined && b != undefined) {
                locations[destination] = { x: (2 * a.x) - b.x, y: (2 * a.y) - b.y };
                parsed.add(line);
                done = false;
            }
        });

    }
    return locations;
}

function add(object, key, entry) {
    if (object[key] == undefined) {
        object[key] = [entry];
    } else {
        object[key].push(entry);
    }
}

function addAll(object, key, entry) {
    if (object[key] == undefined) {
        object[key] = new Set(entry);
    } else {
        entry.forEach(it => object[key].add(it));
    }
}

function findSynonyms() {
    const definitionToId = {};

    lines.filter(line => LOC_REGEX.test(line)).forEach(line => {
        const match = LOC_REGEX.exec(line);
        let key = `(${match[2]},${match[3]})`;
        add(definitionToId, key, match[1])
    });

    lines.filter(line => OFFSET_REGEX.test(line)).forEach(line => {
        const match = OFFSET_REGEX.exec(line);
        add(definitionToId, `${match[4]} + (${match[2]},${match[3]})`, match[1]);
        add(definitionToId, `${match[1]} + (${-match[2]},${-match[3]})`, match[4]);
    });

    lines.filter(line => HALFWAY_REGEX.test(line)).forEach(line => {
        const match = HALFWAY_REGEX.exec(line);
        add(definitionToId, `${match[2]}/2+${match[3]}/2`, match[1]);
        add(definitionToId, `${match[3]}/2+${match[2]}/2`, match[1]);

        add(definitionToId, `2*${match[1]}-${match[3]}`, match[2]);
        add(definitionToId, `2*${match[1]}-${match[2]}`, match[3]);
    });


    return Object.values(definitionToId);
}

function findTransitiveSynonyms(synonyms, word) {
    let out = new Set();

    let toSearch = new Set([word])

    while (toSearch.size > 0) {
        let current = Array.from(toSearch)[0];
        toSearch.delete(current);
        out.add(current);

        Array.from(synonyms[current]).filter(it => !out.has(it)).forEach(it => toSearch.add(it));
    }

    return out;
}

function reduceSynonyms(synonyms) {

    var out = {};

    synonyms.forEach(list => {
        list.forEach(it => addAll(out, it, list));
    })

    let ret = {};

    // Object.keys(out).forEach(it => {
    //     let trans = findTransitiveSynonyms(out, it);
    //     let highest = Array.from(trans).sort((a, b) => a.localeCompare(b))[0];
    //     ret[it] = highest;
    // })

    Object.keys(out).forEach(it => {
        let trans = findTransitiveSynonyms(out, it);
        let highest = Array.from(trans).sort((a, b) => a.localeCompare(b))[0];
        ret[it] = trans;
    })

    return ret;
}


// console.log(getAllLocations()["SHOVEL"]);

console.log(reduceSynonyms(findSynonyms())["X"]);

