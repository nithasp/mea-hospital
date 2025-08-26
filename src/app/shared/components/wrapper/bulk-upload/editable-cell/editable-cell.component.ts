import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-editable-cell",
	standalone: true,
	templateUrl: "./editable-cell.component.html",
	styleUrls: ["./editable-cell.component.scss"],
	imports: [CommonModule, InputTextComponent, SelectComponent, IconComponent, ButtonComponent]
})
export class EditableCellComponent implements OnInit {
	@Input() column: ITableColumn<any>;
	@Input() index: number;
	@Input() row: any;

	@Output() valueUpdated = new EventEmitter<any>();

	value: any;
	elementId: string;
	isEditable: boolean = false;
	fieldFormControl: FormControl;

	ngOnInit() {
		this.elementId = `${this.column.fieldId}_${this.index}`;

		this.value = this.row[this.column.fieldId];

		this.fieldFormControl = new FormControl<string | null>(
			this.value,
			this.column.isRequired ? Validators.required : null
		);
	}

	public toggleEditable() {
		if (this.isEditable && this.fieldFormControl.invalid) {
			return;
		}

		if (this.fieldFormControl.value !== this.value) {
			this.valueUpdated.emit({ value: this.fieldFormControl.value, fieldId: this.column.fieldId, index: this.index });

			this.value = this.fieldFormControl.value;
		}

		this.isEditable = !this.isEditable;
	}
}
