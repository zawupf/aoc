#load "Utils.fsx"
open Utils.FancyPatterns

let run orderBy input =
    input
    |> Array.map int
    |> Array.groupBy id
    |> orderBy snd
    |> Array.take 3
    |> Array.map fst
    |> Array.reduce (*)

let part1 input = input |> run Array.sortByDescending

let part2 input = input |> run Array.sortBy

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputLines day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput =
    """
    57
    57
    55
    57
    76
    78
    57
    45
    43
    78
    43
    76
    43
    78
    57
    45
    57
    76
    43
    43
    76
    """
    |> Utils.String.toLines

Utils.Test.run "Test 1" 186276 (fun () -> part1 testInput)
Utils.Test.run "Test 2" 193050 (fun () -> part2 testInput)


Utils.Test.run "Part 1" 225441216 solution1
Utils.Test.run "Part 2" 62025920 solution2

#load "_benchmark.fsx"
