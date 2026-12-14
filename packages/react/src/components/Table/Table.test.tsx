import React from 'react';
import test from 'ava';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table } from './Table';
import { tableData } from './data';
import { DataTableProps } from './DataTable/types';
import { renderComposableTable } from './test-utils/renderComposableTable';
import { assertTableStructure } from './test-utils/assertTableStructure';
import { assertUncontrolledSort } from './test-utils/assertUncontrolledSort';
import { mockFn } from './test-utils/mockFn';
import { assertControlledSort } from './test-utils/assertControlledSort';

test.afterEach.always(cleanup);

test('DataTable: renders correctly', async (t) => {
	render(<Table data={tableData} />);
	assertTableStructure(t);
});

test('DataTable + Uncontrolled Sort', async (t) => {
	const user = userEvent.setup();

	render(<Table isSortable data={tableData} />);

	await assertUncontrolledSort(user, t);
});

test('DataTable + Controlled Sort', async (t) => {
	const user = userEvent.setup();
	const mockOnSort = mockFn<NonNullable<DataTableProps['onSort']>>(() => {});

	render(<Table isSortable data={tableData} onSort={(...args) => mockOnSort.fn(...args)} />);

	await assertControlledSort(mockOnSort, t, user);
});

test('ComposableTable', (t) => {
	renderComposableTable();
	assertTableStructure(t);
});

test('ComposableTable + Uncontrolled Sorting', async (t) => {
	const user = userEvent.setup();
	renderComposableTable({ isSortable: true });
	await assertUncontrolledSort(user, t);
});

test('ComposableTable + Controlled Sorting', async (t) => {
	const user = userEvent.setup();
	const mockOnSort = mockFn<NonNullable<DataTableProps['onSort']>>(() => {});
	renderComposableTable({ isSortable: true, onSort: (...args) => mockOnSort.fn(...args) });
	await assertControlledSort(mockOnSort, t, user);
});

test('Sortable ComposableTable (XS): renders header content alongside cell values', (t) => {
	renderComposableTable({ isSortable: true });

	const firstDataRow = screen.getAllByRole('row')[1];
	const cells = firstDataRow.querySelectorAll('td');

	// First column acts as the row title on XS, so it does not repeat the header.
	t.is(cells[0].querySelector('.nds-table-cell__header'), null);
	t.is(cells[0].querySelector('.nds-table-cell__content')?.textContent, tableData.rows[0][0].value);

	t.is(cells[1].querySelector('.nds-table-cell__header')?.textContent, 'Age');
	t.is(
		cells[1].querySelector('.nds-table-cell__content')?.textContent,
		tableData.rows[0][1].wrapper?.(tableData.rows[0][1].value),
	);

	t.is(cells[2].querySelector('.nds-table-cell__header')?.textContent, 'Country');
	t.is(
		cells[2].querySelector('.nds-table-cell__content')?.textContent,
		String(tableData.rows[0][2].value),
	);
});

test('Sortable ComposableTable (XS): sort dropdown uses textValue when set, otherwise header textContent', async (t) => {
	const user = userEvent.setup();

	renderComposableTable(
		{ isSortable: true },
		{
			headerCellProps: [
				{
					textValue: 'Name Label',
					children: (
						<>
							Name <span>extra</span>
						</>
					),
				},
				{
					children: (
						<>
							Age <span>yrs</span>
						</>
					),
				},
			],
		},
	);

	await user.click(screen.getByRole('button', { name: /Sort By/ }));

	const options = screen.getAllByRole('option').map((option) => option.textContent);
	t.deepEqual(options, [
		'None',
		'Name Label: Ascending',
		'Name Label: Descending',
		'Age yrs: Ascending',
		'Age yrs: Descending',
		'Country: Ascending',
		'Country: Descending',
	]);
});

test('DataTable: header Suffix renders in both XS and LG breakpoints', (t) => {
	const suffix = <span data-testid="header-suffix">suffix</span>;
	const dataWithSuffix: typeof tableData = {
		...tableData,
		headers: [
			tableData.headers[0],
			{ ...tableData.headers[1], suffix },
			...tableData.headers.slice(2),
		],
	};

	render(<Table data={dataWithSuffix} />);

	// LG breakpoint: the suffix is rendered inside the visible header cell (`<th>`).
	const headerCell = screen.getAllByRole('columnheader')[1];
	t.not(within(headerCell).queryByTestId('header-suffix'), null);

	// XS breakpoint: the suffix is rendered inside every data cell's header context
	// for the matching column (column index > 0).
	const dataRows = screen.getAllByRole('row').slice(1);
	t.true(dataRows.length > 0);
	dataRows.forEach((row) => {
		const cells = row.querySelectorAll('td');
		const cellHeader = cells[1].querySelector('.nds-table-cell__header');
		t.not(cellHeader, null);
		t.not(within(cellHeader as HTMLElement).queryByTestId('header-suffix'), null);
	});
});

test('ComposableTable: header Suffix renders in both XS and LG breakpoints', (t) => {
	const suffix = <span data-testid="header-suffix">suffix</span>;

	renderComposableTable(
		{},
		{
			headerCellProps: [{}, { suffix }],
		},
	);

	// LG breakpoint: the suffix is rendered inside the visible header cell (`<th>`).
	const headerCell = screen.getAllByRole('columnheader')[1];
	t.not(within(headerCell).queryByTestId('header-suffix'), null);

	// XS breakpoint: the suffix is rendered inside every data cell's header context
	// for the matching column (column index > 0).
	const dataRows = screen.getAllByRole('row').slice(1);
	t.true(dataRows.length > 0);
	dataRows.forEach((row) => {
		const cells = row.querySelectorAll('td');
		const cellHeader = cells[1].querySelector('.nds-table-cell__header');
		t.not(cellHeader, null);
		t.not(within(cellHeader as HTMLElement).queryByTestId('header-suffix'), null);
	});
});

[
	{
		value: undefined,
		css: 'nds-table--navy',
	},
	{
		value: 'navy',
		css: 'nds-table--navy',
	},
	{
		value: 'navy-dark',
		css: 'nds-table--navy-dark',
	},
	{
		value: 'gray',
		css: 'nds-table--gray',
	},
].forEach(({ value, css }) => {
	test(`Table Color: ${value}`, (t) => {
		render(<Table color={value as any} data={tableData} />);
		const table = screen.getByRole('table');
		t.true(table.classList.contains(css));
	});
});

[
	{
		value: undefined,
		css: 'nds-table--cell-base',
	},
	{
		value: 'sm',
		css: 'nds-table--cell-sm',
	},
	{
		value: 'lg',
		css: 'nds-table--cell-lg',
	},
	{
		value: 'xl',
		css: 'nds-table--cell-xl',
	},
].forEach(({ value, css }) => {
	test(`Table Cell Padding: ${value}`, (t) => {
		render(<Table cellPadding={value as any} data={tableData} />);
		const table = screen.getByRole('table');
		t.true(table.classList.contains(css));
	});
});

test('Table Sticky Header', (t) => {
	render(<Table stickyHeader data={tableData} />);
	const table = screen.getByRole('table');
	t.true(table.classList.contains('nds-table--sticky'));
});

[
	{
		value: undefined,
		css: 'nds-table--borders-all',
	},
	{
		value: 'all',
		css: 'nds-table--borders-all',
	},
	{
		value: 'no-vertical',
		css: 'nds-table--borders-no-vertical',
	},
].forEach(({ value, css }) => {
	test(`Table Borders: ${value}`, (t) => {
		render(<Table borders={value as any} data={tableData} />);
		const table = screen.getByRole('table');
		t.true(table.classList.contains(css));
	});
});

[
	{
		value: undefined,
		css: 'nds-table--solid',
	},
	{
		value: 'solid',
		css: 'nds-table--solid',
	},
	{
		value: 'outline',
		css: 'nds-table--outline',
	},
	{
		value: 'ghost',
		css: 'nds-table--ghost',
	},
].forEach(({ value, css }) => {
	test(`Table Variant: ${value}`, (t) => {
		render(<Table variant={value as any} data={tableData} />);
		const table = screen.getByRole('table');
		t.true(table.classList.contains(css));
	});
});

test('Table Not Striped', (t) => {
	render(<Table isNotStriped data={tableData} />);
	const table = screen.getByRole('table');
	t.false(table.classList.contains('nds-table--striped'));
});
