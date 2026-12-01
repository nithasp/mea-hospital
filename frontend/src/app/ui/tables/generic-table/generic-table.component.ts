import _ from "lodash";

import { animate, state, style, transition, trigger } from "@angular/animations";
import { SelectionModel } from "@angular/cdk/collections";
import {
	AfterContentInit,
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	ContentChildren,
	ElementRef,
	EventEmitter,
	Input,
	KeyValueChangeRecord,
	OnChanges,
	OnDestroy,
	Output,
	QueryList,
	SimpleChanges,
	TemplateRef,
	TrackByFunction,
	ViewChild,
	ViewEncapsulation
} from "@angular/core";
import { FormArray } from "@angular/forms";
import { ThemePalette } from "@angular/material/core";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatSort, Sort, SortDirection } from "@angular/material/sort";
import { MatColumnDef, MatFooterRowDef, MatHeaderRowDef, MatTable, MatTableDataSource } from "@angular/material/table";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { TableColumnMenuComponent } from "@ui/tables/generic-table/table-column-menu/table-column-menu.component";

import { TableExpansionToggleDirective } from "./directives/table-expansion-toggle.directive";
import {
	GridButtonType,
	ITableCellTemplate,
	ITableColumn,
	ITableColumnPinOption,
	ITableRowClassFormatter,
	ITableRowSelectionFormatter,
	ITableRowDisabler
} from "./model/generic-table.model";
import { Observable } from "rxjs";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";

@Component({
	selector: "app-generic-table",
	templateUrl: "./generic-table.component.html",
	styleUrls: ["./generic-table.component.scss"],
	encapsulation: ViewEncapsulation.None,
	host: {
		class: "generic-table"
	},
	animations: [
		trigger("expansion", [
			state(
				"collapsed, void",
				style({
					height: "0",
					minHeight: "0",
					visibility: "hidden"
				})
			),
			state(
				"expanded",
				style({
					height: "*",
					visibility: "visible"
				})
			),
			transition("expanded <=> collapsed", animate("225ms cubic-bezier(0.4, 0.0, 0.2, 1)")),
			transition("expanded <=> void", animate("225ms cubic-bezier(0.4, 0.0, 0.2, 1)"))
		])
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class GenericTableComponent implements OnChanges, AfterViewInit, OnDestroy, AfterContentInit {
	@ContentChildren(MatHeaderRowDef) customTopMatHeaderRowDefs: QueryList<MatHeaderRowDef>;
	@ContentChildren(MatFooterRowDef) customMatFooterRowDefs: QueryList<MatFooterRowDef>;
	@ContentChildren(MatColumnDef) customColumnDefs: QueryList<MatColumnDef>;
	@ViewChild(MatHeaderRowDef) matHeaderRowDef: MatHeaderRowDef;
	@ViewChild(MatTable) table!: MatTable<any>;
	@ViewChild(MatPaginator) paginator!: MatPaginator;
	@ViewChild(MatSort) sort!: MatSort;
	@ViewChild("columnMenu") columnMenu!: TableColumnMenuComponent;
	@ViewChild("tableContainer") tableContainer!: ElementRef<HTMLDivElement>;

	/* table properties */
	@Input() displayedColumns: string[] = [];
	@Input() columns: ITableColumn<any>[] = [];
	@Input() data: any[] = [];
	@Input() length = 0;
	@Input() isLoading = false;
	@Input() isHeaderHidden = false;
	@Input() isFullBorder: boolean = false;
	@Input() trackBy!: TrackByFunction<any>;
	@Input() isTableFormArray: boolean = false;
	@Input() tableFormArray: FormArray | null;
	@Input() metaData: any;

	/* pagination properties */
	@Input() isPaginationOnFrontEnd = false;
	@Input() isPaginatorVisible = true;
	@Input() showPaginator = true;
	@Input() isPaginationDisabled = false;
	@Input() isPaginationActionVisible = true;
	@Input() pageIndex: number | undefined = 0;
	@Output() onColumnChange = new EventEmitter<void>();
	@Input() pageSize = DEFAULT_PAGE_SIZE;
	@Input() pageSizeOptions = [15, 50, 100];
	@Input() isPageSizeHidden = false;
	@Output() pageChanged = new EventEmitter<PageEvent>();
	@Input() paginationTemplate!: TemplateRef<any>;
	@Input() isResultItemCountVisible: boolean = false;

	/* sort properties */
	@Input() isSortOnFrontEnd = false;
	@Input() sortActive!: string;
	@Input() sortDirection!: SortDirection;
	@Input() isSortClearDisabled: boolean = false;
	@Input() isSortDisabled: boolean = false;
	@Input() sortStart: "asc" | "desc" = "asc";
	@Output() sortChanged = new EventEmitter<Sort>();

	/* row properties */
	@Input() isRowHover = false;
	@Input() rowGroupBy = "";
	@Output() rowClicked = new EventEmitter<any>();

	/* expandable row properties */
	@Input() isExpandable = false;
	@Input() expansionTemplate!: TemplateRef<any>;
	@Output() expansionChanged = new EventEmitter<any>();

	/* row selection properties */
	@Input() isMultiSelectable = true;
	@Input() isRowClickDisabled = false;
	@Input() rowSelected: any[] = [];
	@Input() rowHalfSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	@Input() hasSelectedRows = false;
	@Input() isRowSelectable = false;
	@Input() isRowSelectionCheckboxHidden = false;
	@Input() checkboxPosition: "start" | "end" = "start";
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowDisabler: ITableRowDisabler = {};
	@Input() rowClassFormatter?: ITableRowClassFormatter = {};
	@Input() rowSelectionComparatorFn: (o1: any, o2: any) => boolean;
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	/* toolbar properties */
	@Input() showToolbar = false;
	@Input() toolbarType: "toolbar" | "inline" = "inline";
	@Input() toolbarTitle = "";
	@Input() toolbarTemplate!: TemplateRef<any>;

	/* column properties */
	@Input() columnHideable = false;
	@Input() columnHideableChecked: "show" | "hide" = "show";
	@Input() columnSortable = true;
	@Input() columnPinnable = true;
	@Input() columnPinOptions: ITableColumnPinOption[] = [];
	@Input() showColumnMenuHeader = false;
	@Input() columnMenuHeaderText = "Columns Header";
	@Input() columnMenuHeaderTemplate!: TemplateRef<any>;
	@Input() headerTemplateCloseIcon!: string;
	@Input() headerTemplateCloseIconColor!: ThemePalette;
	@Input() showColumnMenuFooter = false;
	@Input() columnMenuFooterText = "Columns Footer";
	@Input() columnMenuFooterTemplate!: TemplateRef<any>;
	@Input() showColumnMenuButton = true;
	@Input() columnMenuButtonText = "";
	@Input() columnMenuButtonType: GridButtonType = "stroked";
	@Input() columnMenuButtonClass = "";
	@Input() columnMenuButtonIcon = "";
	@Input() columnMenuButtonColor: ThemePalette = "primary";
	@Input() columnChangeType: "change" | "submit" = "change";
	@Output() columnChange = new EventEmitter<ITableColumn<any>[]>();
	@Output() rowCellClicked = new EventEmitter<any>();

	/* no data properties */
	@Input() noResultText = "No records found";
	@Input() noResultTemplate!: TemplateRef<any>;

	/* header template properties */
	@Input() headerTemplate!: TemplateRef<any> | ITableCellTemplate;

	/* cell template properties */
	@Input() cellTemplate!: TemplateRef<any> | ITableCellTemplate;

	/* Filter properties */
	@Input() isFilterEmpty: boolean = true;

	@Input() elementId: string;
	@Input() emptyBlockTitle: string;

	@Input() isCustomHeaderReverse: boolean = true;

	dataSource = new MatTableDataSource();
	expansionRowStates: any[] = [];
	rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	@Input() rowSelectionKey: string = "";
	rowChangeRecord?: KeyValueChangeRecord<string, any>;
	@Input() message: (row: any) => string | Observable<string>;

	currentPage = 1;
	currentPageSize = this.pageSize;

	constructor(private _changeDetectorRef: ChangeDetectorRef) {}

	get _hasNoResult() {
		return (!this.data || this.data.length === 0) && !this.isLoading;
	}

	groupBy() {
		const key = this.rowGroupBy;
		return this.data.reduce((acc: any, cur: any) => {
			const currentKey = _.get(cur, key);
			acc[currentKey] = (acc[currentKey] || 0) + 1;
			return acc;
		}, {});
	}

	isGroupCol(col: any) {
		if (!this.rowGroupBy) return false;

		return col.fieldId === this.rowGroupBy;
	}

	isHideCell(index: number, col: any) {
		if (!this.isGroupCol(col) || index === 0) {
			return false;
		}

		const currentRow = this.data[index];
		const previousRow = this.data[index - 1];

		const currentKey = _.get(currentRow, this.rowGroupBy);
		const previousKey = _.get(previousRow, this.rowGroupBy);

		return currentKey === previousKey;
	}

	getColSpan(index: number, col: any) {
		if (!this.isGroupCol(col)) {
			return 1;
		}

		const currentRow = this.data[index];
		const previousRow = this.data[index - 1];
		const nextRow = this.data[index + 1];

		const currentKey = _.get(currentRow, this.rowGroupBy);
		const previousKey = _.get(previousRow, this.rowGroupBy);
		const nextKey = _.get(nextRow, this.rowGroupBy);

		const isApplyColspan = currentKey !== previousKey && currentKey === nextKey;

		if (isApplyColspan) {
			return this.groupBy()[currentKey];
		}

		return 1;
	}

	ngOnChanges(changes: SimpleChanges) {
		this._countPinnedPosition();
		if (changes["columns"]) {
			if (!changes["columns"].previousValue?.length && changes["columns"].currentValue?.length) {
				this.displayedColumns = this.columns.filter(item => !item.hide).map(item => item.fieldId);
			} else if (changes["columns"].currentValue?.length) {
				this.displayedColumns = Object.assign([], this.getDisplayedColumnFields(changes["columns"].currentValue));
			}
		}

		this._handleCheckboxColumn();

		if (this.isExpandable) {
			this.expansionRowStates = []; // reset
			this.data?.forEach(_ => {
				this.expansionRowStates.push({ expanded: false });
			});
		}

		if (changes["isRowSelectable"] && !changes["isRowSelectable"].currentValue) {
			this.rowSelection.clear();
		}

		if (this.isRowSelectable) {
			this.rowSelection = new SelectionModel<any>(
				this.isMultiSelectable,
				this.isRowSelectable && this.hasSelectedRows && changes["rowSelected"]
					? this.rowSelected
					: this.rowSelection.selected,
				true,
				this.rowSelectionComparatorFn
			);
		}

		this.dataSource = new MatTableDataSource(this.data);

		this.dataSource.paginator = this.isPaginationOnFrontEnd ? this.paginator : null;
		this.dataSource.sort = this.isSortOnFrontEnd ? this.sort : null;

		if (changes["data"]) {
			this.scrollTop(0);
			this.currentPage = this.paginator?.pageIndex;
			this.currentPageSize = this.paginator?.pageSize;
		}
		if (!this.isPaginatorVisible) {
			this.currentPage = 0;
			this.currentPageSize = this.pageSize;
		}
	}

	ngAfterViewInit() {
		if (this.isPaginationOnFrontEnd) {
			this.dataSource.paginator = this.paginator;
		}
		if (this.isSortOnFrontEnd) {
			this.dataSource.sort = this.sort;
		}
	}

	ngAfterContentInit(): void {
		setTimeout(() => {
			this.customColumnDefs.forEach(colDef => this.table.addColumnDef(colDef));
			this.customTopMatHeaderRowDefs.forEach(rowDef => this.table.addHeaderRowDef(rowDef));
			this.customMatFooterRowDefs.forEach(rowDef => this.table.addFooterRowDef(rowDef));
			this.table["_forceRenderHeaderRows"]();

			setTimeout(() => {
				if (this.isCustomHeaderReverse) this.table["_headerRowDefs"] = this.table["_headerRowDefs"].reverse();
				this.table["_forceRenderHeaderRows"]();
			});
		});
	}

	_countPinnedPosition() {
		const count = (acc: number, cur: ITableColumn<any>) => acc + parseFloat(cur.width || "80px");

		const pinnedLeftCols = this.columns.filter(col => col.pinned && col.pinned === "left");
		pinnedLeftCols.forEach((item, idx) => {
			item.left = pinnedLeftCols.slice(0, idx).reduce(count, 0) + "px";
		});

		const pinnedRightCols = this.columns.filter(col => col.pinned && col.pinned === "right").reverse();
		pinnedRightCols.forEach((item, idx) => {
			item.right = pinnedRightCols.slice(0, idx).reduce(count, 0) + "px";
		});
	}

	_getIndex(index: number, dataIndex: number) {
		return typeof index === "undefined" ? dataIndex : index;
	}

	_getSequenceNumber(index: number) {
		return this.currentPage * this.currentPageSize + index + 1;
	}

	_onSortChange(sort: Sort) {
		this.sortChanged.emit(sort);
	}

	_onRowDataChange(record: KeyValueChangeRecord<string, any>) {
		this.rowChangeRecord = record;
		this._changeDetectorRef.markForCheck();
	}

	_onExpansionChange(
		expansionRef: TableExpansionToggleDirective,
		rowData: Record<string, any>,
		column: ITableColumn<any>,
		index: number
	) {
		this.expansionRowStates[index].expanded = !this.expansionRowStates[index].expanded;
		this.expansionChanged.emit({
			expanded: expansionRef.expanded,
			data: rowData,
			index,
			column
		});
	}

	_selectRow(event: MouseEvent, rowData: Record<string, any>, index: number) {
		if (this.isRowClickDisabled) {
			return;
		}
		if (
			this.isRowSelectable &&
			!this.rowSelectionFormatter.disabled?.(rowData, index) &&
			!this.rowSelectionFormatter.hideCheckbox?.(rowData, index)
		) {
			// metaKey -> command key
			/*if (!event.ctrlKey && !event.metaKey) {
				this.rowSelection.clear();
			}*/

			this._toggleNormalCheckbox(rowData);
		}

		this.rowClicked.emit({ rowData, index });
		this.rowSelectionChanged.emit(this.rowSelection.selected);
	}

	_isAllSelected() {
		const numSelected = this.rowSelection.selected.filter(
			(row, index) => !this.rowSelectionFormatter.disabled?.(row, index)
		).length;
		const numRows = this.dataSource.data.filter(
			(row, index) => !this.rowSelectionFormatter.disabled?.(row, index)
		).length;
		return numSelected === numRows;
	}

	_isMasterCheckboxPartialChecked(): boolean {
		const numSelected = this.rowSelection.selected.filter(
			(row, index) => !this.rowSelectionFormatter.disabled?.(row, index)
		).length;
		return numSelected > 0;
	}

	_toggleMasterCheckbox() {
		if (this._isAllSelected()) {
			this.dataSource.data.forEach((row, index) => {
				if (!this.rowSelectionFormatter.disabled?.(row, index)) {
					this.rowSelection.deselect(this._getSelect(row as any));
				}
			});
		} else {
			this.dataSource.data.forEach((row, index) => {
				if (!this.rowSelectionFormatter.disabled?.(row, index)) {
					this.rowSelection.select(this._getSelect(row as any));
				}
			});
		}
		this.rowSelectionChanged.emit(this.rowSelection.selected);
	}

	_getSelect(row: Record<string, any>) {
		return this.rowSelectionKey ? row[this.rowSelectionKey] : row;
	}

	_toggleNormalCheckbox(row: Record<string, any>) {
		this.rowSelection.toggle(row);
		this.rowSelectionChanged.emit(this.rowSelection.selected);
	}

	_onColumnChange(columns: ITableColumn<any>[]) {
		this.columnChange.emit(columns);
		this.displayedColumns = Object.assign([], this.getDisplayedColumnFields(columns));
		this._handleCheckboxColumn();
	}

	getDisplayedColumnFields(columns: ITableColumn<any>[]): string[] {
		const fields = columns
			.filter(item => (this.columnHideableChecked === "show" ? item.show : !item.hide))
			.map(item => item.fieldId);
		return fields;
	}

	_onPage(e: PageEvent) {
		if (this.isPaginationOnFrontEnd) {
			this.scrollTop(0);
		}
		this.pageChanged.emit(e);
	}

	toggleExpansion(index: number) {
		if (!this.isExpandable) {
			throw new Error("The `expandable` should be set true.");
		}
		this.expansionRowStates[index].expanded = !this.expansionRowStates[index].expanded;
		return this.expansionRowStates[index].expanded;
	}

	scrollTop(value?: number): number | void {
		if (value == null) {
			return this.tableContainer?.nativeElement.scrollTop;
		}
		if (this.tableContainer && !this.isLoading) {
			this.tableContainer.nativeElement.scrollTop = value;
		}
	}

	_removeCheckboxColumn() {
		const index = this.displayedColumns.findIndex(item => item === "checkboxColumnDef");
		if (index > -1) this.displayedColumns.splice(index, 1);
	}

	_handleCheckboxColumn() {
		this._removeCheckboxColumn();
		if (this.isRowSelectable && !this.isRowSelectionCheckboxHidden) {
			if (this.checkboxPosition == "start") this.displayedColumns.unshift("checkboxColumnDef");
			else this.displayedColumns.push("checkboxColumnDef");
		}
	}

	onRowCellClicked(col: ITableColumn<any>, row: any) {
		if (col.clickable) {
			this.rowCellClicked.emit(row);
		}
	}

	ngOnDestroy() {
		this.rowSelection.clear();
	}

	ngOnSetting(): void {
		this.onColumnChange.emit();
	}
}
