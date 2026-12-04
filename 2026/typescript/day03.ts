import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    utils.assert(
        input[0]?.length === input.length,
        'Invalid input. Expected a square',
    )

    const isTree = (x: number, y: number) => input[y]?.[x] === '#'

    const scanTrees = (y: number) =>
        input[y]!.split('')
            .map((c, x) => (c === '#' ? [x, y] : null))
            .filter(Boolean) as [number, number][]

    let count = 0
    for (let y = 0; y < input.length - 1; ++y) {
        const trees = scanTrees(y)

        for (let i = 0; i < trees.length - 1; ++i) {
            const [x1, y1] = trees[i]!
            for (let j = i + 1; j < trees.length; ++j) {
                const [x2, y2] = trees[j]!
                const dx = x2 - x1

                if (isTree(x1, y1 + dx) && isTree(x2, y2 + dx)) count += 1
            }
        }
    }
    return count
}

export const part2: Part = input => () => {
    utils.assert(
        input[0]?.length === input.length,
        'Invalid input. Expected a square',
    )

    const isTree = (x: number, y: number) => input[y]?.[x] === '#'

    const trees = input.flatMap(
        (line, y) =>
            line
                .split('')
                .map((c, x) => (c === '#' ? [x, y] : null))
                .filter(Boolean) as [number, number][],
    )

    let count = 0
    for (let i = 0; i < trees.length - 1; ++i) {
        const t1 = trees[i]!
        const [x1, y1] = t1
        for (let j = i + 1; j < trees.length; ++j) {
            const t2 = trees[j]!
            const [x2, y2] = t2

            const dx = x2 - x1
            const dy = y2 - y1
            const sdx = Math.sign(dx)
            const sdy = Math.sign(dy)

            if (
                (sdx === 1 &&
                    sdy === 1 &&
                    isTree(x1 - dy, y1 + dx) &&
                    isTree(x2 - dy, y2 + dx)) ||
                (sdy === 0 && isTree(x1, y1 + dx) && isTree(x2, y2 + dx))
            )
                count += 1
        }
    }
    return count
}

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 347
part2.solution = 1579

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        // Tests for part1:
        `
#...#
.....
.....
.....
#...#
        `,
        `
.#..#
.....
.....
.#..#
.....
        `,
        `
.....
.....
.##..
.##..
.....
        `,
        `
#.###
.##.#
##.##
.#.#.
.##.#
        `,
        `
#..#
.##.
.##.
#..#
        `,
        `
#...#
.....
..#.#
.....
#.#.#
        `,
        `
#...#..
.......
..#...#
.......
#...#..
.......
..#...#
        `,
        `
.##..
.##.#
.....
#.##.
..##.
        `,
        `
#.#.#
.....
#.#.#
.....
#.#.#
        `,
        `
#####
#####
#####
#####
#####
        `,

        // Tests for part2:
        `
#...#
.....
.....
.....
#...#
        `,
        `
.#...
....#
.....
#....
...#.
        `,
        `
..#..
.....
#...#
.....
..#..
        `,
        `
....#..
.......
#......
.......
......#
.......
..#....
        `,
        `
#..#..#
.......
.......
#..#..#
.......
.......
#..#..#
        `,
        `
..#....
....#..
.#....#
...#...
#....#.
..#....
....#..
        `,
        `
#.###
.##.#
##.##
.#.#.
.##.#
        `,
        `
#######
#######
#######
#######
#######
#######
#######
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1a', 1, part1(testInput[0]!)],
                ['Test part 1b', 1, part1(testInput[1]!)],
                ['Test part 1c', 1, part1(testInput[2]!)],
                ['Test part 1d', 1, part1(testInput[3]!)],
                ['Test part 1e', 2, part1(testInput[4]!)],
                ['Test part 1f', 2, part1(testInput[5]!)],
                ['Test part 1g', 2, part1(testInput[6]!)],
                ['Test part 1h', 2, part1(testInput[7]!)],
                ['Test part 1i', 5, part1(testInput[8]!)],
                ['Test part 1j', 30, part1(testInput[9]!)],

                ['Test part 2a', 1, part2(testInput[10]!)],
                ['Test part 2b', 1, part2(testInput[11]!)],
                ['Test part 2c', 1, part2(testInput[12]!)],
                ['Test part 2d', 1, part2(testInput[13]!)],
                ['Test part 2e', 6, part2(testInput[14]!)],
                ['Test part 2f', 6, part2(testInput[15]!)],
                ['Test part 2g', 5, part2(testInput[16]!)],
                ['Test part 2h', 196, part2(testInput[17]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
