import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => run(input, byCountDescending)

export const part2: Part = input => () => run(input, byCountAscending)

const run = (input: In, order: SortFn) =>
    Object.entries(input.reduce(utils.count, {} as Record<string, number>))
        .sort(order)
        .slice(0, 3)
        .reduce(multiply, 1)

const multiply = utils.multiplyBy(([k]: [string, number]) => utils.parseInt(k))

type SortFn = (a: [string, number], b: [string, number]) => number

const byCountAscending: SortFn = ([, a], [, b]) => a - b

const byCountDescending: SortFn = ([, a], [, b]) => b - a

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 225441216
part2.solution = 62025920

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
        57
        57
        55
        57
        76
        78
        57
        45
        43
        78
        43
        76
        43
        78
        57
        45
        57
        76
        43
        43
        76
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 186276, part1(testInput[0]!)],
                ['Test part 2', 193050, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
