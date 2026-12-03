import {AFilter} from '../filter.abstract';
import {EqualFilter} from './equal.filter';

export class ObjectEqualFilter<I> extends AFilter<I> {
    private _equalFilter: EqualFilter<unknown>;

    constructor(private readonly _leftSideKey: (keyof I), _value: unknown = []) {
        super();
        this._equalFilter = new EqualFilter<unknown>(_value);
    }

    evaluate(x: I) {
        return this._equalFilter.evaluate(x[this._leftSideKey]);
    }
}
