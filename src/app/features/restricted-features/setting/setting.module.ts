import { HospitalWrapperService } from "src/app/features/restricted-features/setting/core/services/wrapper/hospital-wrapper.service";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { MatPaginatorModule } from "@angular/material/paginator";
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
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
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
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { PatientReferralWrapperService } from "../patient-referral/core/services/wrapper/patient-referral-wrapper.service";

import { DocumentSignerHttpService } from "./core/services/http/document-signer-http.service";
import { MasterDataHttpService } from "./core/services/http/master-data-http.service";
import { TreatmentRightHttpService } from "./core/services/http/treatment-right-http.service";
import { DocumentSignerWrapperService } from "./core/services/wrapper/document-signer-wrapper.service";
import { MasterDataWrapperService } from "./core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "./core/services/wrapper/treatment-right-wrapper.service";
import { DeviceComponent } from "./device/device.component";
import { DeviceFormModalComponent } from "./device/device-form-modal/device-form-modal.component";
import { DocumentSignerComponent } from "./document-signer/document-signer.component";
import { DocumentSignerFormModalComponent } from "./document-signer/document-signer-form-modal/document-signer-form-modal.component";
import { HospitalFormModalComponent } from "./hospital-information/hospital-form-modal/hospital-form-modal.component";
import { HospitalInformationComponent } from "./hospital-information/hospital-information.component";
import { HospitalTypeComponent } from "./hospital-type/hospital-type.component";
import { HospitalTypeFormModalComponent } from "./hospital-type/hospital-type-form-modal/hospital-type-form-modal.component";
import { MedicalRightsComponent } from "./medical-rights/medical-rights.component";
import { MedicalRightsFormModalComponent } from "./medical-rights/medical-rights-form-modal/medical-rights-form-modal.component";
import { MedicalTreatmentRightsComponent } from "./medical-treatment-rights/medical-treatment-rights.component";
import { TreatmentRightsFormModalComponent } from "./medical-treatment-rights/treatment-rights-form-modal/treatment-rights-form-modal.component";
import { ConfirmActionModalComponent } from "./shared-modal/confirm-action-modal/confirm-action-modal.component";
import { PersonnelInformationSearchModalComponent } from "./shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { SettingRoutingModule } from "./setting-routing.module";

@NgModule({
	declarations: [
		// Sub-menu
		MedicalTreatmentRightsComponent,
		HospitalInformationComponent,
		DocumentSignerComponent,
		// Modal
		TreatmentRightsFormModalComponent,
		HospitalFormModalComponent,
		DocumentSignerFormModalComponent,
		PersonnelInformationSearchModalComponent,
		HospitalTypeComponent,
		MedicalRightsComponent,
		DeviceComponent,
		HospitalTypeFormModalComponent,
		DeviceFormModalComponent,
		MedicalRightsFormModalComponent,
	],
	imports: [
		CommonModule,
		SettingRoutingModule,
		ConfirmActionModalComponent,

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
    MatPaginatorModule
	],
	providers: [
		HospitalWrapperService,
		MasterDataWrapperService,
		MasterDataHttpService,
		TreatmentRightWrapperService,
		TreatmentRightHttpService,
		DocumentSignerWrapperService,
		DocumentSignerHttpService,
		PatientReferralWrapperService
	]
})
export class SettingModule {}
