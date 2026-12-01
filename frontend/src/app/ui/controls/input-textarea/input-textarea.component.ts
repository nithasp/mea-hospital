import { debounceTime, distinctUntilChanged } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DEBOUNCE_TIME, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { InputTrimDirective } from "@shared/directives/input-trim.directive";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-textarea",
	standalone: true,
	imports: [CommonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, InputTrimDirective, TranslocoModule],
	templateUrl: "./input-textarea.component.html",
	styleUrls: ["./input-textarea.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class InputTextareaComponent extends BaseControlComponent implements OnInit {
	@Input() rows: number = 3;
	@Input() maxLength: number = TEXT_AREA_MAX_CHARS;
	@Input() errorMaxLength = "";
	@Input() isLength: boolean = true;
	@Input() errorPattern = "";
	@Input() floatLabel: "auto" | "always" = "auto";

	@Output() valueChanged = new EventEmitter<any>();
	@Output() blurEvent = new EventEmitter<void>();

	ngOnInit() {
		this.handleValueChange();
	}

	handleValueChange() {
		this.control.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged(), takeUntil(this.unsubscribe$))
			.subscribe({
				next: value => {
					this.valueChanged.emit(value);
				}
			});
	}

	onBlur() {
		this.blurEvent.emit();
	}
}
