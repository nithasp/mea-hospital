import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

@Component({
	selector: "app-filter-status-selector",
	standalone: true,
	imports: [CommonModule, InputRadioComponent, InputDateComponent, TranslocoModule, TextTitleComponent],
	templateUrl: "./filter-status-selector.component.html",
	styleUrls: ["./filter-status-selector.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class FilterStatusSelectorComponent extends BaseComponent implements OnChanges, OnInit {
	@Input() statusLabel: string;
	@Input() control = new FormControl<boolean>(true);
	@Input() disableOnInactive = false;
	@Input() headerText: string | null = "";
	@Input() options: Array<IRadio> = [];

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

	statusChanged(isActive: boolean) {}

	setDisableState(disableOnInactive: boolean) {
		if (disableOnInactive && !this.control.value) {
			this.control.disable();
		}
	}
}
