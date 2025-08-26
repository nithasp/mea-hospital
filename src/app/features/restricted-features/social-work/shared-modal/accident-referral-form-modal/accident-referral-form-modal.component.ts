import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { formatLocalDate, formatToThaiDate, getCurrentDateTime } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ReferralForm, ReferralFormModel } from "../../../patient-referral/core/models/forms/referral.form";
import { ReferralPayload } from "../../../patient-referral/core/models/payloads/referral.payload";
import { PatientSearchViewModel } from "../../../patient-referral/core/models/views/patient-search.view";
import { PatientReferralWrapperService } from "../../../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { IHospitalFilters, IReferralWelfare } from "../../../setting/core/interfaces/base/IFilters";
import { IDropdownItem } from "../../../setting/core/interfaces/http/IDropdownItem";
import { HospitalWrapperService } from "../../../setting/core/services/wrapper/hospital-wrapper.service";
import { TreatmentRightWrapperService } from "../../../setting/core/services/wrapper/treatment-right-wrapper.service";

@Component({
	selector: "app-accident-referral-form-modal",
	templateUrl: "./accident-referral-form-modal.component.html",
	styleUrls: ["./accident-referral-form-modal.component.scss"]
})
export class AccidentReferralFormModalComponent extends BaseComponent implements OnInit {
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
	isPersonnelInside = this.data.isPersonnelInside;
	isViewOnly = false;
	isCancelStatus = false;

	dataPatient = this.data.dataPatientAndEmployee.patient;
	dataEmployee = this.data.dataPatientAndEmployee.employee;
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	currentDate = getCurrentDateTime();
	formatToThaiDate = formatToThaiDate;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			subFormType: "referralWork" | "kidneyDialysisWork";
			isEditMode: boolean;
			isViewMode: boolean;
			referralId: string;
			dataPatientAndEmployee: PatientSearchViewModel;
			isPersonnelInside: boolean;
		},
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private matDialogRefSubForm: MatDialogRef<AccidentReferralFormModalComponent>,
		private dialog: MatDialog,

		private matDialog: MatDialog,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.getRelationship();
		this.getPatientType();
		this.getForwardingPerson();
		this.initializeForm();
		this.getHospitalList();
		this.getReferralSubDetail();
		this.formGroup.controls.hospital_id.valueChanges.subscribe(value => {
			const findhospital = this.searchHospitalOption.find((i: any) => i.id === value);
			if (findhospital) {
				// this.formGroup.controls.hospital_type.setValue(findhospital.typeId);
				this.formGroup.controls.hospital_type.patchValue(findhospital.typeId);
				this.formGroup.controls.hospital_type_text.patchValue(findhospital.typeName);
			} else {
				this.formGroup.controls.hospital_type.patchValue(null);
				this.formGroup.controls.hospital_type_text.patchValue(null);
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
			const hospital = data?.find(it => it.id === value);
			this.hospital_text = hospital?.value as string;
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
						this.formGroup.controls.relationships.patchValue(response.relationships || null);
						this.setDropdownValue("relationships", response.relationships, this.ralationshipOption);
						this.formGroup.controls.forwarding_person.disable();
						if (response.patient.forwarding_person !== 3) {
							this.formGroup.controls.relationships.disable();
							this.formGroup.controls.actual_paid.disable();
							this.formGroup.controls.amount.disable();
						}
						this.setDropdownValue("patient_type", response.patient_type, this.patientTypeOption);
						this.setDropdownValue("hospital_id", response.hospital_id, this.searchHospitalOption);
						this.formGroup.controls.hospital_id.valueChanges.subscribe(value => {
							const findhospital = this.searchHospitalOption.find((i: any) => i.id === value);
							if (findhospital) {
								this.formGroup.controls.hospital_type.patchValue(findhospital.typeId);
								this.formGroup.controls.hospital_type_text.patchValue(findhospital.typeName);
							} else {
								this.formGroup.controls.hospital_type.patchValue(null);
								this.formGroup.controls.hospital_type_text.patchValue(null);
							}
						});
						// if (response.admitted_date && response.discharged_date) {
						// 	this.formGroup.controls.dateRange.patchValue({
						// 		begin: formatLocalDate(response.admitted_date),
						// 		end: formatLocalDate(response.discharged_date)
						// 	});
						// }
						this.formGroup.controls.admitted_date.patchValue(formatLocalDate(response.admitted_date));
						this.formGroup.controls.discharged_date.patchValue(
							response.discharged_date ? formatLocalDate(response.discharged_date) : null
						);

						this.formGroup.controls.issue_date.patchValue(formatLocalDate(response.issue_date));
						this.isViewOnly = response.status_referral !== 1;
						this.isCancelStatus = response.status_referral === 1 && this.isEditMode;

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
		// referral_type = 3 is accident type
		this.formGroup.controls.referral_type.setValue(3);
		this.formGroup.controls.patient_type.patchValue(2);
		this.formGroup.controls.issue_date.patchValue(this.currentDate);

		// this.formGroup.controls.dateRange.setValue({ begin: formatLocalDate("2023/10/21"), end: formatLocalDate("2023/10/28") });
		if (this.dataPatient && this.isPersonnelInside) {
			this.formGroup.controls.forwarding_person.setValue(this.dataPatient.forwarding_person);
			this.formGroup.controls.relationships.setValue(this.dataPatient.relationships);
		}
		this.pageConfig = {
			...this.pageConfig,
			patient_right: 1,
			forwarding_person: this.isPersonnelInside ? this.formGroup.controls.forwarding_person.value ?? 0 : 3
		};
		this.getAmount();

		// NOTE: case create outside-company people
		if (!this.isPersonnelInside) {
			// console.log("initializeForm case create outside-company people >>>");
			this.formGroup.controls.forwarding_person.patchValue(3);
			this.setDropdownValue("forwarding_person", 3, this.typeRightsOption);
		}
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.invalid) return;

		this.isProcessing = true;

		if (this.isEditMode) {
			const payload = ReferralPayload.mapUpdatedFromFormModel(this.formGroup.getRawValue() as ReferralFormModel);
			// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
			payload.mapPatientForReferral(this.dataPatient);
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
					error: err => {
						if (err.error.message) {
							return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
						} else return this.utilityService.displayErrorSnackbar(err);
					}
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
					error: err => {
						if (err.error.message) {
							return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
						} else return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}

	cancelHandler() {
		console.log("Default Cancel clicked");
	}

	openConfirmCancelStatusReferralDialog() {
		if (this.isEditMode && this.data.referralId) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							`ใบส่งตัวอุบัติเหตุเลขที่ ${this.formGroup.controls.forwarding_number.value} จะถูกยกเลิก ต้องการยกเลิกใบส่งตัวอุบัติเหตุนี้หรือไม่`,
							{},
							"shared"
						),
						confirmText: "Confirm",
						title: this.translocoService.selectTranslate("ยกเลิกใบส่งตัวอุบัติเหตุ", {}, "shared"),
						deleteActionCallback: () => this.cancelStatusReferral(),
						successMsg: this.translocoService.translate("Accident Referral status update successfully", {}, "shared")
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
		const findhospital = this.searchHospitalOption.find((i: any) => i.id === typeId);
		return findhospital.typeName ?? "";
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
