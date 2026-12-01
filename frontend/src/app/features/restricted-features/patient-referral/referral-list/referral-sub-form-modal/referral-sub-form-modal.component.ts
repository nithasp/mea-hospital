import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { formatLocalDate, formatToThaiDate, getCurrentDateTime } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IHospitalFilters, IReferralWelfare } from "../../../setting/core/interfaces/base/IFilters";
import { HospitalWrapperService } from "../../../setting/core/services/wrapper/hospital-wrapper.service";
import { TreatmentRightWrapperService } from "../../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { ReferralForm, ReferralFormModel } from "../../core/models/forms/referral.form";
import { ReferralPayload } from "../../core/models/payloads/referral.payload";
import { PatientSearchViewModel } from "../../core/models/views/patient-search.view";
import { PatientReferralWrapperService } from "../../core/services/wrapper/patient-referral-wrapper.service";

@Component({
	selector: "app-referral-sub-form-modal",
	templateUrl: "./referral-sub-form-modal.component.html",
	styleUrls: ["./referral-sub-form-modal.component.scss"]
})
export class ReferralSubFormModalComponent extends BaseComponent implements OnInit {
	isProcessing = false;

	forwarding_person_text: string | undefined;
	relationships_text: string | undefined;
	patient_type_text: string | undefined;
	hospital_text: string | undefined;

	ralationshipOption: AutoCompleteOption<IDropdownItem>[] = [];
	patientTypeOption: AutoCompleteOption<IDropdownItem>[] = [];
	searchHospitalOption: any = [];
	formGroup: FormGroup<ReferralForm>;
	typeRightsOption: AutoCompleteOption<IDropdownItem>[] = [];
	pageConfig: IReferralWelfare = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE
	};
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	isViewOnly = false;
	isCancelStatus = false;

	dataPatient = this.data.dataPatientAndEmployee.patient;
	dataEmployee = this.data.dataPatientAndEmployee.employee;
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	subFormType = this.data.isEditMode ? undefined : this.data.subFormType;
	currentDate = getCurrentDateTime();
	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			subFormType: "referralWork" | "kidneyDialysisWork" | "accidentWork" | undefined;
			isEditMode: boolean;
			isViewMode: boolean;
			referralId: string;
			dataPatientAndEmployee: PatientSearchViewModel;
		},
		private translocoService: TranslocoService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private matDialogRefSubForm: MatDialogRef<ReferralSubFormModalComponent>,
		private matDialog: MatDialog
	) {
		super();
	}

	get isReferralWork() {
		return this.subFormType === "referralWork";
	}

	get isKidneyDialysisWork() {
		return this.subFormType === "kidneyDialysisWork";
	}

	get isAccidentWork() {
		return this.subFormType === "accidentWork";
	}

	ngOnInit() {
		this.getRelationship();
		this.getPatientType();
		this.getForwardingPerson();
		this.initializeForm();
		this.getHospitalList();
		this.getReferralSubDetail();
		this.formGroup.controls.hospital_id.valueChanges.subscribe(value => {
			const findHospital = this.searchHospitalOption.find((i: any) => i.id === value);
			if (findHospital) {
				// this.formGroup.controls.hospital_type.setValue(findHospital.typeId);
				this.formGroup.controls.hospital_type.patchValue(findHospital.typeId);
				this.formGroup.controls.hospital_type_text.patchValue(findHospital.typeName);
			}
		});
	}

	setDropdownValue(name: string, value?: number | string | null, data?: AutoCompleteOption<IDropdownItem>[]) {
		if (name === "forwarding_person" && value && data?.length && data.length > 0) {
			this.forwarding_person_text = data?.find(it => it.id === value)?.data.name;
		}
		if (name === "relationships" && value && data?.length && data.length > 0) {
			this.relationships_text = data?.find(it => it.id === value)?.data.name;
		}
		if (name === "patient_type" && value && data?.length && data.length > 0) {
			this.patient_type_text = data?.find(it => it.id === value)?.data.name;
		}
		if (name === "hospital_id" && value && data?.length && data.length > 0) {
			// NOTE: hospital data for dropdown not the same as others
			this.hospital_text = data?.find(it => it.id === value)?.data.name;
			// this.hospital_text = hospital?.value as string;
		}
	}

	getReferralSubDetail() {
		if (this.isEditMode && this.data.referralId) {
			this.patientReferralWrapperService
				.getReferralDetail(this.data.referralId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroup = this.fb.group<ReferralForm>(new ReferralForm());
						this.formGroup.patchValue(response as any);
						this.formGroup.controls.forwarding_number.disable();
						this.formGroup.controls.forwarding_person.patchValue(response.forwarding_person as any);
						this.setDropdownValue("forwarding_person", response.forwarding_person, this.typeRightsOption);
						this.formGroup.controls.relationships.patchValue(response.relationships as any);
						this.setDropdownValue("relationships", response.relationships, this.ralationshipOption);
						this.formGroup.controls.forwarding_person.disable();
						this.formGroup.controls.relationships.disable();
						//this.formGroup.controls.actual_paid.disable();
						this.formGroup.controls.amount.disable();
						this.setDropdownValue("patient_type", response.patient_type, this.patientTypeOption);
						this.setDropdownValue("hospital_id", response.hospital_id, this.searchHospitalOption);
						this.formGroup.controls.hospital_type_text.patchValue(response.hospital_type_text);
						this.formGroup.controls.hospital_type_text.disable();
						this.formGroup.controls.hospital_type.disable();
						if (response.admitted_date && response.discharged_date) {
							this.formGroup.controls.dateRange.patchValue({
								begin: formatLocalDate(response.admitted_date),
								end: formatLocalDate(response.discharged_date)
							});
						}

						this.formGroup.controls.issue_date.patchValue(formatLocalDate(response.issue_date));
						this.isViewOnly = response.status_referral !== 1;
						this.isCancelStatus = response.status_referral === 1 && this.isEditMode;
						this.subFormType =
							response.referral_type === 1
								? "referralWork"
								: response.referral_type === 2
								? "kidneyDialysisWork"
								: response.referral_type === 3
								? "accidentWork"
								: undefined;

						if (this.isViewMode) {
							this.formGroup.controls.installments.disable();
						}
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}

	initializeForm() {
		this.formGroup = this.fb.group<ReferralForm>(new ReferralForm());
		this.formGroup.controls.referral_type.patchValue(this.isReferralWork ? 1 : 2);
		this.formGroup.controls.patient_type.patchValue(this.isReferralWork ? 2 : 1);
		if (!this.isKidneyDialysisWork) this.formGroup.controls.issue_date.patchValue(this.currentDate);

		// this.formGroup.controls.dateRange.setValue({ begin: formatLocalDate("2023/10/21"), end: formatLocalDate("2023/10/28") });
		if (this.dataPatient) {
			this.formGroup.controls.forwarding_person.patchValue(this.dataPatient.forwarding_person);
			this.formGroup.controls.relationships.patchValue(this.dataPatient.relationships);
		}
		this.pageConfig = {
			...this.pageConfig,
			patient_right: this.isReferralWork ? 1 : 2,
			forwarding_person: this.formGroup.controls.forwarding_person.value ?? 0
		};
		this.getAmount();
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.invalid) {
			return;
		}
		this.isProcessing = true;
		if (this.isEditMode) {
			const payload = ReferralPayload.mapUpdatedFromFormModel(this.formGroup.getRawValue() as ReferralFormModel);
			// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
			this.patientReferralWrapperService
				.updatedReferral(payload, this.data.referralId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Referral updated successfully");
						this.matDialogRefSubForm.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			const payload = ReferralPayload.mapFromFormModel(this.formGroup.getRawValue() as ReferralFormModel);
			payload.mapEmployeeForReferral(this.dataEmployee);
			payload.mapPatientForReferral(this.dataPatient);
			// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
			this.patientReferralWrapperService
				.addReferral(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Referral added successfully");
						this.matDialogRefSubForm.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	cancelHandler() {
	}

	openConfirmCancelStatusReferralDialog() {
		if (this.isEditMode && this.data.referralId) {
			const referralTypeText = this.isReferralWork
				? "ส่งตัว"
				: this.isKidneyDialysisWork
				? "ล้างไต"
				: this.isAccidentWork
				? "ส่งตัวอุบัติเหตุ"
				: "";

			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							`ใบ${referralTypeText}เลขที่ ${this.formGroup.controls.forwarding_number.value} จะถูกยกเลิก ต้องการยกเลิกใบ${referralTypeText}นี้หรือไม่`,
							{},
							"shared"
						),
						confirmText: "Confirm",
						title: this.translocoService.selectTranslate(`ยกเลิกใบ${referralTypeText}`, {}, "shared"),
						deleteActionCallback: () => this.cancelStatusReferral(),
						successMsg: this.translocoService.translate("Referral status update successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.matDialogRefSubForm.close(true);
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}

	cancelStatusReferral() {
		return this.patientReferralWrapperService.cancelStatusReferral(this.data.referralId);
	}

	renderHospitalType(typeId: number) {
		const findHospital = this.searchHospitalOption.find((i: any) => i.id === typeId);
		return findHospital.typeName ?? "";
	}

	private getRelationship() {
		this.hospitalWrapperService.getRelationship().subscribe({
			next: response => {
				this.ralationshipOption = response;
				this.setDropdownValue("relationships", this.formGroup.get("relationships")?.value, response);
			}
		});
	}

	private getPatientType() {
		this.hospitalWrapperService.getPatientType().subscribe({
			next: response => {
				this.patientTypeOption = response;
				this.setDropdownValue("patient_type", this.formGroup.get("patient_type")?.value, response);
			}
		});
	}

	private getForwardingPerson = () => {
		this.treatmentRightWrapperService.getRightTypes().subscribe({
			next: response => {
				this.typeRightsOption = response;
				this.setDropdownValue("forwarding_person", this.formGroup.get("forwarding_person")?.value, response);
			}
		});
	};

	private getAmount = () => {
		this.treatmentRightWrapperService.getAllTreatmentRight(this.pageConfig).subscribe({
			next: response => {
				this.formGroup.controls.amount.setValue(response.items[0]?.amount);
			},
			error: err => this.utilityService.displayErrorSnackbar(err)
		});
	};

	private getHospitalList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.hospitalWrapperService
			.getAllHospital(this.pageConfigHospital)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const responseCustom = response.items.map(data => ({
						...data,
						id: data.id,
						value: `${data.code} - ${data.title}${data.address ? ` - ${data.address}` : ""}`,
						data: {
							id: data.id,
							name: `${data.code} - ${data.title}${data.address ? ` - ${data.address}` : ""}`
						}
					}));
					this.searchHospitalOption = responseCustom;
					this.setDropdownValue("hospital_id", this.formGroup.get("hospital_id")?.value, responseCustom);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
