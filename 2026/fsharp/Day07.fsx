#load "Utils.fsx"
open Utils.FancyPatterns

/// A line of the input as a linear equation: the sum of all
/// `coefficient * point` terms equals the constant `(x, y)`.
/// Coefficients are kept as whole numbers, so nothing is ever rounded.
type Equation = { terms: Map<string, bigint>; x: bigint; y: bigint }

module Equation =
    let create (terms: (string * bigint) list) (x: int, y: int) = {
        terms =
            terms
            |> List.groupBy fst
            |> List.map (fun (id, terms) -> id, terms |> List.sumBy snd)
            |> List.filter (fun (_, k) -> not k.IsZero)
            |> Map.ofList
        x = bigint x
        y = bigint y
    }

    let parse line =
        match line with
        // P = (x, y)
        | Regex @"^(\w+) is at (-?\d+),(-?\d+)$" [ id; Int x; Int y ] ->
            create [ (id, 1I) ] (x, y)
        // P - Q = (dx, dy)
        | Regex @"^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$" [ id
                                                               Int dx
                                                               Int dy
                                                               otherId ] ->
            create [ id, 1I; otherId, -1I ] (dx, dy)
        // 2P - Q - R = (0, 0)
        | Regex @"^(\w+) is between (\w+) and (\w+)$" [ id; id1; id2 ] ->
            create [ id, 2I; id1, -1I; id2, -1I ] (0, 0)
        | _ -> failwithf "Invalid line: %s" line

    /// Divides by the common divisor to keep the numbers small.
    let private simplify eq =
        let gcd a b = bigint.GreatestCommonDivisor(a, b)

        let divisor =
            eq.terms |> Map.fold (fun d _ k -> gcd d k) (gcd eq.x eq.y)

        if divisor.IsZero || divisor.IsOne then
            eq
        else
            {
                terms = eq.terms |> Map.map (fun _ k -> k / divisor)
                x = eq.x / divisor
                y = eq.y / divisor
            }

    /// Removes the point `id` from `eq` with the help of `source`.
    let eliminate id source eq =
        match eq.terms |> Map.tryFind id with
        | None -> eq
        | Some k ->
            let sourceK = source.terms |> Map.find id
            // Scale both equations so that `id` cancels out
            let combine a b = a * sourceK - b * k

            let scaled = eq.terms |> Map.map (fun _ a -> a * sourceK)

            let terms =
                source.terms
                |> Map.fold
                    (fun terms id b ->
                        terms
                        |> Map.change id (fun a ->
                            match Option.defaultValue 0I a - b * k with
                            | k when k.IsZero -> None
                            | k -> Some k))
                    scaled

            simplify {
                terms = terms
                x = combine eq.x source.x
                y = combine eq.y source.y
            }

/// Uses up one equation after the other to eliminate one point from the rest,
/// until an equation contains nothing but the target.
[<TailCall>]
let rec resolve target equations =
    match equations with
    | [] -> failwithf "%s can not be resolved" target
    | eq :: rest ->
        match eq.terms |> Map.tryFindKey (fun id _ -> id <> target) with
        | Some id ->
            rest |> List.map (Equation.eliminate id eq) |> resolve target
        | None ->
            match eq.terms |> Map.tryFind target with
            | Some k ->
                Utils.assert' (fun () -> (eq.x % k).IsZero && (eq.y % k).IsZero)

                eq.x / k, eq.y / k
            // No points left, the equation was redundant
            | None -> rest |> resolve target

let solve target input =
    input
    |> Array.map Equation.parse
    |> List.ofArray
    |> resolve target
    ||> sprintf "%O,%O"

let part1 input = input |> solve "SHOVEL"

let part2 input = input |> solve "X"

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
        """
        A is at 0,0
        X is +10,+4 from Q
        Q is between A and X
        """
        """
        A is at 0,0
        B is at 30,12
        P is between A and X
        X is between P and B
        """
    |]
    |> Array.map Utils.String.toLines

Utils.Test.run "Test 1" "10185,13797" (fun () -> part1 testInput[0])
Utils.Test.run "Test 2 (hint 2)" "20,8" (fun () -> part2 testInput[1])
Utils.Test.run "Test 2 (hint 3)" "20,8" (fun () -> part2 testInput[2])

Utils.Test.run "Part 1" "17845,13930" solution1
Utils.Test.run "Part 2" "11957,19491" solution2

#load "_benchmark.fsx"

(*
SOLUTION: GAUSSIAN ELIMINATION
==============================

Why looking up positions is not enough
--------------------------------------
For part 1 it is enough to follow the rules: a point can be calculated as soon
as all the other points of its line are known. For X this never happens, not
even when every rule is also applied in reverse. Some points depend on each
other in cycles, so there is no order in which they could be calculated one by
one. Trying all the paths can not succeed, no matter how long it runs.

The input still determines X, but only when several lines are combined while
their points are still unknown. So the lines are treated as equations.

1. Every line is a linear equation
----------------------------------
All the points go to the left side, the plain numbers go to the right side:

    P is at x,y            ->   P          = (x, y)
    P is +dx,+dy from Q    ->   P - Q      = (dx, dy)
    P is between Q and R   ->   2P - Q - R = (0, 0)

The last one is P = (Q + R) / 2, multiplied by 2 to avoid the fraction.
x and y never influence each other, but they share the same coefficients.
That is why one equation holds one set of terms and two constants.

2. Every equation eliminates one point
--------------------------------------
Take the first equation and pick one of its points, but never the target.
Then remove this point from all the remaining equations. To do so, both
equations are scaled until the point has the same coefficient in both of them,
and then subtracted from each other:

    new = eq * (coefficient in source) - source * (coefficient in eq)

The first equation is used up and can be dropped. Each step leaves one equation
and one point less, so there is no searching and no backtracking. Cycles are
not special either, their points simply cancel out.

3. Stop when only the target is left
------------------------------------
The target is never picked, so at some point an equation contains nothing else:

    k * X = (x, y)   ->   X = (x / k, y / k)

The other points are not needed, so the usual back substitution is skipped.

Example (third test input, x only)
----------------------------------
    A = 0
    B = 30
    2P - A - X = 0
    2X - P - B = 0

    use A to remove A:   B = 30,  2P - X = 0,  2X - P - B = 0
    use B to remove B:   2P - X = 0,  2X - P = 30
    use P to remove P:   3X = 60
    result:              X = 20

Details
-------
- Whole numbers only: with int division the fractions would be rounded and the
  result would be wrong. Scaling instead of dividing avoids fractions. As this
  lets the coefficients grow, they are stored as bigint and every new equation
  is divided by its greatest common divisor.
- Underdetermined system: the input has 825 equations for 939 points, so not
  every point has a unique position. X has one, and that is all we need.
- Runtime: with n equations there are at most n steps, and each step updates at
  most n equations. That is polynomial, while trying all the paths grows
  exponentially.

Links for further reading
-------------------------
The solution was written without looking anything up, these are not its sources.

- The method:
  https://en.wikipedia.org/wiki/Gaussian_elimination
  https://mathworld.wolfram.com/GaussianElimination.html
- The method from a programming point of view, with code:
  https://cp-algorithms.com/linear_algebra/linear-system-gauss.html
- Background on linear equations:
  https://en.wikipedia.org/wiki/System_of_linear_equations
  https://en.wikipedia.org/wiki/Underdetermined_system
- A more refined way to eliminate without fractions:
  https://en.wikipedia.org/wiki/Bareiss_algorithm
- The number type:
  https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger
- The puzzle:
  https://adventofcode.com/2026/day/7
*)
