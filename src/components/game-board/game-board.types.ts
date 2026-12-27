export type BoardCell = {
    column: number;
    row: number;
};

export type PathNode = {
    cell: BoardCell;
    distance: number;
    previous?: PathNode;
};
