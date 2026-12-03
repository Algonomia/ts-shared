import {AFilter} from '../filter.abstract';

export class NotEqualFilter<I> extends AFilter<I> {
    constructor(private readonly _value: I) {
        super();
    }

    evaluate(x: I) {
        return x !== this._value;
    }
}
