import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    const actions = scanActions(input)

    let totalValues = new Set(['0'])
    let values = Array.from(totalValues)
    for (let i = 0; i < 3; ++i) {
        const vs = new Set(values.flatMap(v => actions.map(a => a(v))))
        totalValues = totalValues.union(vs)
        values = Array.from(vs)
    }
    return totalValues.values().map(utils.parseInt).reduce(utils.sum, 0)
}

export const part2: Part = input => () => {
    const actions = scanActions(input)

    let totalValues = new Set(['0'])
    let values = Array.from(totalValues)
    while (true) {
        const vs = new Set(
            values.flatMap(v =>
                actions.map(a => {
                    const v_ = a(v)
                    return v_.length > 4 ? v : v_
                }),
            ),
        )
        const s = totalValues.size
        totalValues = totalValues.union(vs)

        if (totalValues.size === s) break

        values = Array.from(vs)
    }
    return totalValues.values().map(utils.parseInt).reduce(utils.sum, 0)
}

type Action = (value: string) => string
const scanActions = (input: string) =>
    input.split(' ').map(expr => {
        {
            const m = /^\[(\d+)\]$/.exec(expr)
            if (m) {
                const v = m[1]!
                return (value: string) => (value === '0' ? v : value + v)
            }
        }
        {
            const m = /^\[\*(\d+)\]$/.exec(expr)
            if (m) {
                const v = utils.parseInt(m[1]!)
                return (value: string) => (utils.parseInt(value) * v).toString()
            }
        }
        {
            const m = /^\[\/(\d+)\]$/.exec(expr)
            if (m) {
                const v = utils.parseInt(m[1]!)
                return (value: string) =>
                    Math.floor(utils.parseInt(value) / v).toString(10)
            }
        }
        {
            const m = /^\[(\d+)->(\d+)\]$/.exec(expr)
            if (m) {
                const src = m[1]!
                const dst = m[2]!
                return (value: string) => value.replaceAll(src, dst)
            }
        }
        {
            const m = /^\[oct]$/.exec(expr)
            if (m) {
                return (value: string) => utils.parseInt(value).toString(8)
            }
        }
        {
            const m = /^\[bksp]$/.exec(expr)
            if (m) {
                return (value: string) =>
                    value.length === 1
                        ? '0'
                        : value.substring(0, value.length - 1)
            }
        }

        utils.panic(`Invalid expression: ${expr}`)
    })

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputText(day)
part1.solution = 26902
part2.solution = 42615836

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_text(['[9] [*9] [/2] [1->9] [oct] [bksp]'])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 4268, part1(testInput[0]!)],
                ['Test part 2', 35332647, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
