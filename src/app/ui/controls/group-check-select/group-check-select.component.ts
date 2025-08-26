import { Observable, retry } from "rxjs";
import { take, takeUntil } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { GroupCheckSelectForm } from "@ui/controls/group-check-select/group-check-select.form";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { IGroupCheckSelectItem } from "@ui/shared-resources/interfaces/IGroupCheckSelectItem";

@Component({
	selector: "app-group-check-select",
	standalone: true,
	imports: [CommonModule, SelectComponent, MatCheckboxModule, ReactiveFormsModule, InputCheckboxComponent],
	templateUrl: "./group-check-select.component.html",
	styleUrls: ["./group-check-select.component.scss"]
})
export class GroupCheckSelectComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() items: IGroupCheckSelectItem[] = [];
	@Input() group: FormGroup<GroupCheckSelectForm>;
	@Input() checkboxObsFn!: () => Observable<Array<AutoCompleteOption<any>>>;
	@Input() isReset: boolean;

	@Output() valueChanged = new EventEmitter<any>();

	selectedGroupIndex: number | null = null;
	checkboxSelectionData: Array<AutoCompleteOption<any>> | null = null;
	groupArray: FormGroup<GroupCheckSelectForm>[] = [];

	ngOnInit(): void {
		this.initializeForm();
	}

	override ngOnChanges(changes: SimpleChanges): void {
		super.ngOnChanges(changes);
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.selectedGroupIndex = null;
			this.groupArray.forEach(forms => forms.reset());
		}
	}

	initializeForm() {
		if (!this.checkboxObsFn) {
			this.setFormGroups();
			return;
		}
		this.checkboxObsFn()
			.pipe(take(1), takeUntil(this.unsubscribe$), retry(1))
			.subscribe({
				next: response => {
					this.checkboxSelectionData = response;
					this.setFormGroups();
				}
			});
	}

	checkboxStateChangeHandler(isChecked: boolean, index: number) {
		this.selectedGroupIndex = isChecked ? index : null;
		/* if checkbox is unchecked, then we need to reset the complete form */
		if (!isChecked) {
			this.groupArray.forEach(group => group.reset());
			this.group.reset();
			this.valueChanged.emit();
		} else if (isChecked) {
			/* if checkbox is checked, then we need to deselect the checkbox and reset the value of other form groups */
			this.groupArray.filter((g, i) => i !== index).forEach(group => group.reset());

			/* Find the selected checkbox id from the checkboxObsFn function output and set it on the form group  */
			const checkboxItem = this.checkboxSelectionData?.find(item => item.value === this.items[index].checkboxItem);
			this.groupArray[index].patchValue({
				selectedGroupIndex: index,
				selectedCheckbox: checkboxItem?.id
			});

			/* reflect the selected form group values to the form group that was passed as Input */
			this.group.patchValue({
				selectedGroupIndex: index,
				isSelected: true,
				selectedCheckbox: checkboxItem?.id,
				selectedDropdown: this.groupArray[index].controls.selectedDropdown.value
			});

			/* emit value on checkbox selection if checkboxObsFn function is passed as Input and its data exists */
			if (this.checkboxSelectionData) {
				this.valueChanged.emit();
			}
		}
	}

	selectionChangeHandler(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, index: number) {
		this.group.patchValue({
			selectedDropdown: data ? (data as AutoCompleteOption<any>).id : null
		});
		this.valueChanged.emit();
	}

	private setFormGroups() {
		this.items.forEach((item, index) => {
			const group = new FormGroup<GroupCheckSelectForm>(new GroupCheckSelectForm());
			this.groupArray.push(group);
			if (this.group.value.selectedGroupIndex === index) {
				this.groupArray[index].patchValue(this.group.value);
			}
		});
		if (this.group.value && this.group.value.selectedGroupIndex !== null) {
			this.selectedGroupIndex = this.group.value.selectedGroupIndex as number;
			this.groupArray[this.selectedGroupIndex].patchValue(this.group.value);
		}
	}
}
