import {AFilter} from '../filter.abstract';
import {NotInFilter} from './not-in.filter';

export class ObjectNotInFilter<I> extends AFilter<I> {
    private _notInFilter: NotInFilter<unknown>;

    constructor(private readonly _leftSideKey: (keyof I), _values: readonly unknown[] = []) {
        super();
        this._notInFilter = new NotInFilter<unknown>(_values);
    }

    evaluate(x: I) {
        return this._notInFilter.evaluate(x[this._leftSideKey]);
    }
}
