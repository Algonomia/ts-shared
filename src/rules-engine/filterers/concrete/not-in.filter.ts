import {AFilter} from '../filter.abstract';

export class NotInFilter<I> extends AFilter<I> {
    constructor(private readonly _values: readonly I[] = []) {
        super();
    }

    evaluate(x: I) {
        return this._values.every(e => e !== x);
    }
}
