import {
	ChangeDetectorRef,
	Component,
	DoCheck,
	EventEmitter,
	Input,
	KeyValueChangeRecord,
	KeyValueChanges,
	KeyValueDiffer,
	KeyValueDiffers,
	OnInit,
	Output,
	ViewEncapsulation
} from "@angular/core";
import { DATE_FORMAT } from "@shared/constants/date-time";

import { ITableColumn } from "../model/generic-table.model";
import { GenericTableService } from "../service/generic-table.service";

@Component({
	selector: "app-table-cell",
	templateUrl: "./table-cell.component.html",
	styleUrls: ["./table-cell.component.scss"],
	encapsulation: ViewEncapsulation.None
})
export class TableCellComponent<T> implements OnInit, DoCheck {
	@Input() rowData: Record<string, any> = {};
	@Input() colDef!: ITableColumn<T>;
	@Input() data: any[] = [];
	@Output() rowDataChange = new EventEmitter<KeyValueChangeRecord<string, any>>();
	@Input() sequence!: number | undefined;

	dateFormat = DATE_FORMAT;

	private rowDataDiffer?: KeyValueDiffer<string, any>;

	constructor(
		private genericTableService: GenericTableService,
		private _differs: KeyValueDiffers,
		private _changeDetectorRef: ChangeDetectorRef
	) {}

	get _value() {
		return this.genericTableService.getCellValue(this.rowData, this.colDef);
	}

	ngOnInit() {
		this.rowDataDiffer = this._differs.find(this.rowData).create();
	}

	ngDoCheck(): void {
		const changes = this.rowDataDiffer?.diff(this.rowData);
		if (changes) {
			this._applyChanges(changes);
		}
	}

	_getFormatterTooltip(value: any) {
		return this.genericTableService.isContainHTML(value) ? "" : value;
	}

	onImagePreview(_value: string) {}

	private _applyChanges(changes: KeyValueChanges<string, any>) {
		changes.forEachChangedItem(record => {
			this._changeDetectorRef.markForCheck();
			this.rowDataChange.emit(record);
		});
	}
}
