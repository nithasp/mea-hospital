import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { getCurrentDateTime, getDifferenceBetweenTwoDates } from "@shared/functions/date.functions";
import { CertAndFormGroup, MedCertMotherAndChildForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-medical-certificate-mother-and-child",
	templateUrl: "./medical-certificate-mother-and-child.component.html",
	styleUrls: ["./medical-certificate-mother-and-child.component.scss"]
})
export class MedicalCertificateMotherAndChildComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Output() addCertificateAndFormSection = new EventEmitter<void>();
	currentPatientVisit: VisitViewModel;
	currentDate = getCurrentDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	shortcutEnum = ShortcutEnum;

	constructor(
    private formBuilder: FormBuilder, 
    private opdRequestStateService: OPDRequestStateService,
  ) {
		super();
	}

	ngOnInit() {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
        this.currentPatientVisit = res;
      }
    });
		this.initializeForm();
	}

	get medCertMotherAndChildForm(): FormGroup<MedCertMotherAndChildForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedCertMotherAndChildForm>;
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<MedCertMotherAndChildForm>(
			new MedCertMotherAndChildForm()
		);
		this.updateFormGroup();
		this.updateFormGroupOnValueChanges();
		this.patchDataToForm();
		this.setDoctor();
	}

	onRecoveryDateRangeSelected(selectedRange: IDateRange) {
		const { begin, end } = this.medCertMotherAndChildForm.controls.recoveryDateRange.value as IDateRange;
		this.medCertMotherAndChildForm.controls.recoveryDaysCount.patchValue(
			getDifferenceBetweenTwoDates(begin, end, "day")
		);
	}

	patchDataToForm() {
		this.medCertMotherAndChildForm.patchValue({
			certificateType: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			patientAN: this.currentPatientVisit.visitId,
			patientHN: this.currentPatientVisit.patientId,
			department: this.currentPatientVisit.deptName
		});
		this.updateFormGroup();
	}

	updateFormGroup() {
		this.certAndFormGroup.updateValueAndValidity();
	}

	updateFormGroupOnValueChanges() {
		this.medCertMotherAndChildForm.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.updateFormGroup();
		});
	}

	onAddNewSection() {
		this.addCertificateAndFormSection.emit();
	}

	onShortcutNoteClick(note: string) {
		this.medCertMotherAndChildForm.controls.doctorNote.setValue(note);
	}

	private setDoctor() {
		if (this.currentPatientVisit && this.currentPatientVisit.doctor) {
			this.medCertMotherAndChildForm.controls.doctorSign.controls.signatureOwnerIdUlid.patchValue(
				this.currentPatientVisit.doctor.idUlid
			);
		}
	}
}
