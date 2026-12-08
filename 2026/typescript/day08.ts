import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => solve(input, 0)

export const part2: Part = input => () => utils.notImplemented()

const solve = (input: string[], pwStartOffset: number) => {
    const seed = /^Seed:\s+(\w+)$/.exec(input[0]!)![1]!
    const pwStart =
        utils.parseInt(/^Password start:\s+(\d+)$/.exec(input[1]!)![1]!) - 1
    const pwLength =
        pwStartOffset +
        utils.parseInt(/^Password length:\s+(\d+)$/.exec(input[2]!)![1]!)

    let letters = seed
    const minLength = pwStart + pwLength
    let n = 0
    while (letters.length < minLength) {
        const chunk = letters.substring(n, n + n + 1)
        letters = letters + chunk.split('').reverse().join('')
        ++n
    }
    return letters.substring(pwStart, pwStart + pwLength)
}

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 'shjgrcqwhjqcshqc'
part2.solution = ''

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
Seed: abcde
Password start: 60
Password length: 8
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 'dceacbed', part1(testInput[0]!)],
                // ['Test part 2', 'edebcaac', part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = string
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
