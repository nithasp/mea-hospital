import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component, EventEmitter, Input, Output, TemplateRef, ViewChild, ViewEncapsulation } from "@angular/core";
import { MatCheckboxChange } from "@angular/material/checkbox";
import { ThemePalette } from "@angular/material/core";
import { MatMenu, MatMenuTrigger } from "@angular/material/menu";
import {
	GridButtonType,
	ITableColumn,
	ITableColumnPinOption,
	TableColumnPinValue
} from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-table-column-menu",
	templateUrl: "./table-column-menu.component.html",
	styleUrls: ["./table-column-menu.component.scss"],
	encapsulation: ViewEncapsulation.None
})
export class TableColumnMenuComponent {
	@ViewChild("menu", { static: true }) menuPanel!: MatMenu;
	@ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
	@Input() columns: ITableColumn<any>[] = [];
	@Input() selectable = true;
	@Input() selectableChecked: "show" | "hide" = "show";
	@Input() sortable = true;
	@Input() pinnable = true;

	@Input()
	get buttonText() {
		const defaultText = `Columns ${this.selectableChecked === "show" ? "Shown" : "Hidden"}`;
		return this._buttonText ? this._buttonText : defaultText;
	}

	set buttonText(value: string) {
		this._buttonText = value;
	}

	private _buttonText = "";

	@Input() buttonType: GridButtonType = "stroked";
	@Input() buttonColor: ThemePalette;
	@Input() buttonClass = "";
	@Input() buttonIcon = "";
	@Input() toolbarType: "toolbar" | "inline" = "inline";

	@Input() showHeader = false;
	@Input() headerText = "Columns Header";
	@Input() headerTemplate!: TemplateRef<any>;
	@Input() headerTemplateCloseIcon: string;
	@Input() headerTemplateCloseIconColor: ThemePalette;
	@Input() showFooter = false;
	@Input() footerText = "Columns Footer";
	@Input() footerTemplate!: TemplateRef<any>;
	@Input() columnChangeType: "change" | "submit" = "change";

	@Output() columnChange = new EventEmitter<ITableColumn<any>[]>();

	@Input()
	get pinOptions() {
		return this._pinOptions;
	}

	set pinOptions(value: ITableColumnPinOption[]) {
		if (value.length > 0) {
			this._pinOptions = value;
		}
	}

	private _pinOptions: ITableColumnPinOption[] = [
		{ label: "Pin Left", value: "left" },
		{ label: "Pin Right", value: "right" },
		{ label: "No Pin", value: null }
	];

	_handleDropped(e: CdkDragDrop<string[]>) {
		moveItemInArray(this.columns, e.previousIndex, e.currentIndex);
		if (this.columnChangeType === "change") {
			this.columnChange.emit(this.columns);
		}
	}

	handleDragSortPredicate(index: number, item: CdkDrag<ITableColumn<any>>, drop: CdkDropList): boolean {
		return index + 1 !== drop.getSortedItems().length;
	}

	_handleChecked(e: MatCheckboxChange) {
		if (this.columnChangeType === "change") {
			this.columnChange.emit(this.columns);
		}
	}

	_handlePinSelect(col: ITableColumn<any>, val: TableColumnPinValue) {
		if (col.pinned != val) {
			col.pinned = val;
			if (this.columnChangeType === "change") {
				this.columnChange.emit(this.columns);
			}
		}
	}

	_handleClick() {
		if (this.columnChangeType === "submit") {
			this.columnChange.emit(this.columns);
			this.closeMenu();
		}
	}

	closeMenu() {
		this.menuTrigger.closeMenu();
	}
}
