import {AFilter} from '../filter.abstract';
import {ObjectUtils} from '../../../utils';
import {InFilter} from "./in.filter";

export class DeepObjectInFilter<I> extends AFilter<I> {
    private _inFilter: InFilter<unknown>;

    constructor(private readonly _leftSideKeys: (keyof I)[], _values: unknown[] = []) {
        super();
        this._inFilter = new InFilter<unknown>(_values);
    }

    evaluate(x: I) {
        return this._inFilter.evaluate(ObjectUtils.deepAccess(x, this._leftSideKeys));
    }
}
