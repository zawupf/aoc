import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    const [width, height] = [input[0]!.length, input.length]

    const isTree = (x: number, y: number) => input[y]?.[x] === '#'

    const isSquare = (x: number, y: number, d: number) =>
        isTree(x, y) &&
        isTree(x + d, y) &&
        isTree(x, y + d) &&
        isTree(x + d, y + d)

    let count = 0
    for (let y = 0; y < height - 1; ++y) {
        for (let x = 0; x < width - 1; ++x) {
            if (!isTree(x, y)) continue

            const max_d = utils.min(height - y - 1, width - x - 1)
            for (let d = 1; d <= max_d; ++d) {
                if (isSquare(x, y, d)) count += 1
            }
        }
    }
    return count
}

export const part2: Part = input => () => {
    const [width, height] = [input[0]!.length, input.length]

    const isTree = (x: number, y: number) => input[y]?.[x] === '#'

    const isSquare = (x: number, y: number, dx: number, dy: number) =>
        isTree(x, y) &&
        isTree(x + dx, y + dy) &&
        isTree(x - dy, y + dx) &&
        isTree(x + dx - dy, y + dx + dy)

    const key = (x: number, y: number, dx: number, dy: number) => {
        const corners = [
            [x, y],
            [x + dx, y + dy],
            [x - dy, y + dx],
            [x + dx - dy, y + dx + dy],
        ]
        corners.sort(([x1, y1], [x2, y2]) => {
            if (x1! < x2!) return -1
            if (x1! > x2!) return 1
            if (y1! < y2!) return -1
            if (y1! > y2!) return 1
            return 0
        })
        return JSON.stringify(corners)
    }

    const squares = new Set()
    for (let y = 0; y < height - 1; ++y) {
        for (let x = 0; x < width - 1; ++x) {
            if (!isTree(x, y)) continue

            const max_d = utils.min(height - y - 1, width - x - 1) * 2
            for (let d = 1; d <= max_d; ++d) {
                if (isSquare(x, y, d, 0)) squares.add(key(x, y, d, 0))
                for (let o = 1; o < d; ++o) {
                    if (isSquare(x, y, d - o, o))
                        squares.add(key(x, y, d - o, o))
                    if (isSquare(x, y, d - o, -o))
                        squares.add(key(x, y, d - o, -o))
                }
            }
        }
    }
    return squares.size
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
