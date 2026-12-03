import {AFilter} from '../filter.abstract';
import {NotEqualFilter} from './not-equal.filter';

export class ObjectNotEqualFilter<I> extends AFilter<I> {
    private _notEqualFilter: NotEqualFilter<unknown>;

    constructor(private readonly _leftSideKey: (keyof I), _value: unknown = []) {
        super();
        this._notEqualFilter = new NotEqualFilter<unknown>(_value);
    }

    evaluate(x: I) {
        return this._notEqualFilter.evaluate(x[this._leftSideKey]);
    }
}
