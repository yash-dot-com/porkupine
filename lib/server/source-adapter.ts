// Each adapter translates one provider's input into records for one domain.
export type SourceAdapter<Row, Input = void> = (input: Input) => Promise<Row[]>
