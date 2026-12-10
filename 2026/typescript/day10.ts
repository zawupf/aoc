import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () =>
    input
        .split('\n\n')
        .map(chunk => chunk.split('\n').map(row => row.split('')))
        .reduce(utils.multiplyBy(stepCount1), 1)

export const part2: Part = input => () =>
    input
        .split('\n\n')
        .slice(0, 1) // TODO: remove
        .map(chunk => chunk.split('\n').map(row => row.split('')))
        .reduce(utils.multiplyBy(stepCount2), 1)

type Pos = [number, number]
type Grid = string[][]

const stepCount1 = (grid: Grid) =>
    robots(grid).reduce(
        utils.sumBy(robot => walk1(robot, grid)),
        0,
    )

const stepCount2 = (grid: Grid) => walk2(robots(grid), grid)

const walk1 = (pos: Pos, grid_: Grid) => {
    type State = [number, Pos, Grid]
    const stack = [[0, pos, grid_] as State]
    let state: State
    let result = Infinity
    while ((state = stack.pop()!)) {
        let [steps, [x, y], grid] = state
        grid[y]![x]! = '*'
        ++steps
        if (steps >= result) continue

        const next: [Pos, string][] = (
            [
                [x, y + 1],
                [x + 1, y],
                [x - 1, y],
                [x, y - 1],
            ] as Pos[]
        ).map(p => [p, tileAt(p, grid)])

        const shelters = next.filter(([, t]) => t === 'S')
        if (shelters.length !== 0) {
            utils.assert(
                shelters.length === 1,
                'Multiple shelters are unexpected',
            )
            ;[x, y] = shelters[0]![0]!
            grid[y]![x]! = '@'
            result = steps
            continue
        }

        const paths = next.filter(([, t]) => t === '.')
        if (paths.length === 0) continue
        if (paths.length === 1) stack.push([steps, paths[0]![0], grid])
        else paths.forEach(([p]) => stack.push([steps, p, copy(grid)]))
    }
    return result
}

const walk2 = (robots_: Pos[], grid: Grid) => {
    type Visited = Record<string, number>
    type State = [number, Pos[]]
    const visited: Visited = { [JSON.stringify(robots_)]: 0 }
    const stack: State[] = [[0, robots_]]
    let state: State
    let result = Infinity
    while ((state = stack.pop()!)) {
        let [steps, robots] = state
        if (++steps >= result) continue

        dump(robots, grid)

        const deltas: Pos[] = [
            [-1, 0],
            [0, -1],
            [0, 1],
            [1, 0],
        ]
        const nextTiles: [Pos, string[]][] = deltas.map(([dx, dy]) => [
            [dx, dy],
            robots.map(([x, y]) => tileAt([x + dx, y + dy], grid)),
        ])

        const shelters = nextTiles.filter(([, ts]) => ts.every(t => t === 'S'))
        const shelters_ = nextTiles.filter(([, ts]) => ts.every(t => t === 'S'))
        if (shelters_.length) console.log(JSON.stringify(shelters_))
        if (shelters.length !== 0) {
            console.log('1')
            utils.assert(
                shelters.length === 1,
                'Multiple shelters are unexpected',
            )
            console.log('2')
            result = steps
            console.log('3')
            stack.splice(0)
            console.log('4')
            console.log(result, stack)
            continue
        }

        const paths = nextTiles.filter(([, ts]) => ts.some(t => t !== '#'))
        paths.forEach(([[dx, dy], ts]) => {
            const nextRobots: Pos[] = robots.map(
                ([x, y], i) =>
                    tileAt([x + dx, y + dy], grid) !== '#'
                        ? [x + dx, y + dy]
                        : [x, y],
                // ts[i] !== '#' ? [x + dx, y + dy] : [x, y],
            )

            const cacheKey = JSON.stringify(nextRobots)
            const cacheSteps = visited[cacheKey] ?? Infinity
            if (cacheSteps <= steps) {
                // console.log(
                //     JSON.stringify(
                //         nextRobots.map(([x, y]) => tileAt([x, y], grid)),
                //     ),
                // )
                return
            }

            visited[cacheKey] = steps
            stack.push([steps, nextRobots])
        })
    }
    return result
}

const dump = (robots: Pos[], grid: Grid) => {
    const rs = new Set(robots.map(r => r.join()))
    console.log(
        grid
            .map((row, y) =>
                row
                    .map((t, x) =>
                        rs.has([x, y].join()) ? '@' : t === '@' ? '.' : t,
                    )
                    .join(''),
            )
            .join('\n'),
    )
    alert('Paused')
}

const copy = (grid: Grid): Grid => grid.map(row => [...row])

const tileAt = ([x, y]: Pos, grid: Grid) => grid[y]?.[x] ?? '*'

const robots = (grid: Grid) =>
    grid.flatMap((row, y) =>
        row.reduce((acc, tile, x) => {
            if (tile === '@') acc.push([x, y])
            return acc
        }, [] as Pos[]),
    )

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputText(day)
part1.solution = 36759011328
part2.solution = NaN

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_text([
        `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 48384, part1(testInput[0]!)],
                // ['Test part 2', 21 * 16 * 34, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
