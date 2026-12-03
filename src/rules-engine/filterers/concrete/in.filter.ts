import {AFilter} from '../filter.abstract';

export class InFilter<I> extends AFilter<I> {
    constructor(private readonly _values: readonly I[] = []) {
        super();
    }

    evaluate(x: I) {
        return this._values.some(e => e === x);
    }
}
