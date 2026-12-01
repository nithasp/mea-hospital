import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import {
	CertAndFormGroup,
	ReimbursementClaimControlsForm,
	ReimbursementForm,
	SignatureGroupForm
} from "@shared/models/forms/opd-certificate-and-form.form";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-reimbursement-form",
	templateUrl: "./reimbursement-form.component.html",
	styleUrls: ["./reimbursement-form.component.scss"]
})
export class ReimbursementFormComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Output() addCertificateAndFormSection = new EventEmitter<void>();
	currentPatientVisit: VisitViewModel;
	currentDate = getCurrentDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	MIN_SIGN_COUNT = 3;

	constructor(
    private formBuilder: FormBuilder,
    private opdRequestStateService: OPDRequestStateService,) {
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

	get reimbursementForm(): FormGroup<ReimbursementForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<ReimbursementForm>;
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<ReimbursementForm>(new ReimbursementForm());
		this.updateFormGroup();
		this.updateFormGroupOnValueChanges();
		this.addReimbursementAmoutForm();
		this.addInitialSignaturesPad();
		this.setDoctor();
	}

	addReimbursementAmoutForm() {
		const formGroup = this.formBuilder.group<ReimbursementClaimControlsForm>(new ReimbursementClaimControlsForm());
		this.reimbursementForm.controls.amountsControls.push(formGroup);
	}

	addInitialSignaturesPad() {
		for (let index = 0; index < this.MIN_SIGN_COUNT; index++) {
			this.addSignaturePad();
		}
	}

	addSignaturePad() {
		const formGroup = this.formBuilder.group<SignatureGroupForm>(new SignatureGroupForm());
		this.reimbursementForm.controls.doctorSign.push(formGroup);
	}

	onAddNewAmountForm() {
		this.addReimbursementAmoutForm();
	}

	removeAmountForm(index: number, group: FormGroup<ReimbursementClaimControlsForm>) {
		this.reimbursementForm.controls.amountsControls.removeAt(index);
		this.onAmountChange(group);
	}

	onAmountChange(group: FormGroup<ReimbursementClaimControlsForm>) {
		const totalAmount = this.reimbursementForm.controls.amountsControls.controls.reduce(
			(acc, control) => {
				const claimableAmount = control.controls?.claimableAmount?.value || 0;
				const nonClaimableAmount = control.controls?.nonClaimableAmount?.value || 0;
				const totalClaimable = acc.totalClaimable + claimableAmount;
				const totalNonClaimable = acc.totalNonClaimable + nonClaimableAmount;
				const total = acc.total + claimableAmount + nonClaimableAmount;
				return { total, totalClaimable, totalNonClaimable };
			},
			{ total: 0, totalClaimable: 0, totalNonClaimable: 0 }
		);
		this.reimbursementForm.patchValue({
			totalAmount: totalAmount.total,
			totalClaimableAmount: totalAmount.totalClaimable,
			totalNonClaimableAmount: totalAmount.totalNonClaimable
		});
	}

	onAddNewSection() {
		this.addCertificateAndFormSection.emit();
	}

	updateFormGroup() {
		this.certAndFormGroup.updateValueAndValidity();
	}

	updateFormGroupOnValueChanges() {
		this.reimbursementForm.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.updateFormGroup();
		});
	}

	private setDoctor() {
		if (this.currentPatientVisit && this.currentPatientVisit.doctor) {
			this.reimbursementForm.controls.doctorSign.controls[0].patchValue({
				signatureOwnerIdUlid: this.currentPatientVisit.doctor.idUlid,
				signerName: translateFullName(this.currentPatientVisit.doctor)
			});
		}
	}
}
