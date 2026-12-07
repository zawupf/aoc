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

export const part2: Part = input => () => {
    type Resolver = () => [number, number] | undefined
    const resolvers: Record<string, Resolver[]> = {}
    const cache: Record<string, [number, number]> = {}
    const missedCache = new Set<string>()
    const visited = new Set<string>()
    const allIds = new Set<string>()
    let lastFoundId: string | undefined = undefined

    const resolve = (id: string) => {
        let value = cache[id]
        if (value) return value

        if (visited.has(id) || missedCache.has(id)) return undefined
        // if (visited.has(id)) return undefined

        // console.log(id, visited.size)

        visited.add(id)
        for (let r of resolvers[id] ?? []) {
            value = r()
            if (value) {
                lastFoundId = id
                cache[id] = value
                missedCache.clear()
                visited.clear()
                console.log('Found:', id, value)
                break
            }
        }
        visited.delete(id)
        if (!value) missedCache.add(id)
        return value
    }

    input.forEach(line => {
        {
            const m = /^(\w+) is at (\d+),(\d+)$/.exec(line)
            if (m) {
                const [, id, x, y] = m
                allIds.add(id!)
                cache[id!] = [utils.parseInt(x!), utils.parseInt(y!)]
                return
            }
        }
        {
            const m = /^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/.exec(line)
            if (m) {
                const [, id, dx, dy, fromId] = m
                allIds.add(id!)
                allIds.add(fromId!)

                let rs = resolvers[id!] ?? []
                rs.push(() => {
                    const c = resolve(fromId!)
                    if (!c) return undefined

                    const [x, y] = c
                    return [x + utils.parseInt(dx!), y + utils.parseInt(dy!)]
                })
                resolvers[id!] = rs

                rs = resolvers[fromId!] ?? []
                rs.push(() => {
                    const c = resolve(id!)
                    if (!c) return undefined

                    const [x, y] = c
                    return [x - utils.parseInt(dx!), y - utils.parseInt(dy!)]
                })
                resolvers[fromId!] = rs

                return
            }
        }
        {
            const m = /^(\w+) is between (\w+) and (\w+)$/.exec(line)
            if (m) {
                const [, id, id1, id2] = m
                allIds.add(id!)
                allIds.add(id1!)
                allIds.add(id2!)

                let rs = resolvers[id!] ?? []
                rs.push(() => {
                    const c1 = resolve(id1!)
                    const c2 = resolve(id2!)
                    if (!c1 || !c2) return

                    const [x1, y1] = c1
                    const [x2, y2] = c2
                    return [x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2]
                })
                resolvers[id!] = rs

                rs = resolvers[id1!] ?? []
                rs.push(() => {
                    const m = resolve(id!)
                    const p = resolve(id2!)
                    if (!m || !p) return

                    const [xm, ym] = m
                    const [x, y] = p
                    return [xm + xm - x, ym + ym - y]
                })
                resolvers[id1!] = rs

                rs = resolvers[id2!] ?? []
                rs.push(() => {
                    const m = resolve(id!)
                    const p = resolve(id1!)
                    if (!m || !p) return

                    const [xm, ym] = m
                    const [x, y] = p
                    return [xm + xm - x, ym + ym - y]
                })
                resolvers[id2!] = rs

                return
            }
        }
    })

    // console.log(new Set(Object.values(resolvers).map(a => a.length)))

    const run = (id: string) => {
        lastFoundId = undefined
        visited.clear()
        missedCache.clear()
        return resolve(id)
    }

    let result: [number, number] | undefined = undefined
    while (!(result = run('X'))) {
        const remainingIds = Array.from(
            allIds.difference(new Set(Object.keys(cache))),
        )
        console.log('Remaining:', remainingIds.length)

        let foundSomething = false
        remainingIds.forEach(id => {
            run(id)
            if (lastFoundId) foundSomething = true
        })
        remainingIds.forEach(id => {
            run(id)
            if (lastFoundId) foundSomething = true
        })
        remainingIds.forEach(id => {
            run(id)
            if (lastFoundId) foundSomething = true
        })

        if (!foundSomething) utils.panic('No more values resolved!')
    }
    return result?.join()
}

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = '17845,13930'
part2.solution = ' '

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
