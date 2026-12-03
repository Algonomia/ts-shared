import {TaxUnitsUtil} from './tax-units';

describe('TaxUnitsUtil', () => {
    describe('getAllTaxUnits', () => {
        it('should_return_non_empty_array', () => {
            const taxUnits = TaxUnitsUtil.getAllTaxUnits();
            expect(taxUnits.length).toBeGreaterThan(0);
        });

        it('should_prefix_every_code_with_TU_', () => {
            const taxUnits = TaxUnitsUtil.getAllTaxUnits();
            taxUnits.forEach(t => expect(t.code.startsWith('TU_')).toBe(true));
        });

        it('should_use_the_code_without_prefix_as_symbol', () => {
            const taxUnits = TaxUnitsUtil.getAllTaxUnits();
            taxUnits.forEach(t => expect(t.symbol).toBe(t.code.slice('TU_'.length)));
        });

        it('should_have_unique_codes', () => {
            const codes = TaxUnitsUtil.getAllTaxUnits().map(t => t.code);
            expect(new Set(codes).size).toBe(codes.length);
        });

        it('should_return_objects_with_code_symbol_and_name', () => {
            const taxUnits = TaxUnitsUtil.getAllTaxUnits();
            const uit = taxUnits.find(t => t.code === 'TU_UIT');
            expect(uit).toEqual({code: 'TU_UIT', symbol: 'UIT', name: 'Peru — Unidad Impositiva Tributaria'});
            const lrCp = taxUnits.find(t => t.code === 'TU_LR_CP');
            expect(lrCp).toEqual({code: 'TU_LR_CP', symbol: 'LR_CP', name: 'Liberia — Currency point'});
        });

        it('should_return_new_array_on_each_call', () => {
            const first = TaxUnitsUtil.getAllTaxUnits();
            const second = TaxUnitsUtil.getAllTaxUnits();
            expect(first).not.toBe(second);
        });

        it('should_return_copies_of_tax_unit_objects_not_references', () => {
            const first = TaxUnitsUtil.getAllTaxUnits();
            const second = TaxUnitsUtil.getAllTaxUnits();
            expect(first[0]).toEqual(second[0]);
            expect(first[0]).not.toBe(second[0]);
        });
    });
});
