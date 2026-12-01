create table numbers as
select 1 as num where 1 = 2;

.import --csv input.txt numbers

select round(exp(sum(ln(num)))) from (
select num from numbers
group by num
order by count(*) desc
limit 3
);

select round(exp(sum(ln(num)))) from (
select num from numbers
group by num
order by count(*) asc
limit 3
);