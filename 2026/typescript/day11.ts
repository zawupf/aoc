import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () =>
    input.reduce((acc, line) => {
        const instruction = parseInstruction(line)
        const condition = parseCondition(line)

        return !condition || condition(acc) ? instruction(acc) : acc
    }, 2026)

export const part2: Part = input => () =>
    input
        .reduceRight(
            (acc, line) => {
                const instruction = parseInstructionRevRange(line)
                const condition = parseConditionRange(line)

                return mergeRanges(
                    acc.values().reduce((next, a) => {
                        if (!condition) {
                            next.push(instruction(a))
                        } else {
                            // assume condition was false -> take invalid
                            const [, invalid] = condition(a)
                            if (invalid) next.push(invalid)

                            // assume condition was true -> take valid
                            const a_ = instruction(a)
                            const [valid] = condition(a_)
                            if (valid) next.push(valid)
                        }
                        return next
                    }, [] as Range[]),
                )
            },
            [[2026, 2026] as Range],
        )
        .reduce(utils.sumBy(rangeLength), 0)

type Range = [number, number]

const rangeLength = ([left, right]: Range) => right - left + 1

const parseInstruction = (line: string) => {
    {
        const m = /^acc = acc \+ (-?\d+)/.exec(line)
        if (m) {
            const x = utils.parseInt(m[1]!)
            return (acc: number) => acc + x
        }
    }
    {
        const m = /^acc = (-?\d+) - acc/.exec(line)
        if (m) {
            const x = utils.parseInt(m[1]!)
            return (acc: number) => x - acc
        }
    }
    utils.panic(`Invalid instruction: ${line}`)
}

const parseCondition = (line: string) => {
    {
        const m = /if acc < (-?\d+)$/.exec(line)
        if (m) {
            const y = utils.parseInt(m[1]!)
            return (acc: number) => acc < y
        }
    }
    {
        const m = /if acc > (-?\d+)$/.exec(line)
        if (m) {
            const y = utils.parseInt(m[1]!)
            return (acc: number) => acc > y
        }
    }
    return null
}

const parseInstructionRevRange = (line: string) => {
    {
        const m = /^acc = acc \+ (-?\d+)/.exec(line)
        if (m) {
            const x = utils.parseInt(m[1]!)
            return ([left, right]: Range): Range => [left - x, right - x]
        }
    }
    {
        const m = /^acc = (-?\d+) - acc/.exec(line)
        if (m) {
            const x = utils.parseInt(m[1]!)
            return ([left, right]: Range): Range => [x - right, x - left]
        }
    }
    utils.panic(`Invalid instruction: ${line}`)
}

const parseConditionRange = (line: string) => {
    {
        const m = /if acc < (-?\d+)$/.exec(line)
        if (m) {
            const y = utils.parseInt(m[1]!)
            return (acc: Range): [Range | null, Range | null] => {
                const [left, right] = acc
                if (right < y) return [acc, null]
                if (left >= y) return [null, acc]
                return [
                    [left, y - 1],
                    [y, right],
                ]
            }
        }
    }
    {
        const m = /if acc > (-?\d+)$/.exec(line)
        if (m) {
            const y = utils.parseInt(m[1]!)
            return (acc: Range): [Range | null, Range | null] => {
                const [left, right] = acc
                if (left > y) return [acc, null]
                if (right <= y) return [null, acc]
                return [
                    [y + 1, right],
                    [left, y],
                ]
            }
        }
    }
    return null
}

const mergeRanges = (ranges: Range[]) =>
    ranges
        .sort(([a], [b]) => a - b)
        .slice(1)
        .reduce(
            (merged, r) => {
                const [left, right] = r
                const prevRange = merged.at(-1)!
                const [, prevRight] = prevRange
                if (left === prevRight + 1) prevRange[1] = right
                else if (left > prevRight) merged.push(r)
                else if (right > prevRight) prevRange[1] = right
                return merged
            },
            ranges.slice(0, 1),
        )

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = 5477127
part2.solution = 121508139197538

export const main = import.meta.main
if (main) {
    void runMain()
}

async function runMain() {
    const module: Module = await import(import.meta.path)

    const testInput = utils.as_lines([
        `
acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359
        `,
    ])

    await utils.tests(
        () =>
            utils.test_all(
                ['Test part 1', 3545, part1(testInput[0]!)],
                ['Test part 2', 40, part2(testInput[0]!)],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = number
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
