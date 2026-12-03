import { z } from 'zod';
import { AFrontToBackDTO } from './front-to-back';

const TestSchema = z.object({ id: z.number(), value: z.string() });
type TBack = z.infer<typeof TestSchema>;
interface IFront { label: string; num: number; }

class TestFrontToBackDTO extends AFrontToBackDTO<TBack, IFront, typeof TestSchema> {
    readonly uri = '/test';
    protected __schema = TestSchema;
    protected __toBack(xs: IFront[]): TBack[] {
        return xs.map(x => ({ id: x.num, value: x.label }));
    }
}

describe('AFrontToBackDTO', () => {
    let dto: TestFrontToBackDTO;

    beforeEach(() => {
        dto = new TestFrontToBackDTO();
    });

    describe('toBack', () => {
        it('transforms and validates data', () => {
            const result = dto.toBack([{ label: 'hello', num: 1 }]);
            expect(result).toEqual([{ id: 1, value: 'hello' }]);
        });

        it('returns empty array when schema validation fails', () => {
            vi.spyOn(console, 'error').mockImplementation(() => undefined);
            class BadDTO extends AFrontToBackDTO<TBack, IFront, typeof TestSchema> {
                readonly uri = '/bad';
                protected __schema = TestSchema;
                protected __toBack(_xs: IFront[]): TBack[] {
                    return [{ id: 'not-a-number' as never, value: 123 as never }];
                }
            }
            const badDto = new BadDTO();
            const result = badDto.toBack([{ label: 'x', num: 1 }]);
            expect(result).toEqual([]);
            vi.mocked(console.error).mockRestore();
        });

        it('returns empty array for empty input', () => {
            expect(dto.toBack([])).toEqual([]);
        });
    });
});
