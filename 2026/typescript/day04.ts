import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => input.map(solve).reduce(utils.sum, 0)

export const part2: Part = input => () => solve(input.join(''))

const solve = (input: string) => {
    const pattern = /^\?*(.*?)\?*$/.exec(input)![1]!
    if (pattern.length <= 1) return 1

    for (let n = 1; n < pattern.length; ++n) {
        let isValid = true
        let instructions = pattern.substring(0, n)
        for (let i = n; i < pattern.length; ++i) {
            const c = pattern[i]!
            if (c === '?') continue

            const j = i % n
            const x = instructions[j]!
            if (x === '?') {
                instructions =
                    instructions.substring(0, j) +
                    c +
                    instructions.substring(j + 1)
                continue
            }

            if (c !== x) {
                isValid = false
                break
            }
        }

        if (isValid) return n
    }

    return pattern.length
}

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 7936
part2.solution = 1532

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
        `,
        `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 16, part1(testInput[0]!)],
                ['Test part 2', 16, part2(testInput[1]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
