#load "Utils.fsx"
open Utils.FancyPatterns

let part1 input =
    assert (Array.length input = (input |> Array.item 0 |> String.length))

    let isTree x y =
        let s = input |> Array.length
        if x >= 0 && x < s && y >= 0 && y < s then input[y][x] = '#' else false

    let scanTrees y =
        input[y]
        |> Seq.indexed
        |> Seq.choose (fun (x, c) ->
            match c with
            | '#' -> Some(x, y)
            | _ -> None)
        |> Seq.toList

    input
    |> Array.indexed
    |> Array.fold
        (fun count (y, _line) ->
            let trees = scanTrees y

            let rec loop count trees =
                match trees with
                | [] -> count
                | (x1, y1) :: trees' ->
                    let count' =
                        trees'
                        |> List.fold
                            (fun count (x2, y2) ->
                                let dx = x2 - x1

                                if
                                    isTree x1 (y1 + dx) && isTree x2 (y2 + dx)
                                then
                                    count + 1
                                else
                                    count)
                            count

                    loop count' trees'

            loop count trees)
        0

let part2 input =
    assert (Array.length input = (input |> Array.item 0 |> String.length))

    let isTree x y =
        let s = input |> Array.length
        if x >= 0 && x < s && y >= 0 && y < s then input[y][x] = '#' else false

    let trees =
        input
        |> Seq.indexed
        |> Seq.collect (fun (y, line) ->
            line
            |> Seq.indexed
            |> Seq.choose (fun (x, c) ->
                match c with
                | '#' -> Some(x, y)
                | _ -> None))
        |> Seq.toList

    let rec loop count trees =
        match trees with
        | [] -> count
        | (x1, y1) :: trees' ->
            let count' =
                trees'
                |> List.fold
                    (fun count (x2, y2) ->
                        let dx, dy = x2 - x1, y2 - y1
                        let sdx, sdy = sign dx, sign dy

                        if
                            sdx = 1
                            && sdy = 1
                            && isTree (x1 - dy) (y1 + dx)
                            && isTree (x2 - dy) (y2 + dx)
                            || sdy = 0
                               && isTree x1 (y1 + dx)
                               && isTree x2 (y2 + dx)
                        then
                            count + 1
                        else
                            count)
                    count

            loop count' trees'

    loop 0 trees

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputLines day
let solution1 () = part1 input
let solution2 () = part2 input

Utils.Test.run "Part 1" 347 solution1
Utils.Test.run "Part 2" 1579 solution2

#load "_benchmark.fsx"
