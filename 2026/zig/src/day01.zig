const std = @import("std");
const Allocator = std.mem.Allocator;

const aoc = @import("aoc_utils");

pub fn part1(input: []const u8, gpa: Allocator) !Day.Result1 {
    return run(findMax, input, gpa);
}

pub fn part2(input: []const u8, gpa: Allocator) !Day.Result2 {
    return run(findMin, input, gpa);
}

pub fn run(next: fn (std.AutoHashMap(u32, u32)) u32, input: []const u8, gpa: Allocator) !u32 {
    var counts: std.AutoHashMap(u32, u32) = .empty;
    defer counts.deinit(gpa);

    var lines = aoc.splitLines(aoc.trim(input));
    while (lines.next()) |line| {
        const key: u32 = @intCast(try std.fmt.parseUnsigned(u32, aoc.trim(line), 10));
        const entry = try counts.getOrPut(gpa, key);
        if (entry.found_existing)
            entry.value_ptr.* = entry.value_ptr.* + 1
        else
            entry.value_ptr.* = 1;
    }

    return next(counts) * next(counts) * next(counts);
}

fn findMin(counts: std.AutoHashMap(u32, u32)) u32 {
    var iter = counts.iterator();
    var minEntry: std.AutoHashMap(u32, u32).Entry = iter.next().?;
    while (iter.next()) |entry| {
        if (entry.value_ptr.* < minEntry.value_ptr.*)
            minEntry = entry;
    }
    minEntry.value_ptr.* = std.math.maxInt(u32);
    return minEntry.key_ptr.*;
}

fn findMax(counts: std.AutoHashMap(u32, u32)) u32 {
    var iter = counts.iterator();
    var maxEntry: std.AutoHashMap(u32, u32).Entry = iter.next().?;
    while (iter.next()) |entry| {
        if (entry.value_ptr.* > maxEntry.value_ptr.*)
            maxEntry = entry;
    }
    maxEntry.value_ptr.* = 0;
    return maxEntry.key_ptr.*;
}

pub const Day = aoc.DayInfo(dayId(), u32, u32, 225441216, 62025920, @This(), &.{.{
    .expected1 = 186276,
    .expected2 = 193050,
    .input =
    \\57
    \\57
    \\55
    \\57
    \\76
    \\78
    \\57
    \\45
    \\43
    \\78
    \\43
    \\76
    \\43
    \\78
    \\57
    \\45
    \\57
    \\76
    \\43
    \\43
    \\76
    ,
}});

fn dayId() *const [2]u8 {
    const src = @src();
    return src.file[3..5];
}

test "samples 1" {
    try Day.testPart1Samples();
}
test "samples 2" {
    try Day.testPart2Samples();
}
test "part 1" {
    try Day.testPart1();
}
test "part 2" {
    try Day.testPart2();
}
