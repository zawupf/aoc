import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    let connections = input.flatMap(line => {
        const [id1, ids_] = line.split('-')
        const ids = ids_!.split(',')
        return ids.flatMap(
            id2 =>
                [
                    [id1!, id2],
                    [id2, id1!],
                ] as const,
        )
    })

    const connectionCount = () =>
        connections.reduce(
            utils.countBy(([id, _]) => id),
            {},
        )

    while (connections.length > 8) {
        const count = connectionCount()

        connections = connections.filter(
            ([id1, id2]) => count[id1]! > 2 && count[id2]! > 2,
        )
    }

    const maxCount = Object.entries(connectionCount()).reduce(
        utils.maxBy(([id, n]) => n),
        ['', 0] as const,
    )
    return utils.parseInt(maxCount[0]!)
}

export const part2: Part = input => () => utils.notImplemented()

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 1552
part2.solution = NaN

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 6, part1(testInput[0]!)],
                ['Test part 2', NaN, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
