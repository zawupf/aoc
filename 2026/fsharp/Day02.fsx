#load "Utils.fsx"
open Utils.FancyPatterns

let waypoints = "roygbv"

let distance (a: char) (b: char) =
    let i, j = waypoints.IndexOf a, waypoints.IndexOf b
    let d = j - i
    if d > 0 then d else d + 6

let part1 input =
    input
    |> Seq.fold
        (fun (totalDistance, current) next ->
            totalDistance + distance current next, next)
        (0, 'r')
    |> fst


let part2 input =
    let rec loop totalDistance available current =
        match available |> Map.isEmpty with
        | true -> totalDistance
        | false ->
            let (KeyValue(next, maxDistance)) =
                available
                |> Map.map (fun w _ -> distance current w)
                |> Seq.maxBy _.Value

            let nextCount = available |> Map.find next

            let totalDistance' =
                totalDistance + maxDistance + (nextCount - 1) * 6

            let available' = available |> Map.remove next
            loop totalDistance' available' next

    let available = input |> Seq.countBy id |> Map.ofSeq
    loop 0 available 'r'

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputText day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput = [|
    // Tests for part1:
    "obbvb"
    "roygbv"
    "vbgyor"
    "vvvvvv"

    // Tests for part2:
    "rybryb"
    "vrvbvg"
    "groovyyoyo"
    "roygbvroygbvroygbv"
|]

Utils.Test.run "Test 1a" 16 (fun () -> part1 testInput[0])
Utils.Test.run "Test 1b" 11 (fun () -> part1 testInput[1])
Utils.Test.run "Test 1c" 30 (fun () -> part1 testInput[2])
Utils.Test.run "Test 1d" 35 (fun () -> part1 testInput[3])
Utils.Test.run "Test 2a" 32 (fun () -> part2 testInput[4])
Utils.Test.run "Test 2b" 33 (fun () -> part2 testInput[5])
Utils.Test.run "Test 2c" 55 (fun () -> part2 testInput[6])
Utils.Test.run "Test 2d" 103 (fun () -> part2 testInput[7])

Utils.Test.run "Part 1" 3457 solution1
Utils.Test.run "Part 2" 5581 solution2

#load "_benchmark.fsx"
