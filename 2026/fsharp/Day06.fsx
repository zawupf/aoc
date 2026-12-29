#load "Utils.fsx"
open Utils.FancyPatterns

[<Measure>]
type id

let parseConnections input =
    input
    |> Array.fold
        (fun acc line ->
            let id, ids =
                match line |> Utils.String.split '-' with
                | [| id; ids |] ->
                    id |> int |> (*) 1<id>,
                    ids |> Utils.String.parseInts ',' |> Array.map ((*) 1<id>)
                | _ -> failwith "Invalid input"

            ids
            |> Array.fold
                (fun acc' id' ->
                    acc'
                    |> Map.change id (function
                        | Some s -> s |> Set.add id' |> Some
                        | None -> [ id' ] |> Set.ofList |> Some)
                    |> Map.change id' (function
                        | Some s -> s |> Set.add id |> Some
                        | None -> [ id ] |> Set.ofList |> Some))
                acc

        )
        Map.empty

type Pos = int * int
type Edge = int<id> * int<id>

let solve2 resultId constraints input =
    let connections = input |> parseConnections
    let requiredIds = resultId :: (constraints |> Map.keys |> List.ofSeq)

    let pin (id1, id2) pinned =
        pinned |> Set.add (id1, id2) |> Set.add (id2, id1)

    let rec loop id2pos pinned edges =
        let posOf id = id2pos |> Map.find id

        let isVerticalEdge (id1, id2) =
            id1 |> posOf |> fst = (id2 |> posOf |> fst)

        let directionFactor (id1, _) (id2, _) =
            let x1, y1 = posOf id1
            let x2, y2 = posOf id2
            sign (x1 - x2) + sign (y1 - y2)

        let isPinned edge = pinned |> Set.contains edge

        let findParallelEdges (id1, id2) =
            let nodes1 = connections |> Map.find id1 |> Set.remove id2
            let nodes2 = connections |> Map.find id2 |> Set.remove id1

            let edges, refs =
                nodes1
                |> Set.fold
                    (fun (edges, refs) id1 ->
                        let corners = connections |> Map.find id1

                        nodes2
                        |> Set.fold
                            (fun (edges, refs) id2 ->
                                match corners |> Set.contains id2 with
                                | true ->
                                    let edge: Edge = id1, id2

                                    match isPinned edge with
                                    | true -> edges, edge :: refs
                                    | false -> edge :: edges, refs
                                | false -> edges, refs)
                            (edges, refs))
                    ([], [])

            match edges, refs with
            | [], _ -> None, None
            | [ edge ], [ ref ] -> Some edge, Some ref
            | [ edge ], [] -> Some edge, None
            | _, _ -> failwithf "Invalid parallel edges: %A %A" edges refs

        let done' =
            requiredIds |> List.forall (fun id -> id2pos |> Map.containsKey id)

        match done' with
        | true -> id2pos
        | false ->
            match edges with
            | [] -> failwith "No solution found"
            | edge :: edges' ->
                match findParallelEdges edge with
                | None, _ -> loop id2pos pinned edges'
                | Some e, r ->
                    let f =
                        r
                        |> Option.bind (Some << directionFactor edge)
                        |> Option.defaultValue 1

                    let dx, dy = if isVerticalEdge edge then f, 0 else 0, f

                    let bid1, bid2 = edge
                    let b1x, b1y = posOf bid1
                    let b2x, b2y = posOf bid2

                    let eid1, eid2 = e
                    let p1: Pos = b1x + dx, b1y + dy
                    let p2: Pos = b2x + dx, b2y + dy

                    let id2pos' = id2pos |> Map.add eid1 p1 |> Map.add eid2 p2

                    let pinned' =
                        pinned |> pin e |> pin (bid2, eid2) |> pin (bid1, eid1)

                    let edges'' = e :: (bid2, eid2) :: (bid1, eid1) :: edges'
                    loop id2pos' pinned' edges''

    let edge: Edge =
        connections
        |> Map.pick (fun id corners ->
            match corners |> Set.count with
            | 2 -> Some(id, corners |> Seq.head)
            | _ -> None)

    let id2pos =
        loop
            (Map.empty |> Map.add (fst edge) (0, 0) |> Map.add (snd edge) (1, 0))
            (Set.empty |> pin edge)
            [ edge ]

    let rotated id2pos = id2pos |> Map.map (fun _ (x, y) -> -y, x)
    let mirrored id2pos = id2pos |> Map.map (fun _ (x, y) -> -x, y)

    let translated id2pos =
        let id = constraints |> Map.keys |> Seq.head
        let ox, oy = constraints |> Map.find id
        let x, y = id2pos |> Map.find id
        let dx, dy = ox - x, oy - y
        id2pos |> Map.map (fun _ (x, y) -> x + dx, y + dy)

    let posKey (x, y) = sprintf "%d,%d" x y

    let testIds id2pos =
        let m = id2pos |> translated

        match
            constraints
            |> Map.forall (fun id (x1, y1) ->
                let x2, y2 = m |> Map.find id
                x1 = x2 && y1 = y2)
        with
        | true -> m |> Map.find resultId |> posKey |> Some
        | false -> None

    seq {
        let m = id2pos
        yield m

        let m = m |> rotated
        yield m

        let m = m |> rotated
        yield m

        let m = m |> rotated
        yield m

        let m = m |> rotated |> mirrored
        yield m

        let m = m |> rotated
        yield m

        let m = m |> rotated
        yield m

        let m = m |> rotated
        yield m
    }
    |> Seq.pick testIds

let part1 input =
    let rec loop connections =
        if connections |> Map.count > 1 then
            let connections' =
                connections |> Map.filter (fun _ set -> set |> Set.count = 4)

            let ids' = connections' |> Map.keys |> Set.ofSeq

            loop (
                connections' |> Map.map (fun _ set -> set |> Set.intersect ids')
            )
        else
            connections |> Map.keys |> Seq.exactlyOne

    input |> parseConnections |> loop

let part2 input =
    input
    |> solve2
        2026<id>
        (Map.ofList [ 1<id>, (47, 30); 2<id>, (29, 59); 3<id>, (56, 35) ])


let day = __SOURCE_FILE__[3..4]
let input = Utils.readInputLines day
let solution1 () = part1 input
let solution2 () = part2 input

let testInput =
    [|
        """
        7-8
        6-9,8
        1-4,6
        5-7,6,2
        9-2,4
        3-1
        8-3
        """
    |]
    |> Array.map Utils.String.toLines

Utils.Test.run "Test 1" 6<id> (fun () -> part1 testInput[0])

Utils.Test.run "Test 2" "12,22" (fun () ->
    solve2
        7<id>
        (Map.ofList [ 1<id>, (11, 20); 2<id>, (10, 22); 3<id>, (12, 20) ])
        testInput[0])

Utils.Test.run "Part 1" 1552<id> solution1
Utils.Test.run "Part 2" "28,53" solution2

#load "_benchmark.fsx"
