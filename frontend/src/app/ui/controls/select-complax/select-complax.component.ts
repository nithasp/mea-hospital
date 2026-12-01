import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatChipsModule } from "@angular/material/chips";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { NgSelectModule } from "@ng-select/ng-select";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { InputCheckboxComponent } from "../input-checkbox/input-checkbox.component";

export interface Option {
	value: string; // Assuming a simple value for the option
	viewValue: string; // The display text for the option
}

export interface CategoryOption {
	parent: string;
	children: Option[];
}

export type SelectionChangeEvent = Option[] | { parent: CategoryOption; children: Option[] };

@Component({
	selector: "app-select-complax",
	templateUrl: "./select-complax.component.html",
	styleUrls: ["./select-complax.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		NgSelectModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		ChipSetComponent,
		MatChipsModule,
		MatIconModule,
		IconComponent,
		ButtonComponent,
		TextTitleComponent,
		InputCheckboxComponent,
		TranslocoModule,
		MatSelectModule,
		MatIconModule
	]
})
export class SelectComplaxComponent implements OnChanges {
	@Input() options: any[] = [];
	@Input() isDependent?: boolean = true;
	@Input() multiple?: boolean = false;
	@Output() selectionChange = new EventEmitter<SelectionChangeEvent>();

	selectedCategory: any;
	selectedOptions: Option[] | any = [];
	selectedChild: Option[] = [];

	onSelect(option: Option): void {
		if (!this.isDependent) {
			if (this.multiple) {
				// Handle multiple selection for single select
				const index = this.selectedOptions.findIndex(
					(selectedOption: { value: string }) => selectedOption.value === option.value
				);
				if (index > -1) {
					this.selectedOptions.splice(index, 1); // Deselect if already selected
				} else {
					this.selectedOptions.push(option); // Select
				}
				this.selectionChange.emit(this.selectedOptions);
			} else {
				// Handle single selection for single select
				this.selectedOptions = option; // Replace any existing selections
				this.selectionChange.emit(this.selectedOptions);
			}
		}
	}

	onSelectParent(category: CategoryOption): void {
		this.selectedCategory = category;
		this.selectedChild = []; // Reset to empty array instead of null
	}

	onSelectChild(child: Option): void {
		if (this.isDependent && this.multiple) {
			const index = this.selectedChild.findIndex(selectedChild => selectedChild.value === child.value);
			if (index > -1) {
				this.selectedChild.splice(index, 1); // Deselect if already selected
			} else {
				this.selectedChild.push(child); // Select
			}
			this.selectionChange.emit({ parent: this.selectedCategory, children: this.selectedChild });
		} else if (this.isDependent) {
			this.selectedChild = [child]; // Directly set to array with the child
			this.selectionChange.emit({ parent: this.selectedCategory, children: this.selectedChild });
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isDependent"]) {
			this.selectedOptions = [];
			this.selectedCategory = null;
			this.selectedChild = [];
		}
	}

	removeSelectedOption(optionToRemove: Option): void {
		if (this.multiple || this.isDependent) {
			// Handle removal for multiple selections or dependent child options
			this.selectedOptions = this.selectedOptions.filter((option: Option) => option.value !== optionToRemove.value);
			this.selectedChild = this.selectedChild.filter((child: Option) => child.value !== optionToRemove.value);
		} else {
			// For single selection, just clear the selected option
			this.selectedOptions = [];
		}
		// Emit the updated selection
		this.selectionChange.emit(
			this.multiple || this.isDependent
				? { parent: this.selectedCategory, children: this.selectedChild }
				: this.selectedOptions
		);
	}
}
