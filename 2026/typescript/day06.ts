import { type DayModule, type SolutionFactory } from './types'
import * as utils from './utils'

export const part1: Part = input => () => {
    const connections = parseConnections(input)

    while (connections.size > 5) {
        const ids = new Set(
            connections
                .entries()
                .filter(([_, v]) => v.size <= 2)
                .map(([k, _]) => k),
        )
        connections.forEach((v, k, m) => m.set(k, v.difference(ids)))
        ids.values().forEach(id => connections.delete(id))
    }

    const [maxCount] = connections.entries().reduce(
        utils.maxBy(([, n]) => n.size),
        [0, new Set()] as const,
    )
    return maxCount.toString()
}

export const part2: Part = input => () =>
    solve2(
        2026,
        new Map([
            [1, [47, 30]],
            [2, [29, 59]],
            [3, [56, 35]],
        ]),
        input,
    )

type Pos = [number, number]
const posKey = (p: Pos) => p.join()

type Edge = [number, number]
const edgeKey = (e: Edge) => [Math.min(...e), Math.max(...e)].join()

const solve2 = (
    resultId: number,
    constraints: Map<number, Pos>,
    input: string[],
) => {
    const connections = parseConnections(input)

    const id2pos = new Map<number, Pos>()
    const pinnedEdges = new Set<string>()

    const pinEdge = (e: Edge) => pinnedEdges.add(edgeKey(e))

    const posOf = (id: number) => id2pos.get(id)!

    const isVerticalEdge = ([id1, id2]: Edge) => {
        const [x1] = posOf(id1)
        const [x2] = posOf(id2)
        return x1 === x2
    }

    const directionFactor = ([id1]: Edge, [id2]: Edge) => {
        const [x1, y1] = posOf(id1)
        const [x2, y2] = posOf(id2)
        const result = Math.sign(x1 - x2) + Math.sign(y1 - y2)
        return result
    }

    const findParallelEdges = ([id1, id2]: Edge) => {
        const nodes1 = connections.get(id1)!.difference(new Set([id2]))
        const nodes2 = connections.get(id2)!.difference(new Set([id1]))
        const edges: Edge[] = []
        const refs: Edge[] = []
        for (let a of nodes1) {
            for (let b of nodes2) {
                if (connections.get(a)!.has(b)) {
                    const edge: Edge = [a, b]
                    const kedge = edgeKey(edge)
                    const array = pinnedEdges.has(kedge) ? refs : edges
                    array.push(edge)
                }
            }
        }
        return edges.length === 0 ? [] : [...edges, ...refs]
    }

    const [id1, corners] = connections.entries().find(([, v]) => v.size === 2)!
    const [id2] = corners.values().toArray() as [number, number]
    let edge: Edge = [id1, id2]
    id2pos.set(id1, [0, 0])
    id2pos.set(id2, [1, 0])
    pinEdge(edge)

    const requiredIds = [...constraints.keys(), resultId]
    const stack: Edge[] = [edge]
    while ((edge = stack.pop()!)) {
        if (requiredIds.every(id => id2pos.has(id))) break

        const [e, r] = findParallelEdges(edge)
        if (e == null) continue

        const f: number = r == null ? 1 : directionFactor(edge, r)
        const [dx, dy] = isVerticalEdge(edge) ? [f, 0] : [0, f]

        const [bid1, bid2] = edge
        const [b1x, b1y] = posOf(bid1)
        const [b2x, b2y] = posOf(bid2)

        const [eid1, eid2] = e
        const p1: Pos = [b1x + dx, b1y + dy]
        const p2: Pos = [b2x + dx, b2y + dy]

        id2pos.set(eid1, p1)
        id2pos.set(eid2, p2)
        const edges: Edge[] = [[bid1, eid1], [bid2, eid2], e]
        edges.forEach(pinEdge)
        stack.push(...edges)
    }

    const testIds = () => {
        const m = translated()
        return constraints.entries().every(([id, [x1, y1]]) => {
            const [x2, y2] = m.get(id)!
            return x1 === x2 && y1 === y2
        })
            ? posKey(m.get(resultId)!)
            : null
    }

    const rotate = () => id2pos.forEach(([x, y], id, m) => m.set(id, [-y, x]))
    const mirror = () => id2pos.forEach(([x, y], id, m) => m.set(id, [-x, y]))
    const translated = () => {
        const m = new Map(id2pos)
        const id = constraints.entries().next().value![0]
        const [ox, oy] = constraints.get(id)!
        const [x, y] = m.get(id)!
        const [dx, dy] = [ox - x, oy - y]
        m.forEach(([x, y], id, m) => m.set(id, [x + dx, y + dy]))
        return m
    }

    let result: string | null = null

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result
    rotate()

    mirror()

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result
    rotate()

    result = testIds()
    if (result != null) return result

    utils.panic('No result found')
}

const parseConnections = (input: string[]) =>
    input.reduce((acc, line) => {
        const [id1, ids_] = line.split('-')
        const ids = ids_!.split(',')
        return ids.reduce((acc, id2) => {
            const i1 = utils.parseInt(id1!)
            const i2 = utils.parseInt(id2)
            acc.getOrInsertComputed(i1, _ => new Set()).add(i2)
            acc.getOrInsertComputed(i2, _ => new Set()).add(i1)
            return acc
        }, acc)
    }, new Map<number, Set<number>>())

export const day = import.meta.file.match(/day(\d+)/)![1]!
export const input = await utils.readInputLines(day)
part1.solution = '1552'
part2.solution = '28,53'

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
                ['Test part 1', '6', part1(testInput[0]!)],
                [
                    'Test part 2',
                    '12,22',
                    () =>
                        solve2(
                            7,
                            new Map([
                                [1, [11, 20]],
                                [2, [10, 22]],
                                [3, [12, 20]],
                            ]),
                            testInput[0]!,
                        ),
                ],
            ),
        () => utils.test_day(module),
    )
}

type In = typeof input
type Out = string
type Module = DayModule<Out, In>
type Part = SolutionFactory<Out, In>
