-- sqlite3 :memory: < day03.sql

with input as (SELECT CAST(readfile('input.txt') AS TEXT) as string),
coords as (
select 1 as n, 1 as x, 1 as y, substring(string, 1, 1) as char from input
union all
select n+1 as n, iif(char = char(10), 1, x+1), iif(char = char(10), y+1, y), substring(string, n+1, 1) from coords, input
where n < length(string)
)
select count(*) as part1 from coords c1 -- top left corner
inner join coords c2 on c1.x < c2.x and c1.y < c2.y and (c2.x - c1.x) = (c2.y - c1.y) and c2."char" = '#' -- bottom right corner
inner join coords c3 on c1.x = c3.x and c2.y = c3.y and c3."char" = '#' -- bottom left corner
inner join coords c4 on c1.y = c4.y and c2.x = c4.x and c4."char" = '#' -- bottom right corner
where c1."char" = '#';

with input as (SELECT CAST(readfile('input.txt') AS TEXT) as string),
coords as (
select 1 as n, 1 as x, 1 as y, substring(string, 1, 1) as char from input
union all
select n+1 as n, iif(char = char(10), 1, x+1), iif(char = char(10), y+1, y), substring(string, n+1, 1) from coords, input
where n < length(string)
)
select count(*) / 4 as part2 from coords c1 -- tree 1
inner join coords c2 on c1.n <> c2.n and c2."char" = '#' -- tree 2 (clockwise)
inner join coords c3 on c3.x = (c2.x + (c2.y - c1.y)) and c3.y = (c2.y - (c2.x - c1.x)) and c3."char" = '#' -- tree 3 (clockwise)
inner join coords c4 on c4.x = (c3.x + (c3.y - c2.y)) and c4.y = (c3.y - (c3.x - c2.x)) and c4."char" = '#' -- tree 3 (clockwise)
where c1."char" = '#';
