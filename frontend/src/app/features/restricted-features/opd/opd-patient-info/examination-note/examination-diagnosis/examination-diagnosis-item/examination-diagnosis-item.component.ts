import { finalize } from "rxjs/operators";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { DiagnosisForm } from "@shared/models/forms/examination-note.form";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-examination-diagnosis-item",
	templateUrl: "./examination-diagnosis-item.component.html",
	styleUrls: ["./examination-diagnosis-item.component.scss"]
})
export class ExaminationDiagnosisItemComponent extends BaseComponent implements OnInit {
	@Input() diagnosisFormGroup: FormGroup<DiagnosisForm>;
	@Input() getMedicalParentCode: (medicalCodeId: number) => string;
	@Input() diagnosisTypes: AutoCompleteOption<any>[] = [];
	@Input() diagnosisTypeName: string = "";

	@Input() isFavoriteLoading: boolean = false;
	@Input() mapMedicalCodeParent = new Map();

	@Output() lockedChanged: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() deleteClick: EventEmitter<void> = new EventEmitter<void>();

	public isDeleting: boolean = false;
	public shortcutEnum = ShortcutEnum;
	private visitId: string;
	public isViewOnly: boolean = false;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private activatedRoute: ActivatedRoute,
    private utilityService: UtilityService,
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		if (!this.diagnosisFormGroup.value.diagnosis_type_id) {
			this.diagnosisFormGroup.controls.diagnosis_type_id.setValue(this.diagnosisTypes[0].id);
		}

		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) this.visitId = res.visitIdUlid;
      if (res?.isBillPaid) this.isViewOnly = true;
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
			.pipe(finalize(() => (this.isFavoriteLoading = false)))
			.subscribe(
				() => {
					this.diagnosisFormGroup.controls.is_favourite.setValue(isLiked);
				},
				error => {
					this.diagnosisFormGroup.controls.is_favourite.setValue(!isLiked);
				}
			);
	}

	public lockClicked() {
		this.diagnosisFormGroup.controls.is_locked.setValue(!this.isLocked);
		this.lockedChanged.emit();
	}

	public deleteDiagnosis() {
    if (!this.diagnosisFormGroup.value.diagnosis_id) {
      return this.deleteClick.emit();
    }
  
    this.isDeleting = true;
  
    this.opdWrapperService.deleteDiagnosis(this.visitId, this.diagnosisFormGroup.value.diagnosis_id as number)
      .subscribe({
        next: () => {
          this.deleteClick.emit();
          this.isDeleting = false;
        },
        error: err => {
          this.isDeleting = false;
          this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
        }
      });
  }
  
  

	public onDiagnosisTypeChange(data: any) {
		this.diagnosisFormGroup.controls.diagnosis_type_id.setValue(data.id);
	}
}
