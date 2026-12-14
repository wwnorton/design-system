import { ExecutionContext } from 'ava';
import { screen, within } from '@testing-library/react';
import { tableData } from '../data';

export function assertTableStructure<Context>(t: ExecutionContext<Context>) {
	const headerCells = screen.getAllByRole('columnheader');
	t.is(headerCells.length, tableData.headers.length);

	headerCells.forEach((headerCell, index) => {
		// This works OK because of our basic example, but
		// it will break if a `children` is no longer a string in `data.ts`.
		t.is(headerCell.textContent, tableData.headers[index].children);
	});

	const rows = screen.getAllByRole('row');
	// We don't have to count the row in the header.
	t.is(rows.length - 1, tableData.rows.length);

	rows.forEach((row, index) => {
		if (index === 0) {
			return;
		}

		const cells = within(row).getAllByRole('cell');
		t.is(cells.length, tableData.rows[index - 1].length);
		cells.forEach((cell, cellIndex) => {
			// The native `<td>` must be the accessible cell (Safari + VoiceOver
			// ignores ARIA cells nested inside a `<td>` with its role removed).
			t.is(cell.tagName, 'TD');
			t.false(cell.hasAttribute('role'));

			const rowData = tableData.rows[index - 1][cellIndex];
			const content = cell.querySelector('.nds-table-cell__content');
			t.is(
				content?.textContent,
				String(rowData.wrapper ? rowData.wrapper(rowData.value) : rowData.value),
			);
		});
	});
}
