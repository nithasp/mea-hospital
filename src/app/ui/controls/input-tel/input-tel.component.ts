import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { NgxMatIntlTelInputComponent } from "ngx-mat-intl-tel-input";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { CommonModule } from "@angular/common";
import {
	Component,
	EventEmitter,
	HostListener,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatTooltipModule, TooltipPosition } from "@angular/material/tooltip";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-tel",
	standalone: true,
	imports: [
		CommonModule,
		NgxMatIntlTelInputComponent,
		ReactiveFormsModule,
		MatInputModule,
		MatIconModule,
		MatTooltipModule,
		ButtonComponent,
		TranslocoModule
	],
	templateUrl: "./input-tel.component.html",
	styleUrls: ["./input-tel.component.scss"]
})
export class InputTelComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() isRequiredMarkHidden: boolean = false;
	@Input() errorPhoneNumberFormat: string;
	@Input() tooltip: string;
	@Input() tooltipPosition: TooltipPosition = "right";
	@Input() classInput: string;
	@Input() isAddButtonVisible: boolean = false;
	@Input() isReset = true;
	@Input() preferredCountries: string[] = ["th", "in"];
	@Output() countryChanged: EventEmitter<Country> = new EventEmitter<Country>();
	@Output() addButtonClick: EventEmitter<void> = new EventEmitter<void>();

	@ViewChild("phone") phone: NgxMatIntlTelInputComponent;

	@HostListener("document:keypress", ["$event"])
	handleKeyboardEvent(event: KeyboardEvent) {
		const elementExists = document.getElementsByClassName("country-search").length;
		if (elementExists) {
			const element = document.querySelector(".country-search");
			const x = element as HTMLElement;
			setTimeout(() => x.focus(), 200);
		}
	}

	private modelChanged = new Subject<void>();

	ngOnInit(): void {
		this.classes.push("w-full");
		this.classes.push(this.classField);
		this.handleValueChange();
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.reset();
		}
	}

	onCountryChanged(country: Country) {
		this.countryChanged.emit(country);
	}

	reset() {
		this.phone.reset();
	}

	onAddButtonClick() {
		this.addButtonClick.emit();
		this.reset();
	}

	onChanged() {
		this.modelChanged.next();
	}

	private handleValueChange() {
		this.modelChanged.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: () => {
				if (this.phone?.phoneNumber) {
					if (this.phone.phoneNumber.length < 2 || this.phone.phoneNumber.length > 17) {
						this.control.setErrors({ validatePhoneNumber: true });
						this.control.markAsTouched();
					}
				}
			}
		});
	}
}
