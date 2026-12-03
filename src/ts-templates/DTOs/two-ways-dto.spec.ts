import { z } from 'zod';
import { ABothWaysDTO } from './two-ways-dto';

const TestSchema = z.object({ id: z.number(), name: z.string() });
type TBack = z.infer<typeof TestSchema>;
interface IFront { label: string; }

class TestBothWaysDTO extends ABothWaysDTO<TBack, IFront, typeof TestSchema> {
    readonly uri = '/test';
    protected __schema = TestSchema;
    protected __toFront(xs: TBack[]): IFront[] {
        return xs.map(x => ({ label: `${x.id}-${x.name}` }));
    }
    protected __toBack(xs: IFront[]): TBack[] {
        return xs.map(x => {
            const [id, name] = x.label.split('-') as [string, string];
            return { id: Number(id), name };
        });
    }
}

describe('ABothWaysDTO', () => {
    let dto: TestBothWaysDTO;

    beforeEach(() => {
        dto = new TestBothWaysDTO();
    });

    describe('toFront', () => {
        it('delegates to backToFront and transforms valid data', () => {
            const result = dto.toFront([{ id: 1, name: 'alice' }]);
            expect(result).toEqual([{ label: '1-alice' }]);
        });

        it('returns empty array when schema validation fails', () => {
            vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const result = dto.toFront([{ id: 'bad' } as never]);
            expect(result).toEqual([]);
            vi.mocked(console.error).mockRestore();
        });
    });

    describe('toBack', () => {
        it('delegates to frontToBack and validates output', () => {
            const result = dto.toBack([{ label: '1-alice' }]);
            expect(result).toEqual([{ id: 1, name: 'alice' }]);
        });

        it('returns empty array when output fails validation', () => {
            vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const result = dto.toBack([{ label: 'bad' }]);
            expect(result).toEqual([]);
            vi.mocked(console.error).mockRestore();
        });
    });

    describe('backToFront / frontToBack getters', () => {
        it('returns the same instance on repeated access', () => {
            expect(dto.backToFront).toBe(dto.backToFront);
            expect(dto.frontToBack).toBe(dto.frontToBack);
        });
    });
});
