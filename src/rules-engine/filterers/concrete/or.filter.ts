import {AFilter} from '../filter.abstract';

export class OrFilter<I> extends AFilter<I> {
    constructor(private readonly _subFilters: readonly AFilter<I>[] = []) {
        super();
    }

    evaluate(x: I) {
        return this._subFilters.some(subFilter => subFilter.evaluate(x));
    }
}
