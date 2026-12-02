import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    let totalDistance = 0
    let current = 'r'
    for (let next of input) {
        totalDistance += distance(current, next)
        current = next
    }
    return totalDistance
}

export const part2: Part = input => () => {
    const available: Record<string, number> = {}
    for (let w of input) {
        available[w] = (available[w] ?? 0) + 1
    }

    let totalDistance = 0
    let current = 'r'
    while (Object.keys(available).length !== 0) {
        const distances = Object.fromEntries(
            Object.keys(available).map(w => [w, distance(current, w)]),
        )
        const maxDistance = Object.values(distances).reduce(utils.max, 0)
        const [next] = Object.entries(distances).find(
            ([, d]) => d === maxDistance,
        )!
        const nextCount = available[next]!

        totalDistance += maxDistance + (nextCount - 1) * 6

        delete available[next]
        current = next
    }
    return totalDistance
}

const waypoints = 'roygbv'

const distance = (a: string, b: string) => {
    const [i, j] = [waypoints.indexOf(a), waypoints.indexOf(b)]
    const d = j - i
    return d > 0 ? d : d + 6
}

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputText(day)
part1.solution = 3457
part2.solution = 5581

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_text([
        // Tests for part1:
        'obbvb',
        'roygbv',
        'vbgyor',
        'vvvvvv',

        // Tests for part2:
        'rybryb',
        'vrvbvg',
        'groovyyoyo',
        'roygbvroygbvroygbv',
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 16, part1(testInput[0]!)],
                ['Test part 1', 11, part1(testInput[1]!)],
                ['Test part 1', 30, part1(testInput[2]!)],
                ['Test part 1', 35, part1(testInput[3]!)],
                ['Test part 2', 32, part2(testInput[4]!)],
                ['Test part 2', 33, part2(testInput[5]!)],
                ['Test part 2', 55, part2(testInput[6]!)],
                ['Test part 2', 103, part2(testInput[7]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
