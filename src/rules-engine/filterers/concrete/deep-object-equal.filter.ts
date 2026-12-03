import {AFilter} from '../filter.abstract';
import {EqualFilter} from './equal.filter';
import {ObjectUtils} from '../../../utils';

export class DeepObjectEqualFilter<I> extends AFilter<I> {
    private _equalFilter: EqualFilter<unknown>;

    constructor(private readonly _leftSideKeys: (keyof I)[], _value: unknown = []) {
        super();
        this._equalFilter = new EqualFilter<unknown>(_value);
    }

    evaluate(x: I) {
        return this._equalFilter.evaluate(ObjectUtils.deepAccess(x, this._leftSideKeys));
    }
}
