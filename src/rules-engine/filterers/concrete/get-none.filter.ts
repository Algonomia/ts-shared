import {AFilter} from '../filter.abstract';

export class GetNoneFilter<I> extends AFilter<I> {
    constructor() {
        super();
    }

    override evaluateArray(_arr: I[]) {
        return [];
    }

    evaluate(_x: I) {
        return false;
    }
}
