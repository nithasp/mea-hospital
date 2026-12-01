import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { BuildingViewModule } from "@shared/components/feature/building-view/building-view.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { DepartmentSpecialityBlockModule } from "@shared/components/feature/department-speciality-block/department-speciality-block.module";
import { DepartmentViewModule } from "@shared/components/feature/department-view/department-view.module";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentSpecialityHttpService } from "@shared/services/local-services/http/department-speciality-http.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AddClinicComponent } from "./add-clinic/add-clinic.component";
import { ClinicBasicInfoFormComponent } from "./clinic-basic-info-form/clinic-basic-info-form.component";
import { ClinicInfoComponent } from "./clinic-info/clinic-info.component";
import { ClinicInfoModalComponent } from "./clinic-info/clinic-info-modal/clinic-info-modal.component";
import { ClinicWrapperComponent } from "./clinic-wrapper/clinic-wrapper.component";
import { ClinicListComponent } from "./clinic-list.component";
import { ClinicSetupRoutingModule } from "./clinic-setup-routing.module";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

@NgModule({
	declarations: [
		ClinicListComponent,
		AddClinicComponent,
		ClinicBasicInfoFormComponent,
		ClinicInfoComponent,
		ClinicInfoModalComponent,
		ClinicWrapperComponent
	],
	imports: [
		CommonModule,
		ClinicSetupRoutingModule,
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
    FormatDateTimePipe,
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
		DepartmentSpecialityBlockModule,
		CommonDateTimePipe,
		BreadcrumbComponent,
		ModalComponent,
		EntityUpdatedAtInfoComponent,
		MasterSelectComponent,
    CardInnerComponent,
    InputSlideToggleComponent,
    ChipStatusComponent,
    InputTextareaComponent,
		InputTelComponent
	],
	providers: [
		ClinicWrapperService,
		ClinicHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		DepartmentSpecialityWrapperService,
		DepartmentSpecialityHttpService
	]
})
export class ClinicSetupModule {}
