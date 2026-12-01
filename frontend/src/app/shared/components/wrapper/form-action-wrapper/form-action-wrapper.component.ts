import { Subscription } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { isValidForm } from "@shared/functions/form.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { ButtonComponent } from "@ui/button/button.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-form-action-wrapper",
	standalone: true,
	imports: [CommonModule, ButtonComponent, IconComponent, TranslocoModule, FlagComponent],
	templateUrl: "./form-action-wrapper.component.html",
	styleUrls: ["./form-action-wrapper.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class FormActionWrapperComponent extends BaseComponent implements OnChanges, OnInit {
	@Input() editIndex: number;
	@Input() showAddMoreOption = false;
	@Input() hideValidation = false;
	@Input() isMultiple = false;
	@Input() isDisabled = true;
	@Output() formAdded = new EventEmitter<boolean>();
	@Output() formReset = new EventEmitter<MouseEvent>();
	@Input() group?: FormGroup<any>;
	@Input() validatorFnConfig: validatorFnType<any>;
	subscription?: Subscription;

	constructor(private changeDetectorRef: ChangeDetectorRef) {
		super();
	}

	ngOnInit(): void {
		this.handleValueChange();

		if (this.group) {
			this.group.valueChanges.pipe(this.pickUntil()).subscribe(value => {
				this.setIsDisabled();
			});
		}
	}

	get isEditMode(): boolean {
		return !isNullOrUndefined(this.editIndex) && this.editIndex > -1;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["group"] && !changes["group"].firstChange) {
			this.handleValueChange();
		}
		if (changes["editIndex"] && !changes["editIndex"].firstChange) {
			this.setIsDisabled();
		}
	}

	resetForm() {
		this.formReset.emit();
	}

	addNewForm() {
		this.formAdded.emit(this.isEditMode);
	}

	handleValueChange() {
		if (!this.validatorFnConfig) {
			return;
		}

		if (this.subscription) {
			this.subscription.unsubscribe();
		}
		this.subscription = this.group?.valueChanges.pipe(this.pickUntil()).subscribe({
			next: () => {
				this.setIsDisabled();
			}
		});
	}

	private setIsDisabled() {
		if (!this.validatorFnConfig) {
			return;
		}
		const { group, fields } = this.validatorFnConfig();
		this.isDisabled = !isValidForm(group, fields);
		this.changeDetectorRef.detectChanges();
	}
}
