#load "Utils.fsx"
open Utils.FancyPatterns

let solve (input: string) =
    let pattern =
        match input with
        | Regex @"^\?*(.*?)\?*$" [ codes ] -> codes
        | _ -> failwith "Unreachable"
        |> Utils.String.toCharArray

    let valid instructions =
        let n = Array.length instructions

        pattern
        |> Seq.indexed
        |> Seq.skip n
        |> Seq.forall (fun (i, c) ->
            let j = i % n

            match c, instructions[j] with
            | '?', _ -> true
            | c, x when c = x -> true
            | _, '?' ->
                instructions[j] <- c
                true
            | _, _ -> false)

    if pattern.Length <= 1 then
        1
    else
        seq { 1 .. pattern.Length }
        |> Seq.find (fun n -> pattern |> Array.take n |> valid)

let part1 input = input |> Array.sumBy solve

let part2 input = input |> Utils.String.join "" |> solve

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputLines day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput =
    [|
        """
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
    """
        """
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
    """
    |]
    |> Array.map Utils.String.toLines

Utils.Test.run "Test 1" 16 (fun () -> part1 testInput[0])
Utils.Test.run "Test 2" 16 (fun () -> part2 testInput[1])

Utils.Test.run "Part 1" 7936 solution1
Utils.Test.run "Part 2" 1532 solution2

#load "_benchmark.fsx"
