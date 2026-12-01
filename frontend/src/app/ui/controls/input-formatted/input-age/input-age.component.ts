import { Subject, Subscription } from "rxjs";
import { takeUntil } from "rxjs/operators";
import moment, { Moment } from "moment";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldControl } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { IInputAgeConfig } from "@ui/controls/input-formatted/input-age/input-age.interfaces";
import { Age, AgeForm } from "@ui/controls/input-formatted/input-age/input-age.type";
import { BaseFormattedControlComponent } from "@ui/shared-resources/components/base-formatted-control.component";

@Component({
	selector: "app-input-age",
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, MatInputModule, TranslocoModule],
	templateUrl: "./input-age.component.html",
	styleUrls: ["./input-age.component.scss"],
	providers: [
		{ provide: MatFormFieldControl, useExisting: InputAgeComponent },
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" }
	]
})
export class InputAgeComponent extends BaseFormattedControlComponent<Age> implements OnInit, OnDestroy {
	@Input() config: IInputAgeConfig;

	@ViewChild("year") yearInput: HTMLInputElement;
	@ViewChild("month") monthInput: HTMLInputElement;
	@ViewChild("days") daysInput: HTMLInputElement;

	@Output() dobChanged = new EventEmitter<string | null>();

	override group = this._formBuilder.group<AgeForm>(new AgeForm());
	override controlType = "input-age";
	override id = `input-age-${BaseFormattedControlComponent.nextId++}`;

	private valueChangeSubscription: Subscription;
	private unsubscribe$ = new Subject<void>();

	override get empty() {
		const {
			value: { year, month, days }
		} = this.group;

		return isNullOrUndefined(year) && isNullOrUndefined(month) && isNullOrUndefined(days);
	}

	@Input()
	override get value(): Age | null {
		if (this.group.valid) {
			const {
				value: { year, month, days }
			} = this.group;
			return new Age(year!, month!, days!);
		}
		return null;
	}

	override set value(age: Age | null) {
		const { year, month, days } = age || new Age(null, null, null);
		this.group.setValue({ year, month, days });
		this.stateChanges.next();
	}

	override onFocusOut(event: FocusEvent) {
		super.onFocusOut(event);
	}

	ngOnInit() {
		this.handleValueChange();
	}

	handleNumberValueChange(event: KeyboardEvent) {
		if (["e", "E", "+", "-"].includes(event.key)) {
			event.preventDefault();
			return;
		}
	}

	handleValueChange() {
		if (this.valueChangeSubscription) {
			this.valueChangeSubscription.unsubscribe();
		}
		this.valueChangeSubscription = this.group.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: () => {
				this.calculateDateOfBirth();
			}
		});
	}

	calculateDateOfBirth() {
		const year = this.group.controls.year.value;
		const month = this.group.controls.month.value;
		const days = this.group.controls.days.value;
		if (isNullOrUndefined(year) && isNullOrUndefined(month) && isNullOrUndefined(days)) {
			this.dobChanged.emit(null);
			return;
		}
		let dateOfBirth: Moment | null = moment()
			.subtract((year as number) || 0, "year")
			.subtract((month as number) || 0, "month")
			.subtract((days as number) || 0, "day");
		if (this.config.setStartDate) {
			if (
				!isNullOrUndefined(year) &&
				(isNullOrUndefined(month) || month === 0) &&
				(isNullOrUndefined(days) || days === 0)
			) {
				dateOfBirth = moment().subtract(year as number, "year");
				dateOfBirth = dateOfBirth.set("month", 0);
				dateOfBirth = dateOfBirth.set("date", 1);
			} else if (!isNullOrUndefined(year) && !isNullOrUndefined(month) && (isNullOrUndefined(days) || days === 0)) {
				dateOfBirth = moment()
					.subtract(year as number, "year")
					.subtract(month as number, "month");
				dateOfBirth = dateOfBirth.set("date", 1);
			} else if (isNullOrUndefined(year) && !isNullOrUndefined(month) && isNullOrUndefined(days)) {
				dateOfBirth = moment().subtract(month as number, "month");
				dateOfBirth = dateOfBirth.set("date", 1);
			}
		}
		if (!this.disabled && dateOfBirth) {
			this.dobChanged.emit(dateOfBirth.toString());
		}
	}

	override ngOnDestroy() {
		super.ngOnDestroy();
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
	}
}
