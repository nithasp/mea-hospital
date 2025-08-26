import { PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatMenuModule } from "@angular/material/menu";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientCertificateAndFormsHttpService } from "@shared/services/local-services/http/patient-certificate-and-forms-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { SignaturePadComponent } from "@ui/signature-pad/signature-pad.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";

import { CertificateAndFormsSelectorComponent } from "./certificate-and-forms-selector/certificate-and-forms-selector.component";
import { CertificateFormWrapperComponent } from "./certificate-form-wrapper/certificate-form-wrapper.component";
import { CertificateMedicineAndOrganComponent } from "./certificate-medicine-and-organ/certificate-medicine-and-organ.component";
import { CertificatePrintModalComponent } from "./certificate-print-modal/certificate-print-modal.component";
import { CertificatePrintOptionDialogComponent } from "./certificate-print-option-dialog/certificate-print-option-dialog.component";
import { MedicalCertificateReportComponent } from "./certificate-print-option-dialog/medical-certificate-report/medical-certificate-report.component";
import { ReferralFormReportComponent } from "./certificate-print-option-dialog/referral-form-report/referral-form-report.component";
import { ReimbursementReportComponent } from "./certificate-print-option-dialog/reimbursement-report/reimbursement-report.component";
import { DeclarationIntentAndConsentComponent } from "./declaration-intent-and-consent/declaration-intent-and-consent.component";
import { DriverLicenseCertificateComponent } from "./driver-license-certificate/driver-license-certificate.component";
import { InsuranceFormComponent } from "./insurance-form/insurance-form.component";
import { MedicalCertificateAcEnvironmentComponent } from "./medical-certificate-ac-environment/medical-certificate-ac-environment.component";
import { MedicalCertificateFiveComponent } from "./medical-certificate-five/medical-certificate-five.component";
import { MedicalCertificateMeaFormComponent } from "./medical-certificate-mea-form/medical-certificate-mea-form.component";
import { MedicalCertificateMotherAndChildComponent } from "./medical-certificate-mother-and-child/medical-certificate-mother-and-child.component";
import { MedicalDivisionMeahComponent } from "./medical-division-meah/medical-division-meah.component";
import { OpdReferralFormComponent } from "./opd-referral-form/opd-referral-form.component";
import { OpdReferralFormsV2Component } from "./opd-referral-forms-v2/opd-referral-forms-v2.component";
import { PhysicalTherapyCertificateComponent } from "./physical-therapy-certificate/physical-therapy-certificate.component";
import { ProstheticDentistryDialogComponent } from "./prosthetic-dentistry-dialog/prosthetic-dentistry-dialog.component";
import { ReimbursementFormComponent } from "./reimbursement-form/reimbursement-form.component";
import { CertificateAndFormsComponent } from "./certificate-and-forms.component";
import { CertificateAndFormsRoutingModule } from "./certificate-and-forms-routing.module";

@NgModule({
	declarations: [
		CertificateAndFormsComponent,
		CertificateAndFormsSelectorComponent,
		CertificateFormWrapperComponent,
		CertificateMedicineAndOrganComponent,
		CertificatePrintModalComponent,
		CertificatePrintOptionDialogComponent,
		DeclarationIntentAndConsentComponent,
		DriverLicenseCertificateComponent,
		InsuranceFormComponent,
		MedicalCertificateFiveComponent,
		MedicalCertificateAcEnvironmentComponent,
		MedicalCertificateMeaFormComponent,
		MedicalCertificateMotherAndChildComponent,
		MedicalDivisionMeahComponent,
		PhysicalTherapyCertificateComponent,
		OpdReferralFormComponent,
		ProstheticDentistryDialogComponent,
		ReimbursementFormComponent,
		ReferralFormReportComponent,
		MedicalCertificateReportComponent,
		ReimbursementReportComponent,
		OpdReferralFormsV2Component
	],
	providers: [
		OpdWrapperService,
		OpdHttpService,
		PatientCertificateAndFormsHttpService,
		PatientCertificateAndFormsWrapperService
	],
	imports: [
		CommonModule,
		CertificateAndFormsRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		IconComponent,
		InputCheckboxComponent,
		InputSlideToggleComponent,
		InputDateComponent,
		InputTextComponent,
		AvatarComponent,
		SelectComponent,
		ButtonComponent,
		TextBadgeComponent,
		DialogComponent,
		MatMenuModule,
		MatDialogModule,
		TableBaseComponent,
		CommonDatePipe,
		IsEmptyPipe,
		ChipSetComponent,
		PopoverModule,
		CascadeSelectComponent,
		MatDividerModule,
		ChipComponent,
		PatientInfoLayoutComponent,
		AccordionModule,
		BlockEmptyComponent,
		UpdateAtInfoV2Component,
		CardComponent,
		LoaderContentComponent,
		TextInfoComponent,
		TextTitleComponent,
		ButtonToggleComponent,
		InputTextareaComponent,
		EntityUpdatedAtInfoComponent,
		ModalComponent,
		PersonComponent,
		PdfViewerModule,
		AgeInfoComponent,
		AddressTranslationPipe,
		InputRadioComponent,
		SignaturePadComponent,
		InputTimeComponent,
		InputDateRangeComponent,
		LoaderComponent,
		SearchShortcutComponent
	]
})
export class CertificateAndFormsModule {}
