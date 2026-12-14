#load "Utils.fsx"
open Utils.FancyPatterns

let scanActions input =
    input
    |> Utils.String.split ' '
    |> Array.map (fun expr ->
        match expr with
        | Regex @"^\[(\d+)\]$" [ v ] ->
            fun value -> if value = "0" then v else value + v
        | Regex @"^\[\*(\d+)\]$" [ Int v ] ->
            fun value -> int value * v |> string
        | Regex @"^\[\/(\d+)\]$" [ Int v ] ->
            fun value -> int value / v |> string
        | Regex @"^\[(\d+)->(\d+)\]$" [ src; dst ] ->
            fun value -> value.Replace(src, dst)
        | Regex @"^\[oct\]$" [] -> fun value -> $"%o{int value}"
        | Regex @"^\[bksp\]$" [] ->
            fun value ->
                if value.Length = 1 then "0" else value[.. value.Length - 2]
        | _ -> failwithf "Invalid expression: %s" expr)

let part1 input =
    let actions = input |> scanActions

    let applyActions values _ =
        values
        |> Seq.fold
            (fun acc v ->
                actions |> Array.fold (fun acc a -> acc |> Set.add (a v)) acc)
            values

    seq { 1..3 } |> Seq.fold applyActions (set [ "0" ]) |> Seq.sumBy int

let part2 input =
    let actions = input |> scanActions

    let applyActions values =
        values
        |> Seq.fold
            (fun acc v ->
                actions
                |> Array.fold
                    (fun acc a ->
                        match a v with
                        | v' when v'.Length > 4 -> acc
                        | v' -> acc |> Set.add v')
                    acc)
            values

    let rec loop prev current =
        match prev = current with
        | true -> current
        | false -> loop current (applyActions current)

    loop Set.empty (set [ "0" ]) |> Seq.sumBy int

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputText day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput = [| "[9] [*9] [/2] [1->9] [oct] [bksp]" |]

Utils.Test.run "Test 1" 4268 (fun () -> part1 testInput[0])
Utils.Test.run "Test 2" 35332647 (fun () -> part2 testInput[0])

Utils.Test.run "Part 1" 26902 solution1
Utils.Test.run "Part 2" 42615836 solution2

#load "_benchmark.fsx"
