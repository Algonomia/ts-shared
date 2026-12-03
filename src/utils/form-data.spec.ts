import { FormDataUtils } from './form-data';

describe('FormDataUtils', () => {
    describe('toFormData', () => {
        it('converts simple key-value pairs to FormData', () => {
            const result = FormDataUtils.toFormData({ name: 'test', value: '123' });
            expect(result.get('name')).toBe('test');
            expect(result.get('value')).toBe('123');
        });

        it('appends each array element individually', () => {
            const result = FormDataUtils.toFormData({ tags: ['a', 'b', 'c'] });
            expect(result.getAll('tags')).toEqual(['a', 'b', 'c']);
        });

        it('skips null values', () => {
            const result = FormDataUtils.toFormData({ a: 'keep', b: null });
            expect(result.get('a')).toBe('keep');
            expect(result.get('b')).toBeNull();
        });

        it('skips undefined values', () => {
            const result = FormDataUtils.toFormData({ a: 'keep', b: undefined });
            expect(result.get('a')).toBe('keep');
            expect(result.get('b')).toBeNull();
        });

        it('returns empty FormData for empty object', () => {
            const result = FormDataUtils.toFormData({});
            expect(Array.from(result.keys())).toEqual([]);
        });

        it('stringifies numbers and booleans', () => {
            const result = FormDataUtils.toFormData({ year: 2026, isDraft: false });
            expect(result.get('year')).toBe('2026');
            expect(result.get('isDraft')).toBe('false');
        });

        it('stringifies each non-Blob array element', () => {
            const result = FormDataUtils.toFormData({ ids: [1, 2] });
            expect(result.getAll('ids')).toEqual(['1', '2']);
        });

        it('keeps Blob values, alone or in arrays', () => {
            const file = new Blob(['content'], { type: 'text/plain' });
            const result = FormDataUtils.toFormData({ file, files: [file, file] });
            expect(result.get('file')).toBeInstanceOf(Blob);
            expect(result.getAll('files')).toHaveLength(2);
            expect(result.getAll('files').every(entry => entry instanceof Blob)).toBe(true);
        });

        it('accepts an interface-typed DTO', () => {
            interface ISourceDto {
                name: string;
                year?: number;
                tags: string[];
            }
            const dto: ISourceDto = { name: 'report', year: 2026, tags: ['a'] };
            const result = FormDataUtils.toFormData(dto);
            expect(result.get('name')).toBe('report');
            expect(result.get('year')).toBe('2026');
            expect(result.getAll('tags')).toEqual(['a']);
        });

    });
});
