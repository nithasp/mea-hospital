import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipsSize } from "@ui/chips/chips.type";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";

@Component({
	selector: "app-condition-template",
	templateUrl: "./condition-template.component.html",
	styleUrls: ["./condition-template.component.scss"],
	standalone: true,
	imports: [CommonModule, InputTextComponent, ChipComponent, MatTooltipModule, TranslocoModule],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class ConditionTemplateComponent implements OnInit, OnChanges {
	@Input() chip: IPreviewCondition;
	@Input() chipValue: string;
	@Input() index: number;
	@Input() chipSize: ChipsSize = "md";
  @Input() isDisabled: boolean = false;
  
	@Output() valueUpdated = new EventEmitter<{ value: string; field: string }>();

	public chipFormControl: FormControl<string | null>;

	constructor(public fb: FormBuilder) {}

	ngOnInit(): void {
		const newValue = this.chip.value && this.chip.value != "/" ? this.chip.value : "";

		this.chipFormControl = this.fb.control(newValue);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["chipValue"] && changes["chipValue"].previousValue) {
			const updatedValue =
				changes["chipValue"].currentValue && changes["chipValue"].currentValue != "/"
					? changes["chipValue"].currentValue
					: "";

			this.chipFormControl.patchValue(updatedValue);
		}
	}

	public updateChipValue(value: string, field: string | undefined) {
		if (field) this.valueUpdated.emit({ value: value, field: field });
	}
}
