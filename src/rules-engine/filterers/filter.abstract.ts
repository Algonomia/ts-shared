export abstract class AFilter<I> {
    evaluateArray(arr: I[]) {
        return arr.filter(x => this.evaluate(x));
    }

    abstract evaluate(x: I): boolean;
}
