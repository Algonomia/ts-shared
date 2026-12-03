import {AFilter} from '../filter.abstract';

export class AndFilter<I> extends AFilter<I> {
    constructor(private readonly _subFilters: readonly AFilter<I>[] = []) {
        super();
    }

    evaluate(x: I) {
        return this._subFilters.every(subFilter => subFilter.evaluate(x));
    }
}
