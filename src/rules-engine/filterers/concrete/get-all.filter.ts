import {AFilter} from '../filter.abstract';

export class GetAllFilter<I> extends AFilter<I> {
    constructor() {
        super();
    }

    override evaluateArray(arr: I[]) {
        return arr;
    }

    evaluate(_x: I) {
        return true;
    }
}
