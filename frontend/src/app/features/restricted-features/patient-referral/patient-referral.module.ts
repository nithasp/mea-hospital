import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginatorModule } from "@angular/material/paginator";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { BuildingViewModule } from "@shared/components/feature/building-view/building-view.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { DepartmentViewModule } from "@shared/components/feature/department-view/department-view.module";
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
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { RequisitionHttpService } from "../requisition/core/services/http/requisition-http.service";
import { RequisitionWrapperService } from "../requisition/core/services/wrapper/requisition-wrapper.service";
import { DocumentSignerHttpService } from "../setting/core/services/http/document-signer-http.service";
import { MasterDataHttpService } from "../setting/core/services/http/master-data-http.service";
import { TreatmentRightHttpService } from "../setting/core/services/http/treatment-right-http.service";
import { DocumentSignerWrapperService } from "../setting/core/services/wrapper/document-signer-wrapper.service";
import { HospitalWrapperService } from "../setting/core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../setting/core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../setting/core/services/wrapper/treatment-right-wrapper.service";
import { SocialWorkConsultingHttpService } from "../social-work/core/services/http/social-work-consulting-http.service";
import { SocialWorkHttpService } from "../social-work/core/services/http/social-work-http.service";
import { SocialWorkConsultingWrapperService } from "../social-work/core/services/wrapper/social-work-consulting-wrapper.service";
import { SocialWorkWrapperService } from "../social-work/core/services/wrapper/social-work-wrapper.service";

import { ReferralHttpService } from "./core/services/http/referral-http.service";
import { PatientReferralWrapperService } from "./core/services/wrapper/patient-referral-wrapper.service";
import { ReferralListComponent } from "./referral-list/referral-list.component";
import { ReferralRegisterFormModalComponent } from "./referral-list/referral-register-form-modal/referral-register-form-modal.component";
import { ReferralSubFormModalComponent } from "./referral-list/referral-sub-form-modal/referral-sub-form-modal.component";
import { ReferralReportComponent } from "./referral-report/referral-report.component";
import { PatientReferralRoutingModule } from "./patient-referral-routing.module";

@NgModule({
	declarations: [
		ReferralListComponent,
		ReferralRegisterFormModalComponent,
		ReferralSubFormModalComponent,
		ReferralReportComponent
	],
	imports: [
		CommonModule,
		PatientReferralRoutingModule,
		CommonModule,
		MatIconModule,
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
		TextTitleComponent,
		FileUploadComponent,
		TableBaseComponent,
		ChipSetComponent,
		ChipStatusComponent,
		SelectComponent,
		InputCheckboxComponent,
		InputDateComponent,
		InputTextareaComponent,
		MatMenuModule,
		ReactiveFormsModule,
		InputDateRangeComponent,

		PopoverModule,
		PatientInfoBlockComponent,
		EmployeeInfoBlockComponent,
		MatPaginatorModule,
	],
	providers: [
		// Module PatientReferral
		PatientReferralWrapperService,
		ReferralHttpService,

		// Module Setting
		DocumentSignerHttpService,
		TreatmentRightHttpService,
		MasterDataHttpService,
		DocumentSignerWrapperService,
		TreatmentRightWrapperService,
		HospitalWrapperService,
		MasterDataWrapperService,

		// Module Requisition
		RequisitionHttpService,
		RequisitionWrapperService,

		// Module SocialWork
		SocialWorkConsultingWrapperService,
		SocialWorkConsultingHttpService,
		SocialWorkWrapperService,
		SocialWorkHttpService
	]
})
export class PatientReferralModule {}
