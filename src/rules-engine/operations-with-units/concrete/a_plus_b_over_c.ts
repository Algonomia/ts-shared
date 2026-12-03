import {AOperations} from '../operations.abstract';
import {Add} from './add';
import type {TNumber} from '../composites/values';
import {Divide} from './divide';

export class AplusBdivC extends AOperations { // (x + y) / z
    static override operate(x: TNumber, y: TNumber, z: TNumber): TNumber {
        const xPlusY = Add.operate(x, y);
        return Divide.operate(xPlusY, z);
    }
}
