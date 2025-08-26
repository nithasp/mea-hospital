import { BehaviorSubject } from "rxjs";
import { delay, finalize } from "rxjs/operators";
import moment from "moment";
import { PatientDocumentFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-document-form/patient-document-form.component";
import { PatientInformationFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-information-form/patient-information-form.component";
import { PatientKinContactInformationFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-kin-contact-information-form/patient-kin-contact-information-form.component";
import { PatientMedicalBenefitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";

import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressBlockComponent } from "@shared/components/feature/address-block/address-block.component";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { HttpErrorStatusEnum, HttpStatusEnum } from "@shared/enums/http-status.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { getDifferenceBetweenTwoDateTime } from "@shared/functions/date.functions";
import { concatString, getCurrentInstitution } from "@shared/functions/utility.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import {
	PatientDocumentFormModel,
	PatientFormModel,
	PatientMedBenefitFormModel
} from "@shared/models/forms/patient.form";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { AddressViewModel } from "@shared/models/view/address.view";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { ContactInformationFormComponent } from "./contact-information-form/contact-information-form.component";

@Component({
	selector: "app-register-patient",
	templateUrl: "./register-patient.component.html",
	styleUrls: ["./register-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class RegisterPatientComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;
	@ViewChild("tab3") tab3TemplateRef: TemplateRef<any>;
	@ViewChild("tab4") tab4TemplateRef: TemplateRef<any>;
	@ViewChild("tab5") tab5TemplateRef: TemplateRef<any>;
	@ViewChild("patientInformationForm") patientInformationForm: PatientInformationFormComponent;
	@ViewChild("addressBlock") addressBlock: AddressBlockComponent;
	@ViewChild("relativeDetails") relativeDetails: PatientKinContactInformationFormComponent;
	@ViewChild("medicalBenefitForm") medicalBenefitForm: PatientMedicalBenefitFormComponent;
	@ViewChild("documentForm") documentForm: PatientDocumentFormComponent;
	@ViewChild("contactInfo") contactInfo: ContactInformationFormComponent;

	tabs: ITab[] = [];
	AllergyTabs: ITab[] = [];
	copyAddressForEmergencyContact: AddressViewModel[] = [];
	deletedAddressArray: string[] = [];
	organizationId: string;
	historyLogEnum = HistoryLogEnum;

	addressEntityEnum = AddressEntityEnum;
	isPatientDetailsLoading = false;
	isSubmitting = false;
	isCreatingVisit = false;
	isDuplicateLoading = false;
	patientId: string;
	patientDetails?: PatientViewModel;
	patientStatusEnum = PatientStatusEnum;
	isEditAllowed = true;
	adultInitialLabels = ["Mr.", "Mrs."];
	childInitialLabels = ["Master", "Miss", "Boy", "Girl"];

	currentCardData: CardReaderDecodedDataViewModel | null;
	isPatientAlive: boolean;

	constructor(
		private patientWrapperService: PatientWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		public nidCardReaderService: NIDCardReaderService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.currentCardData = this.nidCardReaderService.getCurrentCardData() || null;
		this.getCompanyDetails();
	}

	override ngOnDestroy() {
		super.ngOnDestroy();
		this.nidCardReaderService.clearCurrentCardData();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.handleParam();
				})
			)
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	handleParam() {
		// this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.patientId ? this.getPatientDetails() : this.setTabs();
	}

	getPatientDetails() {
		this.isPatientDetailsLoading = true;
		this.patientWrapperService
			.getPatient(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPatientDetailsLoading = false;
					this.setTabs();
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.patientDetails = response;
					this.copyAddressForEmergencyContact = this.patientDetails?.address || [];
					this.isEditAllowed = this.patientDetails && this.patientDetails.patientStatus !== PatientStatusEnum.DECEASED;
				},
				error: err => {
					if (
						this.utilityService.getErrorCode(err) === HttpStatusEnum.SERVER_ERROR &&
						this.utilityService.getFirstError(err.error)?.domain === HttpErrorStatusEnum.MODEL_NOT_FOUND
					) {
						this.router.navigate(["/registration/patient-list/"]).then(() => {
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("Patient not found.", {}, "registration")
							);
						});
						return;
					}
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	setTabs() {
		setTimeout(() => {
			this.tabs = [
				{
					label$: this.translocoService.selectTranslate("Payer Type", {}, "registration"),
					contentTemplate: this.tab1TemplateRef
				},
				{
					label$: this.translocoService.selectTranslate("Document", {}, "registration"),
					contentTemplate: this.tab2TemplateRef
				}
			];
		}, TAB_LOAD_DELAY);
	}

	back() {
		this.navigateToListingWithPageState(this.router, ["..", "patients"], {
			relativeTo: this.activatedRoute
		});
	}

	updatePatientStatus(isCreateVisit: boolean) {
		this.isCreatingVisit ? (this.isCreatingVisit = true) : (this.isSubmitting = true);
		this.patientWrapperService
			.updatePatientStatus(this.patientId, {
				patientStatus: this.patientInformationForm.basicDetailFormGroup.controls.patientStatusId.value as number
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
					this.isCreatingVisit = false;
				})
			)
			.subscribe({
				next: response => {
					this.onPatientAddUpdateSuccess(isCreateVisit, response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addPatient(isCreateVisit = false) {
		const selectedPatientStatus = this.patientInformationForm.basicDetailFormGroup.controls.patientStatusValue.value;
		if (
			this.patientDetails?.patientStatus === PatientStatusEnum.DECEASED &&
			selectedPatientStatus === PatientStatusEnum.ALIVE &&
			this.patientId
		) {
			this.updatePatientStatus(isCreateVisit);
			return;
		}
		this.patientInformationForm.basicDetailFormGroup.markAllAsTouched();
		this.addressBlock?.addressFormComponent?.addressFormGroup.markAllAsTouched();
		if (
			this.patientInformationForm.basicDetailFormGroup.invalid ||
			this.addressBlock?.addressFormComponent?.addressFormGroup.invalid ||
			this.contactInfo?.emailControl.invalid ||
			this.contactInfo?.contactMobileNumbersFormComponentRef?.contactInfoForm?.invalid
		) {
			this.utilityService.scrollToError();
			return;
		}
		const payload: PatientInfoPayload = PatientInfoPayload.mapFromPayload(
			this.patientInformationForm.basicDetailFormGroup.getRawValue() as PatientFormModel,
			this.addressBlock?.addressFormComponent?.locallyAddedAddresses as AddressFormModel[],
			this.relativeDetails.locallyAddedContact as RelativeContactPersonFormModel[],
			this.medicalBenefitForm.getPayload(),
			this.documentForm.locallyAddedDocuments as PatientDocumentFormModel[],
			this.relativeDetails.locallyDeletedContact as string[],
			this.documentForm.locallyDeletedDocuments as string[],
			this.contactInfo.emailControl.value as string,
			this.contactInfo?.contactMobileNumbersFormComponentRef?.locallyAddedMobileNumbers,
			this.contactInfo?.contactMobileNumbersFormComponentRef?.locallyDeletedMobileNumbers,
			this.deletedAddressArray
		);
		payload.organizationIdUlid = this.organizationId;
		payload.orgPatientBillingCodeIdUlid = null;
		payload.masPatientBillingCodeId = this.medicalBenefitForm.billingCodeControl.value || null;
		payload.recordVersion = this.patientDetails?.recordVersion;
		if (!this.isPatientIdentificationValid()) {
			return;
		}
		if (!this.isPatientAgeAndTitleValid(payload, isCreateVisit)) {
			return;
		}
		this.validatePatientDuplicate();
		this.isCreatingVisit ? (this.isCreatingVisit = true) : (this.isSubmitting = true);
		if (this.patientDetails?.idUlid) payload.patientIdUlid = this.patientDetails?.idUlid;

		if (!this.patientDetails?.idUlid || !payload.msoIdUlid) {
			payload.msoIdUlid = getCurrentInstitution();
		}

		this.patientWrapperService
			.addUpdatePatient(payload)
			.pipe(
				// adding delay to show validation message which is shown in isPatientAgeAndTitleValid() method
				delay(2000),
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
					this.isCreatingVisit = false;
				})
			)
			.subscribe({
				next: response => {
					this.onPatientAddUpdateSuccess(isCreateVisit, response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onPatientAddUpdateSuccess(isCreateVisit = false, response: PatientViewModel) {
		const message = this.patientId
			? this.translocoService.translate("Patient updated successfully", {}, "registration")
			: this.translocoService.translate("Patient added successfully", {}, "registration");
		this.utilityService.showSnackBarCloseLabel(message);

		const queryParamsValue = (this.activatedRoute.queryParams as BehaviorSubject<any>).value;

		this.navigateToListingWithPageState(
			this.router,
			[
				isCreateVisit
					? !this.patientId
						? `../${response?.idUlid}/create-visit`
						: `../../${response?.idUlid}/create-visit`
					: !this.patientId
					? `../${response?.idUlid}/view`
					: `../../${response?.idUlid}/view`
			],
			{
				relativeTo: this.activatedRoute,
				queryParams: { ...queryParamsValue }
			}
		);
	}

	updateMEAPayerType(data: PatientMedBenefitFormModel[]) {
		console.log("Updating MEA payer type...", data);
		// A map to track MEA types in local benefits for easy access
		const localMEABenefitsMap = new Map();

		// Populate the map with MEA entries from locallyAddedBenefits
		for (const localItem of this.medicalBenefitForm.locallyAddedBenefits) {
			if (localItem?.paymentTypeFormGroup?.companyId?.startsWith("MEA")) {
				// Key by companyPlanId to handle multiple types of MEA (e.g., MEA01, MEA02)
				localMEABenefitsMap.set(localItem.paymentTypeFormGroup.companyPlanId, localItem);
			}
		}

		// A map to track which companyPlanId were updated
		const updatedPlans = new Set();

		// Iterate through incoming data
		for (const item of data) {
			if (item?.paymentTypeFormGroup?.companyId?.startsWith("MEA")) {
				const companyPlanId = item.paymentTypeFormGroup.companyPlanId;

				if (localMEABenefitsMap.has(companyPlanId)) {
					// Case 3: MEA in both local and data (update local MEA)
					console.log(`Case 3: MEA ${companyPlanId} exists in both local and data, updating validity dates.`);
					const localItem = localMEABenefitsMap.get(companyPlanId);
					localItem.paymentTypeFormGroup.validityStartDate = item.paymentTypeFormGroup.validityStartDate;
					localItem.paymentTypeFormGroup.validityEndDate = item.paymentTypeFormGroup.validityEndDate;

					// Mark this companyPlanId as updated
					updatedPlans.add(companyPlanId);
				} else {
					// Case 2: MEA in data but not in local (add new MEA benefit)
					console.log(`Case 2: MEA ${companyPlanId} exists in data but not in local, adding it.`);
					this.medicalBenefitForm.locallyAddedBenefits.push(item);
				}
			}
		}

		// Case 1: MEA in local but not in data (handle expiry if needed)
		for (const [companyPlanId, localItem] of localMEABenefitsMap.entries()) {
			if (!updatedPlans.has(companyPlanId)) {
				// This means MEA exists in local but wasn't in the incoming data
				console.log(`Case 1: MEA ${companyPlanId} exists in local but not in incoming data.`);
				// Optionally mark it as expired
				localItem.paymentTypeFormGroup.validityEndDate = moment().subtract(1, "day").format();
			}
		}

		// Case 4: Add any non-MEA benefits from the data
		this.medicalBenefitForm.locallyAddedBenefits = [...this.medicalBenefitForm.locallyAddedBenefits];
	}

	addressUpdated(addresses: AddressViewModel[]) {
		this.copyAddressForEmergencyContact = addresses as AddressViewModel[];
	}

	deletedAddress(addressId: string) {
		this.deletedAddressArray.push(addressId);
	}

	private isPatientAgeAndTitleValid(payload: PatientInfoPayload, isCreateVisit: boolean) {
		const initialLabel = this.patientInformationForm.basicDetailFormGroup.value.initialLabel as string;
		if (!initialLabel || !payload.dob) return true;
		const ageYears = getDifferenceBetweenTwoDateTime(moment().format(), moment(payload.dob).format(), "years");
		const defaultMessage = this.translocoService.translate(
			"The title does not correlate with the patient age",
			{},
			"registration"
		);

		if (ageYears <= 15 && this.adultInitialLabels.includes(initialLabel)) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("Patient more than 15 years", { title: initialLabel }, "registration")
			);
			return false;
		} else if (ageYears > 15 && this.childInitialLabels.includes(initialLabel)) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("Patient less than 15 years", { title: initialLabel }, "registration")
			);
			return false;
		}
		return true;
	}

	private isPatientIdentificationValid() {
		const duplicateFields: string[] = [];
		if (this.patientInformationForm.duplicateCitizen.length) {
			duplicateFields.push("Citizen ID");
		}
		if (this.patientInformationForm.duplicatePassport.length) {
			duplicateFields.push("Passport");
		}
		if (this.patientInformationForm.duplicateNonThaiId.length) {
			duplicateFields.push("Non Thai ID");
		}
		if (duplicateFields.length > 0) {
			let message = "";

			if (duplicateFields.length === 1) {
				message = `The ${duplicateFields[0]} is already exist!`;
			} else if (duplicateFields.length === 2) {
				message = `The ${concatString(" and ", ...duplicateFields)} are already exist!`;
			} else {
				const lastField = duplicateFields.pop();
				message = `The ${concatString(" and ", concatString(", ", ...duplicateFields), lastField)} are already exist!`;
			}
			this.utilityService.showSnackBarCloseLabel(message, "error");
			return false;
		}
		return true;
	}

	private validatePatientDuplicate() {
		if (this.patientInformationForm?.duplicatePatient?.length) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate(
					"Duplicate patient with firstname lastname and date of birth",
					{},
					"registration"
				)
			);
		}
	}

	handleStatusChecked(isAlive: boolean) {
		this.isPatientAlive = isAlive;
	}
}
