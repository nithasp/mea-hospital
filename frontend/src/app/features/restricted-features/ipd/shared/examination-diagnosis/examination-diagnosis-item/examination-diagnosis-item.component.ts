import { filter, finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { DiagnosisForm } from "@shared/models/forms/examination-note.form";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CommonModule } from "@angular/common";
import { TranslocoModule } from "@jsverse/transloco";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ExaminationDiagnosisNoteComponent } from "../examination-diagnosis-note/examination-diagnosis-note.component";
import { MatMenuModule } from "@angular/material/menu";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-examination-diagnosis-item",
	templateUrl: "./examination-diagnosis-item.component.html",
	styleUrls: ["./examination-diagnosis-item.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		CommonDateTimePipe,
		UpdateAtInfoV2Component,
		IsEmptyPipe,
		IconComponent,
		ButtonComponent,
		ExaminationDiagnosisNoteComponent,
		MatMenuModule,
		SelectComponent,
		ChipSetComponent
	]
})
export class ExaminationDiagnosisItemComponent extends BaseComponent implements OnInit {
	@Input() diagnosisFormGroup: FormGroup<DiagnosisForm>;
	@Input() getMedicalParentCode: (medicalCodeId: number) => string;
	@Input() diagnosisTypes: AutoCompleteOption<any>[] = [];
	@Input() diagnosisTypeName: string = "";
	@Input() editable: boolean = false;
	@Input() isFavoriteLoading: boolean = false;
	@Input() mapMedicalCodeParent = new Map();
  @Input() showActionButtons: boolean = false;

	@Output() lockedChanged: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() deleteClick: EventEmitter<void> = new EventEmitter<void>();
	@Output() diagnosisTypeChanges: EventEmitter<AutoCompleteOption<void>> = new EventEmitter<AutoCompleteOption<void>>();

	// public isLiked: boolean = false;
	public isDeleting: boolean = false;
	public shortcutEnum = ShortcutEnum;
	private visitId: string;
	public isViewMode: boolean = false;

	protected visitUlid: string;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private _IPDRequestStateService: IPDRequestStateService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this._IPDRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this.visitId = res.visit_uuid;
		});

		if (!this.diagnosisFormGroup.value.diagnosis_type_id) {
			this.diagnosisFormGroup.controls.diagnosis_type_id.setValue(this.diagnosisTypes[0].id);
			this.diagnosisFormGroup.controls.diagnosis_type_name.setValue(this.diagnosisTypes[0].value as string);
		} else {
			this.isViewMode = true;
		}

		this._IPDRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this.visitUlid = res.visit_uuid;
		});
	}

	get isLocked(): boolean {
		return !!this.diagnosisFormGroup.value.is_locked;
	}

	public favoriteClicked() {
		this.isFavoriteLoading = true;
		const isLiked = !this.diagnosisFormGroup.value.is_favourite;
		this.opdWrapperService
			.postFavoritesByitem(this.diagnosisFormGroup.value.diagnosis_id, isLiked)
			.pipe(
				finalize(() => {
					this.isFavoriteLoading = false;
					this.diagnosisFormGroup.markAsDirty();
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: () => {
					this.diagnosisFormGroup.controls.is_favourite.setValue(isLiked);
				},
				error: err => {
					this.diagnosisFormGroup.controls.is_favourite.setValue(!isLiked);
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	public lockClicked() {
		this.diagnosisFormGroup.controls.is_locked.setValue(!this.isLocked);
		this.diagnosisFormGroup.markAsDirty();

		this.lockedChanged.emit();
	}

	public deleteDiagnosis() {
		if (!this.diagnosisFormGroup.value.diagnosis_id) {
			return this.deleteClick.emit();
		}

		this.isDeleting = true;
		this.opdWrapperService
			.deleteDiagnosis(this.visitId, this.diagnosisFormGroup.value.diagnosis_id as number)
			.pipe(
				finalize(() => {
					this.isDeleting = false;
					this.diagnosisFormGroup.markAsDirty();
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: () => {
					this.deleteClick.emit();
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	public onDiagnosisTypeChange(data: any) {
		this.diagnosisTypeChanges.emit(data);
	}
}
