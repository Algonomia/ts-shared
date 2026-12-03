import {AFilter} from '../filter.abstract';
import {InFilter} from './in.filter';

export class ObjectInFilter<I> extends AFilter<I> {
    private _inFilter: InFilter<unknown>;

    constructor(private readonly _leftSideKey: (keyof I), _values: readonly unknown[] = []) {
        super();
        this._inFilter = new InFilter<unknown>(_values);
    }

    evaluate(x: I) {
        return this._inFilter.evaluate(x[this._leftSideKey]);
    }
}
