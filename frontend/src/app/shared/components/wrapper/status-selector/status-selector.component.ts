import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { getCurrentDateTime } from "@shared/functions";
@Component({
	selector: "app-status-selector",
	standalone: true,
	imports: [CommonModule, InputRadioComponent, InputDateComponent, TranslocoModule],
	templateUrl: "./status-selector.component.html",
	styleUrls: ["./status-selector.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StatusSelectorComponent extends BaseComponent implements OnChanges, OnInit {
	@Input() statusLabel: string;
	@Input() statusControl = new FormControl<boolean>(true);
	@Input() startDateControl = new FormControl<string | null>(null);
	@Input() endDateControl = new FormControl<string | null>(null);
	@Input() disableOnInactive = false;
  minDate: string = getCurrentDateTime('YYYY-MM-DD');
	radioStatus: IRadio[] = [
		{ value: true, label$: this.translocoService.selectTranslate("Active", {}, "shared") },
		{ value: false, label$: this.translocoService.selectTranslate("Inactive", {}, "shared") }
	];

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["disableOnInactive"] && !changes["disableOnInactive"].firstChange) {
			this.setDisableState(changes["disableOnInactive"].currentValue);
		}
	}

	ngOnInit() {
		this.setDisableState(this.disableOnInactive);
	}

	statusChanged(isActive: boolean) {
		if (!isActive) {
			this.startDateControl.patchValue(null);
			this.endDateControl.patchValue(null);
		}
	}

	setDisableState(disableOnInactive: boolean) {
		if (disableOnInactive && !this.statusControl.value) {
			this.statusControl.disable();
		}
	}
}
