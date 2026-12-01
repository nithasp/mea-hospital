import { debounceTime } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { InputCustomDirective } from "@shared/directives/input-custom.directive";
import { InputMaskDirective } from "@shared/directives/input-mask.directive";
import { InputTrimDirective } from "@shared/directives/input-trim.directive";
import { InputCustomDirectiveEnum } from "@shared/enums/input-directive-enum";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { TestValueDirective } from "@shared/directives/test-value.directive";
import { TEXT_FIELD_MAX_CHARS } from "@shared/constants/utility";
import { IConfig, NgxMaskDirective, NgxMaskPipe, provideNgxMask } from "ngx-mask";

// TODO: Replace with service
const maskConfigFunction: () => Partial<IConfig> = () => {
  return {
    validation: false,
  };
};

@Component({
	selector: "app-input-text",
	standalone: true,
	imports: [
		CommonModule,
		MatFormFieldModule,
		MatInputModule,
		ReactiveFormsModule,
		InputTrimDirective,
		TranslocoModule,
		InputMaskDirective,
		InputCustomDirective,
		TestValueDirective,
		NgxMaskDirective,
		NgxMaskPipe
	],
	templateUrl: "./input-text.component.html",
	styleUrls: ["./input-text.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }, provideNgxMask(maskConfigFunction)]
})
export class InputTextComponent extends BaseControlComponent implements OnInit, AfterViewInit {
	@Input() type = "text";
	@Input() minLimit: number = 1;
	@Input() maxLimit: number;
	@Input() minLength = 0;
	@Input() maxLength: number = TEXT_FIELD_MAX_CHARS;
	@Input() errorEmail = "";
	@Input() errorMinLimit = "";
	@Input() errorMinLength = "";
	@Input() errorMaxLength = "";
	@Input() errorDuplicateValue = "";
	@Input() errorPattern = "";
	@Input() errorPasswordMisMatch = "";
	@Input() errorSyncData = "";
	@Input() errorInValidRange = "";
  @Input() customErrorMessage = "";
	@Input() listenValueChange = false;
	@Input() autoComplete: string = "off";
	@Input() isInitiallyFocused = false;
	@Input() suffixTemplate: TemplateRef<any>;
	@Input() maskPattern: string;
	@Input() prefixTemplate: TemplateRef<any>;
	@Input() isCustomValidator: boolean = false;
	@Input() inputCustomDirType: keyof typeof InputCustomDirectiveEnum;
	@Input() isInteger = false;
  @Input() maskCustomPatterns: any;
  @Input() inputClass = "";
  @Input() allowNegativeNumbers: boolean = false;

  @ViewChild('inputElement') inputElement!: ElementRef;


	@Output() valueChanged = new EventEmitter<any>();
	@Output() blurEvent = new EventEmitter<void>();
	@Output() focusEvent = new EventEmitter<void>();
	@Output() keyupEnterEvent = new EventEmitter<any>();
	@Output() maskedValueChange = new EventEmitter<{ maskedValue: string | null; actualValue: string | null }>();

	text: string = "";

	ngOnInit() {
		this.text = this.control.value || "";

		this.handleValueChange();
	}

	ngAfterViewInit() {
		if (this.isInitiallyFocused) {
			const ele = this.elementId ? document?.getElementById(`${this.elementId}-inp`) : document?.getElementById(`inp`);
			if (ele) ele.focus();
		}
	}

	handleValueChange() {
		if (!this.listenValueChange) {
			return;
		}
		this.control.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
			next: value => {
				this.text = value;
				this.valueChanged.emit(value);
			}
		});
	}

	handleNumberValueChange(event: KeyboardEvent) {
		if (["e", "E", "+", "-"].includes(event.key)) {
			event.preventDefault();
		}
		if (this.isInteger && event.key == ".") {
			event.preventDefault();
		}
	}

	onBlur() {
		this.blurEvent.emit();
	}

  focusInput() {
    this.inputElement.nativeElement.focus();
  }

	onFocus() {
		this.focusEvent.emit();
	}

	onKeyUpEnter() {
		this.keyupEnterEvent.emit(this.control.value);
	}

	onMaskedValueChange(data: { maskedValue: string | null; actualValue: string | null }) {
		this.maskedValueChange.emit(data);
	}
}
