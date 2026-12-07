import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    type Resolver = () => [number, number]
    const resolvers: Record<string, Resolver> = {}
    const cache: Record<string, [number, number]> = {}

    const resolve = (id: string) => {
        let value = cache[id]
        if (value) return value

        value = resolvers[id]!()
        cache[id] = value
        return value
    }

    input.forEach(line => {
        {
            const m = /^(\w+) is at (\d+),(\d+)$/.exec(line)
            if (m) {
                const [, id, x, y] = m
                resolvers[id!] = () => [utils.parseInt(x!), utils.parseInt(y!)]
                return
            }
        }
        {
            const m = /^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/.exec(line)
            if (m) {
                const [, id, dx, dy, fromId] = m
                resolvers[id!] = () => {
                    const [x, y] = resolve(fromId!)
                    return [x + utils.parseInt(dx!), y + utils.parseInt(dy!)]
                }
                return
            }
        }
        {
            const m = /^(\w+) is between (\w+) and (\w+)$/.exec(line)
            if (m) {
                const [, id, id1, id2] = m
                resolvers[id!] = () => {
                    const [x1, y1] = resolve(id1!)
                    const [x2, y2] = resolve(id2!)
                    return [x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2]
                }
                return
            }
        }
    })

    return resolve('SHOVEL').join()
}

export const part2: Part = input => () => utils.notImplemented()

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = '17845,13930'
part2.solution = ''

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', '10185,13797', part1(testInput[0]!)],
                // ['Test part 2', '', part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = string
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
