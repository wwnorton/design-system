import React from 'react';
import { BaseTableCellProps } from '../types';

const css = {
	header: 'nds-table-cell__header',
	content: 'nds-table-cell__content',
};

export const BaseTableCell = React.forwardRef<HTMLTableCellElement, BaseTableCellProps>(
	({ headerContent, headerSuffix, children, ...tdProps }, ref) => {
		/**
		 * The header component renders the header content
		 * and suffix and displays only in XS breakpoints
		 * for better visual reference to the users.
		 */
		let headerComponent: React.ReactNode = null;
		if (headerContent) {
			headerComponent = (
				<div className={css.header} aria-hidden>
					{headerContent}
					{headerSuffix}
				</div>
			);
		}

		/**
		 * The native `<td>` must stay the accessible cell. Overriding its role
		 * (e.g. `role="none"` with an inner `role="cell"`) breaks table
		 * navigation in Safari + VoiceOver, which builds native table cells
		 * from the `<td>` elements and ignores ARIA cells nested inside them.
		 */
		return (
			<td ref={ref} {...tdProps}>
				{headerComponent}
				<div className={css.content}>{children}</div>
			</td>
		);
	},
);
