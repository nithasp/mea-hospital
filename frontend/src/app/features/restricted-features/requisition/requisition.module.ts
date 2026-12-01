import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { BuildingViewModule } from "@shared/components/feature/building-view/building-view.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { DepartmentViewModule } from "@shared/components/feature/department-view/department-view.module";
import { DepartmentViewRoutingModule } from "@shared/components/feature/department-view/department-view-routing.module";
import { EmployeeInfoBlockComponent } from "@shared/components/feature/employee-info-block/employee-info-block.component";
import { PatientInfoBlockComponent } from "@shared/components/feature/patient-info-block/patient-info-block.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { ReferralHttpService } from "../patient-referral/core/services/http/referral-http.service";
import { PatientReferralWrapperService } from "../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { MasterDataHttpService } from "../setting/core/services/http/master-data-http.service";
import { TreatmentRightHttpService } from "../setting/core/services/http/treatment-right-http.service";
import { HospitalWrapperService } from "../setting/core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../setting/core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../setting/core/services/wrapper/treatment-right-wrapper.service";
import { SocialWorkConsultingHttpService } from "../social-work/core/services/http/social-work-consulting-http.service";
import { SocialWorkHttpService } from "../social-work/core/services/http/social-work-http.service";
import { SocialWorkConsultingWrapperService } from "../social-work/core/services/wrapper/social-work-consulting-wrapper.service";
import { SocialWorkWrapperService } from "../social-work/core/services/wrapper/social-work-wrapper.service";

import { RequisitionHttpService } from "./core/services/http/requisition-http.service";
import { RequisitionWrapperService } from "./core/services/wrapper/requisition-wrapper.service";
import { DeviceFormComponent } from "./forms/device-form/device-form.component";
import { IpdFormComponent } from "./forms/ipd-form/ipd-form.component";
import { MedicalFeeDiseaseFormComponent } from "./forms/medical-fee-disease-form/medical-fee-disease-form.component";
import { OpdInWorkFormComponent } from "./forms/opd-in-work-form/opd-in-work-form.component";
import { OpdOutWorkFormComponent } from "./forms/opd-out-work-form/opd-out-work-form.component";
import { AddDeviceFormModalComponent } from "./modals/add-device-form-modal/add-device-form-modal.component";
import { AddMedicalFeeDiseaseModalComponent } from "./modals/add-medical-fee-disease-modal/add-medical-fee-disease-modal.component";
import { AddReceiptFormModalComponent } from "./modals/add-receipt-form-modal/add-receipt-form-modal.component";
import { CheckDeviceAvailableModalComponent } from "./modals/check-device-available-modal/check-device-available-modal.component";
import { ConfirmOpdOutWorkModalComponent } from "./modals/confirm-opd-out-work-modal/confirm-opd-out-work-modal.component";
import { RequisitionRecordFormModalComponent } from "./modals/requisition-record-form-modal/requisition-record-form-modal.component";
import { RequisitionListComponent } from "./requisition-list/requisition-list.component";
import { RequisitionReportComponent } from "./requisition-report/requisition-report.component";
import { RequisitionSummaryReportComponent } from "./requisition-summary-report/requisition-summary-report.component";
import { RequisitionRoutingModule } from "./requisition-routing.module";

@NgModule({
	declarations: [
		RequisitionListComponent,
		RequisitionRecordFormModalComponent,
		OpdInWorkFormComponent,
		OpdOutWorkFormComponent,
		IpdFormComponent,
		AddReceiptFormModalComponent,
		AddMedicalFeeDiseaseModalComponent,
		MedicalFeeDiseaseFormComponent,
		DeviceFormComponent,
		AddDeviceFormModalComponent,
		ConfirmOpdOutWorkModalComponent,
		RequisitionReportComponent,
		RequisitionSummaryReportComponent,
		CheckDeviceAvailableModalComponent
	],
	imports: [
		CommonModule,
		RequisitionRoutingModule,

		InputCheckboxComponent,
		FileUploadComponent,
		MatIconModule,
		MatPaginatorModule,
		InputTimeComponent,

		// example from clinic
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		SubHeaderComponent,
		PageModule,
		CardComponent,
		BlockInfoComponent,
		ContactPersonBlockModule,
		AddressBlockModule,
		ButtonComponent,
		IconComponent,
		ImgCropperModule,
		TextInfoComponent,
		InputTextComponent,
		IsEmptyPipe,
		InputDateComponent,
		TabLinksModule,
		MatRippleModule,
		CommonDatePipe,
		LoaderContentComponent,
		MatDialogModule,
		ErrorHandlerComponent,
		GenericTableModule,
		PageFiltersComponent,
		BuildingViewModule,
		DepartmentViewModule,
		CommonDateTimePipe,
		BreadcrumbComponent,
		ModalComponent,
		EntityUpdatedAtInfoComponent,
		MasterSelectComponent,
		InputTelComponent,

		// example from departments
		RouterLink,
		RouterLinkActive,
		ReactiveFormsModule,
		TextTitleComponent,
		InputTextareaComponent,
		ChipSetComponent,
		ChipStatusComponent,
		MatMenuModule,
		DepartmentViewRoutingModule,
		MatRadioModule,
		MatInputModule,
		MatSelectModule,
		InputRadioComponent,
		TableBaseComponent,
		SelectComponent,
		InputDateRangeComponent,
		PopoverModule,
		DialogComponent,
		PatientInfoBlockComponent,
		EmployeeInfoBlockComponent
	],
	providers: [
		SocialWorkWrapperService,
		SocialWorkHttpService,
		SocialWorkConsultingWrapperService,
		SocialWorkConsultingHttpService,

		TreatmentRightWrapperService,
		TreatmentRightHttpService,
		PatientReferralWrapperService,
		ReferralHttpService,
		HospitalWrapperService,
		MasterDataWrapperService, // TODO: use this Wrapper for all master-data
		MasterDataHttpService,
		RequisitionHttpService,
		RequisitionWrapperService
	]
})
export class RequisitionModule {}
