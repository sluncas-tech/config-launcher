type Operation = (a: number, b: number) => number;

function calculate(
    a: number,
    b: number,
    operation: Operation
): number {
    return operation(a, b);
}

const add: Operation = (a, b) => a + b;
//const multiply = (a, b) => a * b;

//console.log(calculate(10, 5, add));
console.log(calculate(10, 5, (a, b) => a * b));
//console.log(calculate(10, 5, multiply));
