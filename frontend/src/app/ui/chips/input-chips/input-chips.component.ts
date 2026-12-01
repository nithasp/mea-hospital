import { COMMA, ENTER } from "@angular/cdk/keycodes";
import { Component, EventEmitter, Input, OnInit, Output, inject } from "@angular/core";
import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from "@angular/material/chips";
import { ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { CommonModule } from "@angular/common";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IChipInputs } from "../chips.interfaces";
import { removeDuplicate } from "@shared/functions/utility.functions";
@Component({
	selector: "app-input-chips",
	standalone: true,
	imports: [CommonModule, MatFormFieldModule, MatChipsModule, IconComponent, ReactiveFormsModule, TranslocoModule],
	templateUrl: "./input-chips.component.html",
	styleUrls: ["./input-chips.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class InputChipsComponent extends BaseControlComponent implements OnInit {
	@Input() chipsList: IChipInputs[];
	@Input() separatorKeysCodes: number[] = [13];
	@Input() addOnBlur: boolean = true;
	@Input() chipsListLength: number;
	@Input() errorMinLimit = "";
	@Input() errorMinLength = "";
	@Input() errorMaxLength = "";
	@Input() errorDuplicateValue = "";
	@Input() errorPattern = "";
	@Input() chipSize: string = "md";
	@Input() isChipRemovable: boolean = true;

	@Output() valueChanged = new EventEmitter<void>();
	@Output() blurEvent = new EventEmitter<void>();
	@Output() focusEvent = new EventEmitter<void>();
	@Output() keyupEnterEvent = new EventEmitter<void>();
	@Output() addChips: EventEmitter<string> = new EventEmitter<string>();
	@Output() removeChips: EventEmitter<IChipInputs> = new EventEmitter<IChipInputs>();
	@Output() editChips: EventEmitter<{ chip: IChipInputs; value: string }> = new EventEmitter<{
		chip: IChipInputs;
		value: string;
	}>();

	public displayedChipList: IChipInputs[] = [];

	add(event: MatChipInputEvent): void {
		const value = (event.value || "").trim();
		if (value) {
			// this.addChips.emit(value);
			this.addDisplayedChipList(value);
		}
		event.chipInput!.clear();
	}

	remove(chip: IChipInputs): void {
		// this.removeChips.emit(chip);
		this.removeDisplayedChipLists(chip);
	}

	edit(chip: IChipInputs, event: MatChipEditedEvent) {
		const value = event.value.trim();
		if (!value) {
			// this.remove(chip);
			this.removeDisplayedChipLists(chip);
			return;
		}
		// this.editChips.emit({ chip: chip, value: value });
		this.editDisplayedChipList({ chip: chip, value: value });
	}

	onBlur() {
		this.blurEvent.emit();
	}

	onFocus() {
		this.focusEvent.emit();
	}

	onKeyUpEnter() {
		this.keyupEnterEvent.emit();
	}

	ngOnInit(): void {
		if (this.control?.value?.length > 0) {
			this.control.value.map((chitLabel: string, index: number) => {
				this.chipsList.push({
					value: chitLabel,
					id: index
				});
			});
		}
		this.displayedChipList = this.chipsList;
	}

	public addDisplayedChipList(value: string) {
		this.displayedChipList.push({ value: value, id: this.displayedChipList.length });
		this.displayedChipList = removeDuplicate(this.displayedChipList, "value");
		this.patchChipList();
	}

	public editDisplayedChipList(chip: { chip: IChipInputs; value: string }) {
		const index = this.chipsList.indexOf(chip.chip);
		if (index >= 0) {
			this.displayedChipList[index].value = chip;
		}
		this.patchChipList();
	}

	public removeDisplayedChipLists(chips: IChipInputs) {
		const index = this.displayedChipList.indexOf(chips);
		if (index >= 0) {
			this.displayedChipList.splice(index, 1);
		}
		this.patchChipList();
	}

	public patchChipList() {
		const tempDisplayedChipLis: string[] = [];
		this.displayedChipList.map((chipList: IChipInputs) => {
			tempDisplayedChipLis.push(chipList.value);
		});
		this.control.setValue([...tempDisplayedChipLis]);
		this.chipsList = this.displayedChipList;
		tempDisplayedChipLis.length = 0;
	}
}
