import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    const grid = input.map(line => line.split(''))

    const allTiles = new Set<string>('|-F7LJ'.split(''))
    const upTiles = new Set<string>('|LJ'.split(''))
    const downTiles = new Set<string>('|F7'.split(''))
    const leftTiles = new Set<string>('-7J'.split(''))
    const rightTiles = new Set<string>('-FL'.split(''))

    const blockUpTiles = new Set<string>('#-JL'.split(''))
    const blockDownTiles = new Set<string>('#-F7'.split(''))
    const blockLeftTiles = new Set<string>('#|J7'.split(''))
    const blockRightTiles = new Set<string>('#|FL'.split(''))

    let done = false
    while (!done) {
        done = true
        grid.forEach((row, y) => {
            row.forEach((tile, x) => {
                if (tile !== '.') return

                const up = grid[y - 1]?.[x] ?? '#'
                const down = grid[y + 1]?.[x] ?? '#'
                const left = grid[y]?.[x - 1] ?? '#'
                const right = grid[y]?.[x + 1] ?? '#'

                let tiles = new Set<string>(allTiles)
                if (blockUpTiles.has(up)) tiles = tiles.difference(upTiles)
                if (blockDownTiles.has(down))
                    tiles = tiles.difference(downTiles)
                if (blockLeftTiles.has(left))
                    tiles = tiles.difference(leftTiles)
                if (blockRightTiles.has(right))
                    tiles = tiles.difference(rightTiles)

                let newTile =
                    tiles.size === 1
                        ? tiles.values().next().value!
                        : (tiles
                              .values()
                              .find(
                                  t =>
                                      (t === '|' &&
                                          downTiles.has(up) &&
                                          upTiles.has(down)) ||
                                      (t === '-' &&
                                          rightTiles.has(left) &&
                                          leftTiles.has(right)) ||
                                      (t === 'J' &&
                                          rightTiles.has(left) &&
                                          downTiles.has(up)) ||
                                      (t === '7' &&
                                          rightTiles.has(left) &&
                                          upTiles.has(down)) ||
                                      (t === 'L' &&
                                          leftTiles.has(right) &&
                                          downTiles.has(up)) ||
                                      (t === 'F' &&
                                          leftTiles.has(right) &&
                                          upTiles.has(down)),
                              ) ?? '.')

                if (newTile !== '.') {
                    done = false
                    grid[y]![x]! = newTile
                }
            })
        })
    }

    // console.log(grid.map(row => row.join('')).join('\n'))

    return totalPrintTime(grid)
}

export const part2: Part = input => () => utils.notImplemented()

const basePrintTimes = Object.fromEntries([
    ['|', 2],
    ['-', 3],
    ['F', 5],
    ['7', 7],
    ['L', 11],
    ['J', 13],
])

const totalPrintTime = (grid: string[][]) =>
    grid
        .flatMap((row, y) => {
            return row.map(
                (tile, x) => (basePrintTimes[tile] ?? 0) * (1 + y + x * 1000),
            )
        })
        .reduce(utils.sum, 0)

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 7906715229
part2.solution = NaN

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
...#..
......
F...F.
L..7..
......
...#..
        `,
        `
F-7
|#|
L-J
        `,
        `
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1a', 290521, part1(testInput[0]!)],
                ['Test part 1b', 50104, part1(testInput[1]!)],
                ['Test part 1c', 1853455, part1(testInput[2]!)],
                // ['Test part 2', NaN, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
