#load "Utils.fsx"
open Utils.FancyPatterns

type Rules = {
    resolvers: Map<string, Rules -> (int * int) * Rules>
    cache: Map<string, int * int>
}

module Rules =
    let resolve id (rules: Rules) =
        match rules.cache |> Map.tryFind id with
        | Some pos -> pos, rules
        | None ->
            let pos, rules = (rules.resolvers |> Map.find id) rules
            pos, { rules with cache = rules.cache |> Map.add id pos }

    let parse input = {
        resolvers =
            input
            |> Array.fold
                (fun resolvers line ->
                    seq {
                        let rx = @"^(\w+) is at (\d+),(\d+)$"

                        match line with
                        | Regex rx [ id; Int x; Int y ] ->
                            yield
                                resolvers
                                |> Map.add id (fun rules -> (x, y), rules)
                        | _ -> ()

                        let rx = @"^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$"

                        match line with
                        | Regex rx [ id; Int dx; Int dy; otherId ] ->
                            yield
                                resolvers
                                |> Map.add id (fun rules ->
                                    let (x, y), rules' =
                                        rules |> resolve otherId

                                    (x + dx, y + dy), rules')
                        | _ -> ()

                        let rx = @"^(\w+) is between (\w+) and (\w+)$"

                        match line with
                        | Regex rx [ id; otherId1; otherId2 ] ->
                            yield
                                resolvers
                                |> Map.add id (fun rules ->
                                    let (x1, y1), rules =
                                        rules |> resolve otherId1

                                    let (x2, y2), rules =
                                        rules |> resolve otherId2

                                    (x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2),
                                    rules)
                        | _ -> ()
                    }
                    |> Seq.head)
                Map.empty
        cache = Map.empty
    }

let part1 input =
    input |> Rules.parse |> Rules.resolve "SHOVEL" |> fst ||> sprintf "%d,%d"

let part2 input = input |> Utils.notImplemented ()

let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputLines day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput =
    [|
        """
        A is at 10606,13707
        B is +17,-161 from A
        C is -91,+60 from D
        E is at 10379,13888
        G is +0,-0 from H
        SHOVEL is between F and C
        F is at 9960,13817
        D is between E and B
        """
    |]
    |> Array.map Utils.String.toLines

Utils.Test.run "Test 1" "10185,13797" (fun () -> part1 testInput[0])

Utils.Test.run "Part 1" "17845,13930" solution1
Utils.Test.run "Part 2" nan solution2

#load "_benchmark.fsx"
